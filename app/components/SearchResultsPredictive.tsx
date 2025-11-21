import {Link, useFetcher, type Fetcher} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import React, {useRef, useEffect} from 'react';
import {
  getEmptyPredictiveSearchResult,
  urlWithTrackingParams,
  type PredictiveSearchReturn,
} from '~/lib/search';
import {useAside} from './Aside';

type PredictiveSearchItems = PredictiveSearchReturn['result']['items'];

type UsePredictiveSearchReturn = {
  term: React.MutableRefObject<string>;
  total: number;
  inputRef: React.MutableRefObject<HTMLInputElement | null>;
  items: PredictiveSearchItems;
  fetcher: Fetcher<PredictiveSearchReturn>;
};

type SearchResultsPredictiveArgs = Pick<
  UsePredictiveSearchReturn,
  'term' | 'total' | 'inputRef' | 'items'
> & {
  state: Fetcher['state'];
  closeSearch: () => void;
};

type PartialPredictiveSearchResult<
  ItemType extends keyof PredictiveSearchItems,
  ExtraProps extends keyof SearchResultsPredictiveArgs = 'term' | 'closeSearch',
> = Pick<PredictiveSearchItems, ItemType> &
  Pick<SearchResultsPredictiveArgs, ExtraProps>;

type SearchResultsPredictiveProps = {
  children: (args: SearchResultsPredictiveArgs) => React.ReactNode;
};

/**
 * Component that renders predictive search results
 */
export function SearchResultsPredictive({
  children,
}: SearchResultsPredictiveProps) {
  const aside = useAside();
  const {term, inputRef, fetcher, total, items} = usePredictiveSearch();

  const searchClasses = 'grid grid-cols-2 gap-10';

  /*
   * Utility that resets the search input
   */
  function resetInput() {
    if (inputRef.current) {
      inputRef.current.blur();
      inputRef.current.value = '';
    }
  }

  /**
   * Utility that resets the search input and closes the search aside
   */
  function closeSearch() {
    resetInput();
    aside.close();
  }

  return children({
    items,
    closeSearch,
    inputRef,
    state: fetcher.state,
    term,
    total,
  });
}

SearchResultsPredictive.Articles = SearchResultsPredictiveArticles;
SearchResultsPredictive.Collections = SearchResultsPredictiveCollections;
SearchResultsPredictive.Pages = SearchResultsPredictivePages;
SearchResultsPredictive.Products = SearchResultsPredictiveProducts;
SearchResultsPredictive.Queries = SearchResultsPredictiveQueries;
SearchResultsPredictive.Empty = SearchResultsPredictiveEmpty;

