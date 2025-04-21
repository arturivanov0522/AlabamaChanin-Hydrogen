import {Image} from '@shopify/hydrogen';
import type {GridSimpleItem} from '~/types';

export function GridSimple({items}: {items: GridSimpleItem[]}) {
  return (
    <div className="grid-simple">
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
          <div className="grid-title">{item.title}</div>
        </a>
      ))}
    </div>
  );
}
