require('dotenv').config();
const axios = require('axios');
const {parse} = require('node-html-parser');

const SHOP = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_TOKEN;
const METAOBJECT_TYPE = process.argv[2] || process.env.METAOBJECT_TYPE;
const ITEMS_FILE = process.argv[3] || './items.json';

if (!SHOP || !TOKEN) {
  console.error(
    'Error: Missing SHOPIFY_STORE or SHOPIFY_TOKEN environment variables',
  );
  process.exit(1);
}

if (!METAOBJECT_TYPE) {
  console.error(
    'Usage: node shopify-content-api.js <metaobject_type> [items_file]',
  );
  process.exit(1);
}

let items;
try {
  items = require(ITEMS_FILE);
} catch (err) {
  console.error('Failed to load items from', ITEMS_FILE, err);
  process.exit(1);
}

// Default mapping: each key/value becomes its own field
const defaultMapping = (item) =>
  Object.entries(item).map(([key, val]) => ({
    key,
    value: JSON.stringify(val),
  }));

/**
 * Convert an HTML string into Shopify's RichText JSON AST
 */
function htmlToRichTextAST(html) {
  const root = {type: 'root', children: []};
  const doc = parse(`<div>${html}</div>`);
  const container = doc.childNodes[0];
  container.childNodes.forEach((node) => {
    const tag = node.tagName && node.tagName.toLowerCase();
    if (tag === 'p') {
      const paragraph = {type: 'paragraph', children: []};
      parseChildren(node, paragraph.children);
      root.children.push(paragraph);
    }
  });
  return root;
}

/**
 * Recursively walk HTML nodes to build AST children
 */
function parseChildren(node, output) {
  node.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      output.push({type: 'text', value: child.rawText});
    } else {
      const tag = child.tagName && child.tagName.toLowerCase();
      if (tag === 'em') {
        const italicNodes = [];
        parseChildren(child, italicNodes);
        italicNodes.forEach((n) => (n.italic = true));
        output.push(...italicNodes);
      } else if (tag === 'strong' || tag === 'b') {
        const boldNodes = [];
        parseChildren(child, boldNodes);
        boldNodes.forEach((n) => (n.bold = true));
        output.push(...boldNodes);
      } else if (tag === 'a') {
        const linkNode = {
          type: 'link',
          url: child.getAttribute('href') || '',
          title: child.getAttribute('title') || undefined,
          target: child.getAttribute('target') || undefined,
          children: [],
        };
        parseChildren(child, linkNode.children);
        output.push(linkNode);
      } else if (tag === 'br') {
        // Represent <br> as a newline text node to satisfy schema
        output.push({type: 'text', value: '\n'});
      } else {
        output.push({type: 'text', value: child.toString()});
      }
    }
  });
}

// Custom field mappings for specific metaobject types
const mappingFunctions = {
  banner: (item) => {
    const fields = [];
    // Map text color to banner.invert_color
    fields.push({
      key: 'admin_title',
      value: JSON.stringify(item.fc_headline),
    });
    fields.push({
      key: 'invert_color',
      value: JSON.stringify(item.fc_text_color),
    });
    // Build rich-text AST for headline, copy, and link/button
    const ast = {
      type: 'root',
      children: [
        {
          type: 'heading',
          level: 3,
          children: [{type: 'text', value: item.fc_headline}],
        },
        {
          type: 'paragraph',
          children: [
            {type: 'text', value: (item.fc_copy || '').replace(/<[^>]+>/g, '')},
          ],
        },
        {
          type: 'paragraph',
          children: [
            {
              type: 'link',
              url: item.fc_link,
              children: [{type: 'text', value: item.fc_button}],
            },
          ],
        },
      ],
    };
    const astJson = JSON.stringify(ast);
    // Wrap AST JSON in GraphQL triple-quoted string literal
    const tripleQuoted = `"""${astJson}"""`;
    fields.push({
      key: 'text',
      value: tripleQuoted,
    });

    return fields;
  },
  carousel_item: (item) => {
    const fields = [];
    // Map text color to banner.invert_color
    fields.push({
      key: 'title',
      value: JSON.stringify(item.slide_headline),
    });
    // Parse raw HTML into Shopify RichText AST
    const ast = htmlToRichTextAST(item.slide_text || '');
    console.log(`ast >>> `, ast);
    const astJson = JSON.stringify(ast);
    // Wrap AST JSON in GraphQL triple-quoted string literal
    const tripleQuoted = `"""${astJson}"""`;
    fields.push({
      key: 'text',
      value: tripleQuoted,
    });

    return fields;
  },
  grid_simple_item: (item) => {
    const fields = [];
    // Map text color to banner.invert_color
    fields.push({
      key: 'title',
      value: JSON.stringify(item.name),
    });
    fields.push({
      key: 'url',
      value: JSON.stringify(item.link),
    });

    return fields;
  },
  // Add more type-specific mappings here...
};

(async () => {
  console.log(
    `Starting Shopify metaobject import for type: ${METAOBJECT_TYPE} into store: ${SHOP}`,
  );

  for (const item of items) {
    const identifier =
      item.name || item.fc_headline || JSON.stringify(item).slice(0, 30);
    console.log(`\n🟢 Processing item: ${identifier}`);

    // Map fields based on metaobject type
    const fieldsArray = (mappingFunctions[METAOBJECT_TYPE] || defaultMapping)(
      item,
    );

    const fieldsString = fieldsArray
      .map((f) => `{ key: "${f.key}", value: ${f.value} }`)
      .join(',\n        ');

    const createMutation = `
      mutation {
        metaobjectCreate(
          metaobject: {
            type: "${METAOBJECT_TYPE}",
            fields: [
              ${fieldsString}
            ]
          }
        ) {
          metaobject { 
            id 
          }
          userErrors { 
            field
            message
          }
        }
      }`;

    console.log(`createMutation >>> `, createMutation);
    try {
      const response = await axios.post(
        `https://${SHOP}/admin/api/2024-04/graphql.json`,
        {query: createMutation},
        {
          headers: {
            'X-Shopify-Access-Token': TOKEN,
            'Content-Type': 'application/json',
          },
        },
      );

      const {metaobject, userErrors} = response.data.data.metaobjectCreate;
      if (userErrors.length) {
        console.error(
          '❌ UserErrors creating metaobject for item',
          identifier,
          userErrors,
        );
        continue;
      }

      console.log('✅ Metaobject created:', metaobject.id);

      // Publish the created metaobject
      const publishMutation = `
        mutation {
          metaobjectUpdate(
            id: "${metaobject.id}",
            metaobject: { capabilities: { publishable: { status: ACTIVE } } }
          ) {
            metaobject { capabilities { publishable { status } } }
            userErrors { field message }
          }
        }`;

      const publishResp = await axios.post(
        `https://${SHOP}/admin/api/2024-04/graphql.json`,
        {query: publishMutation},
        {
          headers: {
            'X-Shopify-Access-Token': TOKEN,
            'Content-Type': 'application/json',
          },
        },
      );

      const {userErrors: pubErrors, metaobject: updated} =
        publishResp.data.data.metaobjectUpdate;
      if (pubErrors.length) {
        console.error(
          '❌ Error publishing metaobject',
          metaobject.id,
          pubErrors,
        );
      } else {
        console.log(
          '✅ Metaobject published:',
          updated.capabilities.publishable.status,
        );
      }
    } catch (error) {
      console.error(
        '❌ Error processing item',
        identifier,
        error.response ? error.response.data : error.message,
      );
    }
  }
})();
