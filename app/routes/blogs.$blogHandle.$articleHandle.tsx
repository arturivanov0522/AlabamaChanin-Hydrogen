import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction, Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {Share} from '~/components/Share';
import {IconArrow} from '~/assets/icons';

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [{title: `Alabama Chanin | ${data?.article.title ?? ''} article`}];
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
async function loadCriticalData({context, params}: LoaderFunctionArgs) {
  const {blogHandle, articleHandle} = params;

  if (!articleHandle || !blogHandle) {
    throw new Response('Not found', {status: 404});
  }

  const [{blog}] = await Promise.all([
    context.storefront.query(ARTICLE_QUERY, {
      variables: {blogHandle, articleHandle},
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!blog?.articleByHandle) {
    throw new Response(null, {status: 404});
  }

  // get the blog title and pass it to the component

  const article = blog.articleByHandle;
  const articles = blog.articles.nodes;
  const index = articles.findIndex((a) => a.handle === articleHandle);
  const prevArticle = index > 0 ? articles[index - 1] : null;
  const nextArticle = index < articles.length - 1 ? articles[index + 1] : null;

  return {article, prevArticle, nextArticle, blogHandle, blogTitle: blog.title};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  return {};
}

export default function Article() {
  const {article, prevArticle, nextArticle, blogHandle, blogTitle} =
    useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  const publishedDate = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  // const blogHandle = article.blog?.handle ?? 'press';

  return (
    <div
      className={`${blogHandle == 'press' ? 'sm:px-[13%] lg:max-w-[860px] lg:px-[20px]' : 'px-[30px]'} mb-24 article wrapper-sm max-w-[1220px]`}
    >
      {blogHandle == 'the-journal' ? (
        <div className="my-4">
          <Link
            to={`'/blogs/the-journal'}`}
            className="font-medium uppercase tracking-[.12em] text-[1.1rem]"
          >
            Back to Journal
          </Link>
        </div>
      ) : (
        <div className="my-12 text-center">
          <span className="font-medium uppercase tracking-[.17em] text-[1.1rem] leading-normal xl:mb-10 inline-block">
            {blogTitle}
          </span>
          <h1 className="mt-12 mb-20 font-medium uppercase tracking-[.17em] text-[1.1rem] leading-normal xl:mb-20">
            {article.title}
          </h1>
        </div>
      )}

      {image && (
        <div className="relative">
          {prevArticle && (
            <Link
              to={`/blogs/${blogHandle}/${prevArticle.handle}`}
              aria-label="Previous article"
              className={`${blogHandle == 'the-journal' ? 'hidden' : 'hidden sm:block'} absolute top-[50%] translate-y-[-50%] left-[-50px] rotate-180 xl:left-[-140px]`}
            >
              <IconArrow
                color="dark"
                className="w-[16px] h-[16px] xl:w-[20px] xl:h-[20px]"
              />
            </Link>
          )}
          <Image data={image} sizes="90vw" loading="eager" />
          {nextArticle && (
            <Link
              to={`/blogs/${blogHandle}/${nextArticle.handle}`}
              aria-label="Next article"
              className={`${blogHandle == 'the-journal' ? 'hidden' : 'hidden sm:block'} absolute top-[50%] translate-y-[-50%] right-[-50px] xl:right-[-140px]`}
            >
              <IconArrow
                color="dark"
                className="w-[16px] h-[16px] xl:w-[20px] xl:h-[20px]"
              />
            </Link>
          )}
        </div>
      )}

      {blogHandle == 'the-journal' && (
        <h1 className="text-left txt-title-caps font-book text-[1.9rem] tracking-normal mb-1">
          <div className="text-[9px] tracking-normal font-light mb-3 antialiased">
            {publishedDate} &middot; {author?.name}
          </div>
          {blogTitle && <span className="block mb-6">{blogTitle}</span>}
          <span className="text-[1.9rem] leading-[2.6rem] mb-2 inline-block">
            {title}
          </span>
        </h1>
      )}

      <div
        dangerouslySetInnerHTML={{__html: contentHtml}}
        className={`${blogHandle == 'press' ? 'mt-8 pt-8 border-t-1 border-t-gray-300 press-article' : 'journal-article'} article [&_a]:underline`}
      />

      <Share />

      <div className="flex justify-between mt-12 article-navigation">
        {prevArticle && (
          <Link
            to={`/blogs/${blogHandle}/${prevArticle.handle}`}
            aria-label="Previous article"
            className="text-[1.3rem] leading-normal"
          >
            ← {prevArticle.title}
          </Link>
        )}
        {nextArticle && (
          <Link
            to={`/blogs/${blogHandle}/${nextArticle.handle}`}
            aria-label="Next article"
            className="text-[1.3rem] leading-normal"
          >
            {nextArticle.title} →
          </Link>
        )}
      </div>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog#field-blog-articlebyhandle
const ARTICLE_QUERY = `#graphql
  query Article(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      title
      articleByHandle(handle: $articleHandle) {
        title
        contentHtml
        publishedAt
        author: authorV2 {
          name
        }
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
      }
      articles(first: 100) {
        nodes {
          handle
          title
        }
      }
    }
  }
` as const;
