import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import { useLoaderData, type MetaFunction } from 'react-router';
import {PAGE_WITH_SECTIONS_QUERY} from '~/graphql/PageQueries';
import {PageSections} from '~/components/PageSections';
import type {MetaobjectNode} from '~/types/index';

export const meta: MetaFunction = ({data}) => {
  const title = data?.page?.title ?? '';
  return [{title: `Alabama Chanin | ${title}`}];
};

export type PageLoaderData = {
  page: {
    id: string;
    title: string;
    body: string;
    metafield?: {
      references: {
        nodes: MetaobjectNode[];
      };
    } | null;
  };
};

export async function loader({
  context,
  params,
}: LoaderFunctionArgs): Promise<PageLoaderData> {
  const pageData = await context.storefront.query(
    PAGE_WITH_SECTIONS_QUERY(800),
    {
      variables: {
        handle: 'donate',
        country: context.storefront.i18n.country,
        language: context.storefront.i18n.language,
      },
    },
  );
  const page = pageData.page;
  if (!page) throw new Response('Not Found', {status: 404});
  return {page};
}

export default function Page() {
  const {page} = useLoaderData<PageLoaderData>();
  const sections = page.metafield?.references.nodes ?? [];
  const rawHtml = page.body;
  const imgRegex = /<img[^>]*>/i;
  const imgMatch = rawHtml.match(imgRegex);
  const imageTag = imgMatch ? imgMatch[0] : '';
  const contentHtml = imageTag ? rawHtml.replace(imgRegex, '') : rawHtml;

  const donateProducts =
    page.metafield?.references.nodes.find(
      (m) => m.handle === 'donate-products',
    ) || [];

  return (
    <div className="page">
      <div className="py-12 page px-[20px]">
        <header>
          <h1 className="sr-only" aria-label="Alabama Chanin Donate Page">
            {page.title}
          </h1>
        </header>
        <div className="grid gap-20 md:grid-cols-2 donate-page-content">
          <main dangerouslySetInnerHTML={{__html: contentHtml}} />
          {imageTag && (
            <div
              className="my-0 lg:my-24 page-image"
              dangerouslySetInnerHTML={{__html: imageTag}}
            />
          )}
        </div>
      </div>
      <div className="wrapper">
        <PageSections sections={sections} />
      </div>
    </div>
  );
}
