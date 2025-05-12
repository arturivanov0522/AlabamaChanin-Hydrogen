import {useLoaderData} from '@remix-run/react';
import {useEffect, useState} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {ProductFragment} from 'storefrontapi.generated';

export function ProductExtras() {
  const {product} = useLoaderData<{product: ProductFragment}>();
  const [recentProducts, setRecentProducts] = useState<ProductFragment[]>([]);

  // Mock function to simulate fetching recently viewed products
  useEffect(() => {
    // TODO: Replace with logic to retrieve from localStorage or cookie
    const viewed = []; // Simulated recent product list
    setRecentProducts(viewed.slice(0, 3));
  }, []);

  const relatedProducts =
    product?.metafields?.find(
      (m) =>
        m.namespace === 'shopify--discovery--product_recommendation' &&
        m.key === 'related_products',
    )?.references?.nodes || [];

  const materialCollection =
    product?.metafields?.find(
      (m) =>
        m.namespace === 'custom_fields' &&
        m.key === 'material_products_collection',
    )?.reference?.products?.nodes || [];

  const ProductCard = ({p}: {p: any}) => (
    <div className="text-center p-4">
      <Image data={p.featuredImage} width={200} />
      <h4 className="mt-2 font-bold">{p.title}</h4>
      <Money data={p.priceRange?.minVariantPrice} />
    </div>
  );

  return (
    <section className="border-t border-secondary mt-10 pt-6">
      <h2 className="text-lg font-bold mb-4">Explore More</h2>
      <ul className="flex space-x-6 mb-6 text-sm font-medium uppercase">
        <li>Related Products</li>
        <li>Recently Viewed</li>
        <li>More in This Material</li>
      </ul>
      <div className="grid grid-cols-3 gap-6">
        {relatedProducts.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
        {recentProducts.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
        {materialCollection.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}
