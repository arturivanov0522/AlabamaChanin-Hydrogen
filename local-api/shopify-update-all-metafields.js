/*
// TODO:
✅ - alt collections
  - materials products
 - materials collection
 - related products
 - related collection
 - content carousel to simple grid (content carouse items and title)
 - feature images and content
 
custom_fields.material_products -> custom.material_products
custom_fields.material_products_collection -> custom.material_products_collection

custom_fields.related_products -> custom.related_products
custom_fields.related_products_collection -> custom.related_products_collection
*/

require('dotenv').config();
const axios = require('axios');
const {parse} = require('node-html-parser');

const SHOP = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_TOKEN;
const ITEMS_FILE = process.argv[3] || './items.json';

// List of Shopify product handles to process
const productHandles = [
  'test-zero-waste-waffle-crew-tunic',
  // add additional handles here
];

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

async function updateMetafield(id, value) {
  const mutation = `
    mutation {
      metafieldUpdate(input: { id: "${id}", value: "${value}" }) {
        metafield { id value }
        userErrors { field message }
      }
    }`;
  try {
    const response = await axios.post(
      `https://${SHOP}/admin/api/2024-04/graphql.json`,
      {query: mutation},
      {
        headers: {
          'X-Shopify-Access-Token': TOKEN,
          'Content-Type': 'application/json',
        },
      },
    );
    // Handle GraphQL-level errors
    if (response.data.errors) {
      console.error(
        '❌ GraphQL errors updating metafield:',
        response.data.errors,
      );
      return {userErrors: [], errors: response.data.errors};
    }
    // Ensure the expected data is present
    const update = response.data.data && response.data.data.metafieldUpdate;
    if (!update) {
      console.error(
        '❌ Unexpected response for metafieldUpdate:',
        response.data,
      );
      return {
        userErrors: [],
        errors: [{message: 'No metafieldUpdate in response'}],
      };
    }
    return update;
  } catch (err) {
    // Catch network or Axios-level errors
    console.error(
      '❌ Exception in updateMetafield:',
      err.response ? err.response.data : err.message,
    );
    return {userErrors: [], errors: [err.message || err]};
  }
}

// Upsert (create or update) a product metafield by ownerId, namespace, key, value, and type
async function upsertMetafield(
  ownerId,
  namespace,
  key,
  value,
  fieldType = 'single_line_text_field',
) {
  const mutation = `
    mutation {
      metafieldsSet(metafields: [
        {
          ownerId: "${ownerId}",
          namespace: "${namespace}",
          key: "${key}",
          type: "${fieldType}",
          value: """${value}"""
        }
      ]) {
        metafields { id value }
        userErrors { field message }
      }
    }`;
  try {
    const response = await axios.post(
      `https://${SHOP}/admin/api/2024-04/graphql.json`,
      {query: mutation},
      {
        headers: {
          'X-Shopify-Access-Token': TOKEN,
          'Content-Type': 'application/json',
        },
      },
    );
    if (response.data.errors) {
      console.error(
        '❌ GraphQL errors upserting metafield:',
        response.data.errors,
      );
      return {userErrors: [], errors: response.data.errors};
    }
    const upsert = response.data.data && response.data.data.metafieldsSet;
    if (!upsert) {
      console.error('❌ Unexpected response for metafieldsSet:', response.data);
      return {
        userErrors: [],
        errors: [{message: 'No metafieldsSet in response'}],
      };
    }
    return upsert;
  } catch (err) {
    console.error(
      '❌ Exception in upsertMetafield:',
      err.response ? err.response.data : err.message,
    );
    return {userErrors: [], errors: [err.message || err]};
  }
}

(async () => {
  console.log(
    `Starting Shopify product metafield transform for handles: ${productHandles.join(', ')}`,
  );

  for (const handle of productHandles) {
    console.log(`\n🟢 Processing product handle: ${handle}`);
    const product = await getProductByHandle(handle);
    if (!product) {
      console.error(`❌ Product with handle "${handle}" not found`);
      continue;
    }
    const metafields = product.metafields.edges.map((e) => e.node);

    for (const mf of metafields) {
      // Handle alternate_image_collections
      if (
        mf.namespace === 'custom_fields' &&
        mf.key === 'alternate_image_collections'
      ) {
        // Handle alternate_image_collections: support pipe-separated handles
        const handles = mf.value
          .split('|')
          .map((h) => h.trim())
          .filter(Boolean);
        const colGIDs = [];
        for (const h of handles) {
          const gid = h.startsWith('gid://') ? h : await getCollectionGID(h);
          if (gid) {
            colGIDs.push(gid);
          } else {
            console.error('❌ Collection not found for value:', h);
          }
        }
        if (colGIDs.length) {
          try {
            const resUp = await upsertMetafield(
              product.id,
              'custom',
              'collections_alt_layout',
              JSON.stringify(colGIDs),
              'list.collection_reference',
            );
            if (resUp.userErrors && resUp.userErrors.length) {
              console.error(
                '❌ Error upserting collections_alt_layout',
                resUp.userErrors,
              );
            } else {
              console.log('✅ Upserted collections_alt_layout to', colGIDs);
            }
          } catch (err) {
            console.error('❌ Exception updating collections_alt_layout', err);
          }
        }
      }
      // Handle related_products_collection
      else if (
        mf.namespace === 'custom_fields' &&
        mf.key === 'related_products_collection'
      ) {
        // Determine GID: if value is already a GID, use it; otherwise fetch by handle
        let matGID;
        if (mf.value.startsWith('gid://')) {
          matGID = mf.value;
        } else {
          matGID = await getCollectionGID(mf.value);
        }
        if (matGID) {
          try {
            // Upsert into custom.materials_collection
            const resUpMat = await upsertMetafield(
              product.id,
              'custom',
              'related_products_collection',
              matGID,
              'collection_reference',
            );
            if (resUpMat.userErrors.length) {
              console.error(
                '❌ Error upserting related_products_collection',
                resUpMat.userErrors,
              );
            } else {
              console.log('✅ Upserted related_products_collection to', matGID);
            }
          } catch (err) {
            console.error(
              '❌ Exception updating related_products_collection',
              err,
            );
          }
        } else {
          console.error('❌ Collection not found for value:', mf.value);
        }
      }
      // Handle material_products_collection
      else if (
        mf.namespace === 'custom_fields' &&
        mf.key === 'material_products_collection'
      ) {
        // Determine GID: if value is already a GID, use it; otherwise fetch by handle
        let matGID;
        if (mf.value.startsWith('gid://')) {
          matGID = mf.value;
        } else {
          matGID = await getCollectionGID(mf.value);
        }
        if (matGID) {
          try {
            // Upsert into custom.materials_collection
            const resUpMat = await upsertMetafield(
              product.id,
              'custom',
              'material_products_collection',
              matGID,
              'collection_reference',
            );
            if (resUpMat.userErrors.length) {
              console.error(
                '❌ Error upserting material_products_collection',
                resUpMat.userErrors,
              );
            } else {
              console.log(
                '✅ Upserted material_products_collection to',
                matGID,
              );
            }
          } catch (err) {
            console.error(
              '❌ Exception updating material_products_collection',
              err,
            );
          }
        } else {
          console.error('❌ Collection not found for value:', mf.value);
        }
      }
    }
  }
})();
