import React from 'react';
import type {BlockquoteProps} from '../types/index';

/**
 * Simple blockquote component for displaying quoted text.
 */
export function Blockquote({text, small}: BlockquoteProps) {
  return (
    <blockquote
      className={`${small ? 'mx-10 my-12 text-2xl md:my-24 md:mx-80 leading-12 md:text-2xl md:leading-12' : 'mx-10 my-12 text-2xl md:my-24 leading-12 md:text-5xl md:leading-18'} text-center whitespace-pre-line`}
    >
      {text}
    </blockquote>
  );
}
