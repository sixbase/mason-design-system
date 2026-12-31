import { act, fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ColorRamp } from './ColorRamp';

const steps = { 0: '#FFFAF8', 500: '#C45040', 950: '#1A0D0C' };
const press = async (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
  await act(async () => {});
};

describe('ColorRamp', () => {
  const writeText = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  it('shows every step and its code, lightest first, under the family name', () => {
    render(<ColorRamp name="Brick" steps={steps} />);
    expect(screen.getByRole('list', { name: 'Brick' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['0#FFFAF8', '500#C45040', '950#1A0D0C']);
  });

  it('copies a code, says so in its place and aloud, then puts the code back', async () => {
    render(<ColorRamp name="Brick" steps={steps} />);
    await press('Brick 500 #C45040');
    expect(writeText).toHaveBeenCalledWith('#C45040');
    expect(screen.getByRole('button', { name: 'Brick 500 #C45040' })).toHaveTextContent('500Copied');
    expect(screen.getByRole('status')).toHaveTextContent('Copied: Brick 500 #C45040');
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByText('#C45040')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('never claims a copy that did not happen', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    render(<ColorRamp name="Brick" steps={steps} />);
    await press('Brick 500 #C45040');
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();
    Reflect.deleteProperty(navigator, 'clipboard');
    await press('Brick 500 #C45040');
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();
  });

  it('forwards ref, className and attributes', () => {
    const ref = { current: null };
    render(<ColorRamp ref={ref} name="Brick" steps={steps} className="custom" data-testid="ramp" />);
    expect(ref.current).toBe(screen.getByTestId('ramp'));
    expect(ref.current).toHaveClass('ds-color-ramp', 'custom');
  });

  it('has no accessibility violations', async () => {
    vi.useRealTimers();
    const { container } = render(<ColorRamp name="Brick" steps={steps} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
