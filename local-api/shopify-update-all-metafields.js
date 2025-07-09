/*
TODO:


*/

require('dotenv').config();
const axios = require('axios');
const {parse} = require('node-html-parser');
const fs = require('fs');
const LOG_FILE = './metafield-update-log.txt';

const SHOP = process.env.SHOPIFY_STORE;
const TOKEN = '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';
const ITEMS_FILE = process.argv[3] || './items.json';

// Read Shopify product handles from the items file
const productHandles = (() => {
  const content = fs.readFileSync(ITEMS_FILE, 'utf-8');
  return JSON.parse(content);
})();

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
    } else if (tag && tag.match(/^h[1-6]$/)) {
      // Convert heading tags to RichText AST heading nodes
      const level = parseInt(tag.charAt(1), 10);
      const headingNode = {type: 'heading', level: level, children: []};
      parseChildren(node, headingNode.children);
      root.children.push(headingNode);
    }
  });
  return JSON.stringify(root);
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

// Fetch the Shopify GID for a collection handle
async function getCollectionGID(handle) {
  const query = `
    query {
      collectionByHandle(handle: "${handle}") {
        id
      }
    }`;
  const response = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  return response.data.data.collectionByHandle?.id;
}

// Fetch a product and its metafields by handle
async function getProductByHandle(handle) {
  const query = `
    query {
      productByHandle(handle: "${handle}") {
        id
        title
        metafields(first: 100) {
          edges {
            node {
              id
              namespace
              key
              value
            }
          }
        }
      }
    }`;
  const resp = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  return resp.data.data.productByHandle;
}

/**
 * Create a Shopify File object from a public URL and return its GraphQL ID.
 */
async function createFileResource(imageUrl) {
  const mutation = `
    mutation createFile($src: String!) {
      fileCreate(files: [{ originalSource: $src }]) {
        files { id }
        userErrors { field message }
      }
    }`;
  const variables = {src: imageUrl};
  const resp = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query: mutation, variables},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  // Check for GraphQL-level errors
  if (resp.data.errors && resp.data.errors.length) {
    console.error('❌ GraphQL errors creating File:', resp.data.errors);
    throw new Error(resp.data.errors.map((e) => e.message).join('; '));
  }
  // Ensure we have the expected data
  if (!resp.data.data || !resp.data.data.fileCreate) {
    console.error(
      '❌ Unexpected response from fileCreate mutation:',
      resp.data,
    );
    throw new Error('No fileCreate data in response');
  }
  const result = resp.data.data.fileCreate;
  if (result.userErrors.length) {
    throw new Error(
      `File create errors: ${result.userErrors.map((e) => e.message).join('; ')}`,
    );
  }
  return result.files[0].id;
}

/**
 * Given a product handle and an image URL string, return the Shopify GraphQL ID for that image.
 */
async function getImageGIDByUrl(handle, imageUrl) {
  const query = `
    query productImages($handle: String!, $first: Int!) {
      productByHandle(handle: $handle) {
        images(first: $first) {
          edges {
            node { id src }
          }
        }
      }
    }
  `;
  const variables = {handle, first: 250};
  const resp = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query, variables},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  const images =
    resp.data.data.productByHandle?.images.edges.map((e) => e.node) || [];
  const normalize = (url) => {
    try {
      return new URL(url).origin + new URL(url).pathname;
    } catch {
      return url.split('?')[0];
    }
  };
  const match = images.find(
    (img) => normalize(img.src) === normalize(imageUrl),
  );
  if (!match) {
    throw new Error(`No image found on "${handle}" with src="${imageUrl}"`);
  }
  return match.id;
}

/**
 * Create a carousel_item metaobject with title, text, and image fields.
 */
