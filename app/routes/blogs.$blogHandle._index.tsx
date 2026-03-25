import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  Link,
  useLoaderData,
  useSearchParams,
  type MetaFunction,
  isRouteErrorResponse,
  useRouteError,
} from 'react-router';
import {Image, getPaginationVariables, RichText} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {IconArrow} from '~/assets/icons';
import {NotFoundPage} from '~/components/NotFound';

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [{title: `Alabama Chanin | ${data?.blog.title ?? ''} blog`}];
};

export async function loader(args: LoaderFunctionArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({
  context,
  request,
  params,
}: LoaderFunctionArgs) {
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 48,
  });

  if (!params.blogHandle) {
    throw new Response(`blog not found`, {status: 404});
  }

  const searchParams = new URL(request.url).searchParams;
  const userTag = searchParams.get('tag');
  const queryParts = ['tag_not:hidden'];
  if (userTag) {
    queryParts.unshift(`tag:"${userTag.replace(/"/g, '\\"')}"`);
  }
  const query = queryParts.join(' ');

  // Build variables for the blog query
  const variables = {
    blogHandle: params.blogHandle,
    query,
    sortKey: userTag ? undefined : 'PUBLISHED_AT',
    reverse: userTag ? undefined : true,
    ...paginationVariables,
  };
  const [{blog}] = await Promise.all([
    context.storefront.query(BLOGS_QUERY, {variables}),
  ]);

  if (!blog?.articles) {
    throw new Response('Not found', {status: 404});
  }

  // Extract all unique tags from the returned articles for fallback menu
  const tags = Array.from(
    new Set(blog.articles.nodes.flatMap((node) => node.tags || [])),
  ).filter((t) => t.toLowerCase() !== 'hidden');

  // Attempt to load a Shopify menu matching this blog handle
  // Ensure we supply the required language variable for the menu query
  const language = context.storefront.i18n?.language || 'EN';
  let menu = null;
  try {
    const menuData = await context.storefront.query(MENU_QUERY, {
      variables: {
        language,
        menuHandle: params.blogHandle,
      },
    });
    menu = menuData.menu;
  } catch (err) {
    menu = null;
  }

  return {blog, menu, tags};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  return {};
}

export default function Blog() {
  const {blog, menu, tags} = useLoaderData<typeof loader>();
  const {articles} = blog;
  const [searchParams] = useSearchParams();
  const tag = searchParams.get('tag');

  return (
    <div className="blog wrapper sm:px-[20px]">
      <h1
        className={`text-center txt-title-caps lg:mb-12`}
        aria-label={`Alabama Chanin ${blog.title} blog`}
      >
        {blog.title}
      </h1>

      {menu ? (
        <div className="max-w-full overflow-y-auto">
          <nav className="flex items-center justify-center my-30 blog-menu lg:mt-8 lg:mb-16">
            {menu.items.map((item) => (
              <Link
                key={item.id}
                to={item.url}
                className="mx-4 mb-4 leading-normal text-center txt-title-caps lg:mx-10"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
      ) : (
        tags.length > 0 && (
          <nav className="flex items-center justify-center max-w-full my-12 overflow-x-scroll blog-tags-menu">
            {tags.length > 0 && (
              <Link className="mx-6 txt-title-caps" to=".">
                All
              </Link>
            )}
            {tags.map((tag) => (
              <Link
                key={tag}
                to={`?tag=${encodeURIComponent(tag)}`}
                className="mx-6 txt-title-caps"
              >
                {tag}
              </Link>
            ))}
          </nav>
        )
      )}
      {blog.metafield?.value && (
        <div className="text-center blog-richtext wrapper-xs">
          <RichText data={blog.metafield.value} />
        </div>
      )}

      <div className="blog-grid">
        {tag && articles.nodes.length === 0 ? (
          <p className="mt-16 text-center">No articles with tag {tag}</p>
        ) : (
          <PaginatedResourceSection
            connection={articles}
            resourcesClassName="masonry"
          >
            {({node: article, index}) => (
              <ArticleItem
                article={article}
                key={article.id}
                loading={index < 2 ? 'eager' : 'lazy'}
              />
            )}
          </PaginatedResourceSection>
        )}
      </div>
    </div>
  );
}

function ArticleItem({
  article,
  loading,
}: {
  article: ArticleItemFragment;
  loading?: HTMLImageElement['loading'];
}) {
  const publishedAt = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt!));
  return (
    <div
      className={`press-article w-full sm:mb-18 blog-article`}
      key={article.id}
    >
      <Link to={`/blogs/${article.blog.handle}/${article.handle}`}>
        {article.image && (
          <div className="blog-article-image">
            <Image
              alt={article.image.altText || article.title}
              // aspectRatio="3/2"
              data={article.image}
              loading={loading}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>
        )}
        <small
          className={`${article.blog.handle == 'press' ? 'hidden' : 'inline-block'} text-[.8rem] tracking-[.02em] m-0 mt-8 uppercase`}
        >
          {publishedAt}
        </small>
        <h3
          className={`${article.blog.handle == 'press' ? 'font-roman mt-6' : 'uppercase'} mb-1 font-[1.6rem] leading-[2.6rem]`}
        >
          {article.title}
        </h3>
        <small
          className={`${article.blog.handle == 'press' ? '' : 'hidden'} text-[1.1rem] tracking-[.08em] font-medium m-0 uppercase`}
        >
          {publishedAt}
        </small>
        <div className="mt-3">
          <span className="font-medium uppercase text-[1.1rem] tracking-[.14em] flex items-center gap-4">
            Read more
            <IconArrow color="dark" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query Blog(
    $language: LanguageCode
    $blogHandle: String!
    $query: String
    $sortKey: ArticleSortKeys
    $reverse: Boolean
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      title
      seo {
        title
        description
      }
      metafield(namespace: "custom", key: "text") {
        value
        type
        reference {
          ... on Metaobject {
            fields {
              key
              value
            }
          }
        }
      }
      articles(
        query: $query,
        sortKey: $sortKey,
        reverse: $reverse,
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          hasNextPage
          endCursor
          startCursor
        }

      }
    }
  }
  fragment ArticleItem on Article {
    author: authorV2 {
      name
    }
    contentHtml
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    publishedAt
    tags
    title
    blog {
      handle
    }
  }
` as const;

const MENU_QUERY = `#graphql
  query BlogMenu(
    $language: LanguageCode
    $menuHandle: String!
  ) @inContext(language: $language) {
    menu(handle: $menuHandle) {
      items {
        id
        title
        url
        items {
          id
          title
          url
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
