import {redirect, type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  useLoaderData,
  Link,
  type MetaFunction,
  isRouteErrorResponse,
  useRouteError,
} from 'react-router';
import {
  getPaginationVariables,
  Image,
  Money,
  Analytics,
} from '@shopify/hydrogen';
import type {ProductItemFragment} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {Banner} from '~/components/Banner';
import {normalizeFields} from '~/lib/utils';
import CollectionFilters from '~/components/CollectionFilters';
import {NotFoundPage} from '~/components/NotFound';

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [
    {title: `Alabama Chanin | ${data?.collection.title ?? ''} Collection`},
  ];
};

export async function loader(args: LoaderFunctionArgs) {
  const {request} = args;
  const url = new URL(request.url);
  const filters = url.searchParams.getAll('filter').map((f) => JSON.parse(f));
  const sortParam = url.searchParams.get('sort') || '';

  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData({...args, filters, sortParam});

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
  filters,
  sortParam,
}: LoaderFunctionArgs & {filters: any[]; sortParam: string}) {
  const {handle} = params;
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 24,
  });

  if (!handle) {
    throw redirect('/collections');
  }

  // Determine sort parameters based on sortParam
  let sortKey = 'COLLECTION_DEFAULT';
  let reverse = false;

  if (sortParam === 'price-low-high') {
    sortKey = 'PRICE';
    reverse = false;
  } else if (sortParam === 'price-high-low') {
    sortKey = 'PRICE';
    reverse = true;
  }

  const [{collection}] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {handle, ...paginationVariables, filters, sortKey, reverse},
      // Add other queries here, so that they are loaded in parallel
    }),
  ]);

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {
      status: 404,
    });
  }

  const availableFilters = collection.products.filters;

  return {
    collection,
    availableFilters,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  return {};
}

export default function Collection() {
  const {collection, availableFilters} = useLoaderData<typeof loader>();
  const currentCollectionHandle = collection.handle;

  // Because the collection.metafield is a single object, we need to extract bannerTop and bannerBottom from the collection object directly
  // So instead, we get them from collection.bannerTop and collection.bannerBottom if they exist
  // But since we updated the query, we can get them directly from collection.banner_top and collection.banner_bottom metafields

  // So let's extract bannerTop and bannerBottom from collection.banner_top and collection.banner_bottom metafields

  const bannerTopData = collection.bannerTop?.reference?.fields
    ? normalizeFields(collection.bannerTop.reference.fields)
    : null;

  const bannerBottomData = collection.bannerBottom?.reference?.fields
    ? normalizeFields(collection.bannerBottom.reference.fields)
    : null;

  return (
    <div className="collection">
      {bannerTopData && (
        <Banner
          title={bannerTopData.title}
          text={bannerTopData.text}
          textOverlay={bannerTopData.textOverlay}
          media={bannerTopData.media}
        />
      )}

      <div className="hidden lg:block">
        <CollectionFilters
          availableFilters={availableFilters}
          handle={currentCollectionHandle}
        />
      </div>
      <div className="my-11 sm:grid sm:grid-cols-2 md:my-24 lg:mt-[50px] lg:mb-22 wrapper mx-[7.5px] lg:mx-0 mb-[60px] sm:mb-[52px]">
        <div>
          <h1
            className="sr-only"
            aria-label={`Alabama Chanin ${collection.title} Page`}
          >
            {collection.title}
          </h1>

          <h2 className="mb-12 md:mb-3 text-[1.7rem] sm:text-[2.2rem] lg:text-[2.5rem] xl:text-[3.6rem] xl:leading-[4.1rem]">
            {collection.altTitle?.value ? (
              collection.altTitle.value.includes(':') ? (
                <>
                  {collection.altTitle.value.split(':')[0]}:
                  <br />
                  {collection.altTitle.value
                    .split(':')
                    .slice(1)
                    .join(':')
                    .trim()}
                </>
              ) : (
                collection.altTitle.value
              )
            ) : (
              collection.title
            )}
          </h2>
        </div>

        {/* <p className="text-[1.6rem] tracking-[.024rem] lg:pl-6 max-w-[480px]">{collection.description}</p> */}
        {collection.descriptionHtml && (
          <div
            className="collection-description text-[1.6rem] sm:text-[1.2rem] sm:leading-[1.8rem] tracking-[.024rem] lg:pl-6 max-w-[480px] lg:max-w-[400px] xl:max-w-[500px] sm:pl-[7%]"
            dangerouslySetInnerHTML={{__html: collection.descriptionHtml || ''}}
          />
        )}
      </div>

      <PaginatedResourceSection<ProductItemFragment>
        connection={collection.products}
        resourcesClassName="products-grid grid gap-x-8 gap-y-26 grid-cols-2 md:gap-x-8 md:gap-y-20 md:grid-cols-3 lg:gap-12 px-[20px] pb-20 md:px-initial xl:px-[30px] xl:gap-y-20"
      >
        {({node: product, index}) => {
          return (
            <ProductItem
              key={product.id}
              product={product}
              loading={index < 24 ? 'eager' : undefined}
              isAltLayout={
                (collection.alternateProductLayout?.references?.nodes?.some(
                  (node: any) => node.handle === product.handle,
                ) &&
                  product.images?.nodes?.some((img: any) =>
                    img.altText?.toLowerCase().includes('double'),
                  )) ??
                false
              }
              isExternal={product.externalLink ?? null}
            />
          );
        }}
      </PaginatedResourceSection>
      {bannerBottomData && (
        <Banner
          title={bannerBottomData.title}
          text={bannerBottomData.text}
          textOverlay={bannerBottomData.textOverlay}
          media={bannerBottomData.media}
        />
      )}

      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </div>
  );
}

