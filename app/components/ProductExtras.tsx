import { Link, useLoaderData } from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {ProductFragment} from 'storefrontapi.generated';
import {useEffect, useState} from 'react';

export function ProductExtras() {
  const {product} = useLoaderData<{product: ProductFragment}>();

  const relatedCollection =
    (product as any).relatedProductsCollection?.reference?.products?.nodes || [];
  const relatedCurated =
    ((product as any).relatedProductsCurated?.references?.nodes || [])
      .filter((p: any) => p.availableForSale)
      .slice(0, 3);

  const materialCollection =
    (product as any).materialProductsCollection?.reference?.products?.nodes || [];
  const materialCurated =
    ((product as any).materialProductsCurated?.references?.nodes || [])
      .filter((p: any) => p.availableForSale)
      .slice(0, 3);
  const [relatedProducts, setRelatedProducts] = useState<ProductFragment[]>([]);
  const [materialProducts, setMaterialProducts] = useState<ProductFragment[]>([]);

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
      <Link to={`/products/${p.handle}`} className="block max-w-[340px] w-full">
        {imageData ? (
          <Image data={imageData} width={400} className="w-full" />
        ) : (
          <div className="flex items-center justify-center w-48 h-48 bg-gray-100">
            <span className="text-gray-500 txt-sm">No image available</span>
          </div>
        )}
        <h4 className="mt-4 font-roman text-pretty text-[1.4rem] leading-[1.8rem] tracking-[.05em]">{p.title}</h4>
        <Money className="mt-3 txt-title-caps" data={p.priceRange.minVariantPrice} />
      </Link>
    );
  };

  const buttonClasses = 'txt-title-caps tracking-[.16em] cursor-pointer';
  const tabClasses = 'grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 sm:max-w-[88%] lg:max-w-[48%] mx-auto';

  const buildList = (
    collection: ProductFragment[],
    curated: ProductFragment[],
  ) => {
    const curatedList = curated;
    const needed = 3 - curatedList.length;
    const pool = collection.filter(
      (p) => p.availableForSale && !curatedList.some((c) => c.id === p.id),
    );
    const result = [...curatedList];
    for (let i = 0; i < needed && pool.length; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      result.push(pool.splice(idx, 1)[0]);
    }
    return result;
  };

  useEffect(() => {
    if (activeTab === 'related' && relatedProducts.length === 0) {
      setRelatedProducts(buildList(relatedCollection, relatedCurated));
    }
    if (activeTab === 'material' && materialProducts.length === 0) {
      setMaterialProducts(buildList(materialCollection, materialCurated));
    }
  }, [activeTab, relatedCollection, relatedCurated, materialCollection, materialCurated]);

  const handleRelatedClick = () => {
    setRelatedProducts(buildList(relatedCollection, relatedCurated));
    setActiveTab('related');
  };

  const handleMaterialClick = () => {
    setMaterialProducts(buildList(materialCollection, materialCurated));
    setActiveTab('material');
  };

  return (
    <section className="mb-2 mt-30 lg:mt-16 md:my-32 wrapper">
      <div className="flex items-center justify-center gap-8">
        {relatedCollection.length > 0 && (
          <button
            className={`${buttonClasses} ${activeTab === 'related' ? 'font-medium underline' : 'font-roman'}`}
            onClick={handleRelatedClick}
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
        {materialCollection.length > 0 && (
          <button
            className={`${buttonClasses} ${activeTab === 'material' ? 'font-medium underline' : 'font-roman'}`}
            onClick={handleMaterialClick}
          >
            More in This Material
          </button>
        )}
      </div>
      <div className="my-8">
        {activeTab === 'related' && relatedProducts.length > 0 && (
          <div className={tabClasses}>
            {relatedProducts.map((p:any) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
        {activeTab === 'recent' && recentProducts.length > 0 && (
          <div className={tabClasses}>
            {recentProducts.map((p:any) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
        {activeTab === 'material' && materialProducts.length > 0 && (
          <div className={tabClasses}>
            {materialProducts.map((p:any) => (
              <ProductCardSimple key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
