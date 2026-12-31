import { createRef } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { RichText } from './RichText';

describe('RichText', () => {
  it('renders a div by default, and the element asked for', () => {
    const { rerender } = render(<RichText data-testid="text">Hi</RichText>);
    expect(screen.getByTestId('text').tagName).toBe('DIV');
    rerender(<RichText as="article" data-testid="text">Hi</RichText>);
    expect(screen.getByRole('article')).toHaveClass('ds-rich-text');
  });

  it('forwards its ref, class and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<RichText ref={ref} className="mine" lang="de">Hallo</RichText>);
    expect(ref.current).toHaveClass('ds-rich-text', 'mine');
    expect(ref.current).toHaveAttribute('lang', 'de');
  });

  it('takes the HTML a store’s editor saves', () => {
    render(<RichText dangerouslySetInnerHTML={{ __html: '<h2>Returns</h2><p>Within <a href="/r">30 days</a>.</p>' }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Returns' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '30 days' })).toHaveAttribute('href', '/r');
  });

  it('never styles a tag strongly enough to restyle a component inside it', () => {
    const css = readFileSync(resolve(__dirname, 'RichText.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = [...css.matchAll(/^\s*((?:\.|html )[^{]*)\{([^}]*)\}/gm)].map(([, selector, body]) => ({ selector: selector!, body: body! }));
    // Only the gaps between blocks may outrank a component
    const strong = rules.filter(({ selector, body }) => /\.|(?<!:):(?!is\(|:)/.test(selector.replace(/:where\([^()]*(\([^()]*\))?[^()]*\)/g, '')) && !/^\s*margin-block-start:[^;]+;\s*$/.test(body));
    expect(strong.map(({ selector }) => selector.trim())).toEqual(['.ds-rich-text']);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RichText as="article">
        <h2>Shipping</h2>
        <p>Free over <a href="/fifty">$50</a>.</p>
        <table>
          <thead><tr><th scope="col">Service</th><th scope="col">Days</th></tr></thead>
          <tbody><tr><th scope="row">Standard</th><td>3 to 5</td></tr></tbody>
        </table>
        <blockquote><p>Thin.</p><cite>Maya</cite></blockquote>
      </RichText>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
