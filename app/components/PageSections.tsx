import {Banner} from './Banner';
import {Blockquote} from './Blockquote';
import {TwoBlockContent} from './TwoBlockContent';
import {GridSimple} from './GridSimple';
import {HeroImage} from './HeroImage';
import {Carousel} from './Carousel';
import {EventGroup} from './Events';
import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';

/**
 * Extracts media references from a section's fields.
 * Supports single file_reference and list.file_reference types.
 * Returns an array of reference objects (could be empty).
 */
function extractMedia(fields: any[]): any[] {
  const mediaKeys = ['media', 'images', 'image', 'block_1_images'];
  for (const key of mediaKeys) {
    const field = fields.find((f: any) => f.key === key);
    if (!field) continue;
    // Single reference
    if (field.type === 'file_reference' && field.reference) {
      return [field.reference];
    }
    // List of references
    if (field.type === 'list.file_reference' && field.references?.nodes) {
      return field.references.nodes;
    }
  }
  return [];
}

export function PageSections({
  sections,
  page,
}: {
  sections: any[];
  page: string;
}) {
  return (
    <>
      {sections.map((section, idx) => {
        const fieldMap = {
          handle: section.handle,
          ...Object.fromEntries(
            section.fields.map((f: any) => {
              const isMedia = f.type === 'file_reference' && f.reference;
              return [f.key, isMedia ? f.reference : f.value];
            }),
          ),
        };

        switch (section.type) {
          case 'blockquote':
            return (
              <Blockquote
                key={idx}
                title={fieldMap.title}
                richtext={fieldMap.richtext}
                small={fieldMap.size}
              />
            );
          case 'banner': {
            const bannerItems = extractMedia(section.fields);

            if (bannerItems.length === 0) return null;
            const firstMedia = bannerItems[0];
            const bannerMedia =
              firstMedia.__typename === 'MediaImage'
                ? {__typename: 'MediaImage', image: firstMedia.image}
                : firstMedia.__typename === 'Video'
                  ? {__typename: 'Video', sources: firstMedia.sources}
                  : null;

            return (
              <Banner
                key={idx}
                media={bannerMedia!}
                title={fieldMap.title}
                text={fieldMap.text}
                textOverlay={fieldMap.text_overlay || false}
                invertColor={fieldMap.invert_color}
                page={page}
              />
            );
          }
          case 'two_block_content': {
            const block1Images = extractMedia(section.fields);
            // Check for various possible field names for Block 1 Link URL
            const url =
              fieldMap.block_1_link ||              
              undefined;

            return (
              <TwoBlockContent
                key={idx}
                page={page}
                handle={section.handle}
                block1={fieldMap.block_1}
                block2={fieldMap.block_2}
                {...(block1Images.length > 0 ? {block1Images} : {})}
                {...(url ? {url} : {})}
              />
            );
          }
          case 'grid_simple':
            const title =
              section.fields.find((f: any) => f.key === 'title')?.value || '';

            const items = (
              section.fields.find((f: any) => f.key === 'items')?.references
                ?.nodes || []
            ).map((item: any) => {
              const itemFields = Object.fromEntries(
                item.fields.map((f: any) => {
                  const isMedia = f.type === 'file_reference' && f.reference;
                  return [f.key, isMedia ? f.reference : f.value];
                }),
              );
              return {
                title: itemFields.title,
                subtitle: itemFields.subtitle,
                image: itemFields.image?.image,
                url: itemFields.url,
              };
            });

            // const cols = fieldMap.handle === 'donate-products' ? 4 : 3;
            const cols = 3;
            return (
              <GridSimple key={idx} items={items} title={title} cols={cols} />
            );
          case 'hero_image': {
            const heroImages = extractMedia(section.fields);
            if (heroImages.length === 0) return null;
            const heroImage = heroImages[0];
            return <HeroImage key={idx} image={heroImage.image} />;
          }
          case 'event_group': {
            // Find the original 'items' field object to access its references
            const eventData = section.fields.find(
              (f: any) => f.key === 'events',
            );
            const eventNodes = eventData?.references?.nodes || [];
            return (
              <EventGroup
                key={idx}
                title={fieldMap.admin_title}
                events={eventNodes}
                text={fieldMap.text}
              />
            );
          }
          case 'carousel': {
            // Extract carousel items from metaobject references
            const itemsField = section.fields.find(
              (f: any) => f.key === 'items',
            );
            const carouselNodes = itemsField?.references?.nodes || [];
            const carouselItems = carouselNodes.map((item: any) => {
              // Find individual fields on each carousel_item
              const imageField = item.fields.find(
                (f: any) => f.key === 'image',
              );
              const image =
                imageField?.type === 'file_reference' && imageField.reference
                  ? imageField.reference.image
                  : null;
              const textField = item.fields.find((f: any) => f.key === 'text');
              const text = textField?.value || '';
              const titleField = item.fields.find(
                (f: any) => f.key === 'title',
              );
              const title = titleField?.value || '';
              return {title, image, text};
            });
            return (
              <Carousel
                key={idx}
                title={fieldMap.title}
                items={carouselItems}
                loop={true}
                useArrows={true}
              />
            );
          }
          case '3_products_section': {
            // Extract products from the products field
            const productsField = section.fields.find(
              (f: any) => f.key === 'products',
            );
            const productNodes =
              productsField?.references?.nodes ||
              (productsField?.reference ? [productsField.reference] : []);
            
            // Limit to 3 products
            const products = productNodes.slice(0, 3);
            
            if (products.length === 0) return null;
            
            const adminTitle = fieldMap.admin_title || '';
            
            return (
              <div key={idx} className="my-12 max-w-[1045px] mx-auto lg:my-36">
                {adminTitle && (
                  <h3 className="my-12 mb-8 font-bold text-center txt-title-caps">
                    {adminTitle}
                  </h3>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 lg:gap-12">
                  {products.map((product: any) => {
                    const productUrl = `/products/${product.handle}`;
                    const image = product.featuredImage;
                    const isPreorder = product.preorder?.value;
                    
                    return (
                      <Link
                        key={product.id}
                        to={productUrl}
                        className="product-item flex flex-col"
                      >
                        {image && (
                          <div className="overflow-hidden relative w-full pt-[148.75%]">
                            {isPreorder && (
                              <span className="absolute top-4 left-4 z-10 px-3 py-1.5 text-xs lg:text-sm tracking-wider uppercase bg-white/90 text-black font-medium">
                                Preorder
                              </span>
                            )}
                            <Image
                              alt={image.altText || product.title}
                              data={image}
                              sizes="(min-width: 45em) 400px, 100vw"
                              className="w-full h-full mx-auto absolute inset-0 object-cover"
                            />
                          </div>
                        )}
                        <div className="pt-3 md:pt-5 font-secondary">
                          <h4 className="font-roman text-[1.4rem] sm:text-[1.2rem] sm:leading-[1.7rem] tracking-[.04rem] xl:text-[1.6rem] xl:leading-[2.2rem]">
                            {product.title}
                          </h4>
                          {product.priceRange?.minVariantPrice && (
                            <small className="inline-block mt-1 sm:mt-0">
                              <div className="txt-title-caps lg:text-[1.1rem] flex">
                                <Money data={product.priceRange.minVariantPrice} />
                                {product.priceRange.minVariantPrice.amount !==
                                product.priceRange.maxVariantPrice?.amount ? (
                                  <>
                                    <span className="mx-2">&ndash;</span>
                                    <Money data={product.priceRange.maxVariantPrice} />
                                  </>
                                ) : null}
                              </div>
                            </small>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          }
          default:
            return null;
        }
      })}
    </>
  );
}
