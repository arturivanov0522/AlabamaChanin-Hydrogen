import type {LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {json} from 'react-router';

export async function loader({request}: LoaderFunctionArgs) {
  const webhook = (process.env as any).SLACK_WEBHOOK_URL;
  if (!webhook) {
    console.warn('SLACK_WEBHOOK_URL not set — cannot send test Slack message');
    return json(
      {ok: false, reason: 'SLACK_WEBHOOK_URL not set'},
      {status: 500},
    );
  }

  const payload = {
    text: `Test Slack message from local dev at ${new Date().toISOString()}`,
  };

  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      console.warn(`Slack test webhook returned ${res.status}`);
      return json({ok: false, status: res.status}, {status: 502});
    }

    console.warn('Slack test webhook POST sent successfully');
    return json({ok: true});
  } catch (err) {
    console.warn('Error sending Slack test webhook:', err);
    return json({ok: false, reason: String(err)}, {status: 500});
  }
}

export default function SlackTest() {
  return null;
}
