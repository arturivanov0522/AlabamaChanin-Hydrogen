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
}

export default function DynamicSwiper<T>({
  items,
  config = {},
  renderSlide,
}: DynamicSwiperProps<T>) {
  return (
    <Swiper modules={[Navigation, Pagination, Scrollbar, A11y]} {...config}>
      {items.map((item, index) => (
        <SwiperSlide key={index}>{renderSlide(item, index)}</SwiperSlide>
      ))}
    </Swiper>
  );
}
