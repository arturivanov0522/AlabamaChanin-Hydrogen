import {redirect, type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, Link, type MetaFunction} from '@remix-run/react';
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

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [{title: `Hydrogen | ${data?.collection.title ?? ''} Collection`}];
};

export async function loader(args: LoaderFunctionArgs) {
  const {request} = args;
  const url = new URL(request.url);
  const filters = url.searchParams.getAll('filter').map((f) => JSON.parse(f));

  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData({...args, filters});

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
}: LoaderFunctionArgs & {filters: any[]}) {
  const {handle} = params;
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 24,
  });

  if (!handle) {
    throw redirect('/collections');
  }

  const [{collection}] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {handle, ...paginationVariables, filters},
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
      <CollectionFilters
        availableFilters={availableFilters}
        handle={currentCollectionHandle}
      />
      {bannerTopData && (
        <Banner
          title={bannerTopData.title}
          text={bannerTopData.text}
          media={bannerTopData.media}
        />
      )}

      <div className="my-24 wrapper grid grid-cols-2 ">
        <h1
          className="sr-only"
          aria-label={`Alabama Chanin ${collection.title} Page`}
        >
          {collection.title}
        </h1>
        {collection.altTitle?.value && (
          <h2 className="title-xl">{collection.altTitle.value}</h2>
        )}
        <p className="collection-description">{collection.description}</p>
      </div>
      <PaginatedResourceSection<ProductItemFragment>
        connection={collection.products}
        resourcesClassName="products-grid grid gap-4 grid-cols-2 md:gap-8 md:grid-cols-3 lg:gap-12"
      >
        {({node: product, index}) => (
          <ProductItem
            key={product.id}
            product={product}
            loading={index < 24 ? 'eager' : undefined}
            isAltLayout={
              product.collectionsAltLayout?.references?.nodes?.some(
                (node: any) => node.handle === currentCollectionHandle,
              ) ?? false
            }
            isExternal={
              product.externalLink?.value
                ? {value: product.externalLink.value}
                : undefined
            }
          />
        )}
      </PaginatedResourceSection>
      {bannerBottomData && (
        <Banner
          title={bannerBottomData.title}
          text={bannerBottomData.text}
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
  const altDoubleImage = isAltLayout
    ? product.images?.nodes?.find((img: any) =>
        img.altText?.toLowerCase().includes('double'),
      )
    : null;
  const displayImage = altDoubleImage ?? product.featuredImage;

  return (
    <Link
      className={`product-item cursor-pointer h-full flex flex-col ${isAltLayout && 'alt-layout col-span-2'}`}
      key={product.id}
      prefetch="intent"
      to={isExternal ? isExternal.value : variantUrl}
    >
      <div
        className={`overflow-hidden relative w-full ${isAltLayout ? 'pt-[72%]' : 'pt-[148.75%]'}`}
      >
        <figure role="none">
          {displayImage && (
            <Image
              alt={displayImage.altText || product.title}
              // aspectRatio="1/1"
              data={displayImage}
              loading={loading}
              sizes="(min-width: 45em) 400px, 100vw"
              className="w-full h-full mx-auto absolute inset-0 object-cover transition-transform duration-[1250ms]"
            />
          )}
        </figure>
      </div>
      <div className="font-secondary pt-5 sm:h-30 md:h-35">
        <h4 className="font-roman">{product.title}</h4>
        <small>
          <Money
            data={product.priceRange.minVariantPrice}
            className="title-sm"
          />
        </small>
      </div>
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
    featuredImage {
      id
      altText
      url
      width
      height
    }
    images(first: 10) {
      nodes {
        id
        altText
        url
        width
        height
      }
    }
    collectionsAltLayout: metafield(namespace: "custom", key: "collections_alt_layout") {
      references(first: 10) {
        nodes {
          ... on Collection {
            id
            handle
            title
          }
        }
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
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      altTitle: metafield(namespace: "custom", key: "alt_title") {
        value
      }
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
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        filters: $filters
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
