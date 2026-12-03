import test from 'node:test';
import assert from 'node:assert/strict';

import { isCheckoutQuoteReady } from '../src/app/checkout/checkoutQuoteState.ts';

const quote = {
  delivery: { available: true, pincode: '110001' },
  shippingCost: 85,
  total: 1085,
};

test('a Shiprocket quote is ready only for the current six-digit PIN code', () => {
  assert.equal(isCheckoutQuoteReady(quote, '110001'), true);
  assert.equal(isCheckoutQuoteReady(quote, '110002'), false);
  assert.equal(isCheckoutQuoteReady(quote, '11000'), false);
});

test('a quote without verified delivery or a valid shipping charge cannot unlock payment', () => {
  assert.equal(isCheckoutQuoteReady(null, '110001'), false);
  assert.equal(isCheckoutQuoteReady({ ...quote, delivery: { ...quote.delivery, available: false } }, '110001'), false);
  assert.equal(isCheckoutQuoteReady({ ...quote, shippingCost: Number.NaN }, '110001'), false);
  assert.equal(isCheckoutQuoteReady({ ...quote, shippingCost: -1 }, '110001'), false);
});
