import { useState } from 'react';
import {
  Button, Carousel, CarouselSlide, Heading, Highlight, Highlights,
  Input, ProductCard, Text,
} from '@ds/components';
import { useReveal } from '@ds/motion/react';
import { FEATURES, PRODUCTS, WIDE } from '../data/products';
import './HomepageDemo.css';

// ─── Data ─────────────────────────────────────────────────

const FEATURED = PRODUCTS.slice(0, 6);

// ─── Component ────────────────────────────────────────────

export function HomepageDemo({ basePath = '' }: { basePath?: string }) {
  const [email, setEmail] = useState('');
  // Below-the-fold sections reveal on scroll; the hero uses the CSS-only
  // entrance (data-motion="hero") so it plays at first paint.
  const revealRef = useReveal<HTMLDivElement>();

  return (
    <div ref={revealRef}>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="ds-homepage__hero ds-section" aria-labelledby="home-hero-title">
        <div className="ds-homepage__hero-content" data-motion="hero">
          <Heading as="h1" size="3xl" display id="home-hero-title">
            Protection So Thin It Disappears
          </Heading>
          <Text size="lg" muted>
            Cases woven from aerospace-grade aramid fiber, made for people who want their iPhone protected, not padded.
          </Text>
          <Button variant="primary" size="lg" asChild>
            <a href={`${basePath}/examples/collection`}>Shop the Collection</a>
          </Button>
        </div>
        <img src={WIDE.pair.src} alt={WIDE.pair.alt} className="ds-homepage__hero-image" />
      </section>

      {/* ── Featured Products ────────────────────────────── */}
      {/* No aria-labelledby: the Carousel inside is already a region named
          "Featured products" — two landmarks with one name. */}
      <section className="ds-section">
        <div className="ds-homepage__section-header">
          <Heading as="h2" size="2xl" display id="home-featured-title" data-motion="split">
            Featured Products
          </Heading>
          <Text size="sm" muted data-motion="reveal">
            Aramid, leather and super thin, for every recent iPhone.
          </Text>
        </div>

        <Carousel gap="md" label="Featured products" data-motion="reveal">
          {FEATURED.map((product) => (
            <CarouselSlide key={product.id} size="sm">
              <a
                href={`${basePath}/examples/product-detail`}
                className="ds-unstyled-link"
              >
                <ProductCard
                  fluid
                  name={product.name}
                  price={product.price}
                  image={product.image}
                />
              </a>
            </CarouselSlide>
          ))}
        </Carousel>
      </section>

      {/* ── Highlights ───────────────────────────────────── */}
      <section className="ds-section" aria-labelledby="home-why-title">
        <div className="ds-homepage__section-header">
          <Heading as="h2" size="2xl" display id="home-why-title" data-motion="split">
            Why Mason
          </Heading>
          <Text size="sm" muted data-motion="reveal">
            Strength you can actually feel.
          </Text>
        </div>
        <Highlights data-motion="stagger">
          {FEATURES.slice(0, 3).map((feature) => (
            <Highlight
              key={feature.title}
              title={feature.title}
              description={feature.description}
              image={<img src={feature.tall.src} alt="" className="ds-highlights__img" />}
            />
          ))}
        </Highlights>
      </section>

      {/* ── Newsletter ───────────────────────────────────── */}
      <section className="ds-homepage__newsletter" aria-labelledby="home-newsletter-title" data-motion="reveal">
        <div className="ds-homepage__newsletter-content">
          <Heading as="h2" size="xl" display id="home-newsletter-title">
            Stay in the Loop
          </Heading>
          <Text size="sm" muted>
            New cases and restocks, sent to your inbox. No spam, ever.
          </Text>
        </div>
        <form
          className="ds-homepage__newsletter-form"
          onSubmit={(e) => {
            e.preventDefault();
            setEmail('');
          }}
        >
          <div className="ds-homepage__newsletter-field">
            <Input
              type="email"
              aria-label="Email address"
              autoComplete="email"
              required
              placeholder="your@email.com"
              size="md"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button variant="primary" size="md" type="submit">
            Subscribe
          </Button>
        </form>
      </section>
    </div>
  );
}
