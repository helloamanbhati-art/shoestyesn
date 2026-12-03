interface DeliveryQuoteLike {
  delivery?: { available: boolean; pincode: string };
  shippingCost: number;
  total: number;
}

export function isCheckoutQuoteReady(quote: DeliveryQuoteLike | null, currentPincode: string): boolean {
  const pincode = currentPincode.trim();
  return Boolean(
    quote
    && /^\d{6}$/.test(pincode)
    && quote.delivery?.available
    && quote.delivery.pincode === pincode
    && Number.isFinite(quote.shippingCost)
    && quote.shippingCost >= 0
    && Number.isFinite(quote.total)
    && quote.total >= quote.shippingCost,
  );
}