function ProductItem({
  product,
  loading,
  isAltLayout = false,
  isExternal,
}: {
  product: ProductItemFragment;
  loading?: 'eager' | 'lazy';
  isAltLayout?: boolean;
  isExternal?: {
    value: string;
  };
}) {
  const variantUrl = useVariantUrl(product.handle);
  const productWithAvailability = product as ProductItemFragment & {
    availableForSale?: boolean | null;
  };
  const isSoldOut = productWithAvailability.availableForSale === false;
  const altDoubleImage = isAltLayout
    ? product.images?.nodes?.find((img: any) =>
        img.altText?.toLowerCase().includes('double'),
      )
    : null;
  const displayImage = altDoubleImage ?? product.featuredImage;

  const baseClass = `product-item relative cursor-pointer h-full flex flex-col ${
    isAltLayout ? 'alt-layout col-span-2' : ''
  }`;

  const ProductCardContent = () => (
    <>
      <div
        className={`overflow-hidden relative w-full group ${
          isAltLayout ? 'pt-[72%]' : 'pt-[148.75%]'
        }`}
      >
        {isSoldOut && (
          <span className="absolute top-0 left-0 z-10 px-8 py-8 lg:text-[1.25rem] tracking-wider">
            SOLD OUT
          </span>
        )}
        <figure role="none">
          {displayImage && (
            <Image
              alt={displayImage.altText || product.title}
              data={displayImage}
              loading={loading}
              sizes="(min-width: 45em) 400px, 100vw"
              className="w-full h-full mx-auto absolute inset-0 object-cover transition-transform duration-[1250ms]"
            />
          )}
        </figure>

        {(() => {
          const sizeOption = product.options?.find(
            (opt) => opt.name.toLowerCase() === 'size',
          );
          return sizeOption?.optionValues?.length ? (
            <div
              tabIndex={-1}
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 p-8 tracking-widest transition-all duration-300 ease-in-out translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 text-basic font-secondary bg-secondary"
            >
              <h3 className="pb-4 txt-title-caps">Available Sizes:</h3>
              {sizeOption.optionValues.map((size: any) => (
                <span
                  key={size.name}
                  role="button"
                  tabIndex={-1}
                  className="mr-6 txt-title-caps"
                  aria-label={`Size ${size.name}`}
                >
                  {size.name}
                </span>
              ))}
            </div>
          ) : null;
        })()}
      </div>
      <div className="pt-3 md:pt-5 font-secondary sm:h-30 md:h-35 lg:pt-3">
        <h4 className="font-roman text-[1.4rem] sm:text-[1.2rem] sm:leading-[1.7rem] tracking-[.04rem] xl:text-[1.6rem] xl:leading-[2.2rem]">
          {product.title}
        </h4>
        <small className="inline-block mt-1 sm:mt-0">
          <div className="txt-title-caps lg:text-[1.1rem] flex">
            <Money data={product.priceRange.minVariantPrice} />
            {product.priceRange.minVariantPrice.amount !==
            product.priceRange.maxVariantPrice.amount ? (
              <>
                <span className="mx-2">&ndash;</span>{' '}
                <Money data={product.priceRange.maxVariantPrice} />
              </>
            ) : null}
          </div>
        </small>

        {product.options?.some(
          (opt) =>
            opt.name.toLowerCase() === 'color' && opt.optionValues.length > 1,
        ) && (
          <p className="mt-2 txt-title-caps lg:text-[1.1rem]">More colors</p>
        )}
      </div>
    </>
  );

  return isExternal?.value ? (
    <a
      key={product.id}
      className={baseClass}
      href={isExternal.value}
      target="_blank"
      rel="noopener noreferrer"
    >
      <ProductCardContent />
    </a>
  ) : (
    <Link
      key={product.id}
      className={baseClass}
      prefetch="intent"
      to={variantUrl}
    >
      <ProductCardContent />
    </Link>
  );
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
    availableForSale
    featuredImage {
      id
      altText
      url(transform: {maxWidth: 1600})
      width
      height
    }
    images(first: 10) {
      nodes {
        id
        altText
        url(transform: {maxWidth: 1600})
        width
        height
      }
    }
    options {
      name
      optionValues {
        name
      }
    }
    externalLink: metafield(
      namespace: "custom_fields"
      key: "external_shopping_link"
    ) {
      value
    }
    priceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
  }
` as const;

// NOTE: https://shopify.dev/docs/api/storefront/2022-04/objects/collection
const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $filters: [ProductFilter!]
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      descriptionHtml
      altTitle: metafield(namespace: "custom", key: "alt_title") {
        value
      }
      # TODO: check the right query for images 
      bannerTop: metafield(namespace: "custom", key: "banner_top") {
        reference {
          ... on Metaobject {
            fields {
              key
              value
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
          }
        }
      }
      bannerBottom: metafield(namespace: "custom", key: "banner_bottom") {
        reference {
          ... on Metaobject {
            fields {
              key
              value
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
          }
        }
      }
      alternateProductLayout: metafield(namespace: "custom", key: "alternate_product_layout") {
        references(first: 100) {
          nodes {
            ... on Product {
              id
              handle
            }
          }
        }
      }
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        filters: $filters,
        sortKey: $sortKey,
        reverse: $reverse
      ) {
        nodes {
          ...ProductItem
        }
        filters {
          label
          type
          values {
            label
            count
            input
          }
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
` as const;

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  throw error;
}
