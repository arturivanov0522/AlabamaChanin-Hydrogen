import React from 'react';
import {Image} from '@shopify/hydrogen';

export interface HeroImageProps {
  image: {
    url: string;
    altText: string;
    width: number;
    height: number;
  };
}

/**
 * Renders a banner with optional media, title, and rich text content.
 */
export function HeroImage({image}: HeroImageProps) {
  return (
    <section className="py-8 px-8 hero-image md:wrapper-md md:px-20 md:max-w-[1280px] md:mx-auto">
      <Image data={image} sizes="100vw" />
    </section>
  );
}
