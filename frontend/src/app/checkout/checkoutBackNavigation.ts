export type CheckoutBackNavigation =
  | { type: 'history'; delta: -1 }
  | { type: 'route'; to: '/cart' | '/products' };

export function getCheckoutBackNavigation(isBuyNow: boolean, historyIndex: unknown): CheckoutBackNavigation {
  if (!isBuyNow) return { type: 'route', to: '/cart' };

  return typeof historyIndex === 'number' && historyIndex > 0
    ? { type: 'history', delta: -1 }
    : { type: 'route', to: '/products' };
}
