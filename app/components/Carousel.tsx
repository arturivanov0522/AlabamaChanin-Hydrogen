import {RichText} from '@shopify/hydrogen';
import React from 'react';

export interface CarouselItem {
  title: string;
  image: {
    url: string;
    altText: string;
    width: number;
    height: number;
  };
  text: string;
}

export interface CarouselProps {
  title?: string;
  items: CarouselItem[];
}

export function Carousel({title, items}: CarouselProps) {
  console.log(`carousel title, items >>> `, title, items);
  return (
    <section className="py-8 px-4">
      {title && (
        <h2 className="text-3xl font-bold text-center mb-6">{title}</h2>
      )}
      <div className="flex space-x-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex-shrink-0 w-80 snap-center bg-white shadow-md rounded-lg overflow-hidden"
          >
            {item.image?.url && (
              <img
                src={item.image.url}
                alt={item.image.altText || ''}
                width={item.image.width}
                height={item.image.height}
                className="w-full h-48 object-cover"
              />
            )}
            <div className="p-4">
              {item.title && (
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              )}
              {item.text && <RichText data={item.text} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
