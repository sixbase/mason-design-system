import { Breadcrumb } from '@ds/components';
import { Preview } from './Preview';

export function BreadcrumbDefault() {
  return (
    <Preview>
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Women', href: '#' },
          { label: 'Dresses', href: '#' },
          { label: 'Midi Dresses' },
        ]}
      />
    </Preview>
  );
}

export function BreadcrumbCustomSeparator() {
  return (
    <Preview>
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Collections', href: '#' },
          { label: 'Summer Collection' },
        ]}
        separator="/"
      />
    </Preview>
  );
}

export function BreadcrumbTruncated() {
  return (
    <Preview>
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Electronics', href: '#' },
          { label: 'Phone Accessories', href: '#' },
          { label: 'Cases & Covers', href: '#' },
          { label: 'Aramid Fiber iPhone 17 Pro Max Case' },
        ]}
        maxItems={3}
      />
    </Preview>
  );
}

export function BreadcrumbShort() {
  return (
    <Preview>
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Cart' },
        ]}
      />
    </Preview>
  );
}
