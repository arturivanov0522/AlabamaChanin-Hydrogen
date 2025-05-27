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
  const colsClassMap: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  };
  const colsClass = colsClassMap[cols] || 'grid-cols-3';

  return (
    <div className="wrapper-sm my-36">
      <h4 className="my-12 text-center txt-title-caps">{title}</h4>
      <div className={`grid-simple grid ${colsClass} gap-12 p-4 mb-16`}>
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
            <div className="py-6 pb-2 txt-title-caps">{item.title}</div>
            {item.subtitle && (
              <div className="py-6 pt-2 txt-title-caps-sm">{item.subtitle}</div>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
