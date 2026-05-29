import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  Link,
  useLoaderData,
  type MetaFunction,
  useRouteLoaderData,
  isRouteErrorResponse,
  useRouteError,
} from 'react-router';
import type {RootLoader} from '~/root';
import {NotFoundPage} from '~/components/NotFound';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
  RichText,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductImage} from '~/components/ProductImage';
import {Image} from '@shopify/hydrogen';
import {ProductForm} from '~/components/ProductForm';
import {pdpDescriptionToTabs} from '~/lib/utils';
import {ProductTabsFromDesc} from '~/components/ProductTabs';
import {Share} from '~/components/Share';
import {IconArrow} from '~/assets/icons';
import {ProductExtras} from '~/components/ProductExtras';
import {Carousel} from '~/components/Carousel';
import {TwoBlockContent} from '~/components/TwoBlockContent';
import {Modal} from '~/components/Modal';
import {useEffect, useMemo, useState} from 'react';
import Swiper from '../components/Swiper';

export const meta: MetaFunction<typeof loader> = ({data}) => {
  // TODO: change
  return [
    {title: `Alabama Chanin | ${data?.product.title ?? ''}`},
    {
      rel: 'canonical',
      href: `/products/${data?.product.handle}`,
    },
  ];
};

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({
  context,
  params,
  request,
}: LoaderFunctionArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  return {
    product,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context, params}: LoaderFunctionArgs) {
  // Put any API calls that is not critical to be available on first page render
  // For example: product reviews, product recommendations, social feeds.

  return {};
}

