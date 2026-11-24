// Re-captures the game screens the site shows (img/app-clans.webp, img/map-*.webp: sydney, australia, world) from the
// game's local stack (Quizup/docs/local-dev.md): backend :3001 + Vite :5173 up, then
// `Quizup/local/seed-clans.sh`. Avatar photos are blanked so the game draws letter avatars
// (the bot photos have no known licence). Writes raw PNGs to the given dir; convert and crop
// as the commit that added this did (720 px phone screen, 820 px maps without the toggle row).
//
//   node scripts/capture-app.mjs /tmp/caps
import { createRequire } from 'module';
const require = createRequire('/home/asim/kwiz/app/frontend/package.json');
const { chromium } = require('@playwright/test');
const out = process.argv[2];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
  storageState: '/home/asim/kwiz/app/frontend/e2e/.auth/alice.json', isMobile: true, hasTouch: true });
// Bot photos have no known licence: blank every avatar_url so the game draws its letter avatars
const strip = v => Array.isArray(v) ? v.map(strip) : v && typeof v === 'object'
  ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'avatar_url' ? null : strip(x)])) : v;
await ctx.route('**/api/**', async route => {
  const r = await route.fetch();
  const ct = r.headers()['content-type'] || '';
  if (!ct.includes('json')) return route.fulfill({ response: r });
  route.fulfill({ response: r, body: JSON.stringify(strip(await r.json())) });
});
const page = await ctx.newPage();
await page.goto('http://localhost:5173/');
// The map lives in Discover → Map (the dock is Home · Discover · PLAY · Rivals · Me)
const dock = page.getByRole('navigation', { name: 'Main' });
await dock.getByRole('button', { name: 'Discover' }).waitFor({ timeout: 40000 });
await page.waitForTimeout(4000);
// Home opens with popups (a crown, welcome back, the daily reward): close them first
for (let i = 0; i < 4; i++) {
  const close = page.getByRole('button', { name: /^(Not now|Done|Close|Later)$/ }).first();
  if (!(await close.isVisible().catch(() => false))) break;
  await close.click(); await page.waitForTimeout(800);
}
await dock.getByRole('button', { name: 'Discover' }).click();
await page.getByRole('tablist', { name: 'Discover' }).getByRole('tab', { name: 'Map' }).click();
await page.waitForTimeout(8000);
await page.screenshot({ path: `${out}/screen-clans.png` });
// The map's box: the nearest ancestor of the level chips that holds the map canvas
const map = page.getByRole('button', { name: 'World', exact: true }).locator('xpath=ancestor::*[.//canvas][1]');
const shoot = async (chip, name) => {
  await page.getByRole('button', { name: chip, exact: true }).click();
  await page.waitForTimeout(5000);
  await map.screenshot({ path: `${out}/map-${name}.png` });
};
await shoot('Sydney', 'sydney');
await shoot('Australia', 'australia');
await shoot('World', 'world');
await browser.close();
