import {Link, useNavigate} from '@remix-run/react';
import {useState} from 'react';
import {type MappedProductOptions} from '@shopify/hydrogen';
import type {
  Maybe,
  ProductOptionValueSwatch,
} from '@shopify/hydrogen/storefront-api-types';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';
import type {ProductFragment} from 'storefrontapi.generated';

export function ProductForm({
  productOptions,
  selectedVariant,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
}) {
  const navigate = useNavigate();
  const {open} = useAside();
  const [quantity, setQuantity] = useState<number>(1);

  return (
    <div className="product-form">
      {productOptions.map((option) => {
        // If there is only a single value in the option values, don't display the option
        if (option.optionValues.length === 1) return null;

        return (
          <div
            className="product-options py-5 border-t border-secondary"
            key={option.name}
          >
            <h5 className="txt-title-caps">
              {option.name}
              <span className="text-tertiary">
                {option.optionValues.find((v) => v.selected)?.name
                  ? ` ${option.optionValues.find((v) => v.selected)?.name}`
                  : ''}
              </span>
            </h5>
            <div className="product-options-grid">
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
                      className={`product-options-item border ${
                        selected ? 'border-secondary' : 'border-transparent'
                      } ${available ? 'opacity-100' : 'opacity-30'}${
                        exists && !selected ? ' link' : ''
                      }`}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} />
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
                      className={`product-options-item border ${
                        selected ? 'border-secondary' : 'border-transparent'
                      } ${available ? 'opacity-100' : 'opacity-30'}${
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
                      <ProductOptionSwatch swatch={swatch} name={name} />
                    </button>
                  );
                }
              })}
            </div>
          </div>
        );
      })}
      <div className="product-quantity items-center border-t border-secondary py-5">
        <div className="flex items-center space-x-2">
          <label htmlFor="quantity" className="mr-2 txt-title-caps">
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
            className="w-16 text-center txt-title-caps border-0"
          />
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="border-0 text-tertiary"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
            className="border-0 text-tertiary"
          >
            +
          </button>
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
}: {
  swatch?: Maybe<ProductOptionValueSwatch> | undefined;
  name: string;
}) {
  const image = swatch?.image?.previewImage?.url;
  const color = swatch?.color;

  if (!image && !color) return <span className="p-4 text-xs">{name}</span>;

  return (
    <div
      aria-label={name}
      className="product-option-label-swatch w-16 h-16 m-[1px] p-0 "
      style={{
        backgroundColor: color || 'transparent',
      }}
    >
      {!!image && <img src={image} alt={name} />}
    </div>
  );
}
