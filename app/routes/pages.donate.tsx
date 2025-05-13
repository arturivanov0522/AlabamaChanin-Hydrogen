import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from '@remix-run/react';
import {PAGE_WITH_SECTIONS_QUERY} from '~/graphql/PageQueries';
import type {MetaobjectNode} from '~/types/index';
import {RichText} from '@shopify/hydrogen';

export const meta: MetaFunction = ({data}) => {
  const title = data?.page?.title ?? '';
  return [{title: `Hydrogen | ${title}`}];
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
}: LoaderFunctionArgs): Promise<PageLoaderData> {
  const pageData = await context.storefront.query(PAGE_WITH_SECTIONS_QUERY, {
    variables: {
      handle: 'donate',
      country: context.storefront.i18n.country,
      language: context.storefront.i18n.language,
    },
  });
  const page = pageData.page;
  if (!page) throw new Response('Not Found', {status: 404});
  return {page};
}

export default function Page() {
  const {page} = useLoaderData<PageLoaderData>();

  return (
    <div className="wrapper">
      {page.title}
      <RichText content={page.body} />
    </div>
  );
}
