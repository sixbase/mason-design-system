import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button/Button';
import { Checkbox } from '../checkbox/Checkbox';
import { Search } from '../icon';
import { Select, SelectItem } from '../select/Select';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A single-line text box with a label, and an optional hint or error message.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 'var(--size-modal-sm)' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    placeholder: 'you@example.com',
  },
};

export const WithHint: Story = {
  args: {
    label: 'Password',
    type: 'password',
    hint: 'Must be at least 8 characters',
  },
};

export const Required: Story = {
  args: {
    label: 'Full name',
    required: true,
    placeholder: 'Jane Smith',
  },
};

export const WithLeadingIcon: Story = {
  args: {
    'aria-label': 'Search products',
    placeholder: 'Search…',
    leadingAdornment: <Search size="sm" />,
  },
};

/** The unit has its own room, so a long number never runs under it. */
export const WithTrailingAdornment: Story = {
  args: {
    label: 'Gift card amount (USD)',
    inputMode: 'decimal',
    placeholder: '50.00',
    trailingAdornment: 'USD',
  },
};

/** No label on screen (a search bar): `aria-label` still names it for screen readers. */
export const NoLabel: Story = {
  name: 'No visible label',
  args: {
    'aria-label': 'Search',
    placeholder: 'Search…',
  },
};

export const Small: Story = {
  args: {
    label: 'Promo code',
    size: 'sm',
    placeholder: 'SUMMER25',
  },
};

export const Large: Story = {
  args: {
    label: 'Search',
    size: 'lg',
    placeholder: 'Search for products…',
    leadingAdornment: <Search size="sm" />,
  },
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <Input size="sm" label="Small" placeholder="Promo code" />
      <Input size="md" label="Medium (default)" placeholder="Email address" />
      <Input size="lg" label="Large" placeholder="Search for products…" />
    </div>
  ),
};

export const WithError: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    defaultValue: 'not-an-email',
    error: 'Please enter a valid email address',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Username',
    defaultValue: 'jane_smith',
    disabled: true,
  },
};

export const ReadOnly: Story = {
  args: {
    label: 'Order number',
    defaultValue: 'MS-1042',
    readOnly: true,
    hint: 'Read-only — the value can be selected and copied but not edited',
  },
};

/** Fields the browser draws parts of, made to match the rest. */
export const OtherKinds: Story = {
  name: 'Date, number and file',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <Input label="Deliver on" type="date" />
      <Input label="Number of cases" type="number" min={1} defaultValue={2} />
      <Input label="Photo of the damage" type="file" accept="image/*" hint="A clear photo speeds up your claim" />
    </div>
  ),
};

/** Each field asks the phone for the right keyboard and offers the saved address. */
export const AddressForm: Story = {
  name: 'In a delivery form',
  render: () => (
    <form style={{ display: 'grid', gap: 'var(--spacing-5)' }} onSubmit={(event) => event.preventDefault()} noValidate>
      <Input label="Email" type="email" autoComplete="email" required hint="For your receipt and tracking" />
      <Input label="Full name" autoComplete="name" required />
      <Input label="Address" autoComplete="street-address" required />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--spacing-3)' }}>
        <Input label="City" autoComplete="address-level2" required />
        <Input
          label="ZIP code"
          autoComplete="postal-code"
          inputMode="numeric"
          enterKeyHint="next"
          required
          defaultValue="9021"
          error="Enter 5 digits"
        />
      </div>
      <Select label="Country" fullWidth required defaultValue="us">
        <SelectItem value="us">United States</SelectItem>
        <SelectItem value="ca">Canada</SelectItem>
        <SelectItem value="gb">United Kingdom</SelectItem>
      </Select>
      <Checkbox label="Save this address for next time" defaultChecked />
      <Button type="submit" size="lg" fullWidth>
        Continue to shipping
      </Button>
    </form>
  ),
};
