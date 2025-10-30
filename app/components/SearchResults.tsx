import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div className="mb-20 search-result">
      <h5 className="mb-4 txt-title-caps">Articles</h5>
      <div className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-14">
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <div className="search-results-item" key={article.id}>
              <Link prefetch="intent" to={articleUrl}>
                <div className="mt-4">
                  <p className="p-0 !mt-0 !mb-0 font-roman sm:text-[1.2rem] sm:leading-[1.8rem] xl:text-[1.6rem] leading-normal">
                    {article.title}
                  </p>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
      <br />
    </div>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div className="mb-20 search-result">
      <h5 className="mb-4 txt-title-caps">Pages</h5>
      <div className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-14">
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <div className="search-results-item" key={page.id}>
              <Link prefetch="intent" to={pageUrl}>
                <div className="mt-4">
                  <p className="p-0 !mt-0 !mb-0 font-roman sm:text-[1.2rem] sm:leading-[1.8rem] xl:text-[1.6rem] leading-normal">
                    {page.title}
                  </p>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
      <br />
    </div>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div className="mb-20 search-result">
      <h5 className="mb-4 txt-title-caps">Products</h5>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const image = product?.selectedOrFirstAvailableVariant?.image;

            return (
              <div className="search-results-item" key={product.id}>
                <Link prefetch="intent" to={productUrl}>
                  {image && (
                    <Image data={image} alt={product.title} width={450} />
                  )}
                  <div className="mt-4">
                    <p className="p-0 !mt-0 !mb-0 font-roman sm:text-[1.2rem] sm:leading-[1.8rem] xl:text-[1.6rem] leading-normal">
                      {product.title}
                    </p>
                    {price && (
                      <small className="inline-block mt-0 font-medium text-[1.1rem] xl:text-[.8rem] lg:text-[1.1rem] leading-normal tracking-[.05em] lg:tracking-[.15em]">
                        <Money data={price} />
                      </small>
                    )}
                    <div className="uppercase text-[#b5b9a0] font-medium text-[1.1rem] tracking-[.1em] mt-3 leading-normal">
                      More Options
                    </div>
                  </div>
                </Link>
              </div>
            );
          });

          return (
            <div>
              <div>
                <PreviousLink>
                  {isLoading ? 'Loading...' : <span>↑ Load previous</span>}
                </PreviousLink>
              </div>
              <div className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-14">
                {ItemsMarkup}
                <br />
              </div>
              <div>
                <NextLink>
                  {isLoading ? 'Loading...' : <span>Load more ↓</span>}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
      <br />
    </div>
  );
}

function SearchResultsEmpty() {
  return <p>No results, try a different search.</p>;
}
