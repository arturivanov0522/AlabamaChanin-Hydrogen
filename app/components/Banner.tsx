import React from 'react';
import {RichText} from '@shopify/hydrogen';

export interface BannerProps {
  /** URL or src string for the banner image */
  media?: string;
  /** Title to display in the banner */
  title: string;
  /** Rich text content as JSON string from Shopify */
  text?: string;
}

/**
 * Renders a banner with optional media, title, and rich text content.
 */
export function Banner({media, title, text}: BannerProps) {
  return (
    <section className="banner">
      {media && <img src={media} alt={title} />}
      <h2>{title}</h2>
      {text && <RichText data={text!} />}
    </section>
  );
}
