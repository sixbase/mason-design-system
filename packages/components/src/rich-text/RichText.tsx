import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import './RichText.css';

export interface RichTextProps extends HTMLAttributes<HTMLDivElement> {
  /** The element to render */
  as?: 'div' | 'article' | 'section';
}

/**
 * Long text the shop writes itself. It styles plain HTML tags, because that is
 * what a store's text editor saves; design system components placed inside keep
 * their own look and only take their spacing from here.
 */
export const RichText = forwardRef<HTMLDivElement, RichTextProps>(function RichText(
  { as: Tag = 'div', className, ...props },
  ref,
) {
  return <Tag ref={ref} className={['ds-rich-text', className].filter(Boolean).join(' ')} {...props} />;
});

RichText.displayName = 'RichText';
