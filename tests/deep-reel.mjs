export default async function (page, { touch, shot, wait, w }) {
  const tap = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
  const center = (k) => page.evaluate((k) => { const p = __G.btn[k]; return [p.x + p.w / 2, p.y + p.h / 2]; }, k);
  await tap(...(await center('dive'))); await wait(2500); await shot(1);
  if (!touch) { for (let i = 0; i < 10; i++) { await page.mouse.move(w * (0.2 + 0.06 * i), 400); await wait(150); } } else { await page.touchscreen.touchStart(w / 2, 500); for (let i = 0; i < 10; i++) { await page.touchscreen.touchMove(w / 2 - 80 + i * 16, 500); await wait(120); } await page.touchscreen.touchEnd(); }
  await wait(1500); await shot(2);
  await page.evaluate(() => { const S = __G.S; S.depth = S.maxDepth - 1; S.shields = 99; }); await wait(1500); await shot(3);
  await page.evaluate(() => { const S = __G.S; S.fish.slice(0, 4).forEach((f) => { f.caught = true; S.catch.push(f); }); S.depth = 1; }); await wait(2500); await shot(4);
  await page.evaluate(() => { Core.save.up = { line: 14, hook: 5 }; __G.startDive(); __G.S.shields = 99; __G.S.depth = 330; }); await wait(1200); await shot(6); await page.evaluate(() => { __G.S.depth = 140; }); await wait(800); await shot(7);
  await page.evaluate(() => { __G.S.screen = 'shop'; window.Core.save.coins = 500; }); await wait(400); await shot(5);
}
