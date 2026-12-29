import { useRef } from 'react';
import { AddToCartButton, StickyAddToCart, Text } from '@ds/components';

export function StickyAddToCartDefault() {
  const main = useRef<HTMLDivElement>(null);
  return (
    <div className="ds-gallery-stack thumb-center">
      <Text size="sm" muted>On a phone, scroll until this button leaves the screen: the bar appears.</Text>
      <div ref={main}><AddToCartButton /></div>
      <StickyAddToCart watch={main} name="Aramid Fiber iPhone 18 Pro Max Case" price="$69.99">
        <AddToCartButton size="md" announce={false} />
      </StickyAddToCart>
    </div>
  );
}
