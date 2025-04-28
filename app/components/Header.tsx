import {Suspense, useState, useEffect} from 'react';
import {Await, NavLink, useAsyncValue} from '@remix-run/react';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import classNames from 'classnames';
import styles from '~/styles/header.module.css';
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
        styles.siteHeader,
        `border-b`,
        `border-gray-200`,
        `lg:border-0`,
        {
          [styles.invert]: headerConfig.invert,
          [styles.alpha]: headerConfig.alpha,
          [styles.nav_open]: isOpen,
        },
      )}
    >
      {useBanner && bannerText && (
        <div
          className={classNames(
            styles.siteBanner,
            `sm:text-11px lg+1:text-11px xl:text-xxs uppercase`,
            {
              [styles.invert]: headerConfig.invert,
              [styles.nav_open]: isOpen,
            },
          )}
        >
          <div
            className={classNames(
              styles.siteBannerFlex,
              `flex justify-center py-2`,
            )}
            dangerouslySetInnerHTML={{__html: bannerText || ''}}
          />
        </div>
      )}

      <div className={classNames(styles.siteNavMain, `relative flex wrapper`)}>
        <HeaderMenuMobileToggle />
        <figure className={styles.logoWrapper} role="none">
          <NavLink prefetch="intent" to="/" style={activeLinkStyle} end>
            <Wheel />
          </NavLink>
        </figure>
        <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
      </div>
      <div className="relative clearfix wrapper">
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
    <nav
      className={classNames(
        styles.navMain,
        `sm:flex`,
        `sm:justify-center`,
        `sm:items-center`,
        `sm:gap-4`,
        `sm:text-11px`,
        `lg+1:text-11px`,
        `xl:text-xxs`,
        `uppercase`,
        `m-3`,
        viewport === 'desktop' && `hidden`,
      )}
      role="navigation"
    >
      {viewport === 'mobile' && (
        <NavLink
          end
          onClick={close}
          prefetch="intent"
          style={activeLinkStyle}
          to="/"
        >
          Home
        </NavLink>
      )}
      {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
        if (!item.url) return null;
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        const hasSubmenu = item.items && item.items.length > 0;
        return (
          <div
            key={item.id}
            className="header-menu-item-wrapper relative"
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <NavLink
              className="header-menu-item"
              end
              onClick={close}
              prefetch="intent"
              style={activeLinkStyle}
              to={url}
            >
              {item.title}
            </NavLink>
            {hasSubmenu && hoveredId === item.id && (
              <div className="header-submenu absolute top-full left-0 bg-white text-black z-50 p-2 shadow flex flex-col min-w-[350px]">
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
                  return isSpacer ? (
                    <div
                      key={subItem.id}
                      className="header-submenu-heading mt-4 font-semibold"
                    >
                      {title}
                    </div>
                  ) : (
                    <NavLink
                      key={subItem.id}
                      className="header-submenu-item py-1"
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
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav className="navUtils" role="navigation">
      <NavLink prefetch="intent" to="/account" style={activeLinkStyle}>
        <Suspense fallback="Sign in">
          <Await resolve={isLoggedIn} errorElement="Sign in">
            {/* {(isLoggedIn) => (isLoggedIn ? 'Account' : 'Sign in')} */}
            <IconUser />
          </Await>
        </Suspense>
      </NavLink>
      <SearchToggle />
      <CartToggle cart={cart} />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <>
      <button
        className="header-menu-mobile-toggle reset"
        onClick={() => open('mobile')}
      >
        <span className="block w-5 h-[1px] bg-current mb-[5px]"></span>
        <span className="block w-5 h-[1px] bg-current mb-[5px]"></span>
        <span className="block w-5 h-[1px] bg-current"></span>
      </button>
      <div className="hidden sm:block"></div>
    </>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button className="reset" onClick={() => open('search')}>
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
      <IconCart />
      {/* {count === null ? <span>&nbsp;</span> : count} */}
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
