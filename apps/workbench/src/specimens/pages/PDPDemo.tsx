import { useRef, useState } from 'react';
import {
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
  AddToCartButton, Badge, Breadcrumb, Button, Caption,
  Carousel, CarouselSlide, ColorPicker,
  FeatureBlock, Heading, ImageGallery,
  PriceDisplay, QuantitySelector, Reviews, SectionHeading, Select, SelectItem,
  StarRating, StickyAddToCart, StockIndicator, Text,
} from '@ds/components';
import type { AddToCartStatus, ColorOption } from '@ds/components';
import { flyToCart, useReveal } from '@ds/motion/react';
import { FEATURES, PHOTOS, PRODUCT_REVIEWS, SAMPLE_NOTE, WIDE } from '../data/products';
import { addToCartCount } from '../data/cart-count';
import './PDPDemo.css';

const galleryImages = PHOTOS;
const closeUps = Object.values(WIDE);
const [thin, woven, magnets] = FEATURES;

const colorOptions: ColorOption[] = [{ value: 'matte-black', color: '#2A2725', label: 'Matte Black' }];

const SIZE_OPTIONS = [
  { value: 'iphone-18-pro-max', label: 'iPhone 18 Pro Max' },
  { value: 'iphone-18-pro', label: 'iPhone 18 Pro' },
  { value: 'iphone-17-pro', label: 'iPhone 17 Pro' },
  { value: 'iphone-17', label: 'iPhone 17' },
  { value: 'iphone-air', label: 'iPhone Air' },
  { value: 'iphone-16-pro', label: 'iPhone 16 Pro' },
];

