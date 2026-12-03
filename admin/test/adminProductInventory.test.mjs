import test from 'node:test';
import assert from 'node:assert/strict';

import { mapAdminProductInventory } from '../src/app/utils/adminProductInventory.mjs';

test('admin inventory keeps real per-variant quantities and derives the displayed total', () => {
  const mapped = mapAdminProductInventory({
    stock: { available: 0, reserved: 2 },
    inStock: false,
    variants: [
      {
        variantId: 'black',
        variantName: 'Black',
        images: [],
        sizeStock: [
          { size: '36', available: 4, reserved: 1 },
          { size: '37', available: 3, reserved: 0 },
        ],
      },
      {
        variantId: 'red',
        variantName: 'Red',
        images: [],
        sizeStock: [
          { size: '36', available: 2, reserved: 1 },
        ],
      },
    ],
  });

  assert.equal(mapped.stock.available, 9);
  assert.equal(mapped.stock.reserved, 2);
  assert.equal(mapped.inStock, true);
  assert.deepEqual(mapped.variants[0].sizeStock, [
    { size: '36', available: 4, reserved: 1 },
    { size: '37', available: 3, reserved: 0 },
  ]);
  assert.equal(mapped.variants[1].sizeStock[0].available, 2);
});

test('admin inventory uses product-level stock when no variant inventory exists', () => {
  const mapped = mapAdminProductInventory({
    stock: { available: 12, reserved: 1 },
    inStock: true,
    variants: [{ variantId: 'default', variantName: 'Default', images: [] }],
  });

  assert.equal(mapped.stock.available, 12);
  assert.equal(mapped.inStock, true);
  assert.deepEqual(mapped.variants[0].sizeStock, []);
});
