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
  let pageSpecificHeadingClasses = '';
  const headingClasses = 'mb-0 md:mb-4 text-[1.1em] leading-[1.6em] tracking-wide md:txt-lg'
  
  switch (page) {
    case 'About Alabama Chanin':
      pageSpecificHeadingClasses = 'md:text-[3rem] md:leading-[3.8rem]';
      break;
    case 'Supply Chain':
      pageSpecificHeadingClasses = 'sm:text-[1.2rem] sm:leading-[3rem] sm:tracking-[.04em] xl:text-[3rem] xl:leading-[4rem] xl:tracking-[.012em]';
      break;
    default:
      pageSpecificHeadingClasses = '';
  }


  return (
    <div className="max-w-[1045px] lg:max-w-[1220px] mx-auto">
      <div className={`${page == 'Supply Chain' ? 'lg:px-0' : 'md:px-28'} two-block-content lg:flex px-8 xl:px-0 md:mt-20 md:mb-44`}>
        <div className={`${page == 'Supply Chain' ? 'max-w-[475px] px-[12%] sm:px-[0] text-[1.636rem] pb-7 mb-12 min-w-[300px] pt-11 lg:pt-0 lg:text-left sm:pt-20 sm:pb-24 sm:mb-24 lg:max-w-[50%] lg:pl-[5%] lg:pr-[12%] xl:pl-0 xl:pr-[9%]' : 'mb-18 pb-16 xl:pr-[5%] md:max-w-[31%] md:min-w-[42%] md:text-left mt-6 md:px-0 pt-6 md:pb-0 md:pt-0 md:mt-0 md:mb-0'} mx-auto text-center `}>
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
                  return <Tag className={`${headingClasses} ${pageSpecificHeadingClasses}`}>{node.children}</Tag>;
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
        <div className={`${page == 'Supply Chain' ? 'sm:max-w-[475px] mx-auto lg:ml-0 lg:pr-[12%] lg:max-w-[50%] xl:pr-[2%]' : 'sm:px-[80px] lg:max-w-[38.5%] lg:min-w-[50%] md:ml-32 mb-8 xl:ml-0 xl:pl-[0]'}`}>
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
                      className={`${page == 'Supply Chain' ? 'underline font-light tracking-[.03rem] text-[1.4rem] sm:text-[1.2rem]' : 'flex items-center gap-2 txt-title-caps tracking-[.17rem] md:tracking-[.19rem]'}`}
                    >
                      {node.children}
                      {page == 'Supply Chain' ? '' : <IconArrow color="dark" aria-hidden="true" /> }
                    </a>
                  );
                },
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
