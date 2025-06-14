import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from '@remix-run/react';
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
  if (!params.handle) throw new Error('Missing page handle');
  const pageData = await context.storefront.query(
    PAGE_WITH_SECTIONS_QUERY(1600),
    {
      variables: {
        handle: params.handle,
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
  console.log(`sections >>> `, sections);
  return (
    <div className="page">
      <PageSections sections={sections} page={page.title} />
    </div>
  );
}
