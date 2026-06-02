import {Link, useNavigate, useLocation} from 'react-router';
import {useState} from 'react';
import {type MappedProductOptions} from '@shopify/hydrogen';
import type {
  Maybe,
  ProductOptionValueSwatch,
} from '@shopify/hydrogen/storefront-api-types';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';
import type {ProductFragment} from 'storefrontapi.generated';
import {IconChevron} from '~/assets/icons';

export function ProductForm({
  productOptions,
  selectedVariant,
  product,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
  product?: ProductFragment;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const {open} = useAside();
  const [quantity, setQuantity] = useState<number>(1);
  
  // Get preorder metafield value
  const preorderValue = product?.preorder?.value;

  const searchParams = new URLSearchParams(location.search);
  const utmAttributes: {key: string; value: string}[] = [];
  const utmKeys = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'utm_id',
    '_kx',
  ];
  
  utmKeys.forEach((key) => {
    const value = searchParams.get(key);
    if (value) {
      utmAttributes.push({key: `_${key}`, value});
    }
  });

  const attributes: {key: string; value: string}[] = [];
  if (preorderValue) {
    attributes.push({key: 'Shipping time', value: preorderValue});
  }
  attributes.push(...utmAttributes);

  return (
    <div className="product-form">
      {productOptions.map((option) => {
        // If there is only a single value in the option values, don't display the option
        if (option.optionValues.length === 1) return null;

        return (
          <div
            className="py-5 border-t product-options border-secondary"
            key={option.name}
          >
            <button
              className={`txt-title-caps tracking-[.15em] my-2 cursor-pointer flex w-full text-left`}
            >
              <div>{option.name}</div>
              <span className="ml-4 text-tertiary">
                {option.optionValues.find((v) => v.selected)?.name
                  ? ` ${option.optionValues.find((v) => v.selected)?.name}`
                  : ''}
              </span>
            </button>

            <div>
              <div className="mt-4 mb-2">
                {option.optionValues.map((value) => {
                  const {
                    name,
                    handle,
                    variantUriQuery,
                    selected,
                    available,
                    exists,
                    isDifferentProduct,
                    swatch,
                  } = value;

                  if (isDifferentProduct) {
                    // SEO
                    // When the variant is a combined listing child product
                    // that leads to a different url, we need to render it
                    // as an anchor tag
                    return (
                      <Link
                        key={option.name + name}
                        prefetch="intent"
                        preventScrollReset
                        replace
                        to={`/products/${handle}?${variantUriQuery}`}
                        className={`product-options-item border pr-3 mr-4 py-2 border-none ${
                          exists && !selected ? ' link' : ''
                        }`}
                      >
                        <ProductOptionSwatch
                          swatch={swatch}
                          name={name}
                          selected={selected}
                        />
                      </Link>
                    );
                  } else {
                    // SEO
                    // When the variant is an update to the search param,
                    // render it as a button with javascript navigating to
                    // the variant so that SEO bots do not index these as
                    // duplicated links
                    return (
                      <button
                        type="button"
                        className={`product-options-item border pr-3 mr-4 py-2 border-none ${
                          exists && !selected ? ' link' : ''
                        }`}
                        key={option.name + name}
                        disabled={!exists}
                        onClick={() => {
                          if (!selected) {
                            navigate(`?${variantUriQuery}`, {
                              replace: true,
                              preventScrollReset: true,
                            });
                          }
                        }}
                      >
                        <ProductOptionSwatch
                          swatch={swatch}
                          name={name}
                          selected={selected}
                        />
                      </button>
                    );
                  }
                })}
              </div>
            </div>
          </div>
        );
      })}
      <div className="items-center py-4 border-t md:py-5 product-quantity border-secondary">
        <div className="flex items-center space-x-2">
          <label htmlFor="quantity" className="mr-1 lg:mr-0 txt-title-caps">
            Qty:
          </label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            min={1}
            max={10}
            value={quantity}
            onChange={(e) => {
              const val = Math.max(1, Math.min(10, Number(e.target.value)));
              setQuantity(val);
            }}
            className="w-16 m-0 text-center border-0 txt-title-caps"
          />
          <div className="hidden lg:flex lg:ml-auto gap-x-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="border-0 cursor-pointer text-tertiary"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              className="border-0 cursor-pointer text-tertiary"
            >
              +
            </button>
          </div>
        </div>
      </div>
      <div className="py-4 border-t border-secondary">
        <AddToCartButton
          disabled={!selectedVariant || !selectedVariant.availableForSale}
          onClick={() => {
            open('cart');
          }}
          lines={
            selectedVariant
              ? [
                  {
                    merchandiseId: selectedVariant.id,
                    quantity,
                    selectedVariant,
                    ...(attributes.length > 0 ? {attributes} : {}),
                  },
                ]
              : []
          }
        >
          {selectedVariant?.availableForSale ? 'Add to bag' : 'Sold out'}
        </AddToCartButton>
      </div>
    </div>
  );
}

function ProductOptionSwatch({
  swatch,
  name,
  selected,
}: {
  swatch?: Maybe<ProductOptionValueSwatch> | undefined;
  name: string;
  selected: boolean;
}) {
  const image = swatch?.image?.previewImage?.url;
  const color = swatch?.color;

  if (!image && !color)
    return (
      <span
        className={`text-[1.3rem] md:text-xs font-book lg:!text-[1.1rem] ${
          selected ? 'underline' : ''
        }`}
      >
        {name}
      </span>
    );

  return (
    <div
      aria-label={name}
      className={`w-16 h-16 m-[1px] box-border p-0.5 border ${
        selected ? 'border-black' : 'border-transparent'
      }`}
    >
      <div
        className="product-option-label-swatch w-full h-full overflow-hidden"
        style={{
          backgroundColor: color || 'transparent',
        }}
      >
        {!!image && (
          <img src={image} alt={name} className="w-full h-full object-cover" />
        )}
      </div>
    </div>
  );
}
