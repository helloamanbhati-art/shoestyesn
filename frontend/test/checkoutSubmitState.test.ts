import test from 'node:test';
import assert from 'node:assert/strict';

import { getCheckoutSubmitState } from '../src/app/checkout/checkoutSubmitState.ts';

test('payment stays disabled until all required delivery details are complete', () => {
  const state = getCheckoutSubmitState({
    formComplete: false,
    quoteReady: false,
    isQuoting: false,
    isProcessing: false,
    isSyncing: false,
  });

  assert.equal(state.disabled, true);
  assert.match(state.message, /complete.*delivery details/i);
});

test('payment stays disabled when Shiprocket has not returned a quote', () => {
  const state = getCheckoutSubmitState({
    formComplete: true,
    quoteReady: false,
    isQuoting: false,
    isProcessing: false,
    isSyncing: false,
  });

  assert.equal(state.disabled, true);
  assert.match(state.message, /Shiprocket.*calculate delivery/i);
});

test('payment is temporarily disabled only during active quote, cart, or order work', () => {
  for (const busy of ['isQuoting', 'isProcessing', 'isSyncing'] as const) {
    const state = getCheckoutSubmitState({
      formComplete: true,
      quoteReady: true,
      isQuoting: false,
      isProcessing: false,
      isSyncing: false,
      [busy]: true,
    });
    assert.equal(state.disabled, true);
  }
});
