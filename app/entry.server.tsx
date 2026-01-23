import type {EntryContext, AppLoadContext} from '@shopify/remix-oxygen';
import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {createContentSecurityPolicy} from '@shopify/hydrogen';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: AppLoadContext,
) {
  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
    // Explicitly allow video/audio from your store + custom CDN
    mediaSrc: [
      "'self'",
      'https://cdn.shopify.com',
      'https://shopify.com',
      `https://${context.env.PUBLIC_STORE_DOMAIN}`,
      'https://shop.alabamachanin.com',
    ],
    // Allow fonts loaded via data: URIs and external services
    fontSrc: [
      "'self'",
      'data:',
      'https://cdn.shopify.com',
      'https://shopify.com',
      `https://${context.env.PUBLIC_STORE_DOMAIN}`,
      'https://*.klaviyo.com',
      'https://fonts.gstatic.com',
    ],
    // Explicitly allow images (required for GTM/GA pixels, Facebook)
    imgSrc: [
      "'self'",
      'data:',
      'https://cdn.shopify.com',
      'https://shopify.com',
      `https://${context.env.PUBLIC_STORE_DOMAIN}`,
      'https://*.google.com',
      'https://*.google-analytics.com',
      'https://*.googletagmanager.com',
      'https://*.gstatic.com',
      'https://*.facebook.com',
      'https://d3k81ch9hvuctc.cloudfront.net',
    ],
    // Allow frames for GTM
    frameSrc: ["'self'", 'https://*.googletagmanager.com'],
    // Allow styles (Klaviyo, Google Fonts)
    styleSrc: [
      "'self'",
      "'unsafe-inline'",
      'https://cdn.shopify.com',
      'https://shopify.com',
      `https://${context.env.PUBLIC_STORE_DOMAIN}`,
      'https://*.google.com',
      'https://*.googleapis.com',
      'https://*.klaviyo.com',
    ],
    // Allow connections for source maps and tracking to Shopify CDN + dev hosts
    connectSrc: [
      "'self'",
      'https://monorail-edge.shopifysvc.com',
      'https://cdn.shopify.com',
      'https://shopify.com',
      `https://${context.env.PUBLIC_STORE_DOMAIN}`,
      'http://localhost:*',
      'ws://localhost:*',
      'ws://127.0.0.1:*',
      'ws://*.tryhydrogen.dev:*',
      'https://*.googletagmanager.com',
      'https://*.google-analytics.com',
      'https://*.google.com',
      'https://*.gstatic.com',
      'https://*.klaviyo.com',
      'https://*.klaviyomarketing.com',
      'https://*.facebook.com',
    ],
    scriptSrc: [
      "'self'",
      "'strict-dynamic'",
      'https://cdn.shopify.com',
      'https://shopify.com',
      `https://${context.env.PUBLIC_STORE_DOMAIN}`,
      'https://*.googletagmanager.com',
      'https://*.google-analytics.com',
      'https://*.klaviyo.com',
      'https://static-tracking.klaviyo.com',
    ],
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}
