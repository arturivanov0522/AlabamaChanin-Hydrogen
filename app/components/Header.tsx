import {Suspense, useState, useEffect} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import classNames from 'classnames';
import {
  Wheel,
  IconStar,
  IconUser,
  IconBag,
  IconSearch,
  IconCart,
} from '~/assets/icons';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  invertMenu?: boolean;
  useBanner?: boolean;
  bannerText?: string;
}

type Viewport = 'desktop' | 'mobile';

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
  invertMenu,
  useBanner,
  bannerText,
}: HeaderProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [headerConfig, setHeaderConfig] = useState<{
    alpha: boolean;
    invert: boolean;
  }>({
    alpha: false,
    invert: invertMenu || false,
  });
  const offsetPixels = useBanner ? 89.5 : 64;

  useEffect(() => {
    const onScroll = () => {
      setHeaderConfig({
        alpha: window.pageYOffset > 64,
        invert: headerConfig.invert,
      });
    };
    window.addEventListener('scroll', onScroll);
    // Trigger initial state
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const {shop, menu} = header;
  return (
    <header
      className={classNames(
        'sticky',
        'top-0',
        'z-9',
        'w-full',
        'text-[var(--color-text)]',
        'lg:text-black',
        'bg-transparent',
        'lg:bg-white',
        'bg-white',
        'transition-all',
        'duration-[750ms]',
        'border-b',
        'border-secondary',
        'lg:border-0',
        'text-[1.1rem]',
        'font-weight-[500]',
        'font-roman',
        'wrapper',
        'px-7',
        {
          'text-[var(--color-text)] lg:text-white': headerConfig.invert,
          'bg-[rgba(255,255,255,0.95)] lg:bg-white text-[var(--color-text)]':
            headerConfig.alpha,
          'bg-white text-[var(--color-text)]': isOpen,
        },
      )}
    >
      {useBanner && bannerText && (
        <div
          className={classNames(
            'bg-[#f7f7f7]',
            'w-full',
            'text-[var(--color-text)]',
            'leading-[1.25]',
            'tracking-[1px]',
            'z-10',
            'transition-all',
            'duration-[750ms]',
            'text-center',
            'lg:leading-[1.5]',
            'lg:tracking-[1.5px]',
            {
              'text-[var(--color-text)] lg:text-white': headerConfig.invert,
              'bg-white text-[var(--color-text)]': isOpen,
            },
          )}
        >
          <div
            className="flex justify-center py-2"
            dangerouslySetInnerHTML={{__html: bannerText || ''}}
          />
        </div>
      )}

      <div className={classNames('relative', 'flex')}>
        <div
          className={classNames(
            'flex',
            'justify-start',
            'w-full',
            'align-items-center',
          )}
        >
          <HeaderMenuMobileToggle />
        </div>
        <figure className="w-[80px]" role="none">
          <NavLink prefetch="intent" to="/" style={activeLinkStyle} end>
            <Wheel className="h-[52px] lg:h-[64px] lg:p-[8px] p-[6px]" />
          </NavLink>
        </figure>
        <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
      </div>
      <div className="relative hidden clearfix pt-2 pb-4 sm:block">
        <HeaderMenu
          menu={menu}
          viewport="desktop"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </div>
    </header>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}) {
  const className = `header-menu-${viewport}`;
  const {close} = useAside();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <>
      <nav
        className={classNames(
          'sm:flex',
          'sm:justify-center',
          'sm:items-center',
          'sm:gap-4',
          'text-[1.1rem]',
          'tracking-[1.5px]',
          'uppercase',
          'bg-white lg+1:bg-transparent scrollable',
          viewport === 'desktop' && 'hidden',
          viewport === 'mobile' && 'px-8 pt-8 pb-16',
        )}
        role="navigation"
      >
        {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
          if (!item.url) return null;
          const url =
            item.url.includes('myshopify.com') ||
            item.url.includes(publicStoreDomain) ||
            item.url.includes(primaryDomainUrl)
              ? new URL(item.url).pathname
              : item.url;
          const isExternal = url.startsWith('http');
          const hasSubmenu = item.items && item.items.length > 0;
          return (
            <div
              key={item.id}
              className={classNames('relative', 'header-menu-item-wrapper')}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {isExternal ? (
                <a
                  className={classNames(
                    'header-menu-item',
                    'relative',
                    'inline-block',
                    'p-[15px]',
                    'sm:p-[10px]',
                  )}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={close}
                >
                  <span className="hover:underline hover:underline-offset-[5px]">
                    {item.title}
                  </span>
                </a>
              ) : (
                <NavLink
                  className={classNames(
                    'header-menu-item',
                    'relative',
                    'inline-block',
                    'p-[15px]',
                    'sm:p-[10px]',
                  )}
                  end
                  onClick={close}
                  prefetch="intent"
                  style={activeLinkStyle}
                  to={url}
                >
                  <span className="hover:underline hover:underline-offset-[5px]">
                    {item.title}
                  </span>
                </NavLink>
              )}
              {hasSubmenu && hoveredId === item.id && (
                <div
                  className={classNames(
                    'header-submenu',
                    'top-full',
                    'bg-white',
                    'p-16',
                    'pt-8',
                    'z-50',
                    'flex',
                    'flex-col',
                    'min-w-[350px]',
                    'bg-red-50',
                    viewport === 'desktop' && 'absolute -left-8',
                  )}
                >
                  {item.items.map((subItem) => {
                    const isSpacer = subItem.title.startsWith('(SPACER) ');
                    const title = isSpacer
                      ? subItem.title.replace('(SPACER) ', '')
                      : subItem.title;
                    const subUrl =
                      subItem.url?.includes('myshopify.com') ||
                      subItem.url?.includes(publicStoreDomain) ||
                      subItem.url?.includes(primaryDomainUrl)
                        ? new URL(subItem.url).pathname
                        : subItem.url;
                    const isSubExternal = subUrl?.startsWith('http');
                    return isSpacer ? (
                      <div
                        key={subItem.id}
                        className="mt-12 mb-4 font-semibold header-submenu-heading"
                      >
                        {title}
                      </div>
                    ) : isSubExternal ? (
                      <a
                        key={subItem.id}
                        className={classNames(
                          'header-submenu-item',
                          'py-[5px]',
                        )}
                        href={subUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={close}
                      >
                        {title}
                      </a>
                    ) : (
                      <NavLink
                        key={subItem.id}
                        className={classNames(
                          'header-submenu-item',
                          'py-[5px]',
                        )}
                        end
                        onClick={close}
                        prefetch="intent"
                        style={activeLinkStyle}
                        to={subUrl || '/'}
                      >
                        {title}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {viewport === 'mobile' && (
        <div
          className={`block flex-1 lg+1:hidden px-5 pt-12 sm:pr-5 pb-5 lg+1:p-0 bg-secondary text-11px leading-normal font-secondary`}
        >
          <p className={classNames(`uppercase tracking-xl sm:text-11px`)}>
            Speak with a stylist
          </p>
          <p className={classNames(`lg:text-base pt-1 font-book sm:text-13px`)}>
            Monday - Friday 8:00 am - 5:00 pm CT
          </p>
          <p
            className={classNames(
              `lg:text-base pt-1 pb-4 font-book sm:text-13px`,
            )}
          >
            Email us anytime:{' '}
            <a href="mailto:office@alabamachanin.com">
              office@alabamachanin.com
            </a>
          </p>
          <a
            className="w-full"
            href="mailto:office@alabamachanin.com"
            aria-label="Say hello"
          >
            <span
              className={classNames(
                `uppercase tracking-xl leading-none sm:text-11px`,
              )}
            >
              Say hello
            </span>
            <img
              className={`inline ml-2`}
              // src="/assets/cta-arrow@2x.png"
              width="16"
              height="auto"
              alt="Call to action arrow icon"
              role="presentation"
            />
          </a>
        </div>
      )}
    </>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav className="flex items-center justify-end w-full" role="navigation">
      <NavLink
        className="flex items-center justify-end w-10 h-10"
        prefetch="intent"
        to="/account"
        style={activeLinkStyle}
      >
        <Suspense fallback="Sign in">
          <Await resolve={isLoggedIn} errorElement="Sign in">
            <div className="w-6 h-6">
              <IconUser />
            </div>
          </Await>
        </Suspense>
      </NavLink>
      <div className="flex items-center justify-end w-10 h-10">
        <SearchToggle />
      </div>
      <div className="flex items-center justify-end w-10 h-10">
        <CartToggle cart={cart} />
      </div>
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <>
      <button
        className={classNames(
          'header-menu-mobile-toggle',
          'reset',
          'block',
          'sm:hidden',
        )}
        onClick={() => open('mobile')}
      >
        <span
          className={classNames(
            'block',
            'w-6',
            'h-[1px]',
            'bg-current',
            'mb-[5px]',
          )}
        ></span>
        <span
          className={classNames(
            'block',
            'w-6',
            'h-[1px]',
            'bg-current',
            'mb-[5px]',
          )}
        ></span>
        <span
          className={classNames('block', 'w-6', 'h-[1px]', 'bg-current')}
        ></span>
      </button>
      <div className={classNames('hidden', 'sm:block')}></div>
    </>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button className="w-6 h-6 reset" onClick={() => open('search')}>
      <IconSearch />
    </button>
  );
}

function CartBadge({count}: {count: number | null}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      <div className="w-6 h-6">
        <IconBag />
      </div>
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={null} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/199655587896',
  items: [
    {
      id: 'gid://shopify/MenuItem/461609500728',
      resourceId: null,
      tags: [],
      title: 'Collections',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609533496',
      resourceId: null,
      tags: [],
      title: 'Blog',
      type: 'HTTP',
      url: '/blogs/journal',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609566264',
      resourceId: null,
      tags: [],
      title: 'Policies',
      type: 'HTTP',
      url: '/policies',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609599032',
      resourceId: 'gid://shopify/Page/92591030328',
      tags: [],
      title: 'About',
      type: 'PAGE',
      url: '/pages/about',
      items: [],
    },
  ],
};

function activeLinkStyle({
  isActive,
  isPending,
}: {
  isActive: boolean;
  isPending: boolean;
}) {
  return {
    // fontWeight: isActive ? 'bold' : undefined,
    color: isPending ? 'grey' : 'black',
  };
}
