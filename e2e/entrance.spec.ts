import AxeBuilder from '@axe-core/playwright';
import { settleAnimations } from './support/settle';
import { expect, test, type Page } from '@playwright/test';

// §8: hero label switch, mobile tab bar, label category rail, Data Saver, dev gallery.
// Fictional data: e2e/support/mock-medusa.mjs and components/dev/gallery-fixtures.ts.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => { try { localStorage.setItem('lopaworld-analytics-consent', 'rejected'); } catch { /* blocked */ } });
});

const hydrated = (page: Page, selector: string) => page.waitForFunction((sel) => Object.keys(document.querySelector(sel) ?? {}).some((key) => key.startsWith('__react')), selector);

test('the hero slider opens on the house slide and re-casts data-label, copy and CTA by tab, keyboard, arrows and swipe', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/dev/ui');
  const hero = page.locator('.entrance-hero');
  await hydrated(page, '.entrance-index [role="tab"]');
  await expect(hero).toHaveAttribute('aria-roledescription', 'carousel');
  await expect(hero).toHaveAttribute('data-label', 'lopaworld');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Sample headline.');
  await expect(page.getByRole('tab', { name: /Lopaworld/ })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: /Lopa Prime/ }).click();
  await expect(hero).toHaveAttribute('data-label', 'prime');
  await expect(hero.locator('.entrance-hero-copy[data-active]')).toContainText('Lopa Prime');
  await expect(hero.locator('.entrance-hero-copy:not([data-active])').first()).toBeHidden();
  await expect(hero.getByRole('link', { name: 'Enter Lopa Prime' })).toHaveAttribute('href', '/l/prime');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /Lopa Bridal/ })).toBeFocused();
  await expect(page.getByRole('tab', { name: /Lopa Bridal/ })).toHaveAttribute('aria-selected', 'true');
  await expect(hero).toHaveAttribute('data-label', 'bridal');
  await page.keyboard.press('Home');
  await expect(hero).toHaveAttribute('data-label', 'lopaworld');
  // The page keeps one stable h1 whichever slide shows.
  await page.keyboard.press('End');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Sample headline.');
  // Arrows loop endlessly in both directions.
  const last = await hero.getAttribute('data-label');
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(hero).toHaveAttribute('data-label', 'lopaworld');
  await page.getByRole('button', { name: 'Previous slide' }).click();
  await expect(hero).toHaveAttribute('data-label', last ?? '');
  // The gallery hero does not auto-advance, so it offers no pause control.
  await expect(page.getByRole('button', { name: /Pause slides|Play slides/ })).toHaveCount(0);
});

test('the home hero auto-advances after the first interaction, pauses on request, and swipes on touch', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await context.addInitScript(() => { try { localStorage.setItem('lopaworld-analytics-consent', 'rejected'); } catch { /* storage blocked */ } });
  const page = await context.newPage();
  await page.goto('/');
  const hero = page.locator('.entrance-hero');
  await hydrated(page, '.entrance-index [role="tab"]');
  await expect(hero).toHaveAttribute('data-label', 'lopaworld');
  // It stays put until the visitor first interacts, so slide changes never land inside page load.
  await page.waitForTimeout(7_500);
  await expect(hero).toHaveAttribute('data-label', 'lopaworld');
  await page.mouse.move(20, 20);
  // Then one cycle is 6.5s; it moves on by itself.
  await expect(hero).not.toHaveAttribute('data-label', 'lopaworld', { timeout: 12_000 });
  const pause = page.getByRole('button', { name: 'Pause slides' });
  await pause.click();
  await expect(page.getByRole('button', { name: 'Play slides' })).toHaveAttribute('aria-pressed', 'true');
  const held = await hero.getAttribute('data-label');
  await page.waitForTimeout(7_500);
  await expect(hero).toHaveAttribute('data-label', held ?? '');
  // Swipe left goes forward.
  const box = await page.locator('.entrance-hero-inner').boundingBox();
  if (!box) throw new Error('no hero box');
  const y = box.y + Math.min(box.height / 2, 200);
  await page.dispatchEvent('.entrance-hero-inner', 'pointerdown', { pointerType: 'touch', clientX: box.x + box.width * 0.8, clientY: y, isPrimary: true });
  await page.dispatchEvent('.entrance-hero-inner', 'pointerup', { pointerType: 'touch', clientX: box.x + box.width * 0.2, clientY: y, isPrimary: true });
  await expect(hero).not.toHaveAttribute('data-label', held ?? '');
  await context.close();
});

