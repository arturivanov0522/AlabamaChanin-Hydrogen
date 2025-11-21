import classNames from 'classnames';
import {useOptimisticCart, Image, RichText} from '@shopify/hydrogen';
import {Link} from 'react-router';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';
import {IconArrow} from '~/assets/icons';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
  promoContent?: {
    text: string | null;
    image: {
      id?: string | null;
      altText?: string | null;
      url: string;
      width?: number | null;
      height?: number | null;
    } | null;
  };
};

/**
 * The main cart component that displays the cart items and summary.
 * It is used by both the /cart route and the cart aside dialog.
 */
export function CartMain({
  layout,
  cart: originalCart,
  promoContent,
}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const withDiscount =
    cart &&
    Boolean(cart?.discountCodes?.filter((code) => code.applicable)?.length);
  const isAside = layout === 'aside';
  const className = classNames('cart-main', {
    'with-discount': withDiscount,
    'flex h-full flex-col': isAside,
  });
  const cartHasItems = Boolean(cart?.totalQuantity && cart?.totalQuantity > 0);

  return (
    <div className={className}>
      <CartEmpty
        hidden={linesCount}
        layout={layout}
        promo={layout === 'aside' ? promoContent : undefined}
      />
      <div
        className={classNames('cart-details', {
          'flex-1 overflow-auto': isAside,
        })}
      >
        <div aria-labelledby="cart-lines" className="px-[18px]">
          <ul>
            {(cart?.lines?.nodes ?? []).map((line) => (
              <CartLineItem key={line.id} line={line} layout={layout} />
            ))}
          </ul>
        </div>
      </div>
      {cartHasItems && <CartSummary cart={cart} layout={layout} />}
    </div>
  );
}

function CartEmpty({
  hidden = false,
  layout,
  promo,
}: {
  hidden: boolean;
  layout?: CartMainProps['layout'];
  promo?: CartMainProps['promoContent'];
}) {
  const {close} = useAside();
  const isAside = layout === 'aside';

  return (
    <div
      hidden={hidden}
      className={classNames('px-[18px] lg:px-[34px]', 'mt-12', {
        'flex flex-1 flex-col': isAside,
      })}
    >
      <p className="p-0 m-0 !mt-6 !mb-3 tracking-[.01em]">
        You have no items in your bag.
      </p>
      <Link to="/collections/collection" onClick={close} prefetch="viewport">
        <span className="flex items-center gap-6 md:gap-4 txt-md tracking-[.15em]">
          Shop Collection
          <IconArrow color="dark" />
        </span>
      </Link>
      {isAside && promo && (promo.text || promo.image) ? (
        <div className="pt-8 mt-auto border-t border-secondary absolute bottom-0 left-0 w-full px-[18px] lg:px-[34px] pb-8">
          <div className="flex gap-6">
            {promo.image ? (
              <div className="w-[120px] flex-shrink-0 overflow-hidden">
                <Image
                  data={promo.image}
                  alt={promo.image.altText || 'Featured collection'}
                  sizes="120px"
                  loading="lazy"
                  className="object-cover w-full h-full"
                />
              </div>
            ) : null}
            <div className="flex-1 text-left">
              {promo.text ? (
                <RichText
                  data={promo.text}
                  className="text-[1.3rem] leading-[1.9rem] tracking-[0.08em]"
                  components={{
                    heading({node}) {
                      const Tag =
                        `h${node.level}` as keyof JSX.IntrinsicElements;
                      const classes = node.level === 5 ? 'txt-title-caps' : '';
                      return <Tag className={classes}>{node.children}</Tag>;
                    },
                    link({node, children}) {
                      return (
                        <a
                          href={node.url}
                          className="mt-4 inline-flex items-center gap-2 txt-title-caps tracking-[0.2em]"
                        >
                          {node.children}
                          <IconArrow color="dark" />
                        </a>
                      );
                    },
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
