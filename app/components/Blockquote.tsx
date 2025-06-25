import React from 'react';
import type {BlockquoteProps} from '../types/index';

/**
 * Simple blockquote component for displaying quoted text.
 */
export function Blockquote({text}: BlockquoteProps) {
  return (
    <blockquote className="mx-10 my-12 text-2xl text-center whitespace-pre-line md:my-24 leading-12 md:text-5xl md:leading-18">
      {text}
    </blockquote>
  );
}
