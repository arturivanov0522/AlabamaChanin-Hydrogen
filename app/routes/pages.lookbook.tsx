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

function LookbookLayout1({section}: {section: LookbookSection}) {
  const {images, mirrored} = section;

  if (images.length === 0) return null;

  // Pad images array to ensure we have 6 slots
  const img = (index: number) => images[index] || null;

  return (
    <div
      className="lookbook-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gridTemplateRows: 'repeat(4, auto)',
        gap: '12px',
        maxWidth: '1200px',
        margin: '0 auto',
        direction: mirrored ? 'rtl' : 'ltr',
      }}
    >
      {/* Image 1: Top-left small horizontal */}
      {img(0) && (
        <div
          style={{
            gridColumn: '1 / 3',
            gridRow: '1 / 2',
            direction: 'ltr',
          }}
        >
          <img
            src={img(0)!.url}
            alt={img(0)!.altText || ''}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      )}

      {/* Image 2: Top-right tall (spans 2 rows) */}
      {img(1) && (
        <div
          style={{
            gridColumn: '3 / 5',
            gridRow: '1 / 3',
            direction: 'ltr',
          }}
        >
          <img
            src={img(1)!.url}
            alt={img(1)!.altText || ''}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      )}

      {/* Image 3: Bottom-left large (spans 2 rows) */}
      {img(2) && (
        <div
          style={{
            gridColumn: '1 / 2',
            gridRow: '2 / 5',
            direction: 'ltr',
          }}
        >
          <img
            src={img(2)!.url}
            alt={img(2)!.altText || ''}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      )}

      {/* Image 4: Center small */}
      {img(3) && (
        <div
          style={{
            gridColumn: '2 / 3',
            gridRow: '2 / 3',
            direction: 'ltr',
          }}
        >
          <img
            src={img(3)!.url}
            alt={img(3)!.altText || ''}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      )}

      {/* Image 5: Bottom-center */}
      {img(4) && (
        <div
          style={{
            gridColumn: '2 / 4',
            gridRow: '3 / 5',
            direction: 'ltr',
          }}
        >
          <img
            src={img(4)!.url}
            alt={img(4)!.altText || ''}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      )}

      {/* Image 6: Bottom-right */}
      {img(5) && (
        <div
          style={{
            gridColumn: '4 / 5',
            gridRow: '3 / 5',
            direction: 'ltr',
          }}
        >
          <img
            src={img(5)!.url}
            alt={img(5)!.altText || ''}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      )}
    </div>
  );
}

function LookbookSection({section}: {section: LookbookSection}) {
  if (section.type === 'lookbook_layout_1') {
    return <LookbookLayout1 section={section} />;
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

  return (
    <div className="page lookbook-page">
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
