import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('initial storefront load uses a content skeleton instead of the old collection poster', () => {
  assert.match(indexHtml, /class="storefront-boot-skeleton"/);
  assert.match(indexHtml, /role="status"/);
  assert.match(indexHtml, /aria-label="Loading Shoe Style"/);
  assert.match(indexHtml, /storefront-boot-image/);
  assert.match(indexHtml, /storefront-boot-line/);
  assert.doesNotMatch(indexHtml, /class="storefront-boot-hero"/);
  assert.doesNotMatch(indexHtml, /new-collection-poster\.svg" alt="Explore the new Shoe Style collection/);
});
