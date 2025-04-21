import {useLoaderData, type MetaFunction} from '@remix-run/react';
import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {DYNAMIC_PAGE_SECTIONS_QUERY} from '~/graphql/PageQueries';
import type {DynamicPageSectionsData, MetaobjectField} from '~/types/index';
import {PageSections} from '~/components/PageSections';

export type IndexLoaderData = {
  homepageSections: DynamicPageSectionsData;
};

export const meta: MetaFunction = () => {
  return [{title: 'Alabama Chanin | Home'}];
};

export async function loader({
  context,
}: LoaderFunctionArgs): Promise<IndexLoaderData> {
  const homepageSections = await context.storefront.query(
    DYNAMIC_PAGE_SECTIONS_QUERY,
    {
      variables: {
        metaobjectType: 'home_page',
        handle: 'home-page',
        country: context.storefront.i18n.country,
        language: context.storefront.i18n.language,
      },
    },
  );
  return {homepageSections};
}

export default function Homepage() {
  const {homepageSections} = useLoaderData<IndexLoaderData>();

  console.log('homepageSections', homepageSections);
  const sectionsField = homepageSections?.metaobject?.fields.find(
    (f: MetaobjectField) => f.key === 'sections',
  );
  const sections = sectionsField?.references?.nodes ?? [];
  return (
    <div className="page">
      <PageSections sections={sections} />
    </div>
  );
}
