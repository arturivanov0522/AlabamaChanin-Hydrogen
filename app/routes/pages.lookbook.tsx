import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from 'react-router';
import {useState} from 'react';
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

type ZoomState = {
  sectionId: string;
  url: string;
} | null;

interface LookbookLayoutProps {
  section: LookbookSection;
  zoomedImage: string | null;
  onZoom: (url: string | null) => void;
}

function LookbookLayout1({section, zoomedImage, onZoom}: LookbookLayoutProps) {
  const {images, mirrored} = section;

  if (images.length === 0) return null;

  // Reverse image order when mirrored
  const orderedImages = [...images];
  if (mirrored) {
    orderedImages[1] = images[0];
    orderedImages[0] = images[1];
    orderedImages[3] = images[2];
    orderedImages[2] = images[3];
    orderedImages[5] = images[4];
    orderedImages[4] = images[5];
  }
  
  const img = (index: number) => orderedImages[index] || null;

  const handleImageClick = (imageUrl: string) => {
    // Get the original size image URL by removing any size parameters
    const originalImageUrl = imageUrl.split('?')[0];
    onZoom(originalImageUrl);
  };

  const handleZoomClose = () => {
    onZoom(null);
  };

  const renderImage = (index: number) => {
    const image = img(index);
    if (!image) return null;
    return (
      <button
        type="button"
        className="w-full h-full p-0 bg-transparent border-none zoom-cursor block"
        onClick={() => handleImageClick(image.url)}
      >
        <img src={image.url} alt={image.altText || ''} />
      </button>
    );
  };

  if (section.altLayout) {
    return (
      <div
        className="lookbook-grid-layout-1 relative"
        style={{
          direction: mirrored ? 'rtl' : 'ltr',
          permissions: 'relative',
          overflow: 'visible',
          zIndex: zoomedImage ? 50 : 'auto',
        }}
      >
        {/* Image 1: Top-left */}
        <div style={{gridColumn: '1 / 3', gridRow: '1 / 2', direction: 'ltr'}}>
          {renderImage(0)}
        </div>

        {/* Image 2: Top-center */}
        <div style={{gridColumn: '3 / 4', gridRow: '1 / 2', direction: 'ltr'}}>
          {renderImage(1)}
        </div>

        {/* Image 3: Top-right tall (spans 2 rows) */}
        <div style={{gridColumn: '4 / 6', gridRow: '1 / 3', direction: 'ltr'}}>
          {renderImage(2)}
        </div>

        {/* Image 4: Middle-left large (spans rows 2-3) */}
        <div style={{gridColumn: '1 / 3', gridRow: '2 / 4', direction: 'ltr'}}>
          {renderImage(3)}
        </div>

        {/* Image 5: Middle-center small */}
        <div style={{gridColumn: '3 / 4', gridRow: '2 / 3', direction: 'ltr'}}>
          {renderImage(4)}
        </div>

        {/* Image 6: Bottom-right (spans row 3) */}
        <div style={{gridColumn: '4 / 6', gridRow: '3 / 4', direction: 'ltr'}}>
          {renderImage(5)}
        </div>

        {zoomedImage && (
          <button
            className="p-0 bg-transparent border-none zoom-container zoom-out-cursor"
            onClick={handleZoomClose}
            type="button"
            aria-label="Close zoom view"
            style={{
              width: '100%',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 'auto',
              minHeight: '100%',
              zIndex: 1000,
            }}
          >
            <img
              src={zoomedImage}
              alt="Product detail view"
              className="zoom-image"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                position: 'relative',
              }}
            />
          </button>
        )}
      </div>
    );
  } else {
    return (
      <div
        className="lookbook-grid-layout-1 relative"
        style={{
          direction: mirrored ? 'rtl' : 'ltr',
          position: 'relative',
          overflow: 'visible',
          zIndex: zoomedImage ? 50 : 'auto',
        }}
      >
        {/* Image 1: Top-left */}
        <div style={{gridColumn: '1 / 3', gridRow: '1 / 2', direction: 'ltr'}}>
          {renderImage(0)}
        </div>

        {/* Image 2: Top-right tall (spans 2 rows) */}
        <div style={{gridColumn: '4 / 6', gridRow: '1 / 3', direction: 'ltr'}}>
          {renderImage(1)}
        </div>

        {/* Image 3: Middle-left large (spans rows 2-3) */}
        <div style={{gridColumn: '1 / 3', gridRow: '2 / 4', direction: 'ltr'}}>
          {renderImage(2)}
        </div>

        {/* Image 4: Middle-center small */}
        <div style={{gridColumn: '3 / 4', gridRow: '2 / 3', direction: 'ltr'}}>
          {renderImage(3)}
        </div>

        {/* Image 5: Bottom-center */}
        <div style={{gridColumn: '3 / 5', gridRow: '3 / 4', direction: 'ltr'}}>
          {renderImage(4)}
        </div>

        {/* Image 6: Bottom-right */}
        <div style={{gridColumn: '5 / 6', gridRow: '3 / 4', direction: 'ltr'}}>
          {renderImage(5)}
        </div>

        {zoomedImage && (
          <button
            className="p-0 bg-transparent border-none zoom-container zoom-out-cursor"
            onClick={handleZoomClose}
            type="button"
            aria-label="Close zoom view"
            style={{
              width: '100%',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 'auto',
              minHeight: '100%',
              zIndex: 1000,
            }}
          >
            <img
              src={zoomedImage}
              alt="Product detail view"
              className="zoom-image"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                position: 'relative',
              }}
            />
          </button>
        )}
      </div>
    );
  }
}

