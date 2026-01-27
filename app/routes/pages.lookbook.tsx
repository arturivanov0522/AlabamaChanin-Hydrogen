import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from 'react-router';
import {LOOKBOOK_PAGE_QUERY} from '~/graphql/PageQueries';
import type {MetaobjectNode, MediaImage} from '~/types/index';

export const meta: MetaFunction = ({data}) => {
  const title = data?.page?.title ?? '';
  return [{title: `Alabama Chanin | ${title}`}];
};

export type PageLoaderData = {
  page: {
    id: string;
    title: string;
    body: string;
    metafield?: {
      references: {
        nodes: MetaobjectNode[];
      };
    } | null;
  };
};

type LookbookImage = {
  url: string;
  altText: string | null;
  width: number;
  height: number;
};

type LookbookSection = {
  id: string;
  type: string;
  handle: string;
  images: LookbookImage[];
  mirrored: boolean;
  altLayout: boolean;
};

function parseLookbookSection(node: MetaobjectNode): LookbookSection {
  const images: LookbookImage[] = [];
  let mirrored = false;
  let altLayout = false;

  for (const field of node.fields || []) {
    if (field.key === 'images' && field.references?.nodes) {
      for (const ref of field.references.nodes) {
        if (ref.__typename === 'MediaImage') {
          const mediaImage = ref as MediaImage;
          images.push({
            url: mediaImage.image.url,
            altText: mediaImage.image.altText,
            width: mediaImage.image.width,
            height: mediaImage.image.height,
          });
        }
      }
    }
    if (field.key === 'mirrored') {
      mirrored = field.value === 'true';
    }
    if (field.key === 'alt_layout') {
      altLayout = field.value === 'true';
    }
  }

  return {
    id: node.id,
    type: node.type,
    handle: node.handle,
    images,
    mirrored,
    altLayout,
  };
}

const ROW_HEIGHT = 345; // Default row height in pixels (desktop)
const GAP = 12; // Gap between grid items

