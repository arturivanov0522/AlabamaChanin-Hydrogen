import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';

interface ProductItemProps {
  product: {
    id: string;
    handle: string;
    title: string;
    availableForSale?: boolean | null;
    featuredImage?: {
      id?: string;
      altText?: string | null;
      url: string;
      width?: number;
      height?: number;
    } | null;
    images?: {
      nodes?: Array<{
        id: string;
        altText?: string | null;
        url: string;
        width?: number;
        height?: number;
      }>;
    } | null;
    options?: Array<{
      name: string;
      optionValues?: Array<{
        name: string;
      }>;
    }> | null;
    priceRange: {
      minVariantPrice: {
        amount: string;
        currencyCode: string;
      };
      maxVariantPrice?: {
        amount: string;
        currencyCode: string;
      } | null;
    };
    preorder?: {
      value?: string | null;
    } | null;
    externalLink?: {
      value?: string | null;
    } | null;
  };
  loading?: 'eager' | 'lazy';
  isAltLayout?: boolean;
  isExternal?: {
    value: string;
  } | null;
}

export function ProductItem({
  product,
  loading,
  isAltLayout = false,
  isExternal,
}: ProductItemProps) {
  const variantUrl = useVariantUrl(product.handle);
  const isSoldOut = product.availableForSale === false;
  const altDoubleImage = isAltLayout
    ? product.images?.nodes?.find((img: any) =>
        img.altText?.toLowerCase().includes('double'),
      )
    : null;
  const displayImage = altDoubleImage ?? product.featuredImage;
  const isPreorder = product.preorder?.value;
  // Use external link from product metafield or from isExternal prop
  const externalLink = product.externalLink?.value || isExternal?.value;

  const baseClass = `product-item relative cursor-pointer h-full flex flex-col ${
    isAltLayout ? 'alt-layout col-span-2' : ''
  }`;

  const ProductCardContent = () => (
    <>
      <div
        className={`overflow-hidden relative w-full group ${
          isAltLayout ? 'pt-[72%]' : 'pt-[148.75%]'
        }`}
      >
        {isSoldOut && (
          <span className="absolute top-0 left-0 z-10 px-8 py-8 lg:text-[1.25rem] tracking-wider">
            SOLD OUT
          </span>
        )}
        {isPreorder && (
          <span className="absolute top-4 left-4 z-10 px-3 py-1.5 text-xs lg:text-sm tracking-wider uppercase bg-white/90 text-black font-medium">
            Preorder
          </span>
        )}
        <figure role="none">
          {displayImage && (
            <Image
              alt={displayImage.altText || product.title}
              data={displayImage}
              loading={loading}
              sizes="(min-width: 45em) 400px, 100vw"
              className="w-full h-full mx-auto absolute inset-0 object-cover transition-transform duration-[1250ms]"
            />
          )}
        </figure>

        {(() => {
          const sizeOption = product.options?.find(
            (opt) => opt.name.toLowerCase() === 'size',
          );
          return sizeOption?.optionValues?.length ? (
            <div
              tabIndex={-1}
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 p-8 tracking-widest transition-all duration-300 ease-in-out translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 text-basic font-secondary bg-secondary"
            >
              <h3 className="pb-4 txt-title-caps">Available Sizes:</h3>
              {sizeOption.optionValues.map((size: any) => (
                <span
                  key={size.name}
                  role="button"
                  tabIndex={-1}
                  className="mr-6 txt-title-caps"
                  aria-label={`Size ${size.name}`}
                >
                  {size.name}
                </span>
              ))}
            </div>
          ) : null;
        })()}
      </div>
      <div className="pt-3 md:pt-5 font-secondary sm:h-30 md:h-35 lg:pt-3">
        <h4 className="font-roman text-[1.4rem] sm:text-[1.2rem] sm:leading-[1.7rem] tracking-[.04rem] xl:text-[1.6rem] xl:leading-[2.2rem]">
          {product.title}
        </h4>
        <small className="inline-block mt-1 sm:mt-0">
          <div className="txt-title-caps lg:text-[1.1rem] flex">
            <Money data={product.priceRange.minVariantPrice} />
            {product.priceRange.minVariantPrice.amount !==
            product.priceRange.maxVariantPrice?.amount ? (
              <>
                <span className="mx-2">&ndash;</span>{' '}
                <Money data={product.priceRange.maxVariantPrice} />
              </>
            ) : null}
          </div>
        </small>

        {product.options?.some(
          (opt) =>
            opt.name.toLowerCase() === 'color' && opt.optionValues?.length && opt.optionValues.length > 1,
        ) && (
          <p className="mt-2 txt-title-caps lg:text-[1.1rem]">More colors</p>
        )}
      </div>
    </>
  );

  return externalLink ? (
    <a
      key={product.id}
      className={baseClass}
      href={externalLink}
      target="_blank"
      rel="noopener noreferrer"
    >
      <ProductCardContent />
    </a>
  ) : (
    <Link
      key={product.id}
      className={baseClass}
      prefetch="intent"
      to={variantUrl}
    >
      <ProductCardContent />
    </Link>
  );
}

