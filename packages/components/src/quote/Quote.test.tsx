import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { Quote } from './Quote';

describe('Quote', () => {
  it('is a figure with the words in a blockquote', () => {
    const { container } = render(<Quote>I forgot it was on.</Quote>);
    expect(screen.getByRole('figure')).toBeInTheDocument();
    expect(container.querySelector('blockquote')).toHaveTextContent(/^I forgot it was on\.$/);
  });

  it('names who said it in the caption', () => {
    const { container } = render(<Quote author="Maya R." detail="Portland">I forgot it was on.</Quote>);
    expect(container.querySelector('figcaption')).toHaveTextContent('Maya R.Portland');
  });

  it('marks a verified buyer, in words as well as with the badge', () => {
    const { container, rerender } = render(<Quote author="Ann" verified>Thin.</Quote>);
    expect(container.querySelector('figcaption')).toHaveTextContent('AnnVerified buyer');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Quote author="Ann" verified detail="Lisbon">Thin.</Quote>);
    expect(container.querySelector('figcaption')).toHaveTextContent('AnnLisbon');
    rerender(<Quote author="Ann" detail="Lisbon">Thin.</Quote>);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('never leaves one word alone on the last line', () => {
    const { container, rerender } = render(<Quote>It fits my phone.</Quote>);
    const words = () => container.querySelector('blockquote')!.textContent;
    expect(words()).toBe('It fits my\u00a0phone.');
    rerender(<Quote>Extraordinary unbelievablythincase.</Quote>);
    expect(words()).toBe('Extraordinary unbelievablythincase.');
  });

  it('puts the words first, and the stars with the name', () => {
    const { container } = render(<Quote author="Maya R." rating={5}>I forgot it was on.</Quote>);
    expect(container.querySelector('figure')!.firstElementChild).toHaveTextContent('I forgot it was on.');
    expect(container.querySelector('figcaption')).toContainElement(screen.getByRole('img', { name: '5 out of 5 stars' }));
  });

  it('has no caption or stars unless given', () => {
    const { container } = render(<Quote>I forgot it was on.</Quote>);
    expect(container.querySelector('figcaption')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows the rating, zero included', () => {
    const { rerender } = render(<Quote rating={4.5}>I forgot it was on.</Quote>);
    expect(screen.getByRole('img', { name: '4.5 out of 5 stars' })).toBeInTheDocument();
    rerender(<Quote rating={0}>I forgot it was on.</Quote>);
    expect(screen.getByRole('img', { name: '0 out of 5 stars' })).toBeInTheDocument();
  });

  it('applies size and alignment', () => {
    render(<Quote size="lg" align="center">I forgot it was on.</Quote>);
    expect(screen.getByRole('figure')).toHaveClass('ds-quote--lg', 'ds-quote--center');
  });

  it('forwards ref, className and attributes', () => {
    const ref = { current: null };
    render(<Quote ref={ref} className="custom" data-testid="quote">I forgot it was on.</Quote>);
    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(screen.getByTestId('quote')).toHaveClass('ds-quote', 'custom');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Quote author="Maya R." detail="Portland" rating={5}>I forgot it was on.</Quote>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
