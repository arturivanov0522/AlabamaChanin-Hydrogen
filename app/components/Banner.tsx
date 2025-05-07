import React from 'react';
import classNames from 'classnames';
import styles from '~/styles/banner.module.css';
import {RichText, Image} from '@shopify/hydrogen';
import {IconArrow} from '~/assets/icons';
import {findFirstLink} from '~/lib/utils';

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

      {title && !text && (
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <h2
            className={classNames(
              'text-white',
              'text-4xl sm:text-4xl md:text-5xl',
              'leading-tight font-bold',
              isInverted ? 'text-black' : 'text-white',
            )}
          >
            {title}
          </h2>
        </div>
      )}

      <figcaption
        className={classNames(
          'absolute bottom-0 left-0 px-5 py-8 pb-5 xxl:px-8 w-full leading-none',
          isInverted ? 'text-black' : 'text-white',
        )}
      >
        {text && (
          <RichText
            data={text!}
            components={{
              root({node}) {
                return (
                  <div className={styles.bannerContentRoot}>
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
                  <Tag className="pb-3 text-4xl leading-tight banner-heading">
                    {node.children}
                  </Tag>
                );
              },
              link({node}) {
                return (
                  <a
                    href={node.url}
                    className="uppercase sm:text-10px md:text-xxs font-secondary tracking-xwide"
                  >
                    {node.children}
                    <IconArrow
                      width={12}
                      height={12}
                      color={isInverted ? 'dark' : 'light'}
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
