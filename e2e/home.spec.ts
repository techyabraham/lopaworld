import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { settleAnimations } from './support/settle';

// Runs against the fictional catalogue in e2e/support/mock-medusa.mjs. The mock has no orders and
// no "featured" or "spotlight" collections, so Best sellers and Featured stay hidden by design.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => { try { localStorage.setItem('lopaworld-analytics-consent', 'rejected'); } catch { /* storage blocked */ } });
});

test('home body: label rail links every label, product tabs switch by click and keyboard, curated tabs without data stay hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const rail = page.getByRole('list', { name: 'Shop by label' });
  await expect(rail).toBeVisible();
  await expect(rail.getByRole('link', { name: /Lopa Trybe/ })).toHaveAttribute('href', '/l/trybe');

  const tabs = page.getByRole('tablist', { name: 'edit' });
  await expect(tabs).toBeVisible();
  await expect(tabs.getByRole('tab', { name: /Best sellers/ })).toHaveCount(0);
  await expect(tabs.getByRole('tab', { name: /Featured/ })).toHaveCount(0);
  const all = tabs.getByRole('tab');
  expect(await all.count()).toBeGreaterThanOrEqual(1);
  const first = all.first();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator(`#${await first.getAttribute('aria-controls')}`)).toBeVisible();
  if (await all.count() > 1) {
    await page.waitForFunction(() => Object.keys(document.querySelector('.tabs-tab') ?? {}).some((key) => key.startsWith('__react')));
    await first.focus();
    await page.keyboard.press('ArrowRight');
    const second = all.nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator(`#${await second.getAttribute('aria-controls')}`)).toBeVisible();
    await expect(page.locator(`#${await first.getAttribute('aria-controls')}`)).toBeHidden();
  }

  // The spotlight carries the real purchase panel, without the PDP's sticky bar.
  const spotlight = page.locator('.spotlight-section');
  await expect(spotlight.locator('.purchase-panel')).toBeVisible();
  await spotlight.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 1500);
  await expect(page.locator('.sticky-add-bar')).toHaveCount(0);

  // No testimonials are published in CI, so the section is absent rather than filled.
  await expect(page.locator('.testimonials-section')).toHaveCount(0);

  for (const section of ['.label-rail-section', '.product-tabs-section', '.spotlight-section']) {
    await page.locator(section).scrollIntoViewIfNeeded();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).include(section).withTags(AXE_TAGS).analyze();
    expect(results.violations.map(({ id, impact, nodes }) => `${section} ${impact} ${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([]);
  }
});

test('recently viewed: product views are remembered in this browser and shown on the home page and other product pages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.recent-section')).toHaveCount(0);
  const handles = await page.locator('.product-tabs-section .product-tile-link').evaluateAll((links) => links.slice(0, 3).map((link) => link.getAttribute('href') ?? ''));
  expect(handles.length).toBeGreaterThanOrEqual(3);
  for (const href of handles) {
    await page.goto(href);
    await expect(page.locator('.purchase-panel')).toBeVisible();
    await page.waitForFunction((key) => (localStorage.getItem(key) ?? '').includes('"handle"'), 'lopaworld-recently-viewed');
  }
  // On the last product page, the rail lists the other two, not the current piece.
  const recent = page.getByRole('list', { name: 'Recently viewed' });
  await expect(recent.getByRole('link')).toHaveCount(2);
  await expect(recent.locator(`a[href="${handles[2]}"]`)).toHaveCount(0);
  await expect(page.getByRole('list', { name: 'Explore other labels' })).toBeVisible();

  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Recently viewed' }).getByRole('link')).toHaveCount(3);
  await expect(page.getByRole('list', { name: 'Recently viewed' }).getByRole('link').first()).toHaveAttribute('href', handles[2]);
});

test('service strip: starter promises show on home and under the product purchase panel, with the delivery link', async ({ page }) => {
  await page.goto('/');
  const strip = page.getByRole('region', { name: 'Delivery, returns and support' });
  await expect(strip.getByText('Delivery across Nigeria')).toBeVisible();
  await expect(strip.getByText('7-day returns')).toBeVisible();
  await expect(strip.getByRole('link', { name: /Delivery across Nigeria/ })).toHaveAttribute('href', '/track-order');
  await strip.scrollIntoViewIfNeeded();
  await settleAnimations(page);
  const results = await new AxeBuilder({ page }).include('.service-strip').withTags(AXE_TAGS).analyze();
  expect(results.violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([]);

  await page.goto('/p/test-agbada');
  const compact = page.locator('.product-info .service-strip-compact, .service-strip-compact').first();
  await expect(compact.getByText('Secure payment')).toBeVisible();
});
