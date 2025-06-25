import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import { useLoaderData, type MetaFunction } from 'react-router';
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
      <div className="pb-12 pt-7 sm:pt-14 page wrapper-sm">
        <header>
          <h1 className="sr-only" aria-label="Alabama Chanin Site Map">
            {page.title}
          </h1>
        </header>
        <div className="grid gap-20 md:grid-cols-2 sm:px-[10%] lg:px-0">
          <h2 className="text-center txt-lg text-[1.8rem] xl:text-left xl:text-[3rem] xl:leading-[4rem]">Let us help you find your way:</h2>
          <div className="site-map" dangerouslySetInnerHTML={{__html: page.body}}></div>
        </div>
      </div>
    </div>
  );
}