test('phone stories: the welcome story opens, jumps to a label, re-casts the hero, closes and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dev/ui');
  const hero = page.locator('.entrance-hero');
  await hydrated(page, '.story-ring');
  // On phones the slide bar sits under the story rail as slim segments.
  await expect(page.getByRole('tablist', { name: 'Slides' })).toBeVisible();
  const welcome = page.getByRole('button', { name: 'Open the Lopaworld story' });
  await welcome.click();
  const viewer = page.getByRole('dialog', { name: 'Lopaworld story' });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText('Welcome to')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await viewer.getByRole('button', { name: 'Lopa Prime' }).click();
  await expect(page.getByRole('dialog', { name: 'Lopa Prime story' })).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Shop Lopa Prime' })).toHaveAttribute('href', '/l/prime');
  // Pause first: the 5s story timer would otherwise advance past Prime while animations settle.
  await page.getByRole('button', { name: 'Pause story' }).click();
  await expect(page.getByRole('button', { name: 'Play story' })).toHaveAttribute('aria-pressed', 'true');
  await expect(hero).toHaveAttribute('data-label', 'prime');
  await settleAnimations(page);
  const results = await new AxeBuilder({ page }).include('.story-viewer').withTags(AXE_TAGS).analyze();
  expect(results.violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Open the Lopa Prime story' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Open the Lopa Prime story' })).toHaveAttribute('data-seen', 'true');
});

test('the mobile tab bar navigates and hides while typing in search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const bar = page.getByRole('navigation', { name: 'App' });
  await expect(bar).toBeVisible();
  await hydrated(page, '.mobile-tab-bar a');
  await bar.getByRole('link', { name: 'Search' }).click();
  await expect(page).toHaveURL(/\/search$/);
  await expect(bar.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
  const search = page.getByRole('searchbox', { name: 'Search products' });
  await search.focus();
  await page.keyboard.type('agbada');
  await expect(bar).toHaveAttribute('data-hidden', 'true');
  await search.blur();
  await expect(bar).not.toHaveAttribute('data-hidden');
  await expect(bar).toBeInViewport();
  // next dev's issue badge (the CSP eval() notice) sits over the bar's second item; production has no overlay.
  await page.evaluate(() => document.querySelector('nextjs-portal')?.remove());
  await bar.getByRole('link', { name: 'Labels' }).click();
  await expect(page).toHaveURL(/\/labels$/);
});

test('the label page category rail links to its categories and marks the current one', async ({ page }) => {
  await page.goto('/l/trybe');
  const rail = page.locator('.category-rail');
  await expect(rail.getByRole('link', { name: /Agbada/ })).toHaveAttribute('href', '/l/trybe/agbada');
  await rail.getByRole('link', { name: /Agbada/ }).click();
  await expect(page).toHaveURL(/\/l\/trybe\/agbada$/);
  await expect(page.locator('.category-rail a[aria-current]')).toContainText('Agbada');
  await expect(page.locator('main.label-page')).toHaveAttribute('data-label', 'trybe');
  // The Lookbook toggle needs an active campaign, which the schema cannot store yet (ADR-014).
  await expect(page.getByRole('link', { name: 'Lookbook' })).toHaveCount(0);
});

test('Data Saver: a 3G connection skips the tiles\' second images', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 750 * 1024 / 8, uploadThroughput: 250 * 1024 / 8, connectionType: 'cellular3g' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/shop');
  expect(await page.evaluate(() => (navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType)).toMatch(/2g|3g/);
  await expect(page.locator('html')).toHaveAttribute('data-save-data', '');
  const alt = page.locator('.product-tile-alt').first();
  await expect(alt).toHaveCount(1);
  expect(await alt.evaluate((img) => getComputedStyle(img).display)).toBe('none');
});

test('without Data Saver the second image stays available for hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/shop');
  await expect(page.locator('html')).not.toHaveAttribute('data-save-data', '');
  expect(await page.locator('.product-tile-alt').first().evaluate((img) => getComputedStyle(img).display)).not.toBe('none');
});

test('the dev gallery shows every Entrance pattern and passes axe', async ({ page }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/ui');
    for (const heading of [/Entrance hero/, /The Drop/, /Occasion tiles/, /Product tile badges/, /Mobile tab bar/, /made to measure/, /group orders/]) {
      await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
    }
    for (const badge of ['Sold out', 'Only 2 left', 'Made to order', 'New']) await expect(page.locator('.product-tile-badge', { hasText: badge }).first()).toBeVisible();
    await expect(page.getByRole('tab', { name: /Made to measure/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Dress the whole party/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Size XS, sold out' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Size L, 1 left' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `overflow at ${width}`).toBeLessThanOrEqual(width);
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(results.violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`), `axe at ${width}`).toEqual([]);
  }
});

test('flagged modules stay off the storefront while their flags are off', async ({ page }) => {
  for (const path of ['/', '/p/test-agbada']) {
    await page.goto(path);
    await expect(page.locator('.mtm, .group-order')).toHaveCount(0);
  }
});
