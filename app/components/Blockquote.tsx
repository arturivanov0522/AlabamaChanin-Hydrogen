import React from 'react';
import type {BlockquoteProps} from '../types/index';

/**
 * Simple blockquote component for displaying quoted text.
 */
export function Blockquote({text}: BlockquoteProps) {
  return (
    <blockquote className="text-2xl text-center whitespace-pre-line m-88 leading-12 md:m-30 md:text-5xl md:leading-18">
      {text}
    </blockquote>
  );
}
