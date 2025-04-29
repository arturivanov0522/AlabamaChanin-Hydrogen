import {OptimisticCart, useOptimisticCart} from '@shopify/hydrogen';
import {Link} from '@remix-run/react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

/**
 * The main cart component that displays the cart items and summary.
 * It is used by both the /cart route and the cart aside dialog.
 */
export function CartMain({layout, cart: originalCart}: CartMainProps) {
  // The useOptimisticCart hook applies pending actions to the cart
  // so the user immediately sees feedback when they modify the cart.
  const cart = useOptimisticCart(originalCart);

  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const withDiscount =
    cart &&
    Boolean(cart?.discountCodes?.filter((code) => code.applicable)?.length);
  const className = `cart-main ${withDiscount ? 'with-discount' : ''}`;
  const cartHasItems = cart?.totalQuantity && cart?.totalQuantity > 0;
  const { close } = useAside();
  return (
    <div className={className}>
      <CartHeader cart={cart}></CartHeader>
      <div className='px-[16px]'>
        <CartEmpty hidden={linesCount} layout={layout} />
        <div className="cart-details">
          <div aria-labelledby="cart-lines">
            <ul>
              {(cart?.lines?.nodes ?? []).map((line) => (
                <CartLineItem key={line.id} line={line} layout={layout} />
              ))}
            </ul>
          </div>

          {linesCount && <CartSummary cart={cart} layout={layout} />}
        </div>
      </div>
      {
        !linesCount &&
        <div className='cart-bags absolute bottom-[0px] px-[16px]'>
          <div className='flex flex-row border-t border-gray-300 py-[34px]'>
            <img 
              src="/assets/bottom_bag.webp" alt="Cart bottom bag image" 
              className='aspect-[216/128] rounded-[0px] w-[45%] object-cover aspect-[216/128]'
            />
            <div className='flex flex-col justify-between w-[55%] pl-[24px]'>
              <div className='flex flex-col'>
                <span className='text-[9px] md:text-[12px] tracking-[0.3px]'>Hand-Crafted Collection:</span>
                <h3 className='text-[7px] md:text-[11px] tracking-[1.4px] font-medium uppercase pt-[4px]'>Latest from Alabama Chanin</h3>
              </div>

              <Link to="/collections" onClick={close} prefetch="viewport" className='cart-empty-link flex items-cetner uppercase font-medium text-[7px]'>
                Shop 
                <img src="/assets/cta-arrow@2x.png" alt="Search Icon"/>
              </Link>
            </div>
          </div>  
        </div>
      }
    </div>
  );
}

function CartEmpty({
  hidden = false,
}: {
  hidden: boolean;
  layout?: CartMainProps['layout'];
}) {
  const {close} = useAside();
  return (
    <div hidden={hidden}>
      <div className='text-[9px] mb-[6px] md:text-[16px]'>
      You have no items in your bag.
      </div>

      <Link to="/collections" onClick={close} prefetch="viewport" className='cart-empty-link flex items-cetner uppercase font-medium text-[7px]'>
        Shop collection 
        <img src="/assets/cta-arrow@2x.png" alt="Search Icon"/>
      </Link>
    </div>
  );
}

function CartHeader({
  cart,
}: {
  cart: OptimisticCart<CartApiQueryFragment | null>;
}){
  const {close} = useAside();
  console.log('cartHeader = ', cart)
  return (
    <div 
      className="w-full flex flex-row items-center justify-between px-[18px] pt-[21px] pb-[9px] border-b relative mb-[30px]"
      style={{ borderBottomWidth: '0.75px', borderBottomColor: '#efefef' }}
    >
      <span className='text-[10px] tracking-[0.3px] md:text-[30px]'>Shopping Bag ({cart?.lines?.nodes?.length ? cart?.lines?.nodes?.length : 0})</span>
      <button onClick={close} className='w-[14px] h-[14px]'>
        <img src="/assets/close-b@2x.png" alt="Search Icon"/>
      </button>
    </div>
  )
}
