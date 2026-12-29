/** Faults found by the December 2026 review, one test each. */
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddToCartButton } from '../add-to-cart-button';
import { Alert } from '../alert';
import { CartDrawer } from '../cart-drawer';
import { CollectionFilters } from '../collection-filters';
import { Drawer } from '../drawer';
import { Header } from '../header';
import { PredictiveSearch } from '../predictive-search';
import { QuantitySelector } from '../quantity-selector';
import { Select, SelectItem } from '../select';
import { Step, Stepper } from '../stepper';
import { keepOpenForToast } from './keep-open-for-toast';

const search = (props = {}) => (
  <PredictiveSearch onSearch={() => {}} debounce={0} minChars={1} {...props} />
);

describe('December 2026 review', () => {
  afterEach(() => {
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('search sends its text with a native form', () => {
    const { container } = render(<form>{search({ defaultQuery: 'case' })}</form>);
    expect(new FormData(container.querySelector('form')!).get('q')).toBe('case');
  });

  it('search only calls it a sale when the old price is higher', () => {
    const results = [
      { id: '1', type: 'product' as const, title: 'Same', price: 4800, compareAtPrice: 4800 },
      { id: '2', type: 'product' as const, title: 'Zero', price: 4800, compareAtPrice: 0 },
      { id: '3', type: 'product' as const, title: 'Sale', price: 4800, compareAtPrice: 6000 },
    ];
    render(search({ results: results as never }));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'c' } });
    const names = screen.getAllByRole('option').map((o) => o.getAttribute('aria-label'));
    expect(names).toEqual(['Same, $48.00', 'Zero, $48.00', 'Sale, $48.00, was $60.00']);
  });

  it('search scrolls to the result the arrow keys reach', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    render(search({ results: [{ id: '1', type: 'page', title: 'About' }] as never }));
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('a quantity above 99 steps from where it is', () => {
    const onChange = vi.fn();
    render(<QuantitySelector value={150} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(onChange).toHaveBeenCalledWith(149);
  });

  it.each(['sold-out', 'success'] as const)('a %s submit button does not submit', (status) => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <AddToCartButton type="submit" status={status} />
      </form>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('applying a price keeps focus on Apply, and Enter applies too', () => {
    const calls = vi.fn();
    function Page() {
      const [range, setRange] = useState<[number, number] | null>(null);
      return (
        <CollectionFilters
          filters={[{ id: 'price', label: 'Price', type: 'price_range', min: 0, max: 9000, activeMin: range?.[0], activeMax: range?.[1] }]}
          onFilterChange={(_id, value) => {
            calls(value);
            setRange(value as [number, number]);
          }}
          onClearAll={() => setRange(null)}
        />
      );
    }
    render(<Page />);
    const min = screen.getAllByLabelText('Minimum price for Price')[0]!;
    fireEvent.change(min, { target: { value: '10' } });
    const apply = screen.getAllByRole('button', { name: 'Apply' })[0]!;
    apply.focus();
    fireEvent.click(apply);
    expect(document.activeElement).toBe(apply);
    expect(apply).toBeInTheDocument();
    fireEvent.change(min, { target: { value: '20' } });
    fireEvent.keyDown(min, { key: 'Enter' });
    expect(calls).toHaveBeenLastCalledWith([2000, 9000]);
    fireEvent.click(screen.getAllByRole('button', { name: /clear all/i })[0]!);
    expect(min).toHaveValue(null);
  });

  it('pressing a finished step moves focus to it, not to the page', () => {
    function Checkout() {
      const [step, setStep] = useState(1);
      return (
        <Stepper activeStep={step} onStepClick={setStep} label="Checkout">
          <Step label="Cart" />
          <Step label="Shipping" />
        </Stepper>
      );
    }
    render(<Checkout />);
    const cart = screen.getByRole('button', { name: /Cart/ });
    cart.focus();
    fireEvent.click(cart);
    expect(document.activeElement).toHaveTextContent('Cart');
  });

  it('an alert can hold a list', () => {
    const { container } = render(<Alert><ul><li>One</li></ul></Alert>);
    expect(container.querySelector('p ul')).toBeNull();
  });

  it('the theme button works on a data-theme page', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    render(<Header showThemeToggle />);
    const toggle = screen.getByRole('button', { name: /dark mode/i });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(toggle);
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('a select is tied to its label', () => {
    render(<Select label="Country"><SelectItem value="us">US</SelectItem></Select>);
    expect(screen.getByText('Country')).toHaveAttribute('for', screen.getByRole('combobox').id);
  });

  it('a press on a toast is not a press outside the drawer', () => {
    render(<Drawer open onOpenChange={() => {}} title="Bag">x</Drawer>);
    const toast = document.createElement('div');
    toast.className = 'ds-toast-container';
    const preventDefault = vi.fn();
    keepOpenForToast({ target: toast, preventDefault });
    expect(preventDefault).toHaveBeenCalledOnce();
    keepOpenForToast({ target: document.body, preventDefault });
    expect(preventDefault).toHaveBeenCalledOnce();
  });

  it('the cart drawer can speak another language', () => {
    render(
      <CartDrawer open onOpenChange={() => {}} items={[]} subtotal={0} onUpdateQuantity={() => {}} onRemoveItem={() => {}} labels={{ name: 'Warenkorb', title: 'Warenkorb', continueShopping: 'Weiter einkaufen' }} />,
    );
    expect(screen.getByRole('dialog', { name: 'Warenkorb' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Weiter einkaufen' })).toBeInTheDocument();
  });
});
