const assert = require('node:assert/strict');
const test = require('node:test');

const { FOOTWEAR_SIZES, filterSupportedFootwearSizes } = require('../src/utils/footwearSizes');

test('supported footwear sizes include EU 35 through 41', () => {
  assert.deepEqual(FOOTWEAR_SIZES, ['35', '36', '37', '38', '39', '40', '41']);
});

test('EU size 35 is retained and duplicate sizes are removed', () => {
  assert.deepEqual(filterSupportedFootwearSizes(['35', '36', 37, '35', '41']), ['35', '36', '37', '41']);
});
