import {useEffect} from 'react';
import {useAnalytics} from '@shopify/hydrogen';
import {useLocation} from 'react-router';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

export function GoogleTagManager({containerId}: {containerId: string | null}) {
  const {subscribe} = useAnalytics();
  const location = useLocation();

  useEffect(() => {
    if (!containerId) return;

    // Initialize dataLayer
    window.dataLayer = window.dataLayer || [];

    // GTM Script Injection
    const scriptId = 'gtm-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
      script.id = scriptId;

      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }

      window.dataLayer.push({
        'gtm.start': new Date().getTime(),
        event: 'gtm.js',
      });
    }
  }, [containerId]);

  // Page View
  useEffect(() => {
    if (!containerId) return;

    const searchParams = new URLSearchParams(location.search);
    const utmSource = searchParams.get('utm_source');
    const utmMedium = searchParams.get('utm_medium');
    const utmCampaign = searchParams.get('utm_campaign');
    const utmId = searchParams.get('utm_id');
    const utmTerm = searchParams.get('utm_term');
    const utmContent = searchParams.get('utm_content');
    const kx = searchParams.get('_kx');
    
    // Additional common Klaviyo custom parameters
    const flowId = searchParams.get('flow_id');
    const messageId = searchParams.get('message_id');
    const variationId = searchParams.get('variation_id');
    const campaignId = searchParams.get('campaign_id');
    const discount = searchParams.get('discount');

    const pageViewData: any = {
      event: 'page_view',
      page_location: window.location.href,
      page_path: location.pathname,
      page_title: document.title,
    };

    // Add standard UTM parameters
    if (utmSource) pageViewData.campaign_source = utmSource;
    if (utmMedium) pageViewData.campaign_medium = utmMedium;
    if (utmCampaign) pageViewData.campaign_name = utmCampaign;
    if (utmId) pageViewData.campaign_id = utmId;
    if (utmTerm) pageViewData.campaign_term = utmTerm;
    if (utmContent) pageViewData.campaign_content = utmContent;
    
    // Add Klaviyo specific parameters
    if (kx) pageViewData.klaviyo_profile_id = kx;
    if (flowId) pageViewData.klaviyo_flow_id = flowId;
    if (messageId) pageViewData.klaviyo_message_id = messageId;
    if (variationId) pageViewData.klaviyo_variation_id = variationId;
    if (campaignId && !utmId) pageViewData.campaign_id = campaignId; // Fallback if campaign_id is used instead of utm_id
    if (discount) pageViewData.discount_code = discount;

    window.dataLayer.push(pageViewData);
  }, [location, containerId]);

  // Event Subscriptions
  useEffect(() => {
    if (!containerId) return;

    // Product Viewed -> view_item
    subscribe('product_viewed', (data: any) => {
      const product = data.products?.[0] || data.product;
      window.dataLayer.push({
        event: 'view_item',
        ecommerce: {
          currency: data.currencyCode || 'USD',
          value: product?.price,
          items: [
            {
              item_id: product?.id?.split('/').pop(),
              item_name: product?.title,
              price: product?.price,
              item_brand: product?.vendor,
              item_category: product?.productType,
            },
          ],
        },
      });
    });

    // Collection Viewed -> view_item_list
    subscribe('collection_viewed', (data: any) => {
      window.dataLayer.push({
        event: 'view_item_list',
        ecommerce: {
          item_list_id: data.collection?.id?.split('/').pop(),
          item_list_name: data.collection?.title,
          items: data.products?.map((p: any, index: number) => ({
            item_id: p.id?.split('/').pop(),
            item_name: p.title,
            price: p.price,
            item_brand: p.vendor,
            index: index + 1,
          })),
        },
      });
    });

    // Search Viewed -> view_search_results
    subscribe('search_viewed', (data: any) => {
      window.dataLayer.push({
        event: 'view_search_results',
        search_term: data.searchTerm,
      });
    });

    // Cart Viewed -> view_cart
    subscribe('cart_viewed', (data: any) => {
      window.dataLayer.push({
        event: 'view_cart',
        ecommerce: {
          currency: data.currencyCode || 'USD',
          value: data.cart?.cost?.totalAmount?.amount,
          items: data.cart?.lines?.edges?.map(({node}: any) => ({
            item_id: node.merchandise?.product?.id?.split('/').pop(),
            item_name: node.merchandise?.product?.title,
            price: node.merchandise?.price?.amount,
            quantity: node.quantity,
          })),
        },
      });
    });

    // Add to Cart -> add_to_cart
    subscribe('product_added_to_cart', (data: any) => {
      window.dataLayer.push({
        event: 'add_to_cart',
        ecommerce: {
          currency: data.currencyCode || 'USD',
          value: data.merchandise?.price?.amount * data.quantity,
          items: [
            {
              item_id: data.merchandise?.product?.id?.split('/').pop(),
              item_name: data.merchandise?.product?.title,
              price: data.merchandise?.price?.amount,
              quantity: data.quantity,
              variant_id: data.merchandise?.id?.split('/').pop(),
              variant_title: data.merchandise?.title,
            },
          ],
        },
      });
    });

    // Remove from Cart -> remove_from_cart
    // Note: Hydrogen might not emit a simplistic one, usually requires custom emission from cart component
    // But checking for 'cart_updated' and diffing is another way, or listening to 'product_removed_from_cart' if it exists.
    subscribe('product_removed_from_cart', (data: any) => {
      window.dataLayer.push({
        event: 'remove_from_cart',
        ecommerce: {
          currency: data.currencyCode || 'USD',
          value: data.merchandise?.price?.amount * data.quantity,
          items: [
            {
              item_id: data.merchandise?.product?.id?.split('/').pop(),
              item_name: data.merchandise?.product?.title,
              price: data.merchandise?.price?.amount,
              quantity: data.quantity,
            },
          ],
        },
      });
    });
  }, [subscribe, containerId]);

  if (!containerId) return null;

  return null;
}
