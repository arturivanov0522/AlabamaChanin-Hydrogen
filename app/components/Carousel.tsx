import {RichText} from '@shopify/hydrogen';
import Swiper from './Swiper';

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
  return (
    <section className="py-8 px-4 bg-lightgrey">
      {title && <h2 className="title-sm text-center m-8">{title}</h2>}
      <div className="flex space-x-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
        <Swiper
          items={items}
          config={{
            slidesPerView: 1.5,
            centeredSlides: true,
            spaceBetween: 16,
          }}
          renderSlide={(item, idx) => (
            <div key={idx} className="m-auto max-w-[650px]">
              {item.image?.url && (
                <img
                  src={item.image.url}
                  alt={item.image.altText || ''}
                  width={item.image.width}
                  height={item.image.height}
                  className="w-full object-cover"
                />
              )}
              <div className="p-4">
                {item.title && (
                  <h3 className="text-xl font-semibold mb-2">
                    {idx}/{items.length} – {item.title}
                  </h3>
                )}
                {item.text && <RichText data={item.text} />}
              </div>
            </div>
          )}
        />
      </div>
    </section>
  );
}
