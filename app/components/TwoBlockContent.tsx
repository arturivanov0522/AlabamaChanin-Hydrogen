import React from 'react';
import {RichText} from '@shopify/hydrogen';
import type {TwoBlockContentProps} from '../types/index';

/**
 * Renders two blocks of rich text side by side.
 */
export function TwoBlockContent({block1, block2}: TwoBlockContentProps) {
  return (
    <div className="two-block-content wrapper-md">
      {block1 && <RichText data={block1!} />}
      {block2 && <RichText data={block2!} />}
    </div>
  );
}
