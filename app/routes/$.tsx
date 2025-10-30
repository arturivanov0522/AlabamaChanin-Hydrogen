import type {LoaderFunctionArgs, MetaFunction} from '@shopify/remix-oxygen';
import {isRouteErrorResponse, useRouteError} from 'react-router';
import {NotFoundPage} from '~/components/NotFound';

export const meta: MetaFunction = () => [
  {title: 'Page Not Found | Alabama Chanin'},
  {name: 'robots', content: 'noindex'},
];

export async function loader({request}: LoaderFunctionArgs) {
  throw new Response(`${new URL(request.url).pathname} not found`, {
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
