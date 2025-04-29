import type { ActionFunction } from '@shopify/remix-oxygen';

type SubscribeRequest = {
    email: string;
};

type KlaviyoResponse = {
    success: boolean;
    data: {
      is_subscribed?: boolean;
      [key: string]: any;
    };
};
  
export const action: ActionFunction = async ({ request }) => {
  const { email } = await request.json() as SubscribeRequest;

  const form = new URLSearchParams();
  form.append('g', 'TwRbKG'); // Replace with your actual Klaviyo list ID
  form.append('email', email);

  try {
    const response = await fetch(
      'https://manage.kmail-lists.com/ajax/subscriptions/subscribe',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      }
    );

    const res = (await response.json()) as KlaviyoResponse;
    return new Response(JSON.stringify({ success: res.success, data: res.data }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
