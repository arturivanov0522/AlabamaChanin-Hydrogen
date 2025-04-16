import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Banner} from '../components/Banner';
import {Blockquote} from '../components/Blockquote';
import {useLoaderData, type MetaFunction} from '@remix-run/react';

interface HomeSectionField {
  key: string;
  value: string;
}

interface HomeSection {
  type: string;
  fields: HomeSectionField[];
}

export const meta: MetaFunction = () => {
  return [{title: 'Alabama Chanin | Home'}];
};

export async function loader({context}: LoaderFunctionArgs) {
  const homepageSections = await context.storefront.query(
    HOMEPAGE_SECTIONS_QUERY,
    {
      variables: {
        country: context.storefront.i18n.country,
        language: context.storefront.i18n.language,
      },
    },
  );
  return {homepageSections};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
export default function Homepage() {
  const {homepageSections} = useLoaderData<typeof loader>();
  return (
    <div className="home">
      {(() => {
        const sectionsField = homepageSections?.metaobject?.fields.find(
          (f) => f.key === 'sections',
        );
        const sections = sectionsField?.references?.nodes ?? [];
        return sections.map((section: HomeSection, idx: number) => {
          const fieldMap: Record<string, string> = Object.fromEntries(
            section.fields.map((f: HomeSectionField) => [f.key, f.value]),
          );
          switch (section.type) {
            case 'blockquote':
              return <Blockquote key={idx} title={fieldMap['title']} />;
            case 'banner':
              return (
                <Banner
                  key={idx}
                  media={fieldMap['media']}
                  title={fieldMap['title']}
                  text={fieldMap['text']}
                />
              );
            default:
              return null;
          }
        });
      })()}
    </div>
  );
}

const HOMEPAGE_SECTIONS_QUERY = `#graphql
query HomePageSections($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
  metaobject(handle: {type: "home_page", handle: "home-page"}) {
    fields {
      key
      type
      references(first: 10) {
        nodes {
          ... on Metaobject {
            id
            type
            handle
            fields {
              key
              type
              value
            }
          }          
        }
      }
    }
  }
}
` as const;
