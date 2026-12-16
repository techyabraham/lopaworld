import type { Page } from '@playwright/test';

/**
 * Waits for every time-based animation on the page to finish, so audits (axe contrast in
 * particular) read the settled page rather than a tile caught mid-fade. Scroll-driven
 * animations are skipped: they only finish when scrolled, never by waiting. Paused animations (a
 * paused story timer, say) are skipped too: they finish only when played.
 */
export async function settleAnimations(page: Page) {
  await page.evaluate(async () => {
    const timed = document.getAnimations().filter((animation) => animation.timeline === document.timeline && animation.playState !== 'paused'
      && Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)));
    await Promise.all(timed.map((animation) => animation.finished.catch(() => undefined)));
  });
}
