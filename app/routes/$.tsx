import type {LoaderFunctionArgs, MetaFunction} from '@shopify/remix-oxygen';
import {isRouteErrorResponse, useRouteError} from 'react-router';
import {NotFoundPage} from '~/components/NotFound';

export const meta: MetaFunction = () => [
  {title: 'Page Not Found | Alabama Chanin'},
  {name: 'robots', content: 'noindex'},
];

export async function loader({request}: LoaderFunctionArgs) {
  const path = new URL(request.url).pathname;

  // Send a fire-and-forget notification to Slack when a 404 is served.
  // Configure `SLACK_WEBHOOK_URL` in your environment to enable this.
  try {
    const webhook = (process.env as any).SLACK_WEBHOOK_URL;
    if (webhook) {
      const payload = {
        text: `404 Not Found: <${new URL(request.url).href}|${path}> requested at ${new Date().toISOString()}`,
      } as any;

      // Fire-and-forget; don't await to avoid blocking the response.
      // Add lightweight logging so we can verify the attempt in dev.
      void fetch(webhook, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      })
        .then((res) => {
          if (!res.ok) {
            console.warn(
              `Slack webhook returned ${res.status} for 404 ${path}`,
            );
          } else {
            console.warn(`Slack webhook POST sent for 404 ${path}`);
          }
        })
        .catch((err) => {
          console.warn('Error posting Slack webhook for 404:', err);
        });
    } else {
      // Helpful debug message when webhook isn't configured in dev
      console.warn(
        'SLACK_WEBHOOK_URL not set — skipping 404 Slack notification',
      );
    }
  } catch (err) {
    // Swallow any errors to ensure we still return the 404 to the client.
    console.warn('Error while attempting to post 404 Slack webhook:', err);
  }

  throw new Response(`${path} not found`, {
    status: 404,
  });
}

export default function CatchAllPage() {
  return <NotFoundPage />;
}

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  throw error;
}
