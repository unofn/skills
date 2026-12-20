// node check-page.cjs <Playwright 包目录> <HTML 文件> [截图前缀]
// 例：在可解析 playwright 的项目中，用 node -p "require('node:path').dirname(require.resolve('playwright/package.json'))" 获取包目录。
// 保留原有命令行。检查每个页签（或单页）在桌面与手机、亮色与暗色的布局。截图前缀可选。
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const [pw, file, shotPrefix] = process.argv.slice(2);
if (!pw || !file) {
  console.error('Usage: node check-page.cjs <playwright-dir> <file> [screenshot-prefix]');
  process.exit(2);
}
const { chromium } = require(path.resolve(pw));
const url = pathToFileURL(path.resolve(file)).href;

async function check(browser, width, scheme) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme });
  const errors = [], hiddenTabs = [], overflows = {};
  let tabs = [], brokenAnchors = [];
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  try {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    // 检查文档导航，不把演示控件里的嵌套 tab 当作独立章节。
    const navigation = page.locator('.tabs [role="tab"]');
    let triggers = await navigation.count() ? navigation : page.locator('[role="tab"]');
    // 有的演示以页内链接切换章节。仅检查标有当前页的导航，避免点击普通正文链接。
    if (!await triggers.count()) {
      triggers = page.locator('nav:has(a[aria-current="page"][href^="#"]) > a[href^="#"]');
    }
    tabs = await triggers.evaluateAll(ts => ts.map(t => {
      const target = t.dataset.panel || t.getAttribute('aria-controls');
      if (target || t.getAttribute('role') === 'tab') return target;
      return decodeURIComponent(t.getAttribute('href').slice(1));
    }));
    const ids = new Set();
    for (const [index, name] of (tabs.length ? tabs : ['page']).entries()) {
      if (tabs.length) {
        if (!name || ids.has(name)) { errors.push('Invalid or duplicate data-panel at ' + index); continue; }
        ids.add(name);
        await triggers.nth(index).click();
        const visible = await page.evaluate(id => {
          const el = document.getElementById(id);
          return el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
        }, name);
        if (!visible) { hiddenTabs.push(name); continue; }
      }
      const overflow = await page.evaluate(async () => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      if (overflow > 0) overflows[name] = overflow;
      if (shotPrefix) {
        const safeName = name.replace(/[^\p{L}\p{N}_-]/gu, '_');
        // 沿用已有的桌面截图名，手机截图附上视口宽度。
        const suffix = width === 1000 ? '' : '-' + width;
        await page.screenshot({ path: shotPrefix + '-' + safeName + '-' + scheme + suffix + '.png', fullPage: true });
      }
    }
    brokenAnchors = await page.$$eval('a[href^="#"]', links =>
      [...new Set(links.map(a => a.getAttribute('href')).filter(h => {
        if (h === '#') return false;
        try { return !document.getElementById(decodeURIComponent(h.slice(1))); }
        catch { return true; }
      }))]
    );
  } catch (e) {
    errors.push(e.message);
  } finally {
    await page.close();
  }
  return { tabs, hiddenTabs, brokenAnchors, overflow: Math.max(0, ...Object.values(overflows)), overflows, errors };
}

(async () => {
  const browser = await chromium.launch();
  const report = {};
  let ok = true;
  try {
    for (const width of [1000, 390]) {
      for (const scheme of ['light', 'dark']) {
        const result = await check(browser, width, scheme);
        const key = scheme === 'light' ? width : width + '-dark';
        report[key] = result;
        if (result.hiddenTabs.length || result.brokenAnchors.length || result.overflow || result.errors.length) ok = false;
      }
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify(report, null, 1));
  console.log(ok ? 'PASS' : 'FAIL');
  if (!ok) process.exitCode = 1;
})().catch(e => { console.error(e.message); process.exitCode = 1; });
