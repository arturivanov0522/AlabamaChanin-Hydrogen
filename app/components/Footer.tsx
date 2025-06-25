import {Suspense, useEffect, useState} from 'react';
import { Await, NavLink } from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import classNames from 'classnames';
import {Newsletter} from './Newsletter';
import {IconArrow} from '~/assets/icons';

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
          <footer
            className={classNames(
              'mt-auto',
              'bg-transparent',
              'border-secondary',
              'border-t',
              'md:px-[34px]',
            )}
          >
            <BackToTop></BackToTop>

            <div className="flex flex-col flex-wrap items-center my-10 lg:flex-row">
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
            'items-center',
            'md:justify-end',
            'justify-center',
            'w-full',
            'txt-md',
            'md:mt-12',
            'md:mb-16',
            'mt-11',
            'mb-11',
            'gap-2',
            'cursor-pointer',
            'text-[1.12rem]',
          )}
        >
          <span className="relative top-[2px]">Back to Top</span>
          <IconArrow color="dark" aria-hidden="true" className="-rotate-90" />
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
        'flex-wrap',
        'lg:flex-row',
        'lg:w-[50%]',
        'lg:justify-end',
        'text-[1.1rem]',
        'tracking-[1.925px]',
        'gap-0',
        'lg:gap-x-[15px]',
        'lg:gap-y-[5px]',
        'uppercase',
        'font-medium',
        'max-lg:my-[25px]',
        'max-lg:py-0',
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
          <a
            href={url}
            key={item.id}
            rel="noopener noreferrer"
            target="_blank"
            className="!text-black max-lg:mb-[15px] md:!text-[1.1rem] uppercase font-medium"
          >
            {item.title}
          </a>
        ) : (
          <NavLink
            end
            key={item.id}
            prefetch="intent"
            style={activeLinkStyle}
            to={url}
            className="!text-black max-lg:mb-[15px] font-medium"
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
