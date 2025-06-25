import {RichText} from '@shopify/hydrogen';
import Swiper from './Swiper';
import {Wheel} from '~/assets/icons';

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
  loop: boolean;
}

export function Carousel({title, items}: CarouselProps) {
  return (
    <section className="relative px-4 pt-8 pb-24 mt-62 bg-lightgrey">
      <Wheel className="absolute w-48 h-48 left-24 -top-32" />
      {title && (
        <h2 className="m-8 mb-12 text-center txt-title-caps">{title}</h2>
      )}
      <div className="flex space-x-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
        <Swiper
          items={items}
          config={{
            slidesPerView: 2.2,
            centeredSlides: true,
            spaceBetween: 16,
            loop: true,
          }}
          renderSlide={(item, idx) => (
            <div key={idx} className="m-auto max-w-[550px]">
              {item.image?.url && (
                <img
                  src={item.image.url}
                  alt={item.image.altText || ''}
                  width={item.image.width}
                  height={item.image.height}
                  className="object-cover w-full"
                />
              )}
              {item.title && (
                <h3 className="pt-8 mb-2 text-xl font-semibold border-t border-secondary">
                  {idx + 1}/{items.length} – {item.title}
                </h3>
              )}
              <div className="pr-8 mt-4 max-h-[150px] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300">
                {item.text && (
                  <RichText
                    data={item.text}
                    components={{
                      paragraph({node}) {
                        return <p className="txt-sm">{node.children}</p>;
                      },
                      link({node}) {
                        return (
                          <a href={node.url} className="underline">
                            {node.children}
                          </a>
                        );
                      },
                    }}
                  />
                )}
              </div>
            </div>
          )}
        />
      </div>
    </section>
  );
}
