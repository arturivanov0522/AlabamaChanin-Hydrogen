import {Suspense, useEffect, useState} from 'react';
import {Await, NavLink} from '@remix-run/react';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import classNames from 'classnames';
import { Newsletter } from './Newsletter';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
}: FooterProps) {
  return (
    <Suspense>
      <Await resolve={footerPromise}>
        {(footer) => (
          <footer className={classNames(
            'mt-auto',
            'bg-transparent',
            'border-gray-200',
            'border-t',
            'md:px-[34px]'
          )}>
          <BackToTop></BackToTop>

          <div className='flex flex-col md:flex-row'>
            <Newsletter></Newsletter>
            {footer?.menu && header.shop.primaryDomain?.url && (
              <FooterMenu
                menu={footer.menu}
                primaryDomainUrl={header.shop.primaryDomain.url}
                publicStoreDomain={publicStoreDomain}
              />
            )}
          </div>
          </footer>
        )}
      </Await>
    </Suspense>
  );
}

function BackToTop() {
  const [isVisible, setIsVisible] = useState(true);
  // useEffect(() => {
  //   function toggleVisibility() {
  //     if (window.scrollY > 300) {
  //       setIsVisible(true);
  //     } else {
  //       setIsVisible(false);
  //     }
  //   }

  //   window.addEventListener('scroll', toggleVisibility);
  //   return () => window.removeEventListener('scroll', toggleVisibility);
  // }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth', // smooth scroll
    });
  };

  return (
    <>
      {isVisible && (
        <button
          onClick={scrollToTop}
          className={classNames(
            'flex',
            'items-end',
            'justify-center',
            'sm:justify-end',
            'tracking-[1.4px]',
            'text-[1.1rem]',
            'text-center',
            'max-sm:mt-[18px]',
            'uppercase',
            'w-full',
            'sm:px-[8px]',
            'sm:mt-[16px]',
            'sm:py-[12px]'
          )}
        >
          Back to Top
          <img src="/assets/back-to-top-arrow@2x.png" className='w-[12px] ml-[2px] sm:ml-[5px]' alt="Back To Top Icon"/>
        </button>
      )}
    </>
  );
}

function FooterMenu({
  menu,
  primaryDomainUrl,
  publicStoreDomain,
}: {
  menu: FooterQuery['menu'];
  primaryDomainUrl: FooterProps['header']['shop']['primaryDomain']['url'];
  publicStoreDomain: string;
}) {

  return (
    <nav 
      className={classNames(
        'flex',
        'flex-col',
        'items-center',
        'sm:flex-row',
        'sm:w-[60%]',
        'sm:justify-end',
        'text-[1.1rem]',
        'tracking-[1.925px]',
        'gap-0',
        'sm:gap-[15px]',
        'uppercase',
        'font-[var(--font-primary)]',
        'max-sm:my-[30px]',
        'max-sm:py-0'
      )} 
      role="navigation"
    >
      {(menu || FALLBACK_FOOTER_MENU).items.map((item) => {
        if (!item.url) return null;
        // if the url is internal, we strip the domain
        const url =
          item.url.includes('myshopify.com') ||
          item.url.includes(publicStoreDomain) ||
          item.url.includes(primaryDomainUrl)
            ? new URL(item.url).pathname
            : item.url;
        const isExternal = !url.startsWith('/');
        return isExternal ? (
          <a href={url} key={item.id} rel="noopener noreferrer" target="_blank" className='!text-black md:!text-[1.1rem] uppercase'>
            {item.title}
          </a>
        ) : (
          <NavLink
            end
            key={item.id}
            prefetch="intent"
            style={activeLinkStyle}
            to={url}
            className="!text-black max-sm:mb-[15px] font-normal"
          >
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

const FALLBACK_FOOTER_MENU = {
  id: 'gid://shopify/Menu/199655620664',
  items: [
    {
      id: 'gid://shopify/MenuItem/461633060920',
      resourceId: 'gid://shopify/ShopPolicy/23358046264',
      tags: [],
      title: 'Privacy Policy',
      type: 'SHOP_POLICY',
      url: '/policies/privacy-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633093688',
      resourceId: 'gid://shopify/ShopPolicy/23358013496',
      tags: [],
      title: 'Refund Policy',
      type: 'SHOP_POLICY',
      url: '/policies/refund-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633126456',
      resourceId: 'gid://shopify/ShopPolicy/23358111800',
      tags: [],
      title: 'Shipping Policy',
      type: 'SHOP_POLICY',
      url: '/policies/shipping-policy',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461633159224',
      resourceId: 'gid://shopify/ShopPolicy/23358079032',
      tags: [],
      title: 'Terms of Service',
      type: 'SHOP_POLICY',
      url: '/policies/terms-of-service',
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
    color: isPending ? 'grey' : 'white',
  };
}
