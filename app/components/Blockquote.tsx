import type {BlockquoteProps} from '../types/index';
import styles from '~/styles/banner.module.css';
import {RichText} from '@shopify/hydrogen';

/**
 * Simple blockquote component for displaying quoted text.
 */
export function Blockquote({richtext, small}: BlockquoteProps) {
  return (
    <blockquote
      className={`px-8 my-12 mx-auto text-2xl md:my-24 leading-12 ${
        small ? 'md:text-2xl md:leading-12' : 'md:text-5xl md:leading-18'
      } text-center whitespace-pre-line max-w-[900px]`}
    >
      <RichText
        data={richtext}
        components={{
          root({node}) {
            return (
              <div className={styles.bannerContentRoot}>{node.children}</div>
            );
          },
          paragraph({node}) {
            return (
              <p className="mt-0 mb-4 last:mb-0 last:pb-0">{node.children}</p>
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
            return (
              <a
                href={node.url}
                target={node.target ?? undefined}
                rel={
                  node.target === '_blank' ? 'noopener noreferrer' : undefined
                }
                className="underline"
              >
                {node.children}
              </a>
            );
          },
        }}
      />
    </blockquote>
  );
}
