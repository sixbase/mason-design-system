import { useState } from 'react';
import { VariantSelector } from '@ds/components';
import type { VariantOption } from '@ds/components';
import { Preview } from './Preview';

const colorOption: VariantOption = {
  name: 'Color',
  type: 'color',
  values: [
    { label: 'Carbon Black', value: 'carbon-black', colorHex: '#1A1A1A' },
    { label: 'Bone White', value: 'bone-white', colorHex: '#F5F0E8' },
    { label: 'Navy Blue', value: 'navy-blue', colorHex: '#1B2A4A' },
    { label: 'Forest Green', value: 'forest-green', colorHex: '#2D4A2D' },
  ],
};

const sizeOption: VariantOption = {
  name: 'Size',
  type: 'button',
  values: [
    { label: 'XS', value: 'xs' },
    { label: 'S', value: 's' },
    { label: 'M', value: 'm' },
    { label: 'L', value: 'l' },
    { label: 'XL', value: 'xl' },
    { label: 'XXL', value: 'xxl' },
  ],
};

const materialOption: VariantOption = {
  name: 'Material',
  type: 'button',
  values: [
    { label: 'Cotton', value: 'cotton' },
    { label: 'Linen', value: 'linen' },
    { label: 'Silk', value: 'silk' },
  ],
};

const sizeWithStock: VariantOption = {
  name: 'Size',
  type: 'button',
  values: [
    { label: 'XS', value: 'xs', available: false },
    { label: 'S', value: 's' },
    { label: 'M', value: 'm' },
    { label: 'L', value: 'l' },
    { label: 'XL', value: 'xl', available: false },
    { label: 'XXL', value: 'xxl', available: false },
  ],
};

function InteractiveDemo({
  options,
  initialValues,
  size,
}: {
  options: VariantOption[];
  initialValues: Record<string, string>;
  size?: 'sm' | 'md';
}) {
  const [selected, setSelected] = useState(initialValues);
  return (
    <VariantSelector
      options={options}
      selectedValues={selected}
      onValueChange={(name, value) =>
        setSelected((prev) => ({ ...prev, [name]: value }))
      }
      size={size}
    />
  );
}

export function VariantSelectorDefault() {
  return (
    <Preview>
      <div className="ds-gallery-constrained">
        <InteractiveDemo
          options={[colorOption, sizeOption]}
          initialValues={{ Color: 'carbon-black', Size: 'm' }}
        />
      </div>
    </Preview>
  );
}

export function VariantSelectorThreeOptions() {
  return (
    <Preview>
      <div className="ds-gallery-constrained">
        <InteractiveDemo
          options={[colorOption, sizeOption, materialOption]}
          initialValues={{ Color: 'bone-white', Size: 's', Material: 'linen' }}
        />
      </div>
    </Preview>
  );
}

export function VariantSelectorSmall() {
  return (
    <Preview>
      <div className="ds-gallery-constrained">
        <InteractiveDemo
          options={[colorOption, sizeOption]}
          initialValues={{ Color: 'navy-blue', Size: 'l' }}
          size="sm"
        />
      </div>
    </Preview>
  );
}

export function VariantSelectorSoldOut() {
  return (
    <Preview>
      <div className="ds-gallery-constrained">
        <InteractiveDemo
          options={[colorOption, sizeWithStock]}
          initialValues={{ Color: 'carbon-black', Size: 'm' }}
        />
      </div>
    </Preview>
  );
}

export function VariantSelectorSoldOutColors() {
  return (
    <Preview>
      <div className="ds-gallery-constrained">
        <InteractiveDemo
          options={[
            {
              name: 'Color',
              type: 'color',
              values: [
                { label: 'Carbon Black', value: 'carbon-black', colorHex: '#1A1A1A' },
                { label: 'Bone White', value: 'bone-white', colorHex: '#F5F0E8', available: false },
                { label: 'Navy Blue', value: 'navy-blue', colorHex: '#1B2A4A' },
                { label: 'Forest Green', value: 'forest-green', colorHex: '#2D4A2D', available: false },
              ],
            },
          ]}
          initialValues={{ Color: 'carbon-black' }}
        />
      </div>
    </Preview>
  );
}

export function VariantSelectorTextOnly() {
  return (
    <Preview>
      <div className="ds-gallery-constrained">
        <InteractiveDemo
          options={[sizeOption, materialOption]}
          initialValues={{ Size: 'l', Material: 'cotton' }}
        />
      </div>
    </Preview>
  );
}
