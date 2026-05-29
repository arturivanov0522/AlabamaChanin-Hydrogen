import {Link, useLoaderData} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {ProductFragment} from 'storefrontapi.generated';
import {useEffect, useState} from 'react';

export function ProductExtras() {
  const {product} = useLoaderData<{product: ProductFragment}>();

  function getRandomItems<T>(arr: T[], count: number): T[] {
    return arr
      .slice()
      .sort(() => 0.5 - Math.random())
      .slice(0, count);
  }

  const relatedProducts = product.relatedProductsCollection?.reference?.products
    ?.nodes
    ? getRandomItems(
        product.relatedProductsCollection.reference.products.nodes,
        3,
      )
    : [];

  const materialProducts = product.materialProductsCollection?.reference
    ?.products?.nodes
    ? getRandomItems(
        product.materialProductsCollection.reference.products.nodes,
        3,
      )
    : [];

  // const relatedProductsCollection = product?.metafields?.find(
  //   (m) => m.namespace === 'custom' && m.key === 'related_products_collection',
  // )?.reference as any;

  // const relatedProducts = relatedProductsCollection?.products?.nodes
  //   ? getRandomItems(relatedProductsCollection.products.nodes, 3)
  //   : [];

  // const materialProductsCollection = product?.metafields?.find(
  //   (m) => m.namespace === 'custom' && m.key === 'material_products_collection',
  // )?.reference as any;

  // const materialProducts = materialProductsCollection?.products?.nodes
  //   ? getRandomItems(materialProductsCollection.products.nodes, 3)
  //   : [];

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
      <Link
        to={`/products/${p.handle}`}
        className="block min-w-0 w-full max-w-full sm:max-w-[340px]"
      >
        {imageData ? (
          <Image
            data={imageData}
            width={400}
            sizes="(min-width: 1024px) 200px, 42vw"
            className="w-full h-auto object-cover"
          />
        ) : (
          <div className="flex items-center justify-center w-full aspect-square bg-gray-100">
            <span className="text-gray-500 txt-sm">No image available</span>
          </div>
        )}
        <h4 className="mt-4 font-roman text-pretty text-[1.4rem] leading-[1.8rem] tracking-[.05em]">
          {p.title}
        </h4>
        <Money
          className="mt-3 txt-title-caps"
          data={p.priceRange.minVariantPrice}
        />
      </Link>
    );
  };

  const buttonClasses = 'txt-title-caps tracking-[.16em] cursor-pointer';
  const getTabGridClass = (count: number) => {
    const cols =
      count >= 3 ? 'grid-cols-3' : count === 2 ? 'grid-cols-2' : 'grid-cols-1';
    return `grid ${cols} gap-x-2 gap-y-8 min-w-0 sm:gap-x-8 sm:max-w-[88%] lg:max-w-[48%] mx-auto`;
  };

  return (
    <section className="mb-2 mt-30 lg:mt-16 md:my-32 wrapper">
      <div className="flex items-center justify-center gap-16">
        {relatedProducts.length > 0 && (
          <button
            className={`${buttonClasses} ${activeTab === 'related' ? 'font-medium underline' : 'font-roman'}`}
            onClick={() => setActiveTab('related')}
          >
            Related Products
          </button>
        )}
        {recentProducts.length > 0 && (
          <button
            className={`${buttonClasses} ${activeTab === 'recent' ? 'font-medium underline' : 'font-roman'}`}
            onClick={() => setActiveTab('recent')}
          >
            Recently Viewed
          </button>
        )}
        {materialProducts.length > 0 && (
          <button
            className={`${buttonClasses} ${activeTab === 'material' ? 'font-medium underline' : 'font-roman'}`}
            onClick={() => setActiveTab('material')}
          >
            More in This Material
          </button>
        )}
      </div>
      <div className="my-8">
        {activeTab === 'related' && relatedProducts.length > 0 && (
          <div className={getTabGridClass(relatedProducts.length)}>
            {relatedProducts.map((p: any) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
        {activeTab === 'recent' && recentProducts.length > 0 && (
          <div className={getTabGridClass(recentProducts.length)}>
            {recentProducts.map((p: any) => (
              <ProductCardSimple key={p.id ?? p.handle} p={p} />
            ))}
          </div>
        )}
        {activeTab === 'material' && materialProducts.length > 0 && (
          <div className={getTabGridClass(materialProducts.length)}>
            {materialProducts.map((p: any) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
