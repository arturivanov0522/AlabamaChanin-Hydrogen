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
    <section className="relative px-4 pt-8 pb-12 mt-5 bg-lightgrey md:mt-62 md:pb-24">
      <Wheel className="absolute hidden w-48 h-48 left-24 -top-32 sm:block sm:w-24 sm:h-24 sm:-top-10 lg:w-48 lg:h-48 lg:-top-34" />
      {title && (
        <h2 className="m-8 mt-4 mb-20 text-center sm:mb-14 md:mb-12 txt-title-caps">{title}</h2>
      )}
      <div className="flex space-x-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
        <Swiper
          items={items}
          config={{
            centeredSlides: true,
            loop: true,
            pagination: {
              el: '.swiper-pagination',
              clickable: true,
            },            
            breakpoints: {
              0: {
                spaceBetween: 16,
                slidesPerView: 1, // For mobile screens
              },
              1024: {
                slidesPerView: 1.6, // For tablets and up
                spaceBetween: 160,
              },
              1250: {
                slidesPerView: 1.9, // For tablets and up
                spaceBetween: 160                
              },
              1500: {
                slidesPerView: 2.5, // For tablets and up
                spaceBetween: 50
              }
            },            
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
              <div className={`slide-text-wrap opacity-0 pointer-events-none`}>
                {item.title && (
                  <h3 className="pt-8 mb-10 md:mb-2 sm:mb-2 text-[1.4rem] tracking-[.02em] md:text-xl border-t font-roman border-secondary">
                    {idx + 1}/{items.length} – {item.title}
                  </h3>
                )}
                <div className="slide-text pr-8 mt-4 max-h-[150px] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300">
                  {item.text && (
                    <RichText
                      data={item.text}
                      components={{
                        paragraph({node}) {
                          return <p className="leading-[2.4rem] txt-sm">{node.children}</p>;
                        },
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        />
        <div className="mt-4 swiper-pagination" />
      </div>
    </section>
  );
}
