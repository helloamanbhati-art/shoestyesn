import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const nav = readFileSync(new URL('../src/app/components/Navbar.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles/globals.css', import.meta.url), 'utf8');

test('the navigation drawer is visible at mobile and tablet breakpoints', () => {
  assert.match(styles, /@media \(min-width: 768px\) and \(max-width: 1279px\)[\s\S]*\.storefront-mobile-menu\s*\{[^}]*display:\s*grid;/);
  assert.match(styles, /@media \(max-width: 767px\)[\s\S]*\.storefront-mobile-menu\s*\{[^}]*display:\s*grid;/);
});

test('compact tablets receive a balanced header grid and matching content offset', () => {
  assert.match(styles, /@media \(min-width: 768px\) and \(max-width: 1023px\)[\s\S]*\.storefront-brand-row\s*\{[^}]*height:\s*64px;[^}]*grid-template-columns:\s*42px minmax\(88px, 112px\) minmax\(0, 1fr\) auto;/);
  assert.match(styles, /@media \(min-width: 768px\) and \(max-width: 1023px\)[\s\S]*\.storefront-mobile-menu\s*\{[^}]*top:\s*68px;/);
});

test('the menu supports narrow screens, scrolling, and keyboard focus', () => {
  assert.match(nav, /querySelector<HTMLAnchorElement>\('a'\)\?\.focus\(\)/);
  assert.match(nav, /document\.body\.style\.overflow = 'hidden'/);
  assert.match(nav, /matchMedia\('\(min-width: 1280px\)'\)/);
  assert.match(nav, /onClick=\{closeMenu\}/);
  assert.match(styles, /\.storefront-icon\[aria-label="View your orders"\]\s*\{\s*display:\s*none;/);
  assert.match(styles, /env\(safe-area-inset-bottom\)/);
});

test('the menu remains available when the mobile header changes on scroll', () => {
  assert.match(nav, /storefront-search-menu-button/);
  assert.match(styles, /\.storefront-header\.is-searching \.storefront-search-menu-button\s*\{\s*display:\s*grid;/);
});