function LookbookLayout1({section}: {section: LookbookSection}) {
  const {images, mirrored} = section;

  if (images.length === 0) return null;

  // Pad images array to ensure we have 6 slots
  const img = (index: number) => images[index] || null;

  if (section.altLayout) {
    return (
        <div
          className="lookbook-grid-layout-1"
          style={{
            direction: mirrored ? 'rtl' : 'ltr',
          }}
        >
          {/* Image 1: Top-left - Embroidered Fabric Swatch (horizontal) */}
          <div
            className='paddingBottom'
            style={{
                gridColumn: '1 / 3',
                gridRow: '1 / 2',
                direction: 'ltr',
                overflow: 'hidden'
              }}
          >
            {img(0) && (
              <img
                  src={img(0)!.url}
                  alt={img(0)!.altText || ''}
                  style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                  }}
              />
            )}
          </div>
    
          <div
            className='paddingBottom'
            style={{
                gridColumn: '3 / 4',
                gridRow: '1 / 2',
                direction: 'ltr',
                overflow: 'hidden'
              }}
          >
            {img(1) && (
              <img
                  src={img(1)!.url}
                  alt={img(1)!.altText || ''}
                  style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                  }}
              />
            )}
          </div>
    
    
          {/* Image 2: Top-right tall (spans 2 rows) - Model in Trench Coat */}
          <div
            style={{
              gridColumn: '4 / 6',
              gridRow: '1 / 3',
              direction: 'ltr',
              overflow: 'hidden',
            }}
            >
            {img(2) && (
              <img
                src={img(2)!.url}
                alt={img(2)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 3: Middle-left large (spans rows 2-3) - Blurred Floral Textile */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '1 / 3',
              gridRow: '2 / 4',
              direction: 'ltr',
              overflow: 'hidden'
            }}
          >
            {img(3) && (
              <img
                src={img(3)!.url}
                alt={img(3)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 4: Middle-center small - Circular Pattern Textile */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '3 / 4',
              gridRow: '2 / 3',
              direction: 'ltr',
              overflow: 'hidden',
            }}
          >
              {img(4) && (
              <img
                src={img(4)!.url}
                alt={img(4)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 5: Bottom-center left - Woman with Raised Hands (spans only row 3) */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '4 / 6',
              gridRow: '3 / 4',
              direction: 'ltr',
              overflow: 'hidden',
            }}
          >
            {img(5) && (
              <img
                src={img(5)!.url}
                alt={img(5)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
        </div>
    );
  } else {
    return (
        <div
          className="lookbook-grid-layout-1"
          style={{
            direction: mirrored ? 'rtl' : 'ltr',
          }}
        >
          {/* Image 1: Top-left - Embroidered Fabric Swatch (horizontal) */}
          <div
            className='paddingBottom'
            style={{
                gridColumn: '1 / 3',
                gridRow: '1 / 2',
                direction: 'ltr',
                overflow: 'hidden'
              }}
          >
            {img(0) && (
              <img
                  src={img(0)!.url}
                  alt={img(0)!.altText || ''}
                  style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                  }}
              />
            )}
          </div>
    
    
          {/* Image 2: Top-right tall (spans 2 rows) - Model in Trench Coat */}
          <div
            style={{
              gridColumn: '4 / 6',
              gridRow: '1 / 3',
              direction: 'ltr',
              overflow: 'hidden',
            }}
            >
            {img(1) && (
              <img
                src={img(1)!.url}
                alt={img(1)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 3: Middle-left large (spans rows 2-3) - Blurred Floral Textile */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '1 / 3',
              gridRow: '2 / 4',
              direction: 'ltr',
              overflow: 'hidden'
            }}
          >
            {img(2) && (
              <img
                src={img(2)!.url}
                alt={img(2)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 4: Middle-center small - Circular Pattern Textile */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '3 / 4',
              gridRow: '2 / 3',
              direction: 'ltr',
              overflow: 'hidden',
            }}
          >
              {img(3) && (
              <img
                src={img(3)!.url}
                alt={img(3)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 5: Bottom-center left - Woman with Raised Hands (spans only row 3) */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '3 / 5',
              gridRow: '3 / 4',
              direction: 'ltr',
              overflow: 'hidden',
            }}
          >
            {img(4) && (
              <img
                src={img(4)!.url}
                alt={img(4)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
    
          {/* Image 6: Bottom-center right - Woman in Beige Outfit (spans only row 3) */}
          <div
            className="paddingTop"
            style={{
              gridColumn: '5 / 6',
              gridRow: '3 / 4',
              direction: 'ltr',
              overflow: 'hidden'
            }}
            >
            {img(5) && (
              <img
                src={img(5)!.url}
                alt={img(5)!.altText || ''}
                style={{
                  width: '100%',
                  height: `100%`,
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
        </div>
    );
  }
}

function LookbookLayout2({section}: {section: LookbookSection}) {
  const {images, mirrored} = section;

  if (images.length === 0) return null;

  // Pad images array to ensure we have 6 slots
  const img = (index: number) => images[index] || null;

  return (
    <div
      className="lookbook-grid-layout-2"
      style={{
        direction: mirrored ? 'rtl' : 'ltr'
      }}
    >
      {/* Image 1: Left - Embroidered Fabric Swatch */}
        <div
          className="paddingTop"
          style={{
            gridColumn: '1 / 3',
            direction: 'ltr',
            overflow: 'hidden',
          }}
          >
          {img(0) && (
            <img
              src={img(0)!.url}
              alt={img(0)!.altText || ''}
              style={{
                width: '100%',
                height: `100%`,
                objectFit: 'cover',
              }}
            />
          )}
        </div>

      {/* Image 2: Middle - Model in Trench Coat */}
        <div
          className="paddingTop"
          style={{
            gridColumn: '3 / 5',
            direction: 'ltr',
            overflow: 'hidden'
          }}
          >
          {img(1) && (
            <img
              src={img(1)!.url}
              alt={img(1)!.altText || ''}
              style={{
                width: '100%',
                height: `100%`,
                objectFit: 'cover',
              }}
            />
          )}
        </div>

      {/* Image 3: Right - Blurred Floral Textile */}
      <div
        className="paddingTop"
        style={{
          gridColumn: '5 / 6',
          direction: 'ltr',
          overflow: 'hidden'
        }}
        >
        {img(2) && (
          <img
            src={img(2)!.url}
            alt={img(2)!.altText || ''}
            style={{
              width: '100%',
              height: `100%`,
              objectFit: 'cover',
            }}
          />
        )}
      </div>
    </div>
  );
}




function LookbookSection({section}: {section: LookbookSection}) {
  if (section.type === 'lookbook_layout_1') {
    return <LookbookLayout1 section={section} />;
  }
  if (section.type === 'lookbook_layout_2') {
    return <LookbookLayout2 section={section} />;
  }

  // Fallback for unknown types
  return null;
}

export async function loader({
  context,
}: LoaderFunctionArgs): Promise<PageLoaderData> {
  const pageData = await context.storefront.query(LOOKBOOK_PAGE_QUERY(800), {
    variables: {
      handle: 'lookbook',
      country: context.storefront.i18n.country,
      language: context.storefront.i18n.language,
    },
  });
  const page = pageData.page;
  if (!page) throw new Response('Not Found', {status: 404});
  return {page};
}

export default function Page() {
  const {page} = useLoaderData<PageLoaderData>();
  const lookbookSections = (page.metafield?.references.nodes ?? []).map(
    parseLookbookSection,
  );

  console.log(lookbookSections);

  return (
    <div className="page lookbook-page">
            <style>{`
        .lookbook-grid-layout-1 {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: repeat(3, 345px);
          gap: 12px;
          max-width: 1200px;
          margin: 0 auto;
          margin-top: 12px;
        }

        .lookbook-grid-layout-2 {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: 345px;
          gap: 12px;
          max-width: 1200px;
          margin: 0 auto;
          margin-bottom: 20px;
          margin-top: 25px;
        }

        .paddingBottom {
          padding-bottom: 25px;
        }

        .paddingTop {
          padding-top: 25px;
        }

        @media (max-width: 768px) {
          .lookbook-grid-layout-1,
          .lookbook-grid-layout-2 {
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          
          .lookbook-grid-layout-1 > div,
          .lookbook-grid-layout-2 > div {
            width: 100% !important;
            height: auto !important;
            min-height: 300px;
            padding: 0 !important;
          }
          
          .lookbook-grid-layout-1 > div img,
          .lookbook-grid-layout-2 > div img {
            height: 300px;
          }

          .paddingBottom {
            paddint-bottom: 0;
          }

          .paddingTop {
            paddint-top: 0;
          }
        }
      `}</style>
      <div className="py-12 px-[20px]">
        <header>
          <h1 className="sr-only" aria-label="Alabama Chanin Lookbook">
            {page.title}
          </h1>
        </header>
      </div>
      

      <div className="lookbook-sections space-y-16 pb-16 px-4">
        {lookbookSections.map((section) => (
          <LookbookSection key={section.id} section={section} />
        ))}
      </div>
    </div>
  );
}