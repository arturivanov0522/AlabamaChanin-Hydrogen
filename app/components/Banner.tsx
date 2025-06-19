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
  page?: string;
}

/**
 * Renders a banner with optional media, title, and rich text content.
 */
export function Banner(props: BannerProps) {
  const {media, title, text, invertColor, page} = props;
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
    className: classNames(styles.banner, 'block', 'relative', 'mb-8 md:mb-12', `${page == 'About Alabama Chanin' ? 'md:pb-0 md:!mb-0' : ''} ${title == 'TWO DECADES OF HAND-CRAFTED DESIGN' ? 'pb-[60px]' : ''}`),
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
        <div className={`${page == 'About Alabama Chanin' ? '!bottom-[-51px] !top-[initial] md:!bottom-[initial] md:!top-[50%]' : ''} absolute inset-0 flex items-center justify-center px-4 text-center`}>
          <h2
            className={classNames(
              'txt-banner-title',
              isInverted ? 'text-black' : 'text-white',
              page === 'About Alabama Chanin' ? '!text-black md:!text-white text-[1.8rem] max-w-[230px] md:max-w-[auto] md:text-[2.2rem] md:min-w-[490px]' : '',
            )}
          >
            {title}
          </h2>
        </div>
      )}
      {text && (
        <figcaption
          className={classNames(
            'md:absolute md:bottom-[10px] md:left-0 p-8 w-full leading-none lg:bottom-0',
            isInverted ? 'text-black' : 'md:text-white text-black',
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
                  return (
                    <p className="mt-0 mb-4 last:mb-0 last:pb-0">
                      {node.children}
                    </p>
                  );
                },
                heading({node}) {
                  const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                  return <Tag className={`${page == 'About Alabama Chanin' ? 'text-[2.3rem] leading-[2.8rem] md:txt-xl md:leading-[3rem]' : 'txt-xl sm:text-[2.25rem]'} mb-2 tracking-[.02em]`}>{node.children}</Tag>;
                },
                link({node}) {
                  return (
                    <span
                      className="flex items-center gap-4 txt-md tracking-[.12em] md:text-[1.1rem]"
                    >
                      {node.children}
                      <IconArrow
                        color={isInverted ? 'dark' : 'light'}
                        aria-hidden="true"
                      />
                    </span>
                  );
                },
              }}
            />
          )}
        </figcaption>
      )}
    </Wrapper>
  );
}
