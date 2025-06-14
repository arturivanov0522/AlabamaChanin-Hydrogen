import React from 'react';
import {RichText} from '@shopify/hydrogen';
import {Image} from '@shopify/hydrogen';
import type {TwoBlockContentProps} from '../types/index';
import {IconArrow} from '~/assets/icons';

/**
 * Renders two blocks of rich text side by side.
 */
export function TwoBlockContent({
  block1,
  block1Images,
  block2,
  page
}: TwoBlockContentProps) {
  return (
    <div className="two-block-content wrapper-md md:px-28 md:flex md:mt-20 md:mb-44">
      <div className="md:max-w-[31%] md:min-w-[42%] text-center md:text-left mt-10 mb-18 pt-6 pb-16 md:pb-0 md:pt-0 md:mt-0 md:mb-0">
        {block1 && (
          <RichText
            data={block1!}
            components={{
              root({node}) {
                return <div>{node.children}</div>;
              },
              paragraph({node}) {
                return <p className="mb-4">{node.children}</p>;
              },
              heading({node}) {
                const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                return <Tag className={`${page == 'About Alabama Chanin' ? 'md:text-[3rem] md:leading-[3.8rem]' : ''} mb-0 md:mb-4 text-[1.1em] leading-[1.6em] tracking-wide md:txt-lg`}>{node.children}</Tag>;
              },
            }}
          />
        )}
        {block1Images?.map((media, idx) => {
          const img = media.image;
          return (
            <Image
              key={idx}
              data={img}
              alt={img.altText ?? ''}
              width={img.width}
              height={img.height}
              loading="lazy"
              className="w-full h-auto py-8"
            />
          );
        })}
      </div>
      <div className="md:max-w-[38.5%] md:min-w-[48%] md:ml-32 mb-8">
        {block2 && (
          <RichText
            data={block2!}
            components={{
              heading({node}) {
                const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                return (
                  <Tag className="mt-4 mb-12 txt-title-caps tracking-[.17em]">
                    {node.children}
                  </Tag>
                );
              },
              link({node}) {
                return (
                  <a
                    href={node.url}
                    className="flex items-center gap-2 txt-title-caps tracking-[.17rem] md:tracking-[.19rem]"
                  >
                    {node.children}
                    <IconArrow color="dark" aria-hidden="true" />
                  </a>
                );
              },
            }}
          />
        )}
      </div>
    </div>
  );
}
