const test = require('node:test');
const { mock } = require('node:test');
const assert = require('node:assert/strict');
const shiprocketService = require('../src/services/shiprocketService');
const taxService = require('../src/services/taxService');

const {
  CheckoutError,
  buildOrderItems,
  quoteCart,
} = require('../src/services/checkoutService');

function product(overrides = {}) {
  return {
    _id: '507f1f77bcf86cd799439011',
    name: 'Kurta',
    image: '/kurta.jpg',
    price: 1000,
    compareAtPrice: 200,
    additionalChargeAmount: 50,
    additionalChargeName: 'Stitching',
    soldBy: 'piece',
    isActive: true,
    inStock: true,
    trackInventory: true,
    stock: { available: 3 },
    availableSizes: ['M'],
    variants: [],
    ...overrides,
  };
}

test('order items are priced from populated products, not client input', () => {
  const items = buildOrderItems([{
    product: product(),
    quantity: 2,
    selectedSize: 'M',
    selectedColor: null,
    variantId: 'default',
  }]);
  assert.equal(items[0].price, 1000);
  assert.equal(items[0].subtotal, 2100);
  assert.equal(items[0].total, 2100);
});

test('checkout rejects a cart quantity that is no longer available', () => {
  assert.throws(() => buildOrderItems([{
    product: product({ stock: { available: 1 } }),
    quantity: 2,
    selectedSize: 'M',
    variantId: 'default',
  }]), (error) => error instanceof CheckoutError && error.code === 'INSUFFICIENT_STOCK');
});

test('checkout rejects quantity above the selected size inventory', () => {
  assert.throws(() => buildOrderItems([{
    product: product({ stock: { available: 5 }, sizeStock: [{ size: 'M', available: 1 }] }),
    quantity: 2,
    selectedSize: 'M',
    variantId: 'default',
  }]), (error) => error instanceof CheckoutError && error.code === 'INSUFFICIENT_SIZE_STOCK');
});

test('checkout validates size quantity against the selected variant', () => {
  const variants = [
    { variantId: 'black', variantName: 'Black', sizeStock: [{ size: 'M', available: 0 }] },
    { variantId: 'red', variantName: 'Red', sizeStock: [{ size: 'M', available: 2 }] },
  ];
  assert.throws(() => buildOrderItems([{
    product: product({ variants, stock: { available: 2 } }),
    quantity: 1,
    selectedSize: 'M',
    variantId: 'black',
  }]), (error) => error instanceof CheckoutError && error.code === 'INSUFFICIENT_SIZE_STOCK');
  const [item] = buildOrderItems([{
    product: product({ variants, stock: { available: 2 } }),
    quantity: 2,
    selectedSize: 'M',
    variantId: 'red',
  }]);
  assert.equal(item.selectedVariant.variantId, 'red');
});

test('Shiprocket freight is added to the server-authoritative checkout total', async () => {
  mock.method(shiprocketService, 'buildParcel', () => ({ weight: 1, length: 20, breadth: 15, height: 10 }));
  mock.method(shiprocketService, 'checkServiceability', async () => ({
    available: true,
    couriers: [{ courierId: 10, name: 'Test Courier', rate: 85, etd: '3 days' }],
    selected: { courierId: 10, name: 'Test Courier', rate: 85, etd: '3 days' },
  }));
  mock.method(taxService, 'getOrderTax', async () => 0);

  try {
    const quote = await quoteCart([{
      product: product(), quantity: 1, selectedSize: 'M', variantId: 'default',
    }], 'Rajasthan', '', null, '302001');

    assert.equal(quote.subtotal, 1050);
    assert.equal(quote.shippingCost, 85);
    assert.equal(quote.total, 1135);
    assert.equal(quote.deliveryPincode, '302001');
  } finally {
    mock.restoreAll();
  }
});

test('checkout cannot continue when Shiprocket finds no courier for the PIN code', async () => {
  mock.method(shiprocketService, 'buildParcel', () => ({ weight: 1, length: 20, breadth: 15, height: 10 }));
  mock.method(shiprocketService, 'checkServiceability', async () => ({ available: false, couriers: [], selected: null }));
  mock.method(taxService, 'getOrderTax', async () => 0);

  try {
    await assert.rejects(
      quoteCart([{
        product: product(), quantity: 1, selectedSize: 'M', variantId: 'default',
      }], 'Rajasthan', '', null, '000000'),
      (error) => error instanceof CheckoutError && error.code === 'DELIVERY_UNAVAILABLE',
    );
  } finally {
    mock.restoreAll();
  }
});
