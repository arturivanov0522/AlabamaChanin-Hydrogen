import React from 'react';
import {RichText, Image} from '@shopify/hydrogen';

export interface BannerProps {
  /** Media object for the banner */
  media: {
    __typename: 'MediaImage' | 'Video';
    image?: {
      url: string;
      altText: string;
      width: number;
      height: number;
    };
    sources?: {
      mimeType: string;
      url: string;
    }[];
  };
  /** Title to display in the banner */
  title: string;
  /** Rich text content as JSON string from Shopify */
  text?: string;
  /** Optional flag to invert colors */
  invertColor?: boolean;
}

/**
 * Renders a banner with optional media, title, and rich text content.
 */
export function Banner({media, title, text, invertColor}: BannerProps) {
  console.log(
    `media, title, text, invertColor >>> `,
    media,
    title,
    text,
    invertColor,
  );
  return (
    <section className="banner">
      {media.__typename === 'MediaImage' ? (
        <Image data={media.image!} sizes="100vw" />
      ) : (
        <video autoPlay muted playsInline loop className="banner-video">
          <source
            src={media.sources?.[0]?.url}
            type={media.sources?.[0]?.mimeType}
          />
        </video>
      )}
      <div className={`banner-text ${invertColor ? 'invert' : ''}`}>
        <h2>{title}</h2>
        {text && <RichText data={text!} />}
      </div>
    </section>
  );
}