async function createCarouselItem({title, text, image}) {
  // console.log(`→ createCarouselItem: title="${title}", image="${image}"`);
  const mutation = `
    mutation createCarouselItem($input: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $input) {
        metaobject { id }
        userErrors { field message }
      }
    }`;
  const variables = {
    input: {
      type: 'carousel_item',
      capabilities: {publishable: {status: 'ACTIVE'}},
      fields: [
        {key: 'title', value: title},
        {key: 'text', value: text},
        {key: 'image', value: image},
      ],
    },
  };
  const resp = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query: mutation, variables},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  // console.log('← createCarouselItem response:', resp.data);
  const result = resp.data.data.metaobjectCreate;
  if (result.userErrors.length) {
    throw new Error(
      `CarouselItem create errors: ${result.userErrors.map((e) => e.message).join('; ')}`,
    );
  }
  return result.metaobject.id;
}

/**
 * Create a carousel metaobject with title and items fields.
 */
async function createCarouselMetaobject(title, admin_title, items) {
  const mutation = `
    mutation createCarousel($input: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $input) {
        metaobject { id }
        userErrors { field message }
      }
    }`;
  const variables = {
    input: {
      type: 'carousel',
      capabilities: {publishable: {status: 'ACTIVE'}},
      fields: [
        {key: 'admin_title', value: admin_title},
        {key: 'title', value: title},
        {key: 'items', value: JSON.stringify(items)},
      ],
    },
  };
  const resp = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query: mutation, variables},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  if (resp.data.errors && resp.data.errors.length) {
    console.error('❌ GraphQL errors creating Carousel:', resp.data.errors);
    throw new Error(resp.data.errors.map((e) => e.message).join('; '));
  }
  const result = resp.data.data.metaobjectCreate;
  if (result.userErrors.length) {
    throw new Error(
      `Carousel create errors: ${result.userErrors.map((e) => e.message).join('; ')}`,
    );
  }
  return result.metaobject.id;
}

