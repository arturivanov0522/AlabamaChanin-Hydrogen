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
  page,
  handle,
}: TwoBlockContentProps) {
  let pageSpecificContainerClasses = '';
  let pageSpecificLeftColumnClasses = '';
  let pageSpecificLeftTextColumnClasses = '';
  let pageSpecificRightColumnClasses = '';
  let pageSpecificHeadingClasses = '';

  let mainContainerClasses = 'max-w-[1045px] mx-auto xl:max-w-[1045px]';

  const containerClasses =
    'two-block-content lg:flex px-8 xl:px-0 md:mt-16 md:mb-44 md:px-28';
  const containerLeftColumnClasses =
    'text-center mb-15 mt-12 sm:mt-20 sm:mb-32 lg:w-[42%] lg:pr-[5%] lg:text-left lg:mb-0 lg:mt-0 xl:pr-0';
  const containerLeftColumnTextClasses = 'sm:px-[15%] lg:px-[0]';
  const containerRightColumnClasses =
    'pb-3 sm:max-w-[475px] sm:mx-auto lg:pb-0 lg:w-[58%] lg:pr-[5%] lg:pl-[5%] xl:pl-[7.5%] xl:pr-[3%] xl:max-w-full';
  const headingClasses =
    'mt-12 mb-10 md:mb-4 text-[1.1em] leading-[1.6em] tracking-wide md:txt-lg xl:text-[3rem] xl:leading-[4rem]';

  switch (page) {
    case 'About Alabama Chanin':
      pageSpecificHeadingClasses =
        'xl:text-[3rem] xl:leading-[4rem] !font-roman px-[9%] sm:px-[0] mb-32 sm:text-[1.2rem] sm:!leading-[3.2rem]';
      break;
    case 'Supply Chain':
      pageSpecificContainerClasses = '';
      pageSpecificLeftColumnClasses =
        'sm:!mb-[120px] lg:!mb-0 xl:pl-[4%] xl:pr-[0%]';
      pageSpecificRightColumnClasses = '';
      pageSpecificHeadingClasses =
        'sm:text-[1.2rem] sm:leading-[3rem] sm:tracking-[.04em] xl:text-[3rem] xl:leading-[4rem] xl:tracking-[.012em]';
      break;
    case 'The School Of Making':
      pageSpecificLeftColumnClasses = '!mb-6 sm:!mb-12';
      pageSpecificHeadingClasses = 'sm:text-[2.2rem] sm:leading-[3rem]';
      break;
    case 'Mission':
      pageSpecificLeftTextColumnClasses = 'px-[10%]';
      pageSpecificHeadingClasses =
        'sm:text-[3rem] sm:leading-[4rem] text-center sm:text-left font-light antialiased !tracking-normal';
      break;
    case 'Project Threadways':
      pageSpecificLeftTextColumnClasses = '!px-[5%]';
      pageSpecificHeadingClasses = '';
      break;
    case 'Contact':
      pageSpecificContainerClasses = 'contact !px-[7.5px]';
      pageSpecificLeftTextColumnClasses = 'text-left px-0 sm:px-[10%]';
      pageSpecificHeadingClasses =
        'uppercase text-[1.1rem] font-medium !tracking-[.14em] sm:text-left sm:mb-12 lg:mt-[10px] xl:!text-[1.1rem] xl:!leading-[1.6rem]';
      break;
    case 'Legal':
      pageSpecificContainerClasses = 'legal mt-0 md:!mt-0 !mb-0 pb-12 lg:pb-20';
      pageSpecificLeftColumnClasses = '!mt-0 pt-12 sm:pt-20';
      pageSpecificLeftTextColumnClasses = 'text-left !mt-0';
      pageSpecificRightColumnClasses = 'lg:pt-18';
      pageSpecificHeadingClasses = 'text-left !text-[1.1rem] !tracking-[.14em]';
      break;
    case 'The Factory':
      pageSpecificHeadingClasses = 'font-roman text-[2.2rem]';
      if (handle === 'the-factory') {
        mainContainerClasses = 'max-w-none bg-lightgrey';
        pageSpecificLeftColumnClasses = 'lg:w-[85%]';
        pageSpecificContainerClasses = 'pb-24 mt-0 md:mt-0';
      }

      // pageSpecificRightColumnClasses = 'flex-grow-2 flex-shrink-1 flex-basis-auto;';
      break;
    default:
  }

  return (
    <div className={mainContainerClasses}>
      <div className={`${containerClasses} ${pageSpecificContainerClasses}`}>
        <div
          className={`${containerLeftColumnClasses} ${pageSpecificLeftColumnClasses}`}
        >
          {block1 && (
            <div
              className={`${containerLeftColumnTextClasses} ${pageSpecificLeftTextColumnClasses}`}
            >
              <RichText
                data={block1!}
                components={{
                  root({node}) {
                    return <div>{node.children}</div>;
                  },
                  paragraph({node}) {
                    return <p className="mb-0">{node.children}</p>;
                  },
                  heading({node}) {
                    const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                    return (
                      <Tag
                        className={`${headingClasses} ${pageSpecificHeadingClasses}`}
                      >
                        {node.children}
                      </Tag>
                    );
                  },
                }}
              />
            </div>
          )}
          {block1Images && (
            <div
              className={`
                ${page == 'Project Threadways' ? 'hidden sm:block' : ''}  
                ${page == 'The Factory' ? 'sm:max-w-none' : ''}   
                sm:max-w-[475px] sm:mx-auto`}
            >
              {block1Images?.map((media, idx) => {
                const img = media.image;
                return (
                  <div className="w-full h-auto py-8" key={idx}>
                    <Image
                      data={img}
                      alt={img.altText ?? ''}
                      width={img.width}
                      height={img.height}
                      loading="lazy"
                      className={`${idx == 1 ? 'hidden sm:block' : ''} `}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div
          className={`lg:mt-8 two-block-content-right-column ${containerRightColumnClasses} ${pageSpecificRightColumnClasses}`}
        >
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
                      className={`
                        ${
                          page == 'Supply Chain'
                            ? 'underline normal-case text-[1.6rem] tracking-[.03em] font-primary' //underline font-light tracking-[.03rem] text-[1.4rem] sm:text-[1.2rem] xl:text-[1.6rem]
                            : 'flex items-center gap-2 txt-title-caps tracking-[.17rem] md:tracking-[.19rem]'
                        }`}
                    >
                      {node.children}
                      {page == 'Supply Chain' || (
                        <IconArrow color="dark" aria-hidden="true" />
                      )}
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
