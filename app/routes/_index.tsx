import {useLoaderData, type MetaFunction} from 'react-router';
import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {HOME_PAGE_SECTIONS_QUERY} from '~/graphql/PageQueries';
import type {HomePageSectionsData, MetaobjectField} from '~/types/index';
import {PageSections} from '~/components/PageSections';

export type IndexLoaderData = {
  homepageSections: HomePageSectionsData;
  shop: {
    name: string;
    description: string;
  };
};

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [
    {
      title: data?.shop?.name
        ? `${data.shop.name} | Home`
        : 'Alabama Chanin | Home',
    },
    {
      name: 'description',
      content:
        data?.shop?.description ||
        'Shop the latest from our collection of organically produced, thoughtfully designed, women‘s fashion, home textiles, tabletop, DIY, and more. Made in the USA.',
    },
  ];
};

export async function loader({
  context,
}: LoaderFunctionArgs): Promise<IndexLoaderData> {
  const [homepageSections, shopData] = await Promise.all([
    context.storefront.query(HOME_PAGE_SECTIONS_QUERY(2000), {
      variables: {
        metaobjectType: 'home_page',
        handle: 'home-page',
        country: context.storefront.i18n.country,
        language: context.storefront.i18n.language,
      },
    }),
    context.storefront.query(SHOP_QUERY),
  ]);

  return {
    homepageSections,
    shop: {
      name: shopData.shop?.name || 'Alabama Chanin',
      description: shopData.shop?.description || '',
    },
  };
}

export default function Homepage() {
  const {homepageSections} = useLoaderData<IndexLoaderData>();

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

const SHOP_QUERY = `#graphql
  query ShopInfo {
    shop {
      name
      description
    }
  }
` as const;
