import * as TabsPrimitive from '@radix-ui/react-tabs';
import { createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Badge } from '../badge';
import { revealInRow } from '../internal/reveal-in-row';
import { useScrollFade } from '../internal/use-scroll-fade';
import './Tabs.css';

// ─── Types ────────────────────────────────────────────────

export interface TabsProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  /**
   * Keep the height of the tallest panel, so the page below never jumps when
   * the tab changes (default). Turn it off when one panel is far longer than
   * the others, such as a full list of reviews beside a short description.
   */
  steadyHeight?: boolean;
}

export interface TabsListProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.List> {}

export interface TabsTriggerProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  /**
   * Optional badge shown after the label — e.g. a review count.
   * Strings and numbers render inside a secondary `<Badge>`;
   * any other node renders as-is.
   */
  badge?: ReactNode;
}

export interface TabsContentProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Content> {}

/** The open tab when every panel stays on the page (`steadyHeight`), else null. */
const SteadyContext = createContext<{ value: string | undefined } | null>(null);

// ─── Root ─────────────────────────────────────────────────

/**
 * Tabs
 *
 * A tabbed content switcher for organizing related content into panels.
 * Built on Radix UI Tabs for full keyboard and screen reader support.
 *
 * Compound component API:
 * ```tsx
 * <Tabs defaultValue="description">
 *   <TabsList>
 *     <TabsTrigger value="description">Description</TabsTrigger>
 *     <TabsTrigger value="reviews">Reviews</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="description">Product description...</TabsContent>
 *   <TabsContent value="reviews">Customer reviews...</TabsContent>
 * </Tabs>
 * ```
 */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  function Tabs({ className, onValueChange, steadyHeight = true, ...props }, ref) {
    // Panels rise in when the tab changes, not on page load: the first panel
    // (often above the fold — product details) just shows. A switch is a
    // tab picked here, or a controlled `value` that moved since mount (a
    // "Read reviews" link).
    const [picked, setPicked] = useState(false);
    const initialValue = useRef(props.value);
    const valueMoved = useRef(false); // sticky: a/b/a still counts as switched
    if (props.value !== initialValue.current) valueMoved.current = true;
    const switched = picked || valueMoved.current;
    const [ownValue, setOwnValue] = useState(props.defaultValue);
    const value = props.value ?? ownValue;
    const steady = useMemo(() => (steadyHeight ? { value } : null), [steadyHeight, value]);
    const handleValueChange = useCallback(
      (next: string) => {
        setPicked(true);
        setOwnValue(next);
        onValueChange?.(next);
      },
      [onValueChange],
    );
    const classes = ['ds-tabs', steadyHeight && 'ds-tabs--steady', switched && 'ds-tabs--switched', className]
      .filter(Boolean)
      .join(' ');
    return (
      <SteadyContext.Provider value={steady}>
        <TabsPrimitive.Root
          ref={ref}
          className={classes}
          onValueChange={handleValueChange}
          {...props}
        />
      </SteadyContext.Provider>
    );
  },
);
Tabs.displayName = 'Tabs';

// ─── List ─────────────────────────────────────────────────

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  function TabsList({ className, ...props }, ref) {
    const classes = ['ds-tabs__list', 'ds-scroll-fade', className].filter(Boolean).join(' ');
    const listRef = useRef<HTMLDivElement | null>(null);

    useScrollFade(listRef);

    // Merge forwarded ref with internal ref
    const setListRef = useCallback(
      (node: HTMLDivElement | null) => {
        listRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    // Keep the selected tab inside the scrollable list. Keyboard focus
    // already scrolls itself into view, but a selection that doesn't move
    // focus — an off-screen `defaultValue`, or a controlled change from a
    // "Read reviews" link — left the active tab hidden past the edge on
    // narrow screens.
    useEffect(() => {
      const list = listRef.current;
      if (!list) return;

      const activeTab = () => list.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      // Where the sliding underline goes. Nothing to measure while hidden.
      const measure = () => {
        const active = activeTab();
        list.toggleAttribute('data-measured', Boolean(active?.offsetWidth));
        if (!active?.offsetWidth) return;
        list.style.setProperty('--tabs-x', `${active.offsetLeft}px`);
        list.style.setProperty('--tabs-width', `${active.offsetWidth}px`);
      };
      // Reveal first: the row only scrolls smoothly once it is measured, so an
      // off-screen default tab is simply there on page load.
      const revealActive = () => {
        const active = activeTab();
        if (active) revealInRow(list, active);
        measure();
      };

      revealActive();
      // Fonts arriving, larger text, a rotated phone, a panel that was hidden
      const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
      resize?.observe(list);
      for (const tab of list.children) resize?.observe(tab);
      if (typeof MutationObserver === 'undefined') return () => resize?.disconnect();
      const observer = new MutationObserver(revealActive);
      observer.observe(list, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-state'],
      });
      return () => {
        observer.disconnect();
        resize?.disconnect();
      };
    }, []);

    return <TabsPrimitive.List ref={setListRef} className={classes} {...props} />;
  },
);
TabsList.displayName = 'TabsList';

// ─── Trigger ──────────────────────────────────────────────

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  function TabsTrigger({ className, badge, children, ...props }, ref) {
    const classes = ['ds-tabs__trigger', className].filter(Boolean).join(' ');
    return (
      <TabsPrimitive.Trigger ref={ref} className={classes} {...props}>
        <span className="ds-tabs__trigger-label">{children}</span>
        {badge != null &&
          (typeof badge === 'string' || typeof badge === 'number' ? (
            <Badge size="sm" variant="secondary" className="ds-tabs__badge">
              {badge}
            </Badge>
          ) : (
            <span className="ds-tabs__badge">{badge}</span>
          ))}
      </TabsPrimitive.Trigger>
    );
  },
);
TabsTrigger.displayName = 'TabsTrigger';

// ─── Content ──────────────────────────────────────────────

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  function TabsContent({ className, ...props }, ref) {
    const classes = ['ds-tabs__content', className].filter(Boolean).join(' ');
    const steady = useContext(SteadyContext);
    return (
      <TabsPrimitive.Content
        ref={ref}
        className={classes}
        forceMount={steady ? true : undefined}
        aria-hidden={(steady && steady.value !== props.value) || undefined}
        {...props}
      />
    );
  },
);
TabsContent.displayName = 'TabsContent';