export default function Product() {
  const {product} = useLoaderData<typeof loader>();

  // Prepare carousel data
  const carouselObj = product.customCarousel?.reference;
  const carouselItems =
    carouselObj?.fields
      .find((f: any) => f.key === 'items')
      ?.references?.nodes.map((item: any) => {
        const title =
          item.fields.find((f: any) => f.key === 'title')?.value || '';
        const text =
          item.fields.find((f: any) => f.key === 'text')?.value || '';
        const imageRef = item.fields.find(
          (f: any) => f.key === 'image',
        )?.reference;
        return {title, text, image: imageRef?.image || null};
      }) || [];
  const carouselTitle =
    carouselObj?.fields.find((f: any) => f.key === 'title')?.value || '';

  const feature1Content = product.feature1Content?.value;
  const feature1Image = product.feature1Image?.reference;
  const feature2Content = product.feature2Content?.value;
  const feature2Image = product.feature2Image?.reference;

  // Extract size guide data from metaobject
  const sizeGuideObj = product.sizeGuide?.reference;
  const sizeGuideTitle =
    sizeGuideObj?.fields?.find((f: any) => f.key === 'title')?.value || '';
  const sizeGuideText =
    sizeGuideObj?.fields?.find((f: any) => f.key === 'text')?.value || '';
  const sizeGuideHtml =
    sizeGuideObj?.fields?.find((f: any) => f.key === 'html')?.value || '';

  // Access global settings loaded at the root
  const {globalSettings} = useRouteLoaderData<RootLoader>('root');

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  const galleryImages =
    product.images?.nodes?.filter(
      (img: any) =>
        !img.altText?.toLowerCase().includes('double') &&
        img.id !== selectedVariant?.image?.id,
    ) || [];

  const mobileGallerySlides = useMemo(() => {
    const variantImage = selectedVariant?.image;
    if (!variantImage?.url) {
      return galleryImages;
    }
    if (galleryImages.some((img: {id?: string}) => img.id === variantImage.id)) {
      return galleryImages;
    }
    return [variantImage, ...galleryImages];
  }, [galleryImages, selectedVariant?.image]);

  // Sets the search param to the selected variant without navigation
  // only when no search params are set in the url
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;
  
  // Get preorder metafield value
  const preorderValue = product.preorder?.value;

  const tabsData = pdpDescriptionToTabs(descriptionHtml);
  // TODO: add donateEmbed
  const donateEmbed = false;

  // const [recentProducts, setRecentProducts] = useState<(typeof product)[]>([]);

  // Zoom functionality state
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Size guide modal state
  const [isSizeGuideModalOpen, setIsSizeGuideModalOpen] = useState(false);

  // Handle image click for zoom
  const handleImageClick = (imageUrl: string) => {
    // Get the original size image URL by removing any size parameters
    const originalImageUrl = imageUrl.split('?')[0];
    setZoomedImage(originalImageUrl);
  };

  // Handle zoom close
  const handleZoomClose = () => {
    setZoomedImage(null);
  };

  useEffect(() => {
    if (!zoomedImage) return;

    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    if (!mediaQuery.matches) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [zoomedImage]);

  // On mount, update localStorage and pull recently viewed
  useEffect(() => {
    if (!product?.handle) return;

    const STORAGE_KEY = 'recently_viewed_products';

    const minimalProduct = {
      id: product.id,
      handle: product.handle,
      title: product.title,
      featuredImage: {
        url:
          product.selectedOrFirstAvailableVariant?.image?.url ||
          product.images?.nodes?.[0]?.url ||
          '',
        altText:
          product.selectedOrFirstAvailableVariant?.image?.altText ||
          product.images?.nodes?.[0]?.altText ||
          '',
        width:
          product.selectedOrFirstAvailableVariant?.image?.width ||
          product.images?.nodes?.[0]?.width ||
          800,
        height:
          product.selectedOrFirstAvailableVariant?.image?.height ||
          product.images?.nodes?.[0]?.height ||
          800,
      },
      priceRange: {
        minVariantPrice: {
          amount: product.selectedOrFirstAvailableVariant?.price?.amount || '0',
          currencyCode:
            product.selectedOrFirstAvailableVariant?.price?.currencyCode ||
            'USD',
        },
      },
    };

    const stored: (typeof minimalProduct)[] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]',
    );

    const filtered = stored.filter((p) => p.handle !== product.handle);
    const updated = [minimalProduct, ...filtered].slice(0, 4);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, [product]);

  return (
    <>
      <div className="lg:hidden">
        {mobileGallerySlides.length > 0 && (
          <Swiper
            key={selectedVariant?.id ?? product.id}
            items={mobileGallerySlides}
            config={{
              centeredSlides: true,
              loop: false,
              rewind: mobileGallerySlides.length > 1,
              watchOverflow: true,
              preventClicks: false,
              preventClicksPropagation: false,
              pagination: {
                el: '.swiper-pagination-pdp',
                clickable: true,
              },
              breakpoints: {
                0: {
                  spaceBetween: 20,
                  slidesPerView: 1.5,
                },
                768: {
                  slidesPerView: 1.75,
                  spaceBetween: 120,
                },
              },
            }}
            renderSlide={(item, idx) => (
              <div key={idx}>
                {item.url && (
                  <button
                    className="w-full p-0 bg-transparent border-none zoom-cursor touch-manipulation"
                    onClick={() => handleImageClick(item.url)}
                    type="button"
                  >
                    <img
                      src={item.url}
                      alt={item.altText || ''}
                      width={item.width}
                      height={item.height}
                      className="object-cover w-full"
                    />
                  </button>
                )}
              </div>
            )}
          />
        )}
        <div className="mt-4 swiper-pagination-pdp" />
      </div>

      {zoomedImage && (
        <button
          className="fixed inset-0 z-[1000] flex items-start justify-center p-0 border-none bg-white/95 lg:hidden"
          onClick={handleZoomClose}
          type="button"
          aria-label="Close zoom view"
        >
          <img
            src={zoomedImage}
            alt="Product detail view"
            className="w-full h-auto object-contain"
          />
        </button>
      )}

      <div className="flex flex-col product wrapper lg:flex-row px-[20px]">
        <div className="hidden relative lg:flex flex-col justify-center w-full pb-16 product-media lg:flex-row lg:w-[73%] xl:w-[80%]">
          <div className="flex flex-col w-full lg:w-1/3 lg:pr-8 xl:pr-12">
            {galleryImages.slice(0, 2).map((img) => (
              <Image
                key={img.id}
                data={{
                  url: img.url,
                  width: img.width,
                  altText: img.altText,
                }}
                className="lg:pb-12 zoom-cursor"
                sizes="(min-width:1280px) 33vw, (min-width:768px) 50vw, 100vw"
                onClick={() => handleImageClick(img.url)}
              />
            ))}
          </div>

          <div className="w-full lg:w-2/3 lg:pr-10 xl:pr-14">
            <button
              className="p-0 bg-transparent border-none zoom-cursor"
              onClick={() =>
                selectedVariant?.image?.url &&
                handleImageClick(selectedVariant.image.url)
              }
              type="button"
            >
              <ProductImage image={selectedVariant?.image} />
            </button>

            <div className="flex flex-row flex-wrap w-full max-w-full gap-4 overflow-x-auto">
              {galleryImages.slice(2).map((img) => (
                <Image
                  key={img.id}
                  data={{
                    url: img.url,
                    width: img.width,
                    altText: img.altText,
                  }}
                  className="object-cover max-w-[50%] h-auto lg:pt-8 lg:not-first:pl-8 zoom-cursor"
                  sizes="(min-width:1280px) 48vw, (min-width:768px) 50vw, 100vw"
                  style={{flex: '1 1 48%', minWidth: 0}}
                  onClick={() => handleImageClick(img.url)}
                />
              ))}
            </div>
          </div>

          {/* Zoom Container - positioned over product-media */}
          {zoomedImage && (
            <button
              className="p-0 bg-transparent border-none zoom-container zoom-out-cursor"
              onClick={handleZoomClose}
              type="button"
              aria-label="Close zoom view"
            >
              <img
                src={zoomedImage}
                alt="Product detail view"
                className="zoom-image"
              />
            </button>
          )}
        </div>
        <div className="flex-none w-full product-details lg:w-[27%] xl:w-[21%] md:max-w-[500px] md:mx-auto">
          <div className="py-6 pt-6 border-t lg:pt-0 border-secondary lg:border-none">
            <h1 className="mb-1 font-roman text-[1.6rem]">{title}</h1>
            <ProductPrice
              price={selectedVariant?.price}
              compareAtPrice={selectedVariant?.compareAtPrice}
            />
          </div>
          <ProductForm
            productOptions={productOptions}
            selectedVariant={selectedVariant}
            product={product}
          />

          {!donateEmbed && (
            <div className="pt-1 pb-7">
              {sizeGuideObj ? (
                <>
                  {product.title ==
                  'Project Threadways 2025 Symposium | Virtual Download' ? (
                    <>
                      <p className="tracking-[.02em] txt-xs lg:font-roman lg:text-[1.1rem]">
                        Questions about this item?
                        <Link to="/pages/contact" aria-label="Customer Care">
                          <span className={`underline underline-offset-2 ml-2`}>
                            Customer Care
                          </span>
                        </Link>
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="tracking-[.02em] txt-xs lg:font-roman lg:text-[1.1rem]">
                        Questions about Fit?
                      </p>
                      <p className="tracking-[.02em] txt-xs lg:font-roman lg:text-[1.1rem]">
                        <span>
                          View our{' '}
                          <button
                            type="button"
                            className={`underline underline-offset-2 cursor-pointer bg-transparent border-none p-0 font-inherit`}
                            onClick={() => setIsSizeGuideModalOpen(true)}
                            aria-label={`Open size guide popup modal`}
                          >
                            Size Guide
                          </button>
                          &nbsp;or&nbsp;
                        </span>
                        <Link to="/pages/contact" aria-label="Customer Care">
                          <span className={`underline underline-offset-2`}>
                            Customer Care
                          </span>
                        </Link>
                      </p>
                    </>
                  )}
                </>
              ) : (
                <p className="txt-xs">
                  Questions about this item?{' '}
                  <Link to="/pages/contact" aria-label="Customer Care">
                    <span className={`underline underline-offset-2`}>
                      Customer Care
                    </span>
                  </Link>
                </p>
              )}
            </div>
          )}

          {preorderValue && (
            <div className="pt-2 pb-2 mb-4 border-t border-secondary">
              <p className="txt-sm lg:text-[1.2rem]">
                Preorder available {preorderValue}
              </p>
            </div>
          )}

          {Object.keys(tabsData).length > 0 && (
            <ProductTabsFromDesc tabsData={tabsData} />
          )}

          <RichText
            className="pt-2 pb-2 border-t border-secondary"
            data={globalSettings.product_contact_info!}
            components={{
              heading({node}) {
                const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                return (
                  <Tag className="mt-4 lg:mt-3 mb-2 text-[1.4rem] lg:text-[1.2rem]">
                    {node.children}
                  </Tag>
                );
              },
              paragraph({node}) {
                return (
                  <p className="pb-2 m-0 txt-sm lg:text-[1.2rem]">
                    {node.children}
                  </p>
                );
              },
              link({node}) {
                return (
                  <a
                    href={node.url}
                    className="flex items-center gap-2 tracking-[.15em] text-[1.1rem] underline uppercase lg:text-[1.1rem]"
                  >
                    {node.children}
                    <IconArrow color="dark" aria-hidden="true" />
                  </a>
                );
              },
            }}
          />

          {/* TODO: update */}
          {/* {!donateEmbed && productContact && (
          <div
            className={classNames(
              `border-t border-secondary font-roman py-4 font-light`,
              styles.productRichtext,
            )}
            dangerouslySetInnerHTML={{__html: unescape(productContact)}}
          ></div>
        )} */}

          {product.selectedOrFirstAvailableVariant?.image?.url && (
            <Share
              title={product.title}
              imgToShare={product.selectedOrFirstAvailableVariant?.image?.url}
              containerClassName="border-t border-b border-secondary"
            />
          )}
        </div>
      </div>

      {feature1Content && feature1Image && (
        <TwoBlockContent
          page="Product"
          block1={''}
          block1Images={[feature1Image]}
          block2={feature1Content}
        />
      )}

      {feature2Content && feature2Image && (
        <TwoBlockContent
          page="Product"
          block1={''}
          block1Images={[feature2Image]}
          block2={feature2Content}
        />
      )}

      {carouselItems.length > 0 && (
        <Carousel
          title={carouselTitle}
          items={carouselItems}
          loop={true}
          useArrows={true}
          type={'pdp'}
        />
      )}

      <ProductExtras />

      {/* Size Guide Modal */}
      <Modal
        isOpen={isSizeGuideModalOpen}
        onClose={() => setIsSizeGuideModalOpen(false)}
      >
        <div className="pt-12 size-guide-content">
          {/* {sizeGuideTitle && (
            <h2 className="text-[1.4rem] md:text-[1.6rem] tracking-[0.15em] uppercase text-center mb-8 md:mb-12 font-light">
              {sizeGuideTitle}
            </h2>
          )} */}
          {sizeGuideText && <p>{sizeGuideText}</p>}
          {sizeGuideHtml && (
            <div
              className="size-guide-table [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-gray-300 [&_th]:bg-gray-50 [&_th]:p-4 [&_th]:text-[1rem] md:[&_th]:text-[1.1rem] [&_th]:font-normal [&_th]:text-center [&_td]:border [&_td]:border-gray-300 [&_td]:p-4 [&_td]:text-[0.95rem] md:[&_td]:text-[1rem] [&_td]:text-center"
              dangerouslySetInnerHTML={{__html: sizeGuideHtml}}
            />
          )}
        </div>
      </Modal>

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  throw error;
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_CARD_FRAGMENT = `#graphql
  fragment MoneyCardItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductCardExtras on Product {
    id
    handle
    title
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyCardItem
      }
      maxVariantPrice {
        ...MoneyCardItem
      }
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    images(first: 10) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
              width
              height
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
    externalLink: metafield(
      namespace: "custom_fields"
      key: "external_shopping_link"
    ) {
      value
    }
    customCarousel: metafield(namespace: "custom", key: "carousel") {
      reference {
        ... on Metaobject {
          id
          fields {
            key
            type
            value
            reference {
              __typename
              ... on MediaImage { image { url width height altText } }
            }
            references(first: 50) {
              nodes {
                ... on Metaobject {
                  id
                  fields {
                    key
                    type
                    value
                    reference {
                      __typename
                      ... on MediaImage { image { url width height altText } }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    feature1Content: metafield(namespace: "custom", key: "feature_1_content") {
      value
    }
    feature1Image: metafield(namespace: "custom", key: "feature_1_image") {
      reference {
        ... on MediaImage {
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
    feature2Content: metafield(namespace: "custom", key: "feature_2_content") {
      value
    }
    feature2Image: metafield(namespace: "custom", key: "feature_2_image") {
      reference {
        ... on MediaImage {
          image {
            url
            altText
            width
            height
          }
        }
      }
    }

    relatedProductsCollection: metafield(namespace: "custom", key: "related_products_collection") {
      reference {
        ... on Collection {
          products(first: 10) {
            nodes {
              ...ProductCardExtras
            }
          }
        }
      }
    }

    materialProductsCollection: metafield(namespace: "custom", key: "material_products_collection") {
      reference {
        ... on Collection {
          products(first: 10) {
            nodes {
              ...ProductCardExtras
            }
          }
        }
      }
    }

    sizeGuide: metafield(namespace: "custom", key: "size_guide") {
      reference {
        ... on Metaobject {
          id
          fields {
            key
            value
          }
        }
      }
    }

    preorder: metafield(namespace: "custom", key: "preorder") {
      value
    }

  }
  ${PRODUCT_VARIANT_FRAGMENT}
  ${PRODUCT_CARD_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;
