/*
TODO:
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
  '100-days-of-sewing-diy-kit',
  '2025-symposium-book-list',
  '4b-soft-eraser',
  '5x5-swatch-bundles',
  'a-1027-collection-wrap-dress',
  'a-line-dress-pattern',
  'abstract-and-polka-dot-painted-fabric',
  'abstract-painted-fabric',
  'abstract-painted-fabric-2-yard-cut',
  'abstract-placement-stencil',
  'abstract-polka-dot-top-kit',
  'ac-collection-fall-2025',
  'ac-custom-order',
  'ac-spring-2025-collection',
  'adler-coat',
  'adrienne-pant',
  'agate-jacket',
  'alabama-stitch-book-natalie-chanin',
  'alabama-studio-sewing-patterns',
  'albuquerque-los-poblanos-creative-retreat',
  'alessi-tee',
  'alessi-tee-archive',
  'annas-garden-corset',
  'annas-garden-painted-fabric',
  'annas-garden-poncho-kit',
  'annas-garden-relief-stencil',
  'annas-garden-swatch-kit',
  'ansel-tee',
  'apollo-skirt',
  'archive-broken-lines-turner-skirt',
  'archive-wylie-dress',
  'art-deco-inspired-aurora-stencil',
  'artisan-designed-reclaimed-down-bandana-black',
  'artisan-designed-reclaimed-down-long-scarf',
  'ashby-top',
  'ashley-cardigan-2',
  'assorted-hand-sewing-needles',
  'assorted-size-stainless-steel-snaps',
  'astrid-dress',
  'atlas-jacket',
  'b-b-plate-in-store-pickup-only',
  'baby-hat-blanket-bib-bunny-pattern',
  'bandana',
  'barnes-dinnerware-set',
  'bead-mix',
  'beads-and-sequins',
  'beauty-everyday',
  'bellamy-jacket',
  'bellis-multi-color-painted-fabric',
  'bellis-painted-fabric',
  'bellis-painted-fabric-2-yard-cut',
  'bellis-stencil',
  'bennett-top',
  'beret',
  'betsy-blazer',
  'birmingham-meet-greet-with-natalie-chanin-basic-may-29-2025',
  'birmingham-trunk-show-basic-may-2025',
  'birmingham-zero-waste-tea-towel-workshop-basic-may-30-2025',
  'bloomers-classic-jacket',
  'blue-reclaimed-down-bandana',
  'bold-dress',
  'bold-tee',
  'botanical-fern-stencil-artwork',
  'bourton-trench',
  'bradford-skirt',
  'bradford-skirt-copy',
  'brighton-dress',
  'brooklyn-skirt',
  'button-craft-thread',
  'button-craft-thread-nine-color-sampler',
  'caldwell-skirt',
  'camellia-etched-dinner-plate-in-store-pickup-only',
  'canopy-fractal-top-sample',
  'canopy-scarf-sample',
  'canopy-stencil',
  'canopy-swing-skirt-sample',
  'canvas-kit-bag',
  'canvas-pocket-pin-cushion-scissor-holder',
  'carlson-jacket',
  'cereal-bowl-in-store-pickup-only-copy',
  'charlie-dress',
  'chelsea-skirt',
  'cielo-coat',
  'classic-coat-kit',
  'classic-jacket-kit-1',
  'classic-unisex-t-shirt-pattern',
  'clover-tailors-garment-chalk',
  'colorblock-dinner-napkins',
  'colorblock-tea-towels',
  'copy-of-alabama-chanin-collection-abstract-suns-navy-peacoat',
  'copy-of-bitter-southerner-magazine-issue-no-3',
  'copy-of-juice-fresh-juice-happy-good-morning',
  'copy-of-soda-sprite',
  'copy-of-swing-skirt-kit',
  'copy-of-the-essential-rib-dress-long-sleeve-1',
  'copy-of-z-sold-15035-small-magdalena-betsy-blazer',
  'core-club',
  'corset-kit',
  'corset-pattern',
  'cotton-cocktail-napkins',
  'cotton-six-strand-embroidery-floss',
  'coupe-salad-plate-in-store-pickup-only',
  'coupe-serving-platter',
  'cozy-waffle-wrap',
  'crop-pant-kit',
  'curatorial-conversations-cultural-representation-and-the-smithsonian-folklife-festival',
  'curved-variegated-stripe-stencil-artwork',
  'custom-collection-item',
  'custom-giving',
  'custom-mixed-textile-airbrush-paint',
  'cyrano-dress',
  'daisy-design-mylar-stencil',
  'daisy-frances-tunic-kit',
  'dana-thomas-fashionopolis-book',
  'deep-serving-bowl-in-store-pickup-only',
  'dinner-plate-in-store-pickup-only',
  'dominique-dress',
  'dorian-tee',
  'easy-a-line-swing-skirt-pattern',
  'echo-etched-b-b-plate-in-opaque-white',
  'echo-etched-bread-butter-plate',
  'echo-etched-deep-serving-bowl',
  'echo-etched-dinner-plate-in-store-pickup-only',
  'echo-etched-dinner-plate-indigo',
  'echo-etched-salad-plate',
  'echo-etched-salad-plate-in-store-pickup-only',
  'echo-etched-shallow-salad-bowl',
  'elio-dress',
  'elliott-dress',
  'embroidery-floss-bundle',
  'embroidery-threads-and-stories-from-alabama-chanin-and-the-school-of-making',
  'embry-coat',
  'emilia-skirt',
  'essential-rib-dress-1',
  'essential-rib-dress-short-sleeve',
  'essential-rib-turtleneck',
  'ezra-coat-pattern',
  'ezra-jacket-kit-blazer',
  'facets-classic-coat',
  'facets-gore-skirt-sample',
  'fall-2024-collection-samples',
  'fern-panel-tunic-diy-sewing-kit',
  'fibershed',
  'fibershed-a-growing-movement',
  'fibershed-growing-a-movement-of-farmers-fashion-activists-and-makers-for-a-new-textile-economy',
  'finch-coat',
  'firenze-top',
  'fit-flare-factory-dress-pattern',
  'flannel-tote',
  'floral-annas-garden-reusable-stencil',
  'floral-magdalena-reusable-stencil',
  'flowy-alabama-sweater-top-pattern',
  'fold-over-elastic-ribbon',
  'fractal-panel-dress-top-pattern',
  'fractal-top-bundle',
  'frances-dress-pattern',
  'full-wrap-skirt-variation-pattern',
  'galway-trench',
  'general-operating-fund',
  'gennaro-top',
  'geometric-shapes-abstract-mylar-stencil',
  'georgi-peacoat',
  'german-stainless-steel-embroidery-scissors',
  'gift-certificate',
  'gold-handled-embroidery-scissors',
  'gramercy-tee',
  'hand-sewn-waffle-crew',
  'hand-sewn-waffle-sweatshirt',
  'hand-woven-potholder',
  'hayes-cardigan',
  'heath-13-inch-rim-serving-bowls',
  'heath-ceramics-camellia-etched-dinner-plate',
  'heath-ceramics-large-mug',
  'heath-rim-serving-platter',
  'hester-top',
  'holland-long-dress',
  'hollis-skirt',
  'home-base-artisan-designed-reclaimed-down-bandana',
  'home-base-artisan-designed-reclaimed-down-scarf-black',
  'home-base-ashley-cardigan',
  'home-base-car-coat',
  'home-base-chelsea-skirt',
  'home-base-cocktail-napkins',
  'home-base-jasmine-tunic',
  'home-base-measuring-tools',
  'home-base-noto-canvas-bag',
  'home-base-sleeveless-zero-waste-waffle-sweatshirt',
  'home-base-the-slip-dress',
  'i-am-from-here-stories-and-recipes-from-a-southern-chef',
  'in-stock-artisan-designed-reclaimed-down-bandana',
  'in-stock-bold-dress',
  'in-stock-bold-tee',
  'in-stock-cereal-bowl',
  'in-stock-cotton-jersey-napkins',
  'in-stock-cotton-jersey-scarf',
  'in-stock-dorian-tee',
  'in-stock-featherweight-bold-tee',
  'in-stock-flannel-tote',
  'in-stock-jordan-tee',
  'in-stock-pin-cushion',
  'in-stock-pocket-pin-cushion',
  'in-stock-tea-towels',
  'in-stock-the-journal-kit',
  'in-stock-turner-skirt',
  'in-stock-turtleneck',
  'in-stock-waffle-sweatshirt',
  'in-stock-waffle-vest',
  'indigo-adina-skirt',
  'indigo-trench-1',
  'indigo-waffle-crew-tunic',
  'indigo-waffle-crewneck',
  'ingmar-vest',
  'interwoven-stories',
  'inventory-sale-28-magdalena-swing-skirt',
  'inventory-sale-alabama-studio-sewing-design',
  'inventory-sale-alabama-studio-sewing-patterns',
  'inventory-sale-annas-garden-keyhole-tunic',
  'inventory-sale-annas-garden-long-skirt-black',
  'inventory-sale-annas-garden-long-skirt-peacock',
  'inventory-sale-annas-garden-maggie-tunic',
  'inventory-sale-annas-garden-swing-skirt',
  'inventory-sale-bird-on-a-branch-swing-skirt',
  'inventory-sale-bloomers-babydoll-corset',
  'inventory-sale-bloomers-swing-skirt',
  'inventory-sale-bloomers-swing-skirt-dove',
  'inventory-sale-color-block-a-line-dress',
  'inventory-sale-daisy-slim-scarf-sample',
  'inventory-sale-december-swatch-of-the-month',
  'inventory-sale-embroidery-book',
  'inventory-sale-feathers-not-a-bird-poncho',
  'inventory-sale-magdalena-a-line-dress',
  'inventory-sale-magdalena-mid-length-skirt',
  'inventory-sale-magdalena-poncho',
  'inventory-sale-magdalena-swing-skirt',
  'inventory-sale-magdalena-swing-skirt-blue',
  'inventory-sale-maggies-dream-keyhole-tunic-plum',
  'inventory-sale-marie-swing-skirt',
  'inventory-sale-new-leaves-a-line-dress',
  'inventory-sale-new-leaves-long-skirt',
  'inventory-sale-november-swatch-of-the-month',
  'inventory-sale-october-swatch-of-the-month',
  'inventory-sale-placement-magdalena-baby-blanket',
  'inventory-sale-placement-magdalena-poncho',
  'inventory-sale-placement-magdalena-unisex-shirt',
  'inventory-sale-ridley-jacket',
  'inventory-sale-seneca-skirt',
  'inventory-sale-sora-top',
  'inventory-sale-spencer-tunic',
  'inventory-sale-swatch-of-the-month-2024',
  'inventory-sale-variegated-stripe-frances-dress',
  'ira-tunic',
  'irene-dress-4',
  'jogger',
  'journal-cover-kit',
  'journal-cover-kit-1',
  'julian-bandana',
  'jumpsuit-bundle',
  'keyhole-dress-kit',
  'kiko-dress',
  'kinsey-dress',
  'lance-9-classic-plastic-french-curve',
  'large-bird-paradise-mylar-stencil',
  'large-daisy-stencil',
  'lark-top',
  'leaf-repeat-mylar-stencil',
  'leighton-skirt-painted',
  'lelia-dinnerware-set',
  'lennox-trench',
  'levin-top',
  'lewes-coat',
  'lewes-coat-arne',
  'lightweight-organic-cotton-jersey-fabric',
  'limited-edition-ruby-a-line-dress-kit',
  'limited-edition-ruby-ezra-coat-kit',
  'limited-edition-ruby-fabric',
  'limited-edition-ruby-poncho-kit',
  'limited-edition-ruby-swing-skirt-kit',
  'limited-edition-tony-modified-car-jacket-kit',
  'limited-edition-verdant-fabric',
  'lotus-skirt',
  'love-tee',
  'lyric-cardigan',
  'made-in-the-usa-organic-canvas-pin-cushion',
  'maeve-tunic-1',
  'magdalena-corset',
  'magdalena-placement-poncho-sample',
  'maggie-apron-dress-pattern',
  'maggies-dream-cropped-car-jacket',
  'magnolia-dinnerware-set',
  'maker-live',
  'mareo-tee',
  'marie-painted-fabric',
  'measuring-tape',
  'medium-weight-cotton-jersey',
  'mid-length-skirt-sample',
  'milos-jacket',
  'modified-car-jacket-bundle',
  'moleskin-journal',
  'monthly-swatch-of-the-month-invoice',
  'morrow-coat',
  'mountain-valley-sparkling-water-large-1-pint',
  'mountain-valley-still-water-large-1-pint',
  'mylar-1-yard',
  'mylar-sheet-17x23',
  'mylar-sheet-8-5-x-11',
  'natalie-chanin-alabama-studio-sewing-design',
  'new-leaves-mylar-stencil',
  'oakspring-bias-skirt',
  'ollie-top-fabric-bundle',
  'ollie-top-kit',
  'oral-histories',
  'oren-tee',
  'organic-cotton-dinner-napkins',
  'organic-cotton-fabric-scrap-bundles',
  'organic-cotton-jersey-scrap-bag',
  'organic-cotton-sample-swatches',
  'organic-cotton-swatches',
  'organic-cotton-tea-towels',
  'osmin-dress',
  'oversized-boxy-car-coat-pattern',
  'painted-keyhole-tunic',
  'painted-long-skirt',
  'painted-pencil-skirt',
  'panel-tank-dress-pattern',
  'paris-scad-workshop',
  'patterned-canvas-apron',
  'peacoat-mwj',
  'pernille-cardigan',
  'placement-abbies-flower-scarf-sample',
  'plastic-airbrush-paint-jar-airbrush-tool',
  'points-of-departure',
  'poncho-kit',
  'project-threadways-2025-symposium',
  'project-threadways-symposia',
  'proud-south',
  'quinn-bandana',
  'rael-tunic',
  'rainer-skirt',
  'reclaimed-down-convertible-hat-and-bag',
  'recycled-paper-header-for-fabric-swatch',
  'reese-skirt',
  'relaxed-drawstring-pant-skirt-pattern',
  'rene-corset',
  'repeating-polka-dot-stencil',
  'repeating-victorian-pattern-mylar-stencil',
  'rhodes-top',
  'rose-keyhole-tunic-kit',
  'rose-square-top-kit',
  'rose-stencil',
  'rose-swing-skirt-kit',
  'rose-wrap-cardigan-kit',
  'rosen-dress',
  'rumi-top',
  'salad-plate-in-store-pickup-only',
  'salt-pepper-in-store-pickup-only',
  'salt-pepper-shaker-set',
  'sami-top',
  'sample-sale-abstract-24-swing-skirt-kit',
  'sample-sale-alessi-tee',
  'sample-sale-alex-top',
  'sample-sale-annas-garden-poncho-kit',
  'sample-sale-annas-garden-slim-scarf-kit',
  'sample-sale-august-tank',
  'sample-sale-aurora-wrap-dress-sample',
  'sample-sale-basic-swing-skirt-kit',
  'sample-sale-betsy-blazer',
  'sample-sale-bird-on-a-branch-t-shirt-top-sample',
  'sample-sale-brighton-dress',
  'sample-sale-bryn-tank',
  'sample-sale-camden-jacket-indigo',
  'sample-sale-canopy-placement-poncho-sample',
  'sample-sale-cary-skirt',
  'sample-sale-climbing-daisy-factory-dress-sample',
  'sample-sale-conner-skirt',
  'sample-sale-custom-bloomers-placement-scarf-kit',
  'sample-sale-custom-kristinas-rose-cropped-car-jacket-kit',
  'sample-sale-custom-rose-wrap-cardigan-kit',
  'sample-sale-drew-skirt',
  'sample-sale-ellis-short',
  'sample-sale-facets-tank-dress-sample',
  'sample-sale-frances-tee',
  'sample-sale-greer-top',
  'sample-sale-hale-trench',
  'sample-sale-haven-top',
  'sample-sale-indigo-bailey-dress',
  'sample-sale-indigo-cynthia-dress',
  'sample-sale-indigo-elle-skirt',
  'sample-sale-indigo-ridley-jacket',
  'sample-sale-irvine-tank',
  'sample-sale-jasper-tank',
  'sample-sale-kristinas-rose-cropped-car-jacket-sample',
  'sample-sale-leighton-skirt',
  'sample-sale-lilith-tunic',
  'sample-sale-magdalena-poncho-sample',
  'sample-sale-magdalena-poncho-sample-ballet',
  'sample-sale-mercer-tank',
  'sample-sale-meridian-tank',
  'sample-sale-merritt-top',
  'sample-sale-oren-tee',
  'sample-sale-painted-frances-tee-sample',
  'sample-sale-porter-tote',
  'sample-sale-provence-tank',
  'sample-sale-quinn-bandana',
  'sample-sale-ravenna-top',
  'sample-sale-rene-corset',
  'sample-sale-rib-crew-dress',
  'sample-sale-rio-skirt',
  'sample-sale-rose-custom-22-swing-skirt-kit',
  'sample-sale-rose-custom-24-swing-skirt-kit',
  'sample-sale-rose-placement-swing-skirt-sample',
  'sample-sale-sawyer-short',
  'sample-sale-scottie-cape',
  'sample-sale-spencer-tunic',
  'sample-sale-sutton-coat',
  'sample-sale-tartan-cropped-car-jacket-sample',
  'sample-sale-tenby-dress',
  'sample-sale-vale-tee',
  'sample-sale-viola-tee',
  'sample-sale-zero-waste-rose-swing-skirt-kit',
  'sample-sale-zero-waste-waffle-skirt',
  'sample-swatch-bundle',
  'sample-swatch-kit-1',
  'santa-fe-international-folk-art-market',
  'scarf',
  'scarf-kit',
  'schaeffer-jacket-indigo-fur',
  'seed-stitch-etched-salad-plate',
  'seed-stitch-salad-plate-in-store-pickup-only',
  'shirt-dress-bundle',
  'shirt-fabric-bundle-embroidery-floss-sewing-project',
  'silas-top',
  'sleeveless-waffle-crew',
  'sleeveless-zero-waste-waffle-sweatshirt',
  'slim-scarf-kit',
  'small-cotton-jersey-fabric-swatches',
  'snap-front-walking-cape-pattern',
  'soda-diet-coke',
  'soda-sprite',
  'soleil-top',
  'solid-car-coat-kit-bundle',
  'somerset-skirt',
  'southern-cultures-the-future-of-textiles',
  'spring-collection-sample-2024',
  'square-top-kit',
  'square-top-kit-sale',
  'star-8-stencil',
  'starter-poncho-kit-2',
  'stay-connected',
  'stella-dress',
  'stripe-scarf-kit',
  'stripe-t-shirt-top-kit',
  'striped-frances-t-shirt-dress-diy-kit',
  'striped-swing-skirt-diy-kit',
  'studio-bundle',
  'studio-sale',
  'summer-collection-2024',
  'sutton-coat',
  'swing-skirt-kit',
  'symposium-hat-workshop',
  't-shirt-top-kit',
  'teal-reclaimed-down-wrap',
  'tessellation-crop-pant-kit',
  'tessellation-painted-fabric',
  'tessellation-painted-fabric-2-yard-cut',
  'tessellation-stencil',
  'the-annas-garden-long-skirt-kit',
  'the-artisans-guild',
  'the-asymmetrical-trench-pattern',
  'the-corset',
  'the-embroidery-bundle',
  'the-essential-rib-skirt',
  'the-factory-blend-fairtrade-roasted-coffee',
  'the-freedom-quilting-bee-folk-art-and-the-civil-rights-movement',
  'the-geometry-of-hand-sewing-natalie-chanin',
  'the-gift-of-making',
  'the-heritage-society',
  'the-jumpsuit-pattern-shirt-dress-pant',
  'the-maggies-dream-frances-dress',
  'the-makers-circle',
  'the-margot-tee',
  'the-peacoat-bundle',
  'the-pencil-skirt-pattern',
  'the-pocket-sweatshirt-1',
  'the-pockets-pattern',
  'the-poncho-kit',
  'the-raglan-top',
  'the-school-of-making-club-one-year-unlimited-membership',
  'the-school-of-making-custom-k',
  'the-school-of-making-custom-kit',
  'the-school-of-making-label',
  'the-school-of-making-organic-cotton-jersey-fabric',
  'the-shoals-private-workshops-the-factory',
  'the-shoals-project-threadways-symposium-2024',
  'the-starter-poncho-kit',
  'the-striped-poncho-kit',
  'the-towel-bundle',
  'the-trench-bundle',
  'the-vitae-wrap-top',
  'the-waffle-sweatshirt',
  'the-women-who-revolutionized-fashion',
  'theo-dress',
  'three-day-sewing-workshop',
  'three-day-workshop-florence-alabama',
  'three-day-workshop-july',
  'tony-maggie-top-kit',
  'tony-painted-fabric',
  'tony-stencil',
  'tsom-custom-diy-kit',
  'tsom-custom-kit',
  'tsom-store-kit-samples',
  'turner-skirt',
  'turner-skirt-copy-1',
  'upcoming-events-partnerships',
  'variegated-cotton-embroidery-floss',
  'variegated-stripe-stencil',
  'vegetable-bowl-in-store-pickup-only',
  'verdant-color-palette-bundle',
  'vintners-daughter-active-botanical-serum',
  'vintners-daughter-active-renewal-cleanser',
  'vintners-daughter-active-treatment-essence',
  'viola-tee',
  'waffle-bath-towel',
  'waffle-crew-tunic',
  'waffle-crewneck',
  'waffle-hand-towel-1',
  'waffle-scarf-with-tie',
  'waffle-vest',
  'what-artists-wear',
  'white-glass-head-straight-pins-for-sewing',
  'wine',
  'womens-fitted-t-shirt-top-pattern',
  'workshop-final-payment',
  'workshop-scholarships',
  'wrap-dress-bundle',
  'wrap-top-dress-pattern',
  'wylie-dress',
  'wynn-corset',
  'zero-waste-tied-waffle-scarf',
  'zero-waste-waffle-crew',
  'zero-waste-waffle-crew-tunic',
  'zero-waste-waffle-sweatshirt',
  'zero-waste-waffle-vest',
  'zero-waste-waffle-wrap-cardigan',
  'zeta-pant',
  'zkano-socks',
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
        // Handle alternate_image_collections: support JSON array, pipe- or comma-separated handles
        let handles;
        try {
          const parsed = JSON.parse(mf.value);
          handles = Array.isArray(parsed) ? parsed : [];
        } catch {
          handles = mf.value
            .split(/[\|,;\s]+/)
            .map((h) => h.trim())
            .filter(Boolean);
        }
        console.log('Parsed alternate_image_collections handles:', handles);
        const colGIDs = [];
        for (const h of handles) {
          const gid = h.startsWith('gid://') ? h : await getCollectionGID(h);
          if (gid) {
            colGIDs.push(gid);
          } else {
            console.error('❌ Collection not found for value:', h);
          }
        }
        console.log('Resolved collection GIDs:', colGIDs);
        if (colGIDs.length) {
          for (const colGID of colGIDs) {
            // Fetch existing alternate_product_layout metafield for the collection
            const collQuery = `
              query {
                node(id: "${colGID}") {
                  ... on Collection {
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
                }
              }`;
            const collResp = await axios.post(
              `https://${SHOP}/admin/api/2024-04/graphql.json`,
              {query: collQuery},
              {
                headers: {
                  'X-Shopify-Access-Token': TOKEN,
                  'Content-Type': 'application/json',
                },
              },
            );
            const collMFs = collResp.data.data.node.metafields.edges.map(
              (e) => e.node,
            );
            const altMF = collMFs.find(
              (m) =>
                m.namespace === 'custom' &&
                m.key === 'alternate_product_layout',
            );
            const existingList =
              altMF && altMF.value ? JSON.parse(altMF.value) : [];
            // Merge and dedupe: preserve existing, add new if missing
            const newList = Array.from(new Set([...existingList, product.id]));
            if (newList.length > existingList.length) {
              // Upsert only when there are new items to add
              const resCollUp = await upsertMetafield(
                colGID,
                'custom',
                'alternate_product_layout',
                JSON.stringify(newList),
                'list.product_reference',
              );
              if (resCollUp.userErrors && resCollUp.userErrors.length) {
                console.error(
                  '❌ Error upserting alternate_product_layout for collection',
                  colGID,
                  resCollUp.userErrors,
                );
              } else {
                console.log(
                  '✅ Extended alternate_product_layout for collection',
                  colGID,
                  newList,
                );
              }
            } else {
              console.log(
                'ℹ️ No new products to add for collection',
                colGID,
                existingList,
              );
            }
          }
        }
      }
    }
  }
})();
