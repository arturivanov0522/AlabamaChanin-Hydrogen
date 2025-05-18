import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from '@remix-run/react';
import {PAGE_WITH_SECTIONS_QUERY} from '~/graphql/PageQueries';
import {PageSections} from '~/components/PageSections';
import type {MetaobjectNode} from '~/types/index';
import {RichText} from '@shopify/hydrogen';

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
}: LoaderFunctionArgs): Promise<PageLoaderData> {
  const pageData = await context.storefront.query(
    PAGE_WITH_SECTIONS_QUERY(800),
    {
      variables: {
        handle: 'site-map',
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

  return (
    <div className="page">
      <div className="page wrapper-sm py-12">
        <header>
          <h1 className="sr-only" aria-label="Alabama Chanin Site Map">
            {page.title}
          </h1>
        </header>
        <div className="grid md:grid-cols-2 gap-20">
          <h2 className="txt-lg">Let us help you find your way:</h2>
          <div dangerouslySetInnerHTML={{__html: page.body}}></div>
        </div>
      </div>
    </div>
  );
}
