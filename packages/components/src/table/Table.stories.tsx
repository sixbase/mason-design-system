import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Badge } from '../badge/Badge';
import { Table } from './Table';
import type { TableProps } from './Table';

const meta: Meta<typeof Table> = {
  title: 'Components/Table',
  component: Table,
  parameters: {
    docs: {
      description: {
        component:
          'Rows and columns of data — order history, phone sizes, specifications.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'striped'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md'],
    },
    stickyHeader: {
      control: 'boolean',
    },
    maxHeight: {
      control: 'text',
    },
    responsive: {
      control: 'select',
      options: ['scroll', 'stack'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Table>;

/* ─── Sample data ─────────────────────────────────────────── */

// How big each phone is, in millimetres
const phones = [
  { model: 'iPhone Air', height: '156.2', width: '74.7', depth: '5.6' },
  { model: 'iPhone 17', height: '149.6', width: '71.5', depth: '8.0' },
  { model: 'iPhone 17 Pro', height: '150.0', width: '71.9', depth: '8.8' },
  { model: 'iPhone 16 Pro', height: '149.6', width: '71.5', depth: '8.3' },
  { model: 'iPhone 15 Pro Max', height: '159.9', width: '76.7', depth: '8.3' },
];

const specs = [
  ['Material', '1500D aramid fiber'],
  ['Thickness', '0.90 mm'],
  ['Weight', '22 g'],
  ['MagSafe', 'Yes, magnets built in'],
  ['Fits', 'iPhone 18 Pro Max'],
];

const Specs = (props: TableProps) => (
  <Table {...props}>
    <Table.Header>
      <Table.Row>
        <Table.Head>Detail</Table.Head>
        <Table.Head>Aramid Fiber Case</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {specs.map(([name, value]) => (
        <Table.Row key={name}>
          <Table.Head>{name}</Table.Head>
          <Table.Cell>{value}</Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
);

const PhoneRows = () => (
  <Table.Body>
    {phones.map((row) => (
      <Table.Row key={row.model}>
        <Table.Head>{row.model}</Table.Head>
        <Table.Cell numeric>{row.height}</Table.Cell>
        <Table.Cell numeric>{row.width}</Table.Cell>
        <Table.Cell numeric>{row.depth}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
);

export const Default: Story = {
  name: 'Specifications',
  render: () => <Specs aria-label="Product specifications" />,
};

/** The phone names stay put while the rest slides sideways. */
export const WideTableScroll: Story = {
  name: 'Wider than the screen',
  render: () => (
    <div style={{ width: '100%', maxWidth: 'var(--size-content-sm)' }}>
      <Table aria-label="Phone and case sizes">
        <Table.Header>
          <Table.Row>
            <Table.Head>Phone</Table.Head>
            <Table.Head numeric>Height (mm)</Table.Head>
            <Table.Head numeric>Width (mm)</Table.Head>
            <Table.Head numeric>Depth (mm)</Table.Head>
            <Table.Head numeric>Case (mm)</Table.Head>
            <Table.Head numeric>Case (g)</Table.Head>
            <Table.Head>MagSafe</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {phones.map((row) => (
            <Table.Row key={row.model}>
              <Table.Head>{row.model}</Table.Head>
              <Table.Cell numeric>{row.height}</Table.Cell>
              <Table.Cell numeric>{row.width}</Table.Cell>
              <Table.Cell numeric>{row.depth}</Table.Cell>
              <Table.Cell numeric>0.90</Table.Cell>
              <Table.Cell numeric>22</Table.Cell>
              <Table.Cell>Built in</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
};

export const SortableHeaders: Story = {
  name: 'Tap a heading to sort',
  parameters: {
    docs: {
      description: {
        story:
          'Pass `onSort` (or `sortable`) to render the header content in a real button with `aria-sort`. Sorting logic stays external.',
      },
    },
  },
  render: function SortableDemo() {
    const columns = [['model', 'Phone'], ['height', 'Height (mm)'], ['width', 'Width (mm)'], ['depth', 'Depth (mm)']] as const;
    const [[key, direction], setSort] = useState<[(typeof columns)[number][0], 'asc' | 'desc']>(['height', 'desc']);
    const rows = [...phones].sort(
      (a, b) => a[key].localeCompare(b[key], 'en', { numeric: true }) * (direction === 'asc' ? 1 : -1),
    );

    return (
      <Table aria-label="Phone sizes, sortable">
        <Table.Header>
          <Table.Row>
            {columns.map(([id, label]) => (
              <Table.Head
                key={id}
                numeric={id !== 'model'}
                sorted={id === key && direction}
                onSort={() => setSort([id, id === key && direction === 'asc' ? 'desc' : 'asc'])}
              >
                {label}
              </Table.Head>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row.model}>
              <Table.Head>{row.model}</Table.Head>
              <Table.Cell numeric>{row.height}</Table.Cell>
              <Table.Cell numeric>{row.width}</Table.Cell>
              <Table.Cell numeric>{row.depth}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  },
};

/** On a phone, each row becomes a card of its own. */
export const ResponsiveStack: Story = {
  name: 'Cards on a phone',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        story:
          'With `responsive="stack"`, rows render as cards below the sm breakpoint (640px) and each cell shows its column header as a label. Markup stays a semantic table. Resize the viewport to see it.',
      },
    },
  },
  render: () => (
    <Table responsive="stack" aria-label="Your orders">
      <Table.Header>
        <Table.Row>
          <Table.Head>Order</Table.Head>
          <Table.Head>Placed</Table.Head>
          <Table.Head>Status</Table.Head>
          <Table.Head numeric>Total</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {([
          ['#1042', 'March 10', <Badge key="s" variant="secondary" size="sm">On its way</Badge>, '$139.98'],
          ['#1041', 'February 2', <Badge key="s" variant="success" size="sm">Delivered</Badge>, '$69.99'],
          ['#1039', 'January 18', <Badge key="s" variant="success" size="sm">Delivered</Badge>, '$75.00'],
        ] as const).map(([order, placed, status, total]) => (
          <Table.Row key={order}>
            <Table.Head>{order}</Table.Head>
            <Table.Cell>{placed}</Table.Cell>
            <Table.Cell>{status}</Table.Cell>
            <Table.Cell numeric>{total}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const StickyHeader: Story = {
  name: 'Headings that stay put',
  render: () => (
    // maxHeight bounds the table's own scroll area — an outer scrolling
    // div can't work: the wrapper's overflow-x makes it the header's
    // scroll container, so the header only sticks inside the wrapper.
    <Table stickyHeader maxHeight="var(--size-modal-sm)" aria-label="Order history">
      <Table.Header>
        <Table.Row>
          <Table.Head>Order</Table.Head>
          <Table.Head>Status</Table.Head>
          <Table.Head numeric>Total</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {Array.from({ length: 20 }, (_, i) => (
          <Table.Row key={i}>
            <Table.Head>#{1042 - i}</Table.Head>
            <Table.Cell>{i ? 'Delivered' : 'On its way'}</Table.Cell>
            <Table.Cell numeric>${(69.99 * (1 + (i % 2))).toFixed(2)}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const Striped: Story = {
  name: 'Stripes instead of lines',
  render: () => (
    <Table variant="striped" aria-label="Phone sizes">
      <Table.Header>
        <Table.Row>
          <Table.Head>Phone</Table.Head>
          <Table.Head numeric>Height (mm)</Table.Head>
          <Table.Head numeric>Width (mm)</Table.Head>
          <Table.Head numeric>Depth (mm)</Table.Head>
        </Table.Row>
      </Table.Header>
      <PhoneRows />
    </Table>
  ),
};

export const SmallSize: Story = {
  name: 'Smaller, tighter rows',
  render: () => <Specs size="sm" aria-label="Compact specifications" />,
};

/** Someone else already sorted it; the arrow says how. */
export const WithSortIndicator: Story = {
  name: 'Shows the order',
  render: () => (
    <Table aria-label="Phone sizes by name">
      <Table.Header>
        <Table.Row>
          <Table.Head sorted="asc">Phone</Table.Head>
          <Table.Head numeric>Height (mm)</Table.Head>
          <Table.Head numeric>Depth (mm)</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {[...phones].sort((a, b) => a.model.localeCompare(b.model)).map((row) => (
          <Table.Row key={row.model}>
            <Table.Head>{row.model}</Table.Head>
            <Table.Cell numeric>{row.height}</Table.Cell>
            <Table.Cell numeric>{row.depth}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const EmptyState: Story = {
  name: 'Nothing to show',
  render: () => (
    <Table aria-label="Your orders, empty">
      <Table.Header>
        <Table.Row>
          <Table.Head>Order</Table.Head>
          <Table.Head>Status</Table.Head>
          <Table.Head numeric>Total</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Empty colSpan={3} message="Your orders will show up here" />
      </Table.Body>
    </Table>
  ),
};
