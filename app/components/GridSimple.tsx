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
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4',
  };

  // Use actual item count if less than 4, otherwise use the cols prop
  const actualCols = items.length < 4 ? items.length : cols;
  const colsClass = colsClassMap[actualCols] || 'grid-cols-3';

  return (
    <div className="my-12 max-w-[1045px] mx-auto lg:my-36">
      {title != 'Donate Products' && (
        <h4 className="my-12 mb-8 font-bold text-center txt-title-caps">
          {title}
        </h4>
      )}

      <div
        className={`grid-simple grid ${colsClass} gap-y-14 gap-x-5 lg:gap-12 lg:gap-y-32 py-4 lg:p-4 ${items.length < 4 ? 'justify-items-center' : ''}`}
      >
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
