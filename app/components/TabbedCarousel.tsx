import {useState} from 'react';
import {RichText} from '@shopify/hydrogen';
import type {CarouselItem} from '~/components/Carousel';
import Swiper from './Swiper';
import {Wheel} from '~/assets/icons';

export interface CarouselSection {
  key: string;
  title: string;
  items: CarouselItem[];
}

export function TabbedCarousel({sections}: {sections: CarouselSection[]}) {
  if (!sections.length) return null;
  const [active, setActive] = useState(sections[0].key);
  const activeSection =
    sections.find((s) => s.key === active) || sections[0];

  return (
    <section className="relative px-[20px] xl:px-[30px] pt-8 pb-12 mt-5 bg-lightgrey md:mt-62 md:pb-24">
      <Wheel className="absolute hidden w-48 h-48 left-24 -top-32 sm:block sm:w-24 sm:h-24 sm:-top-10 lg:w-48 lg:h-48 lg:-top-34" />
      <div className="flex justify-center gap-8 mb-8">
        {sections.map((sec) => (
          <button
            key={sec.key}
            onClick={() => setActive(sec.key)}
            className={`txt-title-caps pb-2 ${
              active === sec.key ? 'border-b-2 border-black' : ''
            }`}
          >
            {sec.title}
          </button>
        ))}
      </div>
      {activeSection.title && (
        <h2 className="m-8 mt-4 mb-20 text-center sm:mb-14 md:mb-12 txt-title-caps">
          {activeSection.title}
        </h2>
      )}
      <div className="relative flex pb-10 space-x-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
        <Swiper
          items={activeSection.items}
          config={{
            centeredSlides: true,
            loop: true,
            pagination: {
              el: '.swiper-pagination',
              clickable: true,
            },
            breakpoints: {
              0: {spaceBetween: 16, slidesPerView: 1},
              1024: {slidesPerView: 1.6, spaceBetween: 160},
              1250: {slidesPerView: 1.9, spaceBetween: 160},
              1500: {slidesPerView: 2.5, spaceBetween: 50},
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
                    {idx + 1}/{activeSection.items.length} – {item.title}
                  </h3>
                )}
                <div className="slide-text pr-8 mt-4 max-h-[150px] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300">
                  {item.text && (
                    <RichText
                      data={item.text}
                      components={{
                        paragraph({node}) {
                          return (
                            <p className="leading-[2.4rem] txt-sm">{node.children}</p>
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
      </div>
    </section>
  );
}
