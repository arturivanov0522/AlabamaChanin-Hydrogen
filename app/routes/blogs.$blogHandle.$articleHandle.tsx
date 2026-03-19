import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';

import {
  useLoaderData,
  type MetaFunction,
  redirect,
  Link,
  isRouteErrorResponse,
  useRouteError,
} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {Share} from '~/components/Share';
import {IconArrow} from '~/assets/icons';
import {Carousel} from '~/components/Carousel';
import {NotFoundPage} from '~/components/NotFound';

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
async function loadCriticalData({
  context,
  params,
  request,
}: LoaderFunctionArgs) {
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

  let article = blog?.articleByHandle;

  if (!article) {
    const url = new URL(request.url);
    const isPreview =
      url.searchParams.has('preview_key') ||
      url.searchParams.has('_fd') ||
      url.searchParams.has('pb');

    if (!isPreview) {
      throw redirect('/');
    }

    // If we're in preview mode but Storefront API returned null for the hidden article,
    // provide a minimal mockup so the page can still render and signify it is working.
    article = {
      title: 'Preview Placeholder',
      contentHtml:
        '<p><em>This article is hidden. Storefront API does not return content for unpublished articles in this exact format.</em></p>',
      publishedAt: new Date().toISOString(),
      author: {name: 'Preview'},
      image: null,
      seo: {title: 'Preview', description: 'Preview'},
    };
  }

  // get the blog title and pass it to the component
  const articles = blog?.articles?.nodes || [];
  const index = articles.findIndex((a: any) => a.handle === articleHandle);
  const prevArticle = index > 0 ? articles[index - 1] : null;
  const nextArticle = index < articles.length - 1 ? articles[index + 1] : null;

  return {
    article,
    prevArticle,
    nextArticle,
    blogHandle,
    blogTitle: blog?.title || '',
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

export default function Article() {
  const {article, prevArticle, nextArticle, blogHandle, blogTitle} =
    useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  const publishedDate = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));

  // Process carousel data
  const carouselData = article?.carousel?.reference;
  let carouselItems: any[] = [];
  let carouselTitle = '';

  if (carouselData && carouselData.fields) {
    // Find the title field
    const titleField = carouselData.fields.find(
      (field: any) => field.key === 'title',
    );
    carouselTitle = titleField?.value || '';

    // Find the items field and extract carousel items
    const itemsField = carouselData.fields.find(
      (field: any) => field.key === 'items',
    );
    if (itemsField && itemsField.references?.nodes) {
      carouselItems = itemsField.references.nodes.map((item: any) => {
        const fields = item.fields || [];
        const imageField = fields.find((field: any) => field.key === 'image');

        return {
          image: imageField?.reference?.image || null,
        };
      });
    }
  }

  return (
    <div className={`px-[30px] mb-24 article wrapper-sm max-w-[980px]`}>
      {blogHandle == 'the-journal' ? (
        <div className="my-4">
          <Link
            to={`/blogs/the-journal`}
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

      {carouselItems.length > 0 ? (
        <div>
          <Carousel
            title={''}
            items={carouselItems}
            useArrows={true}
            loop={true}
            type={'blog'}
            singleSlide={true}
          />
        </div>
      ) : (
        image && <Image data={image} sizes="90vw" loading="eager" />
      )}

      {blogHandle == 'the-journal' && (
        <h1 className="text-left txt-title-caps font-book text-[1.9rem] tracking-normal mb-1">
          <div className="text-[9px] tracking-normal font-light mb-3 antialiased">
            {publishedDate}
            {/* &middot; {author?.name} */}
          </div>
          <span className="text-[1.9rem] leading-[2.6rem] mb-2 inline-block">
            {title}
          </span>
        </h1>
      )}

      <div
        dangerouslySetInnerHTML={{__html: contentHtml}}
        className={`${blogHandle == 'press' ? 'mt-8 pt-8 border-t-1 border-t-gray-300 press-article' : 'journal-article'} article`}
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
        carousel: metafield(namespace: "custom", key: "carousel") {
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
                references(first: 10) {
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

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  throw error;
}
