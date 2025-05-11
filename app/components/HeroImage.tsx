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
    <section className="hero-image wrapper-md py-8 px-20">
      <Image data={image} sizes="100vw" />
    </section>
  );
}