// Upsert multiple metafields in one Shopify API call
async function upsertMetafields(ownerId, metafieldsArray) {
  const mutation = `
    mutation upsertMultipleMetafields($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        metafields { id value }
        userErrors { field message }
      }
    }`;
  const variables = {
    metafields: metafieldsArray.map((mf) => ({
      ownerId: ownerId,
      namespace: mf.namespace,
      key: mf.key,
      type: mf.type || 'single_line_text_field',
      value: mf.value,
    })),
  };
  const response = await axios.post(
    `https://${SHOP}/admin/api/2024-04/graphql.json`,
    {query: mutation, variables},
    {
      headers: {
        'X-Shopify-Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
    },
  );
  if (response.data.errors) {
    console.error(
      '❌ GraphQL errors batch upserting metafields:',
      response.data.errors,
    );
    return {userErrors: [], errors: response.data.errors};
  }
  return response.data.data.metafieldsSet;
}

// Fetch metaobjectDefinitions and extract the color-pattern definition
(async () => {
  console.log(
    `Starting Shopify product metafield transform for handles: ${productHandles.join(', ')}`,
  );

  for (const handle of productHandles) {
    // Prepare batch updates for this product
    const batchMetafields = [];

    console.log(`\n🟢 Processing product handle: ${handle}`);
    const product = await getProductByHandle(handle);
    if (!product) {
      console.error(`❌ Product with handle "${handle}" not found`);
      continue;
    }
    const metafields = product.metafields.edges.map((e) => e.node);

    // Prepare for carousel metaobject creation
    let carouselContentVal = null;
    let carouselImgVal = null;
    let carouselTitleVal = null;
    let swatchNameVal = null;
    let swatchImageVal = null;

    for (const mf of metafields) {
      // Capture raw carousel data
      if (mf.namespace === 'custom_fields') {

        // // CAROUSELS
        // if (mf.key === 'pdp_carousel_content') {
        //   carouselContentVal = mf.value;
        //   continue;
        // }
        // // Capture carousel images
        // if (mf.key === 'pdp_carousel_img') {
        //   carouselImgVal = mf.value;
        //   continue;
        // }
        // // Capture carousel title
        // if (mf.key === 'pdp_content_carousel_title') {
        //   carouselTitleVal = mf.value;
        //   continue;
        // }

        // // SWATCHES
        // // Capture swatch data
        // if (mf.key === 'swatch_name') {
        //   swatchNameVal = mf.value;
        //   continue;
        // }
        // // Handle swatch_image
        // if (mf.key === 'swatch_image') {
        //   swatchImageVal = mf.value;
        //   continue;
        // }

        // FEATURES
        // Handle feature_1_content
        if (mf.key === 'feature_1_content' || mf.key === 'feature_2_content') {
          // Convert HTML to RichText AST
          const ast = htmlToRichTextAST(mf.value);
          batchMetafields.push({
            namespace: 'custom',
            key: mf.key,
            type: 'rich_text_field',
            value: ast,
          });
        }
        
        // Handle any image metafield (e.g., feature_1_image, feature_2_image)
        if (mf.key.startsWith('feature_') && mf.key.endsWith('_image')) {
          const match = /<img[^>]+src="([^"]+)"/.exec(mf.value);
          if (match && match[1]) {
            const imageUrl = match[1];
            try {
              const imageGID = await getImageGIDByUrl(handle, imageUrl);
              batchMetafields.push({
                namespace: 'custom',
                key: mf.key,
                type: 'file_reference',
                value: imageGID,
              });
            } catch (err) {
              console.warn(
                `⚠️ No product image for ${mf.key}, attempting to create File resource:`,
                err.message,
              );
              try {
                const fileId = await createFileResource(imageUrl);
                batchMetafields.push({
                  namespace: 'custom',
                  key: mf.key,
                  type: 'file_reference',
                  value: fileId,
                });
                console.log(
                  `✅ Created File resource and queued metafield ${mf.key} with ID ${fileId}`,
                );
              } catch (fileErr) {
                console.error(
                  `❌ Failed to create File for ${mf.key}:`,
                  fileErr,
                );
              }
            }
          } else {
            console.error(
              `❌ Unable to parse image URL from ${mf.key} value:`,
              mf.value,
            );
          }
        }
      }
    }

    // Build and attach carousel metaobject if data available
    if (carouselContentVal && carouselImgVal) {
      // Fetch existing carousel metaobjects to avoid duplicates (paginated)
      const existingCarousels = {};
      let hasNextCarouselPage = true;
      let carouselCursor = null;

      while (hasNextCarouselPage) {
        const carouselQuery = `
          query GetCarousels($cursor: String) {
            metaobjects(type: "carousel", first: 250, after: $cursor) {
              pageInfo {
                hasNextPage
                endCursor
              }
              edges {
                node {
                  id
                  fields {
                    key
                    value
                  }
                }
              }
            }
          }`;

        const carouselResp = await axios.post(
          `https://${SHOP}/admin/api/2024-04/graphql.json`,
          {
            query: carouselQuery,
            variables: { cursor: carouselCursor },
          },
          {
            headers: {
              'X-Shopify-Access-Token': TOKEN,
              'Content-Type': 'application/json',
            },
          },
        );

        const metaobjectsData = carouselResp.data.data.metaobjects;
        for (const { node } of metaobjectsData.edges) {
          const titleField = node.fields.find((f) => f.key === 'title');
          if (titleField && titleField.value) {
            existingCarousels[titleField.value] = node.id;
          }
        }

        hasNextCarouselPage = metaobjectsData.pageInfo.hasNextPage;
        carouselCursor = metaobjectsData.pageInfo.endCursor;
      }
      // Fetch existing carousel_item metaobjects to avoid duplicates
      const existingCarouselResp = await axios.post(
        `https://${SHOP}/admin/api/2024-04/graphql.json`,
        {
          query: `
            query {
              metaobjects(type: "carousel_item", first: 250) {
                edges {
                  node {
                    id
                    fields {
                      key
                      value
                    }
                  }
                }
              }
            }`,
        },
        {
          headers: {
            'X-Shopify-Access-Token': TOKEN,
            'Content-Type': 'application/json',
          },
        },
      );
      const existingCarouselItems = {};
      existingCarouselResp.data.data.metaobjects.edges.forEach(({node}) => {
        const titleField = node.fields.find((f) => f.key === 'title');
        if (titleField && titleField.value) {
          existingCarouselItems[titleField.value] = node.id;
        }
      });
      // Always use "[Product Title] - Colorways" for carousel title
      const safeCarouselTitle = `${product.title} - Colorways`;
      // If a carousel with this title already exists, reuse it and skip items creation
      if (existingCarousels[safeCarouselTitle]) {
        const carouselId = existingCarousels[safeCarouselTitle];
        console.log(
          `✔️ Reusing existing carousel id: ${carouselId} for title "${safeCarouselTitle}"`,
        );
        batchMetafields.push({
          namespace: 'custom',
          key: 'carousel',
          type: 'metaobject_reference',
          value: carouselId,
        });
        // Skip creating items and new carousel
        continue;
      }
      const contents = carouselContentVal
        .split('|###|')
        .map((s) => s.trim())
        .filter(Boolean);
      const images = carouselImgVal
        .split('|###|')
        .map((s) => s.trim())
        .filter(Boolean);
      const carouselItemIds = [];
      for (let i = 0; i < contents.length; i++) {
        const html = contents[i];
        let itemTitle = '';
        const titleMatch = /<strong>(.*?)<\/strong>/.exec(html);
        if (titleMatch && titleMatch[1].trim()) {
          itemTitle = titleMatch[1].trim();
        } else {
          // Fallback: extract text inside the first <p> tag
          const pMatch = /<p[^>]*>(.*?)<\/p>/i.exec(html);
          itemTitle = pMatch && pMatch[1] ? pMatch[1].trim() : '';
        }
        // Fallback: ensure a title exists
        if (!itemTitle) {
          itemTitle = `Item ${i + 1}`;
          console.warn(`⚠️ No valid title found for carousel item ${i + 1} on "${handle}", using fallback title "${itemTitle}"`);
        }
        // Strip the title segment and underline tags from HTML before AST conversion
        const sanitizedHtml = html
          .replace(/<strong>.*?<\/strong>\s*/i, '')
          .replace(/<\/?u>/gi, '')
          // Collapse any sequence of two or more <br> tags or literal newlines into a single <br />
          .replace(/(?:(?:<br\s*\/?>)|\r?\n){2,}/gi, '<br />')
          // Remove empty paragraph tags
          .replace(/<p>\s*<\/p>/gi, '');
        const itemText = htmlToRichTextAST(sanitizedHtml);
        const imgMatch = /<img[^>]+src="([^"]+)"/.exec(images[i]);
        let imageGID;
        if (imgMatch && imgMatch[1]) {
          try {
            imageGID = await getImageGIDByUrl(handle, imgMatch[1]);
          } catch {
            imageGID = await createFileResource(imgMatch[1]);
          }
        }
        let itemId;
        if (existingCarouselItems[itemTitle]) {
          itemId = existingCarouselItems[itemTitle];
          console.log(
            `   ✔️ Reusing existing carousel_item id: ${itemId} for title "${itemTitle}"`,
          );
        } else {
          itemId = await createCarouselItem({
            title: itemTitle,
            text: itemText,
            image: imageGID,
          });
        }
        carouselItemIds.push(itemId);
      }
      // Determine visible title for the carousel
      const visibleTitle = carouselTitleVal && carouselTitleVal.trim()
        ? carouselTitleVal.trim()
        : `${product.title} - Colorways`;

      // Create the carousel metaobject with items
      const carouselId = await createCarouselMetaobject(
        visibleTitle,
        safeCarouselTitle,
        carouselItemIds,
      );
      console.log(
        `→ Created carousel metaobject ${carouselId} with ${carouselItemIds.length} items`,
      );
      batchMetafields.push({
        namespace: 'custom',
        key: 'carousel',
        type: 'metaobject_reference',
        value: carouselId,
      });
    }

    // Build Color metaobjects from swatches
    if (swatchNameVal && swatchImageVal) {
      // Fetch existing color-pattern metaobjects to avoid duplicates (paginated)
      const existingColors = {};
      let hasNextPage = true;
      let endCursor = null;

      while (hasNextPage) {
        const colorQuery = `
          query GetColorPatterns($cursor: String) {
            metaobjects(type: "shopify--color-pattern", first: 250, after: $cursor) {
              pageInfo {
                hasNextPage
                endCursor
              }
              edges {
                node {
                  id
                  fields {
                    key
                    value
                  }
                }
              }
            }
          }`;

        const resp = await axios.post(
          `https://${SHOP}/admin/api/2024-04/graphql.json`,
          {
            query: colorQuery,
            variables: { cursor: endCursor },
          },
          {
            headers: {
              'X-Shopify-Access-Token': TOKEN,
              'Content-Type': 'application/json',
            },
          },
        );

        const metaobjectsData = resp.data.data.metaobjects;
        for (const { node } of metaobjectsData.edges) {
          const labelField = node.fields.find((f) => f.key === 'label');
          if (labelField && labelField.value) {
            existingColors[labelField.value] = node.id;
          }
        }

        hasNextPage = metaobjectsData.pageInfo.hasNextPage;
        endCursor = metaobjectsData.pageInfo.endCursor;
      }

      const names = swatchNameVal
        .split('|###|')
        .map((s) => s.trim())
        .filter(Boolean);
      const imgs = swatchImageVal
        .split('|###|')
        .map((s) => s.trim())
        .filter(Boolean);
      const colorItemIds = [];
      for (let j = 0; j < names.length; j++) {
        const label = names[j];
        // Skip creation if color-pattern with this label already exists
        if (existingColors[label]) {
          console.log(
            `✔️ Color-pattern "${label}" exists as ${existingColors[label]}, skipping creation.`,
          );
          colorItemIds.push(existingColors[label]);
          continue;
        }
        // derive color and pattern parts
        const [labelPart, patternPart = ''] = label.split(' - ');
        const [colorName = '', patternName = ''] = labelPart.split('/');
        // extract image URL
        const imgHtml = imgs[j] || '';
        const imgMatch = /<img[^>]+src="([^"]+)"/.exec(imgHtml);
        let imageGID;
        if (imgMatch) {
          try {
            imageGID = await getImageGIDByUrl(handle, imgMatch[1]);
          } catch {
            imageGID = await createFileResource(imgMatch[1]);
          }
        }
        // create metaobject
        const createInput = {
          type: 'shopify--color-pattern',
          fields: [
            {key: 'label', value: label},
            {key: 'image', value: imageGID},
            // Use taxonomy option IDs from metaobject definition
            {
              key: 'color_taxonomy_reference',
              value: '[\"gid://shopify/TaxonomyValue/17\"]',
            },
            {
              key: 'pattern_taxonomy_reference',
              value: 'gid://shopify/TaxonomyValue/24509',
            },
          ],
        };

        const resp = await axios.post(
          `https://${SHOP}/admin/api/2024-04/graphql.json`,
          {
            query: `
              mutation createColor($input: MetaobjectCreateInput!) {
                metaobjectCreate(metaobject: $input) {
                  metaobject { id }
                  userErrors { field message }
                }
              }`,
            variables: {input: createInput},
          },
          {
            headers: {
              'X-Shopify-Access-Token': TOKEN,
              'Content-Type': 'application/json',
            },
          },
        );
        // Check for top-level GraphQL errors
        if (resp.data.errors && resp.data.errors.length) {
          console.error(
            '❌ GraphQL errors creating Color metaobject:',
            resp.data.errors,
          );
          continue;
        }
        // Ensure metaobjectCreate exists
        const result = resp.data.data?.metaobjectCreate;
        if (!result) {
          console.error(
            '❌ Unexpected response from metaobjectCreate:',
            resp.data,
          );
          continue;
        }
        // Handle field-level userErrors
        if (result.userErrors && result.userErrors.length) {
          console.error('❌ Color create userErrors:', result.userErrors);
          continue;
        }
        const newId = result.metaobject.id;
        colorItemIds.push(newId);
      }

      // // Link product-level Category metafield to the matching Color variant
      // const labels = swatchNameVal.split('|###|').map((s) => s.trim());
      // // Fetch all variants for this product
      // const variantsResp = await axios.post(
      //   `https://${SHOP}/admin/api/2024-04/graphql.json`,
      //   {
      //     query: `
      //       query getVariants($handle: String!) {
      //         productByHandle(handle: $handle) {
      //           variants(first: 250) {
      //             edges {
      //               node { id selectedOptions { name value } }
      //             }
      //           }
      //         }
      //       }`,
      //     variables: {handle},
      //   },
      //   {
      //     headers: {
      //       'X-Shopify-Access-Token': TOKEN,
      //       'Content-Type': 'application/json',
      //     },
      //   },
      // );
      // const variants =
      //   variantsResp.data.data.productByHandle.variants.edges.map(
      //     (e) => e.node,
      //   );

      // // Find the variant whose Color option matches any label
      // let targetVariantId = null;
      // for (const variant of variants) {
      //   const colorOpt = variant.selectedOptions.find(
      //     (opt) => opt.name.toLowerCase() === 'color',
      //   );
      //   if (colorOpt && labels.includes(colorOpt.value)) {
      //     targetVariantId = variant.id;
      //     break;
      //   }
      // }
      // if (targetVariantId) {
      //   const mf = {
      //     ownerId: product.id,
      //     namespace: 'custom',
      //     key: 'category', // your Category metafield key
      //     type: 'product_variant_reference',
      //     value: targetVariantId,
      //   };
      //   const upsertResult = await upsertMetafields(product.id, [mf]);
      //   if (upsertResult.userErrors.length) {
      //     console.error(
      //       `❌ Product ${handle} category link error:`,
      //       upsertResult.userErrors,
      //     );
      //   } else {
      //     console.log(
      //       `✅ Linked product ${handle} category metafield to variant ${targetVariantId}`,
      //     );
      //   }
      // } else {
      //   console.warn(
      //     `⚠️ No matching Color variant found for product ${handle}, skipping Category link`,
      //   );
      // }
    }

    // Execute batch metafield updates if any
    if (batchMetafields.length > 0) {
      const timestamp = new Date().toISOString();
      let logEntry = `\n[${timestamp}] Product: ${handle}\n`;
      try {
        const result = await upsertMetafields(product.id, batchMetafields);
        if (result.userErrors.length) {
          console.error(
            '❌ Errors in batch metafield upsert:',
            result.userErrors,
          );
          logEntry += `  ❌ Errors in batch upsert:\n    ${result.userErrors.map((e) => e.message).join('\n    ')}\n`;
        } else {
          console.log(
            `✅ Batch upserted ${batchMetafields.length} metafields for ${handle}`,
          );
          logEntry += `  ✅ Upserted ${batchMetafields.length} metafields\n`;
        }
      } catch (err) {
        console.error('❌ Exception in batch upsert:', err);
        logEntry += `  ❌ Exception in batch upsert: ${err.message}\n`;
      }
      // Append the log entry to the log file
      try {
        fs.appendFileSync(LOG_FILE, logEntry, 'utf-8');
      } catch (fsErr) {
        console.error('❌ Failed to write to log file:', fsErr);
      }
    }
  }
})();
