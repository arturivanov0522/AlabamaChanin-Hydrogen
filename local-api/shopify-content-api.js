require('dotenv').config();

const axios = require('axios');

// pull from environment
const SHOP = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_TOKEN;

console.log(`Starting Shopify metaobject import script for store: ${SHOP}`);

const slides = [
  // {
  //   image:
  //     'shopify://shop_images/the-school-of-making--fabric-swatch--tony--double-outside-reverse--navy-ballet-natural--vert.jpg',
  //   name: 'DESIGN INSPIRATION',
  //   link: 'https://alabamachanin.com/collections/books',
  // },
  // {
  //   image:
  //     'shopify://shop_images/the-school-of-making--bundle--studio-bundle--fabric-stack--navy-peacock-sand-natural-plum.jpg',
  //   name: 'ORGANIC FABRIC',
  //   link: 'https://alabamachanin.com/collections/the-school-of-making/fabric',
  // },
  {
    image:
      'shopify://shop_images/the-school-of-making--classic-coat--tony--tonal--kit-contents--navy-navy_3f16f1ab-87e2-4985-83e7-d2bf8656bad0.jpg',
    name: 'THE CLUB',
    link: 'https://the-school-of-making.mn.co/landing',
  },
  {
    image:
      'shopify://shop_images/the-school-of-making--car-coat--abstract--tonal--navy-navy.jpg',
    name: 'OPEN SOURCE PATTERNS',
    link: 'https://alabamachanin.com/collections/patterns',
  },
  {
    image: 'shopify://shop_images/the-school-of-making--stencil--framed.jpg',
    name: 'STENCILS',
    link: 'https://alabamachanin.com/collections/the-school-of-making/stencils',
  },
  {
    image:
      'shopify://shop_images/the-school-of-making--notion--styled--floss--thread--beads--assorted-notions--stock-photography.jpg',
    name: 'TOOLS AND NOTIONS',
    link: 'https://alabamachanin.com/collections/the-school-of-making/maker-supplies',
  },
];

slides.forEach(async (slide) => {
  console.log(`\n🟢 Processing slide: ${slide.name}`);

  // Build JSON AST for rich-text in Shopify’s triple-quoted format
  // const ast = {
  //   type: 'root',
  //   children: [
  //     {
  //       type: 'heading',
  //       level: 3,
  //       children: [{type: 'text', value: slide.slide_headline}],
  //     },
  //     {
  //       type: 'paragraph',
  //       children: [
  //         {type: 'text', value: slide.slide_text.replace(/<[^>]+>/g, '')},
  //       ],
  //     },
  //     {
  //       type: 'paragraph',
  //       children: [
  //         {
  //           type: 'link',
  //           url: slide.slide_link,
  //           children: [{type: 'text', value: slide.slide_linktext}],
  //         },
  //       ],
  //     },
  //   ],
  // };
  // const astJson = JSON.stringify(ast);
  // // example:
  // {
  //   key: "text",
  //   value: """${astJson}"""
  // }

  // Prepare field values
  const titleFormatted = slide.name
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  const titleVal = JSON.stringify(titleFormatted);
  const linkVal = JSON.stringify(slide.link);

  const mutation = `
    mutation {
      metaobjectCreate(
        metaobject: {
          type: "grid_simple_item",
          fields: [
            { key: "title", value: ${titleVal} },
            { key: "url", value: ${linkVal} },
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

  console.log('🔷 GraphQL mutation:', mutation);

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
    console.log(
      '✅ Metaobject created:',
      JSON.stringify(response.data, null, 2),
    );

    // Immediately publish the new metaobject (set status to ACTIVE)
    const createdId = response.data.data.metaobjectCreate.metaobject.id;
    if (createdId) {
      const publishMutation = `
        mutation {
          metaobjectUpdate(
            id: "${createdId}",
            metaobject: { capabilities: { publishable: { status: ACTIVE } } }
          ) {
            metaobject {
              capabilities {
                publishable {
                  status
                }
              }
            }
            userErrors {
              field
              message
            }
          }
        }`;
      console.log('🔷 Publish mutation:', publishMutation);
      try {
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
        console.log(
          '✅ Metaobject published:',
          JSON.stringify(publishResp.data, null, 2),
        );
      } catch (pubErr) {
        console.error(
          '❌ Error publishing metaobject',
          createdId,
          pubErr.response ? pubErr.response.data : pubErr.message,
        );
      }
    }
  } catch (error) {
    if (error.response) {
      console.error(
        '❌ API error for slide',
        slide.slide_headline,
        error.response.status,
        error.response.data,
      );
    } else {
      console.error(
        '❌ Network or other error for slide',
        slide.slide_headline,
        error.message,
      );
    }
  }
});
