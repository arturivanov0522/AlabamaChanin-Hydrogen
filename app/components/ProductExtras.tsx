import {Link, useLoaderData} from '@remix-run/react';
import {Image, Money} from '@shopify/hydrogen';
import type {ProductFragment} from 'storefrontapi.generated';
import {useEffect, useState} from 'react';

export function ProductExtras() {
  const {product} = useLoaderData<{product: ProductFragment}>();

  const relatedProducts =
    product?.metafields?.find(
      (m) =>
        m.namespace === 'shopify--discovery--product_recommendation' &&
        m.key === 'related_products',
    )?.references?.nodes || [];

  const materialProducts =
    product?.metafields?.find(
      (m) =>
        m.namespace === 'custom_fields' &&
        m.key === 'material_products_collection',
    )?.reference?.products?.nodes || [];

  const [recentProducts, setRecentProducts] = useState<ProductFragment[]>([]);
  const [activeTab, setActiveTab] = useState<'related' | 'recent' | 'material'>(
    'recent',
  );

  // On mount, pull recently viewed
  useEffect(() => {
    if (!product?.handle) return;

    const STORAGE_KEY = 'recently_viewed_products';
    const stored: ProductFragment[] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]',
    );

    const filtered = stored.filter(
      (p, i, arr) =>
        p.handle !== product.handle &&
        arr.findIndex((x) => x.handle === p.handle) === i,
    );

    setRecentProducts(filtered.slice(0, 3));
  }, [product]);

  const ProductCardSimple = ({p}: {p: any}) => {
    const imageData = p.featuredImage ?? p.images?.nodes?.[0];
    return (
      <Link to={`/products/${p.handle}`} className="block p-4">
        {imageData ? (
          <Image data={imageData} width={200} />
        ) : (
          <div className="w-48 h-48 bg-gray-100 flex items-center justify-center">
            <span className="text-sm text-gray-500">No image available</span>
          </div>
        )}
        <h4 className="mt-2 font-roman">{p.title}</h4>
        {p.priceRange?.minVariantPrice ? (
          <Money className="title-sm" data={p.priceRange.minVariantPrice} />
        ) : (
          <p className="text-sm text-gray-500">Price unavailable</p>
        )}
      </Link>
    );
  };

  return (
    <section className="wrapper my-32">
      <div className="flex items-center justify-center gap-8">
        <button
          className={`title-sm cursor-pointer ${activeTab === 'related' ? 'font-bold underline' : ''}`}
          onClick={() => setActiveTab('related')}
        >
          Related Products
        </button>
        <button
          className={`title-sm cursor-pointer ${activeTab === 'recent' ? 'font-bold underline' : ''}`}
          onClick={() => setActiveTab('recent')}
        >
          Recently Viewed
        </button>
        <button
          className={`title-sm cursor-pointer ${activeTab === 'material' ? 'font-bold underline' : ''}`}
          onClick={() => setActiveTab('material')}
        >
          More in This Material
        </button>
      </div>
      <div className="my-8">
        {activeTab === 'related' && (
          <div className="flex justify-center">
            {relatedProducts.map((p) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
        {activeTab === 'recent' && (
          <div className="flex justify-center">
            {recentProducts.map((p) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
        {activeTab === 'material' && (
          <div className="flex justify-center">
            {materialProducts.map((p) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
