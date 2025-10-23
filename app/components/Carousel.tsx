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
  pdp: boolean;
}

export interface CarouselProps {
  title?: string;
  items: CarouselItem[];
  loop: boolean;
  useArrows: boolean;
  type?: 'pdp' | 'blog' | 'default';
  singleSlide?: boolean;
}

export function Carousel({
  title,
  items,
  loop,
  useArrows,
  type,
  singleSlide,
}: CarouselProps) {
  if (items.length === 0) {
    return null;
  }

  const hasLoopDuplicates =
    loop &&
    items.length % 2 === 0 &&
    items.length <= 4 &&
    items.length > 0 &&
    items
      .slice(0, items.length / 2)
      .every(
        (item, idx) => item.title === items[items.length / 2 + idx]?.title,
      );

  const baseItems = hasLoopDuplicates
    ? items.slice(0, items.length / 2)
    : items;

  const MIN_LOOP_SLIDES = 4;
  const originalLength = baseItems.length;
  // Swiper loop mode needs more slides than we sometimes receive, so we pad duplicates when needed
  const shouldPadSlides = loop && originalLength < MIN_LOOP_SLIDES;
  const swiperItems =
    shouldPadSlides && originalLength > 0
      ? Array.from({
          length: Math.ceil(MIN_LOOP_SLIDES / originalLength),
        }).flatMap(() => baseItems)
      : baseItems;

  const enableLoop = loop && originalLength > 1;
  const arrowClasses = `hidden cursor-pointer lg:items-center lg:justify-center lg:flex absolute top-0 z-1`;

  return (
    <section
      className={`
        relative px-[20px] py-8 bg-lightgrey xl:px-[30px]
        ${type === 'pdp' || type === 'blog' ? 'bg-transparent' : ''} 
        ${type === 'pdp' ? 'lg:px-[0] xl:px-[0] pdp-carousel' : ''} 
      `}
    >
      {title && (
        <h2 className="m-8 mt-4 mb-20 text-center sm:mb-14 md:mb-12 txt-title-caps">
          {title}
        </h2>
      )}
      <div
        className={`
          relative flex pb-10 space-x-6 snap-x snap-mandatory scrollbar-hide
          ${type === 'blog' ? 'overflow-visible' : ''}
          ${type != 'blog' ? 'overflow-x-auto' : ''}
        `}
      >
        <Swiper
          items={swiperItems}
          config={{
            centeredSlides: true,
            loop: enableLoop,
            watchOverflow: true,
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
            breakpoints: singleSlide
              ? {
                  0: {
                    spaceBetween: 16,
                    slidesPerView: 1,
                  },
                  1024: {
                    slidesPerView: 1,
                    spaceBetween: 140,
                  },
                  1250: {
                    slidesPerView: 1,
                    spaceBetween: 150,
                  },
                  1500: {
                    slidesPerView: 1,
                    spaceBetween: 150,
                  },
                }
              : {
                  0: {
                    spaceBetween: 16,
                    slidesPerView: 1, // For mobile screens
                  },
                  1024: {
                    slidesPerView: 1.6, // For tablets and up
                    spaceBetween: 140,
                  },
                  1250: {
                    slidesPerView: 2.28, // For tablets and up
                    spaceBetween: 150,
                  },
                  1500: {
                    slidesPerView: 2.28, // For tablets and up
                    spaceBetween: 150,
                  },
                },
          }}
          renderSlide={(item, idx) => (
            <div key={idx} className="m-auto">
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
                    {(idx % originalLength) + 1}/{originalLength} – {item.title}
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
              className={`
                ${arrowClasses} left-0 rotate-180 swiper-button-prev-custom 
                ${type != 'blog' ? 'xl:w-[360px] lg:w-[220px] h-[64%]' : ''} 
                ${type === 'pdp' ? 'bg-transparent lg:left-[5%] xl:left-[0]' : ''} 
                ${type === 'blog' ? 'lg:w-[48px] lg:h-[28px] lg:-left-[70px] lg:top-[240px]' : ''}
              `}
            >
              <IconArrow
                color="dark"
                className={`
                  xl:w-[48px] xl:h-[28px]
                  ${type === 'pdp' ? 'w-[48px] h-[28px]' : 'w-[24px] h-[16px]'} 
                `}
              />
            </div>
            <div
              role="button"
              tabIndex={0}
              aria-label="next slide"
              className={`
                ${arrowClasses} right-0 swiper-button-next-custom
                ${type != 'blog' ? 'xl:w-[360px] lg:w-[220px] h-[64%]' : ''} 
                ${type === 'pdp' ? 'bg-transparent lg:right-[5%] xl:right-[0]' : ''} 
                ${type === 'blog' ? 'lg:w-[48px] lg:h-[28px] lg:-right-[70px] lg:top-[240px]' : ''}
              `}
            >
              <IconArrow
                color="dark"
                className={`
                  xl:w-[48px] xl:h-[28px]
                  ${type === 'pdp' ? 'w-[48px] h-[28px]' : 'w-[24px] h-[16px]'} 
                `}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
