import React from 'react';

export interface BlockquoteProps {
  /** Text for the blockquote title or quote content */
  title: string;
}

/**
 * Simple blockquote component for displaying quoted text.
 */
export function Blockquote({title}: BlockquoteProps) {
  return (
    <blockquote>
      <h2>{title}</h2>
    </blockquote>
  );
}
