import React from 'react';
import classNames from 'classnames';
import styles from '~/styles/banner.module.css';
import {RichText, Image} from '@shopify/hydrogen';
import {IconArrow} from '~/assets/icons';

function findFirstLink(node: any): string | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const url = findFirstLink(child);
      if (url) return url;
    }
  } else if (node && typeof node === 'object') {
    if (node.type === 'link' && typeof node.url === 'string') {
      return node.url;
    }
    if (node.children) {
      return findFirstLink(node.children);
    }
  }
  return null;
}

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
  invertColor?: boolean | string;
}

/**
 * Renders a banner with optional media, title, and rich text content.
 */
export function Banner(props: BannerProps) {
  console.log(`props >>> `, props);
  const {media, title, text, invertColor} = props;
  const isInverted = invertColor === true || invertColor === 'true';

  let href: string | undefined;
  if (text) {
    try {
      const json = JSON.parse(text);
      const firstLink = findFirstLink(json);
      if (firstLink) href = firstLink;
    } catch (error) {
      console.error('Failed to parse text as JSON:', error);
    }
  }
  const Wrapper: React.ElementType = href ? 'a' : 'section';
  const wrapperProps = {
    ...(href ? {href} : {}),
    className: classNames(styles.banner, 'block', 'relative'),
  };

  return (
    <Wrapper {...wrapperProps}>
      {media.__typename === 'MediaImage' ? (
        <Image className="w-full" data={media.image!} sizes="100vw" />
      ) : (
        <video
          className={classNames(styles.bannerImg, `w-full`)}
          muted
          playsInline
          autoPlay
          loop
        >
          <source
            src={media.sources?.[0]?.url}
            type={media.sources?.[0]?.mimeType}
          />
        </video>
      )}

      <figcaption
        className={classNames(
          `relative`,
          `wrapper`,
          `p-5`,
          `pb-5`,
          `w-full`,
          styles.bannerContent,
          isInverted ? 'text-black' : 'text-white',
          // {[styles.middleBannerContent]: props.hasMiddleText},
        )}
      >
        {text && (
          <RichText
            data={text!}
            components={{
              root({node}) {
                return (
                  <div
                    className={classNames(
                      styles.bannerContentRoot,
                      isInverted ? 'text-black' : 'text-white',
                    )}
                  >
                    {node.children}
                  </div>
                );
              },
              paragraph({node}) {
                return <p className="mb-4">{node.children}</p>;
              },
              heading({node}) {
                const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                return (
                  <Tag className="banner-heading text-4xl leading-tight pb-3">
                    {node.children}
                  </Tag>
                );
              },
              link({node}) {
                return (
                  <a
                    href={node.url}
                    className={classNames(
                      'uppercase sm:text-10px md:text-xxs font-secondary tracking-xwide',
                      isInverted ? 'text-black' : 'text-white',
                    )}
                  >
                    {node.children}
                    <IconArrow
                      width={12}
                      height={12}
                      invert={isInverted}
                      className="inline sm:ml-3"
                      aria-hidden="true"
                    />
                  </a>
                );
              },
            }}
          />
        )}
      </figcaption>
    </Wrapper>
  );
}
