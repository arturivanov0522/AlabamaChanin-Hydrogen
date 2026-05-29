import React from 'react';
import {Navigation, Pagination, Scrollbar, A11y} from 'swiper/modules';
import {Swiper, SwiperSlide, SwiperProps} from 'swiper/react';

export interface DynamicSwiperProps<T> {
  items: T[];
  config?: Omit<SwiperProps, 'modules'>;
  renderSlide: (item: T, index: number) => React.ReactNode;
  extraImage?: any;
}

export default function DynamicSwiper<T>({
  items,
  config = {},
  renderSlide,
  extraImage,
}: DynamicSwiperProps<T>) {
  const slides = extraImage ? [extraImage, ...items] : items;
  const slideCount = slides.length;
  const enableLoop = config.loop === true && slideCount > 1;
  const enableRewind = config.rewind === true && slideCount > 1;

  return (
    <Swiper
      modules={[Navigation, Pagination, Scrollbar, A11y]}
      watchOverflow
      {...config}
      loop={enableLoop}
      rewind={enableRewind}
    >
      {slides.map((item, index) => (
        <SwiperSlide key={index}>{renderSlide(item, index)}</SwiperSlide>
      ))}
    </Swiper>
  );
}
