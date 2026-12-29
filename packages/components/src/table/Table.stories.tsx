import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Table } from './Table';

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

const specData = [
  { property: 'Material', value: '1500D aramid fiber' },
  { property: 'Thickness', value: '0.90 mm' },
  { property: 'Weight', value: '22 g' },
  { property: 'MagSafe', value: 'Yes, magnets built in' },
  { property: 'Fits', value: 'iPhone 18 Pro Max' },
];

export const Default: Story = {
  args: {
    'aria-label': 'Product specifications',
  },
  render: (args) => (
    <Table {...args}>
      <Table.Header>
        <Table.Row>
          <Table.Head>Property</Table.Head>
          <Table.Head>Value</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {specData.map((row) => (
          <Table.Row key={row.property}>
            <Table.Cell>{row.property}</Table.Cell>
            <Table.Cell>{row.value}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const Striped: Story = {
  render: () => (
    <Table variant="striped" aria-label="Phone sizes">
      <Table.Header>
        <Table.Row>
          <Table.Head>Model</Table.Head>
          <Table.Head>Height (mm)</Table.Head>
          <Table.Head>Width (mm)</Table.Head>
          <Table.Head>Depth (mm)</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {phones.map((row) => (
          <Table.Row key={row.model}>
            <Table.Cell>{row.model}</Table.Cell>
            <Table.Cell>{row.height}</Table.Cell>
            <Table.Cell>{row.width}</Table.Cell>
            <Table.Cell>{row.depth}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const SmallSize: Story = {
  name: 'Small (tighter rows)',
  render: () => (
    <Table size="sm" aria-label="Compact specifications">
      <Table.Header>
        <Table.Row>
          <Table.Head>Property</Table.Head>
          <Table.Head>Value</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {specData.map((row) => (
          <Table.Row key={row.property}>
            <Table.Cell>{row.property}</Table.Cell>
            <Table.Cell>{row.value}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const WithSortIndicator: Story = {
  name: 'Shows the sort order',
  render: () => (
    <Table aria-label="Sortable phone sizes">
      <Table.Header>
        <Table.Row>
          <Table.Head sorted="asc">Model</Table.Head>
          <Table.Head>Height (mm)</Table.Head>
          <Table.Head sorted="desc">Width (mm)</Table.Head>
          <Table.Head>Depth (mm)</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {phones.map((row) => (
          <Table.Row key={row.model}>
            <Table.Cell>{row.model}</Table.Cell>
            <Table.Cell>{row.height}</Table.Cell>
            <Table.Cell>{row.width}</Table.Cell>
            <Table.Cell>{row.depth}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const SortableHeaders: Story = {
  name: 'Click a header to sort',
  parameters: {
    docs: {
      description: {
        story:
          'Pass `onSort` (or `sortable`) to render the header content in a real button with `aria-sort`. Sorting logic stays external.',
      },
    },
  },
  render: () => {
    function SortableDemo() {
      const [sortKey, setSortKey] = useState<'model' | 'height'>('model');
      const [direction, setDirection] = useState<'asc' | 'desc'>('asc');

      const handleSort = (key: 'model' | 'height') => {
        if (key === sortKey) {
          setDirection(direction === 'asc' ? 'desc' : 'asc');
        } else {
          setSortKey(key);
          setDirection('asc');
        }
      };

      const rows = [...phones].sort((a, b) => {
        const compared =
          sortKey === 'model'
            ? a.model.localeCompare(b.model)
            : Number(a.height) - Number(b.height);
        return direction === 'asc' ? compared : -compared;
      });

      return (
        <Table aria-label="Sortable phone sizes">
          <Table.Header>
            <Table.Row>
              <Table.Head
                sorted={sortKey === 'model' && direction}
                onSort={() => handleSort('model')}
              >
                Model
              </Table.Head>
              <Table.Head
                sorted={sortKey === 'height' && direction}
                onSort={() => handleSort('height')}
              >
                Height (mm)
              </Table.Head>
              <Table.Head>Width (mm)</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {rows.map((row) => (
              <Table.Row key={row.model}>
                <Table.Cell>{row.model}</Table.Cell>
                <Table.Cell>{row.height}</Table.Cell>
                <Table.Cell>{row.width}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      );
    }
    return <SortableDemo />;
  },
};

export const StickyHeader: Story = {
  name: 'Header stays put while scrolling',
  render: () => {
    const manyRows = Array.from({ length: 20 }, (_, i) => ({
      model: `Order #${1001 + i}`,
      height: i % 3 ? 'Delivered' : 'On its way',
      width: `$${(69.99 * (1 + (i % 2))).toFixed(2)}`,
    }));
    // maxHeight bounds the table's own scroll area — an outer scrolling
    // div can't work: the wrapper's overflow-x makes it the header's
    // scroll container, so the header only sticks inside the wrapper.
    return (
      <Table stickyHeader maxHeight="var(--size-modal-sm)" aria-label="Long table with sticky header">
        <Table.Header>
          <Table.Row>
            <Table.Head>Order</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head>Total</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {manyRows.map((row) => (
            <Table.Row key={row.model}>
              <Table.Cell>{row.model}</Table.Cell>
              <Table.Cell>{row.height}</Table.Cell>
              <Table.Cell>{row.width}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  },
};

export const ResponsiveStack: Story = {
  name: 'Stacks into cards on phones',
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
    <Table responsive="stack" variant="striped" aria-label="Phone sizes (stacked on mobile)">
      <Table.Header>
        <Table.Row>
          <Table.Head>Model</Table.Head>
          <Table.Head>Height (mm)</Table.Head>
          <Table.Head>Width (mm)</Table.Head>
          <Table.Head>Depth (mm)</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {phones.map((row) => (
          <Table.Row key={row.model}>
            <Table.Cell>{row.model}</Table.Cell>
            <Table.Cell>{row.height}</Table.Cell>
            <Table.Cell>{row.width}</Table.Cell>
            <Table.Cell>{row.depth}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
};

export const WideTableScroll: Story = {
  name: 'Too wide: scrolls sideways',
  render: () => (
    <div style={{ maxWidth: 'var(--size-modal-sm)' }}>
      <Table aria-label="Phone and case sizes">
        <Table.Header>
          <Table.Row>
            <Table.Head>Model</Table.Head>
            <Table.Head>Height (mm)</Table.Head>
            <Table.Head>Width (mm)</Table.Head>
            <Table.Head>Depth (mm)</Table.Head>
            <Table.Head>Case thickness</Table.Head>
            <Table.Head>Case weight</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {phones.map((row) => (
            <Table.Row key={row.model}>
              <Table.Cell>{row.model}</Table.Cell>
              <Table.Cell>{row.height}</Table.Cell>
              <Table.Cell>{row.width}</Table.Cell>
              <Table.Cell>{row.depth}</Table.Cell>
              <Table.Cell>0.90 mm</Table.Cell>
              <Table.Cell>22 g</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
};

export const EmptyState: Story = {
  render: () => (
    <Table aria-label="Empty table">
      <Table.Header>
        <Table.Row>
          <Table.Head>Product</Table.Head>
          <Table.Head>SKU</Table.Head>
          <Table.Head>Stock</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Empty colSpan={3} message="No products match your filters" />
      </Table.Body>
    </Table>
  ),
};
