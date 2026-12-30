import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { Checkbox } from '../checkbox/Checkbox';
import { Input } from '../input/Input';
import { RadioGroup, RadioGroupItem } from '../radio-group/RadioGroup';
import { Select, SelectItem } from '../select/Select';
import { Switch } from '../switch/Switch';
import { Textarea } from '../textarea/Textarea';

/* What the six form controls share: label, hint, error, and (for the three
   you tick or flip) the block they sit in. */

type Common = { label: string; hint?: string; error?: string; required?: boolean; 'aria-describedby'?: string };
const CONTROLS: Array<[string, string, (props: Common) => JSX.Element]> = [
  ['Input', 'textbox', (p) => <Input {...p} />],
  ['Textarea', 'textbox', (p) => <Textarea {...p} />],
  ['Select', 'combobox', (p) => <Select {...p}><SelectItem value="a">A</SelectItem></Select>],
  ['Checkbox', 'checkbox', (p) => <Checkbox {...p} />],
  ['Switch', 'switch', (p) => <Switch {...p} />],
  ['RadioGroup', 'radiogroup', (p) => <RadioGroup {...p}><RadioGroupItem value="a" label="A" /></RadioGroup>],
];

describe.each(CONTROLS)('%s', (_name, role, control) => {
  it('marks a required label with a star', () => {
    const { rerender } = render(control({ label: 'Field' }));
    expect(screen.getByText('Field')).not.toHaveClass('ds-field-label--required');
    rerender(control({ label: 'Field', required: true }));
    expect(screen.getByText('Field')).toHaveClass('ds-field-label--required');
    // Not toBeRequired(): jest-dom does not know the switch role
    const field = screen.getByRole(role);
    expect(field.hasAttribute('required') || field.getAttribute('aria-required') === 'true').toBe(true);
  });

  it('describes the control with its hint, then with the error in its place', () => {
    const { rerender } = render(control({ label: 'Field', hint: 'Help', 'aria-describedby': 'mine' }));
    expect(screen.getByRole(role).getAttribute('aria-describedby')).toMatch(/^mine \S+-hint$/);
    expect(screen.getByRole(role)).toHaveAccessibleDescription('Help');
    const hint = screen.getByText('Help');

    rerender(control({ label: 'Field', hint: 'Help', error: 'Wrong', 'aria-describedby': 'mine' }));
    expect(screen.getByRole(role)).toHaveAccessibleDescription('Wrong');
    // A new element: some screen readers skip role="alert" added to an old one
    expect(hint).not.toBeInTheDocument();
    // An icon as well as the colour, silent to screen readers
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/^Wrong$/);
    expect(alert.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no axe violations with an error', async () => {
    const { container } = render(<main>{control({ label: 'Field', error: 'Wrong', required: true })}</main>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* jsdom has no layout, so tap sizes are checked in the source. The numbers were
   measured in a browser: 44px zones on stacked rows 25–33px apart overlapped by
   up to 13px, and a tap between two options picked the wrong one. */
describe('tap area of a choice', () => {
  const read = (file: string) => readFileSync(resolve(__dirname, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  /** [rules for every pointer, rules inside every @media (pointer: coarse)] */
  const split = (css: string) => {
    let coarse = '';
    let base = css;
    for (;;) {
      const start = base.indexOf('@media (pointer: coarse)');
      if (start < 0) return [base, coarse] as const;
      let end = base.indexOf('{', start);
      for (let depth = 1; depth > 0; ) {
        end++;
        if (base[end] === '{') depth++;
        if (base[end] === '}') depth--;
      }
      coarse += base.slice(start, end + 1);
      base = base.slice(0, start) + base.slice(end + 1);
    }
  };

  it('makes the whole block 44px on touch, with the room outside the label and hint', () => {
    const [base, coarse] = split(read('choice.css'));
    expect(coarse).toMatch(
      /\.ds-choice--labelled\s*\{[^}]*padding-block:\s*calc\(\(var\(--size-hit-area\) - var\(--choice-size\)\) \/ 2\)/,
    );
    expect(base).not.toContain('--size-hit-area');
    // The label covers its block, hint included
    expect(base).toMatch(/\.ds-choice__label::before\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0/);
  });

  it.each([
    ['../checkbox/Checkbox.css', 'ds-checkbox-box'],
    ['../radio-group/RadioGroup.css', 'ds-radio-item-circle'],
    ['../switch/Switch.css', 'ds-switch-track'],
  ])('%s: 24px around the control for a mouse, 44px for a finger', (file, control) => {
    const [base, coarse] = split(read(file));
    const zone = (css: string) => css.match(new RegExp(`\\.${control}::after\\s*\\{([^}]*)\\}`))?.[1] ?? '';
    expect(zone(base)).toMatch(/height:\s*max\(100%, var\(--spacing-6\)\)/);
    expect(zone(coarse)).toMatch(/height:\s*max\(100%, var\(--size-hit-area\)\)/);
    expect(base).not.toContain('--size-hit-area');
  });

  it('ticks the box from the hint too', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Gift wrap" hint="Adds $5.00" />);
    await user.click(screen.getByText('Gift wrap'));
    expect(screen.getByRole('checkbox')).toBeChecked();
  });
});
