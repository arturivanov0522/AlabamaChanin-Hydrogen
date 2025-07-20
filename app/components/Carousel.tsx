import {RichText} from '@shopify/hydrogen';
import Swiper from './Swiper';
import {Wheel, IconArrow} from '~/assets/icons';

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
  useArrows: boolean;
}

export function Carousel({title, items, useArrows}: CarouselProps) {
  return (
    <section className="relative px-[20px] xl:px-[30px] pt-8 pb-12 mt-5 bg-lightgrey md:mt-62 md:pb-24">
      <Wheel className="absolute hidden w-48 h-48 left-24 -top-32 sm:block sm:w-24 sm:h-24 sm:-top-10 lg:w-48 lg:h-48 lg:-top-34" />
      {title && (
        <h2 className="m-8 mt-4 mb-20 text-center sm:mb-14 md:mb-12 txt-title-caps">
          {title}
        </h2>
      )}
      <div className="relative flex pb-10 space-x-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
        <Swiper
          items={items}
          config={{
            centeredSlides: true,
            loop: true,
            pagination: {
              el: '.swiper-pagination',
              clickable: true,
            },
            ...(useArrows && {
              navigation: {
                nextEl: '.swiper-button-next-custom',
                prevEl: '.swiper-button-prev-custom',
              },
            }),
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
                spaceBetween: 160,
              },
              1500: {
                slidesPerView: 2.5, // For tablets and up
                spaceBetween: 50,
              },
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
                  <h3 className="pt-8 mb-8 md:mb-2 sm:mb-2 text-[1.4rem] tracking-[.02em] md:text-xl border-t font-roman border-secondary">
                    {idx + 1}/{items.length} – {item.title}
                  </h3>
                )}
                <div className="slide-text pr-8 mt-4 max-h-[150px] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300">
                  {item.text && (
                    <RichText
                      data={item.text}
                      components={{
                        paragraph({node}) {
                          return (
                            <p className="leading-[2.4rem] txt-sm">
                              {node.children}
                            </p>
                          );
                        },
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        />
        <div className="bottom-[-23px] w-full mt-4 swiper-pagination lg:hidden top-initial !m-0 block" />
        {useArrows && (
          <>
            <div
              role="button"
              tabIndex={0}
              aria-label="previous slide"
              className="hidden lg:items-center lg:justify-center lg:flex absolute top-0 left-0 z-10 h-full rotate-180 bg-white/25 swiper-button-prev-custom w-[25%]"

              // absolute left-0 z-10 transform -translate-y-1/2
              //top-1/2 lg:bg-white/5
              // hidden lg:flex lg:items-center lg:justify-center lg:bg-white/5 cursor-pointer left-0 z-[99] swiper-button-prev-custom absolute top-0 translate-y-[-50%] rotate-180 lg:bottom-[65px] lg:w-[360px] lg:h-full lg:bg-[position:50%] lg:bg-no-repeat lg:bg-[length:35px_auto] lg:z-[101] lg:cursor-pointer
            >
              <IconArrow
                color="dark"
                className="w-[16px] h-[16px] xl:w-[20px] xl:h-[20px]"
              />
            </div>
            <div
              role="button"
              tabIndex={0}
              aria-label="next slide"
              className="hidden lg:items-center lg:justify-center lg:flex absolute top-0 right-0 z-10 h-full bg-white/25 swiper-button-prev-custom w-[25%]"
            >
              <IconArrow
                color="dark"
                className="w-[16px] h-[16px] xl:w-[20px] xl:h-[20px]"
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
