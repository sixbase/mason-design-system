import { forwardRef } from 'react';
import type { ReactNode, SVGAttributes } from 'react';
import './Icon.css';

export type IconSize = 'sm' | 'md' | 'lg';

export interface IconSvgProps extends SVGAttributes<SVGElement> {
  /** Icon size — sm (16px), md (20px), lg (24px). Default 'md'. */
  size?: IconSize;
  /** Accessible label — required when decorative={false} */
  label?: string;
  /**
   * When true, icon is hidden from assistive tech. Defaults to true
   * unless `label` is passed — a label implies a meaningful icon.
   */
  decorative?: boolean;
}

function createIcon(displayName: string, children: ReactNode) {
  const Component = forwardRef<SVGSVGElement, IconSvgProps>(
    function IconComponent(
      { size = 'md', label, decorative = label === undefined, className, ...props },
      ref,
    ) {
      const classes = ['ds-icon', `ds-icon--${size}`, className]
        .filter(Boolean)
        .join(' ');
      const ariaProps = decorative
        ? { 'aria-hidden': true as const }
        : { role: 'img' as const, 'aria-label': label };
      return (
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={classes}
          {...ariaProps}
          {...props}
        >
          {children}
        </svg>
      );
    },
  );
  Component.displayName = displayName;
  return Component;
}

export const X = createIcon(
  'XIcon',
  <>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </>,
);

export const Check = createIcon(
  'CheckIcon',
  <polyline points="20 6 9 17 4 12" />,
);

export const Menu = createIcon(
  'MenuIcon',
  <>
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="18" x2="20" y2="18" />
  </>,
);

export const ChevronDown = createIcon(
  'ChevronDownIcon',
  <polyline points="6 9 12 15 18 9" />,
);

export const ChevronUp = createIcon(
  'ChevronUpIcon',
  <polyline points="18 15 12 9 6 15" />,
);

export const ChevronLeft = createIcon(
  'ChevronLeftIcon',
  <polyline points="15 18 9 12 15 6" />,
);

export const ChevronRight = createIcon(
  'ChevronRightIcon',
  <polyline points="9 18 15 12 9 6" />,
);

export const Plus = createIcon(
  'PlusIcon',
  <>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </>,
);

export const Minus = createIcon(
  'MinusIcon',
  <line x1="5" y1="12" x2="19" y2="12" />,
);

export const Search = createIcon(
  'SearchIcon',
  <>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </>,
);

export const Sliders = createIcon(
  'SlidersIcon',
  <path d="M21 5h-7M10 5H3M21 12h-9M8 12H3M21 19h-5M12 19H3M14 3v4M8 10v4M16 17v4" />,
);

export const Sun = createIcon(
  'SunIcon',
  <>
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </>,
);

export const Moon = createIcon(
  'MoonIcon',
  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
);

export const Info = createIcon(
  'InfoIcon',
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </>,
);

export const CircleCheck = createIcon(
  'CircleCheckIcon',
  <>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </>,
);

/** Filled, with the check cut out, so it still reads at the size of the text beside it. */
export const BadgeCheck = createIcon(
  'BadgeCheckIcon',
  <path fill="currentColor" fillRule="evenodd" stroke="none" d="M12 0.6C14.45 0.6 15.28 2.86 15.71 3.04C16.15 3.22 18.33 2.21 20.06 3.94C21.79 5.67 20.78 7.85 20.96 8.29C21.14 8.72 23.4 9.55 23.4 12C23.4 14.45 21.14 15.28 20.96 15.71C20.78 16.15 21.79 18.33 20.06 20.06C18.33 21.79 16.15 20.78 15.71 20.96C15.28 21.14 14.45 23.4 12 23.4C9.55 23.4 8.72 21.14 8.29 20.96C7.85 20.78 5.67 21.79 3.94 20.06C2.21 18.33 3.22 16.15 3.04 15.71C2.86 15.28 0.6 14.45 0.6 12C0.6 9.55 2.86 8.72 3.04 8.29C3.22 7.85 2.21 5.67 3.94 3.94C5.67 2.21 7.85 3.22 8.29 3.04C8.72 2.86 9.55 0.6 12 0.6ZM8.32 11.38A1.3 1.3 0 0 0 6.48 13.22L9.78 16.52A1.3 1.3 0 0 0 11.66 16.47L17.66 9.87A1.3 1.3 0 0 0 15.74 8.13L10.66 13.72Z" />,
);

export const CircleAlert = createIcon(
  'CircleAlertIcon',
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </>,
);

export const TriangleAlert = createIcon(
  'TriangleAlertIcon',
  <>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </>,
);

export const CircleX = createIcon(
  'CircleXIcon',
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </>,
);

export const Image = createIcon(
  'ImageIcon',
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </>,
);

export const ShoppingBag = createIcon(
  'ShoppingBagIcon',
  <>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </>,
);

export const ShoppingCart = createIcon(
  'ShoppingCartIcon',
  <>
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </>,
);

export const Heart = createIcon(
  'HeartIcon',
  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
);

export const ThumbsUp = createIcon(
  'ThumbsUpIcon',
  <>
    <path d="M7 10v12" />
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
  </>,
);