function SearchResultsPredictiveArticles({
  term,
  articles,
  closeSearch,
}: PartialPredictiveSearchResult<'articles'>) {
  if (!articles.length) return null;

  return (
    <div className="py-4 mb-10 md:py-8 predictive-search-result" key="articles">
      <h5 className="mb-6 text-[2.2rem] sm:hidden">Articles</h5>
      <ul className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-3 xl:gap-y-8">
        <li className="mb-6 text-[2.2rem] hidden sm:block lg:text-[2.5rem]">
          Articles
        </li>
        {articles.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.blog.handle}/${article.handle}`,
            trackingParams: article.trackingParameters,
            term: term.current ?? '',
          });

          return (
            <li className="predictive-search-result-item" key={article.id}>
              <Link onClick={closeSearch} to={articleUrl}>
                {article.image?.url && (
                  <Image
                    alt={article.image.altText ?? ''}
                    src={article.image.url}
                    sizes="120px"
                    className="w-full"
                  />
                )}
                <div className="mt-4">
                  <p className="p-0 !mt-0 !mb-0 font-roman sm:text-[1.2rem] sm:leading-[1.8rem] xl:text-[1.6rem] leading-normal">
                    {article.title}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictiveCollections({
  term,
  collections,
  closeSearch,
}: PartialPredictiveSearchResult<'collections'>) {
  if (!collections.length) return null;

  return (
    <div
      className="py-4 mb-10 md:py-8 predictive-search-result"
      key="collections"
    >
      <h5 className="mb-6 text-[2.2rem] sm:hidden">Collections</h5>
      <ul className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-3 xl:gap-y-8">
        <li className="mb-6 text-[2.2rem] hidden sm:block lg:text-[2.5rem]">
          Collections
        </li>
        {collections.map((collection) => {
          const collectionUrl = urlWithTrackingParams({
            baseUrl: `/collections/${collection.handle}`,
            trackingParams: collection.trackingParameters,
            term: term.current,
          });

          return (
            <li className="predictive-search-result-item" key={collection.id}>
              <Link onClick={closeSearch} to={collectionUrl}>
                {collection.image?.url && (
                  <Image
                    alt={collection.image.altText ?? ''}
                    src={collection.image.url}
                    sizes="120px"
                    className="w-full"
                  />
                )}
                <div className="mt-4">
                  <p className="p-0 !mt-0 !mb-0 font-roman sm:text-[1.2rem] sm:leading-[1.8rem] xl:text-[1.6rem] leading-normal">
                    {collection.title}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictivePages({
  term,
  pages,
  closeSearch,
}: PartialPredictiveSearchResult<'pages'>) {
  if (!pages.length) return null;

  return (
    <div className="py-4 mb-10 md:py-8 predictive-search-result" key="pages">
      <h5 className="mb-6 text-[2.2rem] sm:hidden">Pages</h5>
      <ul className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-3 xl:gap-y-8">
        <li className="mb-6 text-[2.2rem] hidden sm:block lg:text-[2.5rem]">
          Pages
        </li>
        {pages.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term: term.current,
          });

          return (
            <li className="predictive-search-result-item" key={page.id}>
              <Link onClick={closeSearch} to={pageUrl}>
                <div className="mt-4">
                  <p className="p-0 !mt-0 !mb-0 font-roman sm:text-[1.2rem] sm:leading-[1.8rem] xl:text-[1.6rem] leading-normal">
                    {page.title}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictiveProducts({
  term,
  products,
  closeSearch,
}: PartialPredictiveSearchResult<'products'>) {
  if (!products.length) return null;

  return (
    <div className="py-4 mb-10 md:py-8 predictive-search-result" key="products">
      <h5 className="mb-6 text-[2.2rem] sm:hidden">Shop</h5>
      <ul className="grid grid-cols-2 gap-y-6 gap-x-10 sm:gap-x-13 sm:gap-y-13 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-3 xl:gap-y-8">
        <li className="mb-6 text-[2.2rem] hidden sm:block lg:text-[2.5rem]">
          Shop
        </li>
        {products.map((product) => {
          const productUrl = urlWithTrackingParams({
            baseUrl: `/products/${product.handle}`,
            trackingParams: product.trackingParameters,
            term: term.current,
          });

          const price = product?.selectedOrFirstAvailableVariant?.price;
          const image = product?.selectedOrFirstAvailableVariant?.image;
          return (
            <li className="predictive-search-result-item" key={product.id}>
              <Link to={productUrl} onClick={closeSearch}>
                {image && (
                  <Image
                    alt={image.altText ?? ''}
                    src={image.url}
                    sizes="120px"
                    className="w-full"
                  />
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
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictiveQueries({
  queries,
  queriesDatalistId,
}: PartialPredictiveSearchResult<'queries', never> & {
  queriesDatalistId: string;
}) {
  if (!queries.length) return null;

  return (
    <datalist id={queriesDatalistId}>
      {queries.map((suggestion) => {
        if (!suggestion) return null;

        return <option key={suggestion.text} value={suggestion.text} />;
      })}
    </datalist>
  );
}

function SearchResultsPredictiveEmpty({
  term,
}: {
  term: React.MutableRefObject<string>;
}) {
  if (!term.current) {
    return null;
  }

  return (
    <p>
      No results found for <q>{term.current}</q>
    </p>
  );
}

/**
 * Hook that returns the predictive search results and fetcher and input ref.
 * @example
 * '''ts
 * const { items, total, inputRef, term, fetcher } = usePredictiveSearch();
 * '''
 **/
function usePredictiveSearch(): UsePredictiveSearchReturn {
  const fetcher = useFetcher<PredictiveSearchReturn>({key: 'search'});
  const term = useRef<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (fetcher?.state === 'loading') {
    term.current = String(fetcher.formData?.get('q') || '');
  }

  // capture the search input element as a ref
  useEffect(() => {
    if (!inputRef.current) {
      inputRef.current = document.querySelector('input[type="search"]');
    }
  }, []);

  const {items, total} =
    fetcher?.data?.result ?? getEmptyPredictiveSearchResult();

  return {items, total, inputRef, term, fetcher};
}
