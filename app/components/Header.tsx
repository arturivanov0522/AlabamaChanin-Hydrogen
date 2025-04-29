  import {Suspense, useState} from 'react';
  import {Await, NavLink, useAsyncValue} from '@remix-run/react';
  import {
    type CartViewPayload,
    useAnalytics,
    useOptimisticCart,
  } from '@shopify/hydrogen';
  import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
  import {useAside} from '~/components/Aside';

  interface HeaderProps {
    header: HeaderQuery;
    cart: Promise<CartApiQueryFragment | null>;
    isLoggedIn: Promise<boolean>;
    publicStoreDomain: string;
  }

  type Viewport = 'desktop' | 'mobile';

  export function Header({
    header,
    isLoggedIn,
    cart,
    publicStoreDomain,
  }: HeaderProps) {
    const {shop, menu} = header;
    return (
      <header className="header h-auto flex flex-col bg-white text-black">
        <div className='flex relative w-full items-center justify-center'>
          <HeaderMenuMobileToggle />

          <NavLink prefetch="intent" to="/" style={activeLinkStyle} end className="flex flex-col items-center justify-center">
            <svg className="fill-white mx-auto stroke-current w-[64px] h-[64px] p-[8px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 207.65 223.59" role="presentation"><g><path className="st0" d="M200.9,47.63C181.34,20.52,149.7,2.65,113.71,2.02C53.08,0.96,3.08,49.25,2.02,109.88 c-1.06,60.63,47.24,110.64,107.86,111.69c40.64,0.71,76.5-20.75,96.05-53.23 M44.08,43.09L176.94,184.3 M50.69,186.52l115-155.41 M104.42,15.34l5.59,193.34"></path><line className="st0" x1="15.55" y1="112.64" x2="202.52" y2="110.87"></line><line className="st0" x1="54.12" y1="113.59" x2="75.62" y2="152.51"></line></g></svg>
          </NavLink>

          <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
        </div>
      
        <HeaderMenu
          menu={menu}
          viewport="desktop"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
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

    const [activeId, setActiveId] = useState('-1');
    const isHover = (hovered: boolean, id: any) => {
      if (hovered) {
        setActiveId(id)
      } else {
        setActiveId('-1');
      }
    }

    return (
      <nav className={className} role="navigation">
        {/* {viewport === 'mobile' && (
          <NavLink
            end
            onClick={close}
            prefetch="intent"
            to="/"
          >
            Home
          </NavLink>
        )} */}
        {(menu || FALLBACK_HEADER_MENU).items.map((item, index) => {
          if (!item.url) return null;

          // if the url is internal, we strip the domain
          const url =
            item.url.includes('myshopify.com') ||
            item.url.includes(publicStoreDomain) ||
            item.url.includes(primaryDomainUrl)
              ? new URL(item.url).pathname
              : item.url;
          return (
            <div className="relative pl-[15px]" key={item.id}>
              <NavLink
                className="header-menu-item flex py-[4px] md:py-[15px] text-[7px] md:text-xs tracking-[1.5px]"
                end
                key={item.id}
                onClick={() => {
                  if (window.innerWidth < 768) {
                    if (item.items.length === 0) {
                      close();
                    } else {
                      setActiveId(item.id)
                    }
                  } else {
                    close();
                  }
                }}
                onMouseEnter={() => isHover(true, item.id)}
                onMouseLeave={() => isHover(false, item.id)}
                prefetch="intent"
                to={url}
              >
                {item.title}
              </NavLink>
              
              {
                item.items.length > 0 &&
                (
                  item.id === activeId ?
                  <div 
                    className='header-menu-item__dropdown active flex flex-col md:absolute'
                    onMouseEnter={() => isHover(true, item.id)}
                    onMouseLeave={() => isHover(false, item.id)}
                  >
                    {item.items.map((child) => {
                      if (!child.url) return null;

                      // if the url is internal, we strip the domain
                      const c_url =
                        child.url.includes('myshopify.com') ||
                        child.url.includes(publicStoreDomain) ||
                        child.url.includes(primaryDomainUrl)
                          ? new URL(child.url).pathname
                          : child.url;

                      if (child.type == 'HTTP' && child.title.includes('(SPACER)')) {
                        return (
                          <div className="flex mt-4 ml-[-15px] md:ml-0" key={child.id}>
                            <NavLink
                              className="header-menu-item__dropdown-link http text-[7px] md:text-xs tracking-[1.5px]"
                              end
                              key={child.id}
                              onClick={close}
                              prefetch="intent"
                              to={c_url}
                            >
                              {child.title.replace("(SPACER)", "")}
                            </NavLink>
                          </div>
                        )
                      } else {
                        return (
                          <NavLink
                            className="header-menu-item__dropdown-link text-[7px] md:text-xs tracking-[1.5px]"
                            end
                            key={child.id}
                            onClick={close}
                            prefetch="intent"
                            to={c_url}
                          >
                            {child.title}
                          </NavLink>
                        )
                      }
                      
                    })}
                  </div>
                  :
                  <div 
                    className='header-menu-item__dropdown flex flex-col md:absolute'
                    onMouseEnter={() => isHover(true, item.id)}
                    onMouseLeave={() => isHover(false, item.id)}
                  >
                    {item.items.map((child) => {
                      if (!child.url) return null;

                      // if the url is internal, we strip the domain
                      const c_url =
                        child.url.includes('myshopify.com') ||
                        child.url.includes(publicStoreDomain) ||
                        child.url.includes(primaryDomainUrl)
                          ? new URL(child.url).pathname
                          : child.url;

                      if (child.type == 'HTTP' && child.title.includes('(SPACER)')) {

                        return (
                          <div className="flex mt-4 ml-[-15px] md:ml-0">
                            <NavLink
                              className="header-menu-item__dropdown-link http text-[7px] md:text-xs tracking-[1.5px]"
                              end
                              key={child.id}
                              onClick={close}
                              prefetch="intent"
                              to={c_url}
                            >
                              {child.title.replace("(SPACER)", "")}
                            </NavLink>
                          </div>
                        )
                      } else {
                        return (
                          <NavLink
                            className="header-menu-item__dropdown-link  text-[7px] md:text-xs tracking-[1.5px]"
                            end
                            key={child.id}
                            onClick={close}
                            prefetch="intent"
                            to={c_url}
                          >
                            {child.title}
                          </NavLink>
                        )
                      }
                    })}
                  </div>
                )
              }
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
      <nav className="header-ctas absolute right-0 top-1/2 -translate-y-1/2 gap-[8px]" role="navigation">
        <NavLink prefetch="intent" to="/account" style={activeLinkStyle} className="hidden md:block">
          <Suspense fallback="Sign in">
            <Await resolve={isLoggedIn} errorElement="Sign in">
              {/* {(isLoggedIn) => (isLoggedIn ? 'Account' : 'Sign in')} */}
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1" className="w-[18.5px] h-[18.5px] stroke-black" role="presentation"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"></path></svg>
            </Await>
          </Suspense>
        </NavLink>

        <NavLink prefetch="intent" to="/wishlist" style={activeLinkStyle} className="hidden md:block">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1" className="w-[18.5px] h-[18.5px] stroke-black" role="presentation"><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"></path></svg>
        </NavLink>

        <SearchToggle />
        <CartToggle cart={cart} />
      </nav>
    );
  }

  function HeaderMenuMobileToggle() {
    const {open} = useAside();
    return (
      <button
        className="header-menu-mobile-toggle "
        onClick={() => open('mobile')}
      >
      </button>
    );
  }

  function SearchToggle() {
    const {open} = useAside();
    const onClickBtn = (e: any) => {
      e.preventDefault();
      open('search');
    }
    return (
      <button className="reset cursor-pointer" onClick={onClickBtn}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1" className="w-[18.5px] h-[18.5px] stroke-black" role="presentation"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path></svg>
      </button>
    );
  }

  function CartBadge({count}: {count: number | null}) {
    const {open} = useAside();
    const {publish, shop, cart, prevCart} = useAnalytics();
    console.log('cart = ', cart)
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
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1" className="w-[18.5px] h-[18.5px] stroke-black" role="presentation"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"></path></svg>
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
      fontWeight: isActive ? 'bold' : undefined,
      color: isPending ? 'grey' : 'black',
    };
  }