export function PDPDemo({ basePath = '' }: { basePath?: string }) {
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState('matte-black');
  const [size, setSize] = useState('iphone-18-pro');
  const [cartStatus, setCartStatus] = useState<AddToCartStatus>('idle');
  const buyRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const revealRef = useReveal<HTMLDivElement>();

  // Simulated add-to-cart round trip. The flight starts only once the
  // "request" succeeds — motion confirms what happened, never predicts it.
  const addToBag = () => {
    if (cartStatus !== 'idle') return;
    setCartStatus('loading');
    window.setTimeout(() => {
      setCartStatus('success');
      addToCartCount(qty);
      void flyToCart(galleryRef.current);
      window.setTimeout(() => setCartStatus('idle'), 1600);
    }, 420);
  };

  const breadcrumbItems = [
    { label: 'Home', href: `${basePath}/` },
    { label: 'Collections', href: `${basePath}/examples/collection` },
    { label: 'Aramid Fiber', href: `${basePath}/examples/collection` },
    { label: 'Aramid Fiber iPhone 18 Pro Case' },
  ];

  return (
    <div ref={revealRef}>
      {/* ── Breadcrumb ─────────────────────────────────────── */}
      <Breadcrumb items={breadcrumbItems} maxItems={3} />

      {/* ── Product: gallery + details ─────────────────────── */}
      <div className="ds-pdp ds-layout ds-layout--golden ds-section">
        <div className="ds-pdp__gallery" ref={galleryRef}>
          <ImageGallery
            images={galleryImages}
            aspectRatio="4/5"
            thumbnailPosition="left"
          />
        </div>

        <div className="ds-pdp__details ds-layout__sticky">
          {/* ── Header: title, price, rating ── */}
          <div className="ds-pdp__header">
            <Heading as="h1" size="2xl" display className="ds-pdp__title">
              Aramid Fiber iPhone 18 Pro Case
            </Heading>
            <div className="ds-pdp__price-row">
              <PriceDisplay price="$69.99" />
              <Badge size="sm">New</Badge>
            </div>
            <StarRating rating={4.2} reviewCount={PRODUCT_REVIEWS.length} size="sm" />
          </div>

          {/* ── Description ── */}
          <Text size="sm" muted>
            For people who want their iPhone protected, not padded. Woven from
            aerospace-grade aramid fiber at 0.90 mm and 22 g, with magnets built in.
          </Text>

          {/* ── Options ── */}
          <div className="ds-pdp__options-group">
            <div className="ds-pdp__option">
              <Text as="label" size="sm" weight="medium">Model</Text>
              <Select
                size="lg"
                fullWidth
                value={size}
                onValueChange={setSize}
                placeholder="Select your iPhone"
                aria-label="Model"
              >
                {SIZE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            <div className="ds-pdp__option">
              <Text as="span" size="sm" weight="medium">
                Color: <Text as="span" size="sm" muted>{colorOptions.find((c) => c.value === color)?.label}</Text>
              </Text>
              <ColorPicker options={colorOptions} value={color} onChange={setColor} aria-label="Case color" />
            </div>

            <div className="ds-pdp__option">
              <Text as="label" size="sm" weight="medium">Quantity</Text>
              <QuantitySelector value={qty} onChange={setQty} min={1} max={10} />
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="ds-pdp__actions">
            <div ref={buyRef}>
              <AddToCartButton fullWidth size="lg" status={cartStatus} onClick={addToBag} />
            </div>
            <StockIndicator status="in-stock" />
            <div className="ds-pdp__trust-signals">
              <Caption>Free shipping over $50</Caption>
              <Caption aria-hidden="true">·</Caption>
              <Caption>30-day returns</Caption>
            </div>
          </div>

          {/* ── Accordion ── */}
          <div className="ds-pdp__accordion-section">
            <Accordion type="multiple" size="sm" headingLevel="h2">
              <AccordionItem value="details">
                <AccordionTrigger>Details</AccordionTrigger>
                <AccordionContent>
                  <ul className="ds-pdp__accordion-list">
                    <li><Text as="span" size="sm" muted>1500D aramid fiber, woven not printed</Text></li>
                    <li><Text as="span" size="sm" muted>Weight: 22 g</Text></li>
                    <li><Text as="span" size="sm" muted>Thickness: 0.90 mm</Text></li>
                    <li><Text as="span" size="sm" muted>MagSafe magnets built in</Text></li>
                    <li><Text as="span" size="sm" muted>Raised lip around the camera</Text></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger>Shipping & Delivery</AccordionTrigger>
                <AccordionContent>
                  <ul className="ds-pdp__accordion-list">
                    <li><Text as="span" size="sm" muted>Free standard shipping on orders over $50</Text></li>
                    <li><Text as="span" size="sm" muted>Express options at checkout</Text></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="returns">
                <AccordionTrigger>Returns</AccordionTrigger>
                <AccordionContent>
                  <ul className="ds-pdp__accordion-list">
                    <li><Text as="span" size="sm" muted>Return or exchange within 30 days of delivery</Text></li>
                    <li><Text as="span" size="sm" muted>Unused and in the original packaging</Text></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* ── Close-ups ── */}
      <section className="ds-section">
        <SectionHeading align="center" title="A Closer Look" description="Feels as good as it looks." titleProps={{ 'data-motion': 'split' }} />
        <Carousel label="Close-up photos" data-motion="reveal">
          {closeUps.map((img) => (
            <CarouselSlide key={img.alt}>
              <img src={img.src} alt={img.alt} className="ds-pdp__lifestyle-img" />
            </CarouselSlide>
          ))}
        </Carousel>
      </section>

      {/* ── Feature blocks ── */}
      <div className="ds-section" data-motion="reveal">
        <FeatureBlock
          title={woven!.title}
          description={woven!.description}
          image={<img src={woven!.wide.src} alt={woven!.wide.alt} className="ds-demo-cover-image" data-motion="parallax" />}
        />
      </div>

      <div className="ds-section" data-motion="reveal">
        <FeatureBlock
          reverse
          title={magnets!.title}
          description={magnets!.description}
          image={<img src={magnets!.wide.src} alt={magnets!.wide.alt} className="ds-demo-cover-image" data-motion="parallax" />}
        />
      </div>

      <div className="ds-section" data-motion="reveal">
        <FeatureBlock
          title={thin!.title}
          description={thin!.description}
          image={<img src={thin!.wide.src} alt={thin!.wide.alt} className="ds-demo-cover-image" data-motion="parallax" />}
        />
      </div>

      <Reviews className="ds-section" description={SAMPLE_NOTE} reviews={PRODUCT_REVIEWS} action={<Button variant="secondary" size="sm">Write a review</Button>} />

      <StickyAddToCart watch={buyRef} name="Aramid Fiber iPhone 18 Pro Case" price="$69.99">
        <AddToCartButton size="md" announce={false} status={cartStatus} onClick={addToBag} />
      </StickyAddToCart>
    </div>
  );
}
