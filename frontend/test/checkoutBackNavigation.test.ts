import test from 'node:test';
import assert from 'node:assert/strict';

import { getCheckoutBackNavigation } from '../src/app/checkout/checkoutBackNavigation.ts';

test('Buy Now checkout returns through browser history to the selected product', () => {
  assert.deepEqual(getCheckoutBackNavigation(true, 2), { type: 'history', delta: -1 });
});

test('Buy Now checkout falls back to products when there is no previous app page', () => {
  assert.deepEqual(getCheckoutBackNavigation(true, 0), { type: 'route', to: '/products' });
});

test('cart checkout always returns to the cart', () => {
  assert.deepEqual(getCheckoutBackNavigation(false, 3), { type: 'route', to: '/cart' });
});
