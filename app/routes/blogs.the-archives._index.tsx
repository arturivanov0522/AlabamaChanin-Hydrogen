import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  Link,
  useLoaderData,
  useSearchParams,
  type MetaFunction,
} from 'react-router';
import {Image, RichText} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import Masonry, {ResponsiveMasonry} from 'react-responsive-masonry';

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [{title: `Alabama Chanin | ${data?.blog.title ?? ''} blog`}];
};

export async function loader(args: LoaderFunctionArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

/**
 * Recursively fetch all articles from the blog
 */
async function fetchAllArticles(
  context: any,
): Promise<{articles: any[]; blogData: any}> {
  const allArticles: any[] = [];
  let hasNextPage = true;
  let endCursor: string | null = null;
  let blogData: any = null;

  while (hasNextPage) {
    const variables: any = {
      blogHandle: 'the-archives',
      first: 250, // Fetch 250 articles at a time
      after: endCursor,
    };

    const {blog}: any = await context.storefront.query(BLOGS_QUERY, {
      variables,
    });

    if (blog?.articles?.nodes) {
      allArticles.push(...blog.articles.nodes);
      hasNextPage = blog.articles.pageInfo.hasNextPage;
      endCursor = blog.articles.pageInfo.endCursor;

      // Store blog metadata from first request
      if (!blogData) {
        blogData = {
          title: blog.title,
          metafield: blog.metafield,
          seo: blog.seo,
        };
      }
    } else {
      hasNextPage = false;
    }
  }

  return {articles: allArticles, blogData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request}: LoaderFunctionArgs) {
  // Fetch all articles by paginating through the entire list
  const {articles: allArticles, blogData} = await fetchAllArticles(context);

  // Create a blog object with all articles
  const blog = {
    title: blogData?.title || 'The Archives',
    metafield: blogData?.metafield,
    seo: blogData?.seo,
    articles: {
      nodes: allArticles,
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
        endCursor: null,
      },
    },
  };

  if (!blog?.articles) {
    throw new Response('Not found', {status: 404});
  }

  // Extract all unique years from article tags for fallback menu
  const years = Array.from(
    new Set(
      allArticles
        .flatMap((node: any) => node.tags || [])
        .filter((tag: string) => {
          // Only include tags that are valid 4-digit years
          const yearNum = parseInt(tag);
          return (
            tag &&
            /^\d{4}$/.test(tag) &&
            yearNum >= 1900 &&
            yearNum <= new Date().getFullYear() + 10
          );
        }),
    ),
  ).sort((a: string, b: string) => parseInt(a) - parseInt(b)); // Sort years ascending

  // Attempt to load a Shopify menu matching this blog handle
  // Ensure we supply the required language variable for the menu query
  const language = context.storefront.i18n?.language || 'EN';
  let menu = null;
  try {
    const menuData = await context.storefront.query(MENU_QUERY, {
      variables: {
        language,
        menuHandle: 'the-archives',
      },
    });
    menu = menuData.menu;
  } catch (err) {
    menu = null;
  }

  return {blog, menu, years};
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
  const {blog, menu, years} = useLoaderData<typeof loader>();
  const {articles} = blog;

  // Sort articles by year (oldest first)
  const sortedArticles = [...articles.nodes].sort((a: any, b: any) => {
    // Find year tags from article tags
    const getYearFromTags = (tags: string[] = []) => {
      const yearTag = tags.find((tag) => /^\d{4}$/.test(tag));
      return yearTag ? parseInt(yearTag) : 9999; // Use 9999 for missing years to put them last
    };

    const yearA = getYearFromTags(a.tags);
    const yearB = getYearFromTags(b.tags);

    // If both have the same year, sort by published date (oldest first)
    if (yearA === yearB) {
      const dateA = new Date(a.publishedAt).getTime();
      const dateB = new Date(b.publishedAt).getTime();
      return dateA - dateB;
    }

    return yearA - yearB; // Ascending order (oldest first)
  });

  // Determine which articles are the first of their year
  const seenYears = new Set<string>();
  const articlesWithFirstOfYear = sortedArticles.map((article: any) => {
    // Find year tag from article tags
    const yearTag = article.tags?.find((tag: string) => /^\d{4}$/.test(tag));
    const isFirstOfYear = yearTag && !seenYears.has(yearTag);
    if (yearTag) {
      seenYears.add(yearTag);
    }
    return {...article, isFirstOfYear, yearTag};
  });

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
                to={item.url || '#'}
                className="mx-4 mb-4 leading-normal text-center txt-title-caps lg:mx-10"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
      ) : (
        years.length > 0 && (
          <nav className="flex items-center justify-center max-w-full my-12 overflow-x-scroll blog-tags-menu">
            {years.map((year: string) => (
              <a
                key={year}
                href={`#year-${year}`}
                className="mx-6 txt-title-caps"
                onClick={(e) => {
                  e.preventDefault();
                  const element = document.getElementById(`year-${year}`);
                  if (element) {
                    const elementPosition = element.getBoundingClientRect().top;
                    const offsetPosition =
                      elementPosition + window.pageYOffset - 130;

                    window.scrollTo({
                      top: offsetPosition,
                      behavior: 'smooth',
                    });
                  }
                }}
              >
                {year}
              </a>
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
        <ResponsiveMasonry
          columnsCountBreakPoints={{350: 1, 750: 2, 900: 3, 1200: 4}}
        >
          <Masonry gutter="50px">
            {articlesWithFirstOfYear.map((article: any, index: number) => (
              <ArticleItem
                article={article}
                key={article.id}
                loading={index < 2 ? 'eager' : 'lazy'}
                isFirstOfYear={article.isFirstOfYear}
                yearTag={article.yearTag}
              />
            ))}
          </Masonry>
        </ResponsiveMasonry>
      </div>
    </div>
  );
}

function ArticleItem({
  article,
  loading,
  isFirstOfYear,
  yearTag,
}: {
  article: ArticleItemFragment;
  loading?: HTMLImageElement['loading'];
  isFirstOfYear?: boolean;
  yearTag?: string;
}) {
  const titleParts = article.title.split(',').map((part) => part.trim());

  return (
    <div
      className={`w-full sm:mb-18 blog-article`}
      key={article.id}
      id={isFirstOfYear && yearTag ? `year-${yearTag}` : undefined}
    >
      <Link to={`/blogs/${article.blog.handle}/${article.handle}`}>
        {article.image && (
          <div className="blog-article-image">
            <Image
              alt={article.image.altText || article.title}
              data={article.image}
              loading={loading}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>
        )}
        <h3
          className={`mt-4 mb-0 font-book font-[1.6rem] leading-[2.6rem] tracking-wide`}
        >
          {titleParts[0]}
        </h3>
        <p className="mt-1 font-book text-title-sm">{titleParts[1]}</p>
      </Link>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query BlogTheArchives(
    $language: LanguageCode
    $blogHandle: String!
    $first: Int
    $after: String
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
        query: "tag_not:hidden",
        first: $first,
        after: $after,
        sortKey: PUBLISHED_AT,
        reverse: true
      ) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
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
