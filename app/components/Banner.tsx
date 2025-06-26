import React, {useRef, useEffect} from 'react';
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
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch((error) => {
        console.error('Failed to play video:', error);
      });
    }
  }, [media.sources]);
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
    className: classNames(
      styles.banner,
      'block',
      'relative',
      'mb-8 md:mb-12',
      `${page == 'About Alabama Chanin' ? 'md:pb-0 md:!mb-0' : ''} ${title == 'TWO DECADES OF HAND-CRAFTED DESIGN' ? 'pb-[60px] sm:pb-0 sm:mb-0' : ''}`,
    ),
  };

  return (
    <Wrapper {...wrapperProps}>
      <div className="relative">
        {media.__typename === 'MediaImage' ? (
          <Image className="w-full" data={media.image!} sizes="100vw" />
        ) : (
          <video
            ref={videoRef}
            className={classNames(styles.bannerImg, `w-full`)}
            muted
            playsInline
            autoPlay
            loop
            controls
            preload="auto"
            crossOrigin="anonymous"
          >
            {media.sources?.map((source, index) => (
              <source key={index} src={source.url} type={source.mimeType} />
            ))}
            Your browser does not support the video tag.
          </video>
        )}

        {title && !text && (
          <div
            className={`${page == 'About Alabama Chanin' ? 'relative sm:absolute !bottom-[-51px] !top-[initial] sm:!bottom-[initial] sm:!top-[50%]' : ''} absolute inset-0 flex items-center justify-center px-4 text-center`}
          >
            <h2
              className={classNames(
                'txt-banner-title',
                isInverted ? 'text-black' : 'text-white',
                page === 'About Alabama Chanin'
                  ? '!text-black sm:!text-white text-[1.8rem] max-w-[230px] md:max-w-[auto] md:text-[2.2rem] md:min-w-[490px]'
                  : '',
              )}
            >
              {title}
            </h2>
          </div>
        )}
        {text && (
          <figcaption
            className={classNames(
              'md:absolute md:bottom-[10px] md:left-0 p-8 w-full leading-none lg:bottom-0 xl:bottom-[-10px]',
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
                    return (
                      <Tag
                        className={`${page == 'About Alabama Chanin' ? 'text-[2.3rem] leading-[2.8rem] md:txt-xl md:leading-[3rem] xl:text-[2.2rem] xl:leading-[3rem]' : 'txt-xl sm:text-[2.25rem] xl:text-[3.6rem] xl:leading-[4.2rem]'} mb-2 tracking-[.02em]`}
                      >
                        {node.children}
                      </Tag>
                    );
                  },
                  link({node}) {
                    return (
                      <span className="flex items-center gap-4 txt-md tracking-[.12em] md:text-[1.1rem]">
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
      </div>
    </Wrapper>
  );
}
