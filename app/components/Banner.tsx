import React from 'react';
import classNames from 'classnames';
import styles from '~/styles/banner.module.css';
import {RichText, MediaFile} from '@shopify/hydrogen';
import {IconArrow} from '~/assets/icons';
import {findFirstLink} from '~/lib/utils';

export interface BannerProps {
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
  title: string;
  text?: string;
  textOverlay?: boolean;
  invertColor?: boolean | string;
  page?: string;
}

export function Banner(props: BannerProps) {
  const {media, title, text, textOverlay, invertColor, page} = props;
  const isInverted = invertColor === true || invertColor === 'true';

  let richTextJson: unknown = null;
  let wrapperHref: string | null = null;

  if (text) {
    try {
      richTextJson = JSON.parse(text);
      wrapperHref = findFirstLink(richTextJson);
    } catch {
      richTextJson = null;
      wrapperHref = null;
    }
  }

  const Wrapper: React.ElementType = wrapperHref ? 'a' : 'section';

  const wrapperProps = {
    ...(wrapperHref ? {href: wrapperHref} : {}),
    className: classNames(
      styles.banner,
      'block relative mb-8 md:mb-12',
      page === 'About Alabama Chanin' ? 'md:pb-0 md:!mb-0' : '',
    ),
  };

  // ==== NEW: coerce GenericFile → Video shape ====
  let mediaData = media;
  if (media.__typename === 'Video') {
    // already correct
  } else if (
    // @ts-ignore
    media.__typename === 'GenericFile' &&
    // @ts-ignore
    media.contentType?.startsWith('video')
  ) {
    // @ts-ignore
    mediaData = {
      __typename: 'Video',
      sources: [
        {
          // @ts-ignore
          mimeType: media.contentType,
          // @ts-ignore
          url: media.url,
        },
      ],
    };
  }

  return (
    <Wrapper {...wrapperProps}>
      <div className="relative">
        <MediaFile
          className={classNames(styles.bannerImg, 'w-full')}
          data={mediaData}
          /* only images need sizes */
          sizes={mediaData.__typename === 'MediaImage' ? '100vw' : undefined}
          /* video props — ignored for images */
          controls
          playsInline
          autoPlay
          loop
          crossOrigin="anonymous" // ← allow cross‐origin fetch
          style={{height: 'auto', width: '100%'}}
        />

        {/* Title-only overlay */}
        {title && !text && (
          <div className="absolute inset-0 flex items-center justify-center px-4 text-center">
            <h2
              className={classNames(
                'txt-banner-title',
                isInverted ? 'text-black' : 'text-white',
              )}
            >
              {title}
            </h2>
          </div>
        )}

        {/* Rich text caption */}
        {text && (
          <figcaption
            className={classNames(
              'p-8 w-full leading-none',
              isInverted ? 'text-black' : 'md:text-white text-black',
              textOverlay
                ? 'md:absolute md:bottom-[10px] md:left-0 lg:bottom-0'
                : 'text-black',
            )}
          >
            <RichText
              data={text}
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
                    <Tag className="txt-xl mb-2 tracking-[.02em]">
                      {node.children}
                    </Tag>
                  );
                },
                link({node}) {
                  // Avoid rendering an <a> inside the banner wrapper when the
                  // wrapper is already an <a> (invalid DOM nesting). If the
                  // banner is wrapped in an anchor (`Wrapper === 'a'` because
                  // `wrapperHref` is set), render an accessible span that
                  // navigates on click/keyboard instead.
                  if (wrapperHref) {
                    const go = () => {
                      if (node.url) window.location.href = node.url;
                    };
                    const onKeyDown = (e: React.KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        go();
                      }
                    };

                    return (
                      <span
                        role="link"
                        tabIndex={0}
                        onClick={go}
                        onKeyDown={onKeyDown}
                        className="flex items-center gap-4 txt-md tracking-[.12em] md:text-[1.1rem] cursor-pointer"
                      >
                        {node.children}
                        <IconArrow
                          color={isInverted ? 'dark' : 'light'}
                          aria-hidden="true"
                        />
                      </span>
                    );
                  }

                  return (
                    <a
                      href={node.url}
                      target={node.target ?? undefined}
                      rel={
                        node.target === '_blank'
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="flex items-center gap-4 txt-md tracking-[.12em] md:text-[1.1rem]"
                    >
                      {node.children}
                      <IconArrow
                        color={isInverted ? 'dark' : 'light'}
                        aria-hidden="true"
                      />
                    </a>
                  );
                },
              }}
            />
          </figcaption>
        )}
      </div>
    </Wrapper>
  );
}