function LookbookLayout2({section, zoomedImage, onZoom}: LookbookLayoutProps) {
  const {images, mirrored} = section;

  if (images.length === 0) return null;

  // Reverse image order when mirrored
  const orderedImages = mirrored ? [...images].reverse() : images;
  const img = (index: number) => orderedImages[index] || null;

  const handleImageClick = (imageUrl: string) => {
    // Get the original size image URL by removing any size parameters
    const originalImageUrl = imageUrl.split('?')[0];
    onZoom(originalImageUrl);
  };

  const handleZoomClose = () => {
    onZoom(null);
  };

  const renderImage = (index: number) => {
    const image = img(index);
    if (!image) return null;
    return (
      <button
        type="button"
        className="w-full h-full p-0 bg-transparent border-none zoom-cursor block"
        onClick={() => handleImageClick(image.url)}
      >
        <img src={image.url} alt={image.altText || ''} />
      </button>
    );
  };

  return (
    <div
      className="lookbook-grid-layout-2 relative"
      style={{
        direction: mirrored ? 'rtl' : 'ltr',
        position: 'relative',
        overflow: 'visible',
        zIndex: zoomedImage ? 50 : 'auto',
      }}
    >
      {/* Image 1: Left */}
      <div style={{gridColumn: '1 / 3', direction: 'ltr'}}>
        {renderImage(0)}
      </div>

      {/* Image 2: Middle */}
      <div style={{gridColumn: '3 / 5', direction: 'ltr'}}>
        {renderImage(1)}
      </div>

      {/* Image 3: Right */}
      <div style={{gridColumn: '5 / 6', direction: 'ltr'}}>
        {renderImage(2)}
      </div>

      {zoomedImage && (
        <button
          className="p-0 bg-transparent border-none zoom-container zoom-out-cursor"
          onClick={handleZoomClose}
          type="button"
          aria-label="Close zoom view"
          style={{
            width: '100%',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 'auto',
            minHeight: '100%',
            zIndex: 1000,
          }}
        >
          <img
            src={zoomedImage}
            alt="Product detail view"
            className="zoom-image"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              position: 'relative',
            }}
          />
        </button>
      )}
    </div>
  );
}




function LookbookSection({
  section,
  zoomedImage,
  onZoom,
}: {
  section: LookbookSection;
  zoomedImage: string | null;
  onZoom: (url: string | null) => void;
}) {
  if (section.type === 'lookbook_layout_1') {
    return (
      <LookbookLayout1
        section={section}
        zoomedImage={zoomedImage}
        onZoom={onZoom}
      />
    );
  }
  if (section.type === 'lookbook_layout_2') {
    return (
      <LookbookLayout2
        section={section}
        zoomedImage={zoomedImage}
        onZoom={onZoom}
      />
    );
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

  const [activeZoomedImage, setActiveZoomedImage] = useState<ZoomState>(null);

  const handleZoom = (sectionId: string, url: string | null) => {
    if (url) {
      setActiveZoomedImage({sectionId, url});
    } else {
      setActiveZoomedImage(null);
    }
  };

  console.log(lookbookSections);

  return (
    <div className="page lookbook-page">
      <style>{`
        :root {
          --lookbook-gap: 12px;
          --lookbook-section-gap: 12px;
        }

        .lookbook-grid-layout-1 {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: repeat(3, 1fr);
          gap: var(--lookbook-gap);
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          margin-top: var(--lookbook-section-gap);
          aspect-ratio: 1200 / 1059;
          position: relative; /* Ensure relative positioning for absolute children */
        }

        .lookbook-grid-layout-1:first-child {
          margin-top: 0;
        }

        .lookbook-grid-layout-1 img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .lookbook-grid-layout-1 > div {
          overflow: hidden;
        }

        .lookbook-grid-layout-2 {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: 1fr;
          gap: var(--lookbook-gap);
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          margin-top: var(--lookbook-section-gap);
          aspect-ratio: 1200 / 345;
        }

        .lookbook-grid-layout-2:first-child {
          margin-top: 0;
        }

        .lookbook-grid-layout-2 img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .lookbook-grid-layout-2 > div {
          overflow: hidden;
        }

        @media (max-width: 768px) {
          .lookbook-grid-layout-1 {
            aspect-ratio: auto;
            grid-template-columns: 1fr;
            grid-template-rows: auto;
          }

          .lookbook-grid-layout-1 > div {
            grid-column: 1 !important;
            grid-row: auto !important;
          }

          .lookbook-grid-layout-1 img {
            aspect-ratio: 4 / 3;
          }

          .lookbook-grid-layout-2 {
            aspect-ratio: auto;
            grid-template-columns: 1fr;
            grid-template-rows: auto;
          }

          .lookbook-grid-layout-2 > div {
            grid-column: 1 !important;
            grid-row: auto !important;
          }

          .lookbook-grid-layout-2 img {
            aspect-ratio: 4 / 3;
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
      

      <div className="lookbook-sections pb-16 px-4">
        {lookbookSections.map((section) => (
          <LookbookSection
            key={section.id}
            section={section}
            zoomedImage={
              activeZoomedImage?.sectionId === section.id
                ? activeZoomedImage.url
                : null
            }
            onZoom={(url: string | null) => handleZoom(section.id, url)}
          />
        ))}
      </div>
    </div>
  );
}