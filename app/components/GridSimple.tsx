import {Image} from '@shopify/hydrogen';
import type {GridSimpleItem} from '~/types';

export function GridSimple({
  items,
  title,
  cols = 3,
}: {
  items: GridSimpleItem[];
  title: string;
  cols?: number;
}) {
  return (
    <div className="wrapper-sm my-36">
      <h4 className="txt-md text-center my-12">{title}</h4>
      <div className={`grid-simple grid grid-cols-${cols} gap-12 p-4 mb-16`}>
        {items.map((item, index) => (
          <a key={index} href={item.url} className="grid-item">
            {item.image && (
              <Image
                data={item.image}
                alt={item.image.altText || item.title}
                width={item.image.width}
                height={item.image.height}
              />
            )}
            <div className="txt-md py-6">{item.title}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
