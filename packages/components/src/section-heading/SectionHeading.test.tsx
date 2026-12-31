import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { SectionHeading } from './SectionHeading';

describe('SectionHeading', () => {
  it('renders the title as an h2 headline', () => {
    render(<SectionHeading title="Why Mason" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Why Mason' })).toHaveClass('ds-heading--display-lg');
  });

  it('changes the level without changing the size', () => {
    render(<SectionHeading title="Why Mason" headingLevel="h1" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('ds-heading--display-lg');
  });

  it('changes the size', () => {
    render(<SectionHeading title="Why Mason" size="3xl" />);
    expect(screen.getByRole('heading')).toHaveClass('ds-heading--display-xl');
  });

  it('renders the description and the action', () => {
    render(<SectionHeading title="New" description="For all four sizes." action={<a href="/all">View all</a>} />);
    expect(screen.getByText('For all four sizes.').tagName).toBe('P');
    expect(screen.getByRole('link', { name: 'View all' })).toBeInTheDocument();
  });

  it('leaves out the parts it was not given', () => {
    const { container } = render(<SectionHeading title="New" />);
    expect(container.querySelector('p')).not.toBeInTheDocument();
    expect(container.querySelector('.ds-section-heading__action')).not.toBeInTheDocument();
  });

  it('names the section around it through titleProps', () => {
    render(
      <section aria-labelledby="why">
        <SectionHeading title="Why Mason" titleProps={{ id: 'why', 'data-motion': 'split' }} />
      </section>,
    );
    expect(screen.getByRole('region', { name: 'Why Mason' })).toBeInTheDocument();
    expect(screen.getByRole('heading')).toHaveAttribute('data-motion', 'split');
  });

  it('starts at the edge unless centered', () => {
    const { container, rerender } = render(<SectionHeading title="New" />);
    expect(container.firstChild).not.toHaveClass('ds-section-heading--center');
    rerender(<SectionHeading title="New" align="center" />);
    expect(container.firstChild).toHaveClass('ds-section-heading--center');
  });

  it('forwards ref, className and attributes', () => {
    const ref = { current: null };
    render(<SectionHeading ref={ref} title="New" className="custom" data-testid="heading" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByTestId('heading')).toHaveClass('ds-section-heading', 'custom');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<SectionHeading title="New" description="For all four sizes." action={<a href="/all">View all</a>} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
