import React from 'react';
import {RichText} from '@shopify/hydrogen';
import type {TwoBlockContentProps} from '../types/index';
import {IconArrow} from '~/assets/icons';

/**
 * Renders two blocks of rich text side by side.
 */
export function TwoBlockContent({block1, block2}: TwoBlockContentProps) {
  return (
    <div className="two-block-content wrapper-md md:px-28 md:flex md:mt-20 md:mb-44">
      <div className="max-w-[31%] min-w-[42%]">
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
                return <Tag className="title-large mb-4">{node.children}</Tag>;
              },
            }}
          />
        )}
      </div>
      <div className="max-w-[38.5%] min-w-[48%] md:ml-32">
        {block2 && (
          <RichText
            data={block2!}
            components={{
              heading({node}) {
                const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                return (
                  <Tag className="mt-4 mb-12 title-small">{node.children}</Tag>
                );
              },
              link({node}) {
                return (
                  <a
                    href={node.url}
                    className="title-small flex items-center gap-2"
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
