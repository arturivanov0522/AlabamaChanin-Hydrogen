import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  Link,
  useLoaderData,
  useSearchParams,
  type MetaFunction,
} from 'react-router';
import {Image, getPaginationVariables, RichText} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';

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

  // Build variables for the blog query
  const variables = {
    blogHandle: params.blogHandle,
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
  );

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
  const filteredArticles = tag
    ? articles.nodes.filter((article) => article.tags?.includes(tag))
    : [];

  return (
    <div className="blog wrapper">
      <h1
        className="text-center sr-only txt-title-caps"
        aria-label={`Alabama Chanin ${blog.title} blog`}
      >
        {blog.title}
      </h1>
      {menu ? (
        <nav className="flex items-center justify-center my-12 blog-menu">
          {menu.items.map((item) => (
            <Link key={item.id} to={item.url} className="mx-6 txt-title-caps">
              {item.title}
            </Link>
            // {item.items?.length > 0 && (
            //   <ul>
            //     {item.items.map((sub) => (
            //       <li key={sub.id}>
            //         <Link to={sub.url}>{sub.title}</Link>
            //       </li>
            //     ))}
            //   </ul>
            // )}
          ))}
        </nav>
      ) : (
        <nav className="flex items-center justify-center my-12 blog-tags-menu">
          {tags.length > 0 && <Link className="mx-6 txt-title-caps" to=".">All</Link>}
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
      )}
      {blog.metafield?.value && (
        <div className="text-center blog-richtext wrapper-xs">
          <RichText data={blog.metafield.value} />
        </div>
      )}

      <div className="blog-grid">
        {tag ? (
          filteredArticles.length > 0 ? (
            filteredArticles.map((article) => (
              <ArticleItem article={article} key={article.id} loading="lazy" />
            ))
          ) : (
            <p className="mt-16 text-center">No articles with tag {tag}</p>
          )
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
    <div className="sm:mb-18 blog-article" key={article.id}>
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
        <h3 className="mt-6 mb-2 font-roman font-[1.6rem] leading-[2.6rem]">{article.title}</h3>
        <small className="text-[1.1rem] tracking-[.08em] font-medium m-0 uppercase">{publishedAt}</small>
      </Link>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query Blog(
    $language: LanguageCode
    $blogHandle: String!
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
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        sortKey: PUBLISHED_AT,
        reverse: true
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
