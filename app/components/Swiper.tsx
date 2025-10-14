import React from 'react';
import {Navigation, Pagination, Scrollbar, A11y} from 'swiper/modules';
import {Swiper, SwiperSlide, SwiperProps} from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';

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
  return (
    <Swiper modules={[Navigation, Pagination, Scrollbar, A11y]} {...config}>
      {extraImage && (
        <SwiperSlide key={99}>{renderSlide(extraImage, 99)}</SwiperSlide>
      )}
      {items.map((item, index) => (
        <SwiperSlide key={index}>{renderSlide(item, index)}</SwiperSlide>
      ))}
    </Swiper>
  );
}
