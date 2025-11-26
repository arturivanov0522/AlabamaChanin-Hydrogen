import {Analytics, getShopAnalytics} from '@shopify/hydrogen';
import {useEffect} from 'react';
import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  useRouteLoaderData,
} from 'react-router';
// Use a static PNG file in `public/assets` for the favicon href
const favicon = '/assets/wheel-54x54.png';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import {NotFoundPage} from '~/components/NotFound';
import {PageLayout} from '~/components/PageLayout';

export type RootLoader = typeof loader;

const GLOBAL_SETTINGS_QUERY = `#graphql
  query GlobalSettings {
    metaobjects(first: 1, type: "global_settings") {
      nodes {
        fields {
          key
          value
        }
      }
  }
}
`;

const CART_PROMO_QUERY = `#graphql
  query CartPromo {
    shop {
      cartText: metafield(namespace: "custom", key: "cart_text") {
        value
      }
      cartImage: metafield(namespace: "custom", key: "cart_image") {
        reference {
          ... on MediaImage {
            image {
              id
              altText
              url
              width
              height
            }
          }
        }
      }
    }
  }
`;

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    {rel: 'icon', type: 'image/png', href: favicon},
  ];
}

export async function loader(args: LoaderFunctionArgs) {
  const deferredData = loadDeferredData(args);
  // Fetch critical data and global settings in parallel
  const [criticalData, settingsResult, cartPromoResult] = await Promise.all([
    loadCriticalData(args),
    args.context.storefront.query(GLOBAL_SETTINGS_QUERY),
    args.context.storefront.query(CART_PROMO_QUERY),
  ]);
  // Transform settings fields array into a key/value map
  const globalSettingsNode = settingsResult.metaobjects.nodes[0];
  const globalSettings = globalSettingsNode
    ? globalSettingsNode.fields.reduce(
        (acc, field) => {
          acc[field.key] = field.value;
          return acc;
        },
        {} as Record<string, any>,
      )
    : {};

  return {
    ...deferredData,
    ...criticalData,
    globalSettings,
    publicStoreDomain: args.context.env.PUBLIC_STORE_DOMAIN,
    publicGaMeasurementId: args.context.env.PUBLIC_GA_MEASUREMENT_ID ?? null,
    shop: getShopAnalytics({
      storefront: args.context.storefront,
      publicStorefrontId: args.context.env.PUBLIC_STOREFRONT_ID,
    }),
    cartPromo: {
      text: cartPromoResult?.shop?.cartText?.value ?? null,
      image:
        (
          cartPromoResult?.shop?.cartImage?.reference as {
            image?: {
              id?: string | null;
              altText?: string | null;
              url: string;
              width?: number | null;
              height?: number | null;
            };
          } | null
        )?.image ?? null,
    },
    consent: {
      checkoutDomain: args.context.env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: args.context.env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context}: LoaderFunctionArgs) {
  const {storefront} = context;

  const [header] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'hydrogen-menu', // Adjust to your header menu handle
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {header};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'hydrogen-footer', // Adjust to your footer menu handle
      },
    })
    .catch((error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');

  return (
    <Analytics.Provider
      cart={data?.cart}
      shop={data?.shop}
      consent={data?.consent}
    >
      <GoogleAnalytics measurementId={data?.publicGaMeasurementId ?? null} />
      <Outlet />
    </Analytics.Provider>
  );
}

function NotFoundBoundary() {
  const data = useRouteLoaderData<RootLoader>('root');

  if (data) {
    return (
      <PageLayout {...data}>
        <NotFoundPage />
      </PageLayout>
    );
  }

  return <NotFoundPage />;
}

function GoogleAnalytics({measurementId}: {measurementId: string | null}) {
  useEffect(() => {
    if (!measurementId) return;
    // Don't inject twice
    if (typeof window === 'undefined') return;
    if ((window as any).gtag) return;

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    const inline = document.createElement('script');
    inline.innerHTML = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${measurementId}', {send_page_view: true});`;
    document.head.appendChild(inline);

    return () => {
      // leave scripts; cleaning can cause issues with next loads
    };
  }, [measurementId]);

  return null;
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return <NotFoundBoundary />;
    }
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="route-error">
      <h1>Oops</h1>
      <h2>{errorStatus}</h2>
      {errorMessage && (
        <fieldset>
          <pre>{errorMessage}</pre>
        </fieldset>
      )}
    </div>
  );
}

export function CatchBoundary() {
  return <NotFoundBoundary />;
}
