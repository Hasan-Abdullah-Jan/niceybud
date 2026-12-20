/*
 * NiceyBud end-to-end test suite.
 * Starts a tiny static server, then drives every page in Chromium with Playwright.
 *
 *   npm i -D playwright && npx playwright install chromium   (once)
 *   node tests/e2e.mjs
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(ROOT, path === '/' ? 'index.html' : path);
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); const body = await readFile(file); res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404, { 'Content-Type': 'text/html' }); res.end(await readFile(join(ROOT, '404.html'))); }
});
await new Promise(r => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}`;

const PAGES = ['index', 'services', 'products', 'products/finie/', 'products/flosinc/', 'products/flosinc/download/', 'blog', 'post', 'about', 'contact', '404'];
const pageUrl = n => n.endsWith('/') ? n : n + '.html';
const VIEWPORTS = [{ name: 'phone', width: 360, height: 740 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'desktop', width: 1440, height: 900 }];
let passed = 0, failed = 0; const failures = [];
const check = (cond, name) => { if (cond) passed++; else { failed++; failures.push(name); console.log('  ✗ ' + name); } };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('nb-loaded', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') page.errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => { if (!/prefetch/.test(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText || '')) page.errors.push('requestfailed: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !r.url().includes('does-not-exist')) page.errors.push(`http ${r.status()}: ${r.url()}`); });
  return page;
}
const settle = async (page) => { await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); };
const scrollThrough = async (page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(40); }
  await page.waitForTimeout(250); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(150);
};

/* ---------- 1. Every page × every viewport ---------- */
console.log('▶ Page health across viewports');
for (const vp of VIEWPORTS) {
  for (const name of PAGES) {
    const page = await newPage({ viewport: { width: vp.width, height: vp.height } });
    const url = `${BASE}/${pageUrl(name)}`;
    await page.goto(url, { waitUntil: 'load' }); await settle(page); await page.waitForTimeout(300);
    await scrollThrough(page);
    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      h1: document.querySelectorAll('h1').length,
      nav: !!document.querySelector('.nav'), footer: !!document.querySelector('.footer'), main: !!document.querySelector('main#main'),
      brokenImgs: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
      title: document.title, lang: document.documentElement.lang,
      hiddenAfterScroll: [...document.querySelectorAll('[data-reveal]')].filter(el => !el.closest('.is-hidden') && el.offsetParent && !el.classList.contains('in')).length,
      unlabeled: [...document.querySelectorAll('button, a[href]')].filter(el => el.offsetParent && !(el.textContent.trim() || el.getAttribute('aria-label') || el.querySelector('img[alt]:not([alt=""])'))).map(el => el.outerHTML.slice(0, 80)),
      dupIds: (() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.filter((id, i) => ids.indexOf(id) !== i); })()
    }));
    const tag = `${name} @${vp.name}`;
    check(page.errors.length === 0, `${tag}: no JS/network errors ${page.errors.join(' | ')}`);
    check(r.overflow <= 0, `${tag}: no horizontal overflow (${r.overflow}px)`);
    check(r.h1 === 1, `${tag}: exactly one <h1> (found ${r.h1})`);
    check(r.nav && r.footer && r.main, `${tag}: nav, main#main and footer present`);
    check(r.brokenImgs.length === 0, `${tag}: all images load ${r.brokenImgs}`);
    check(r.title.includes('NiceyBud') && r.lang === 'en', `${tag}: title + lang`);
    check(r.hiddenAfterScroll === 0, `${tag}: all reveal blocks become visible (${r.hiddenAfterScroll} stuck)`);
    check(r.unlabeled.length === 0, `${tag}: every link/button has an accessible name ${r.unlabeled}`);
    check(r.dupIds.length === 0, `${tag}: no duplicate ids ${r.dupIds}`);
    await page.context().close();
  }
}

/* ---------- 2. Internal links all resolve ---------- */
console.log('▶ Internal links');
{
  const page = await newPage();
  const seen = new Set();
  for (const name of PAGES) {
    await page.goto(`${BASE}/${pageUrl(name)}`);
    const hrefs = await page.$$eval('a[href]', as => as.map(a => a.href));
    for (const h of hrefs) if (h.startsWith(BASE)) seen.add(h.split('#')[0]);
  }
  for (const h of seen) { const res = await page.request.get(h); check(res.status() === 200, `link resolves: ${h} (${res.status()})`); }
  const hashLinks = [...seen].length;
  check(hashLinks > 20, `found internal links (${hashLinks})`);
  await page.context().close();
}

/* ---------- 3. Navigation, theme, mobile menu ---------- */
console.log('▶ Navigation, theme & menu');
{
  const page = await newPage();
  await page.goto(`${BASE}/index.html`);
  await page.click('.nav__links a[href="services.html"]');
  await page.waitForURL(/services\.html/);
  check(await page.$eval('.nav__links a[href="services.html"]', a => a.getAttribute('aria-current')) === 'page', 'active nav item marked aria-current');
  const before = await page.evaluate(() => document.documentElement.dataset.theme || 'dark');
  await page.click('.theme-toggle'); await page.waitForTimeout(800);
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  check(before !== after, `theme toggles (${before} → ${after})`);
  await page.reload(); check(await page.evaluate(() => document.documentElement.dataset.theme) === after, 'theme persists after reload');
  check(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(242, 248, 247)', 'light theme background applied');
  await page.context().close();

  const m = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await m.goto(`${BASE}/index.html`);
  check(await m.isVisible('.burger'), 'burger visible on phone');
  check(!(await m.isVisible('.nav__links')), 'desktop links hidden on phone');
  await m.click('.burger'); await m.waitForTimeout(700);
  check(await m.$eval('.burger', b => b.getAttribute('aria-expanded')) === 'true', 'menu opens (aria-expanded)');
  check(await m.isVisible('#mobileMenu nav a[href="blog.html"]'), 'menu links visible');
  await m.keyboard.press('Escape'); await m.waitForTimeout(300);
  check(await m.$eval('.burger', b => b.getAttribute('aria-expanded')) === 'false', 'Escape closes menu');
  await m.click('.burger'); await m.waitForTimeout(700);
  await m.click('#mobileMenu nav a[href="products.html"]'); await m.waitForURL(/products\.html/);
  check(true, 'mobile menu navigates');
  await m.context().close();
}

/* ---------- 4. Home interactions ---------- */
console.log('▶ Home');
{
  const page = await newPage();
  await page.goto(`${BASE}/index.html`); await settle(page);
  check(await page.$$eval('#chips .chip', c => c.length) === 7, '7 orbiting service chips');
  const w1 = await page.textContent('#rotator'); await page.waitForTimeout(3300);
  check((await page.textContent('#rotator')) !== w1, 'hero word rotates');
  await page.evaluate(() => document.querySelector('#agent').scrollIntoView()); await page.waitForTimeout(300);
  await page.click('.prompt-chip[data-i="2"]').catch(() => {});
  await page.waitForFunction(() => document.querySelector('#term .t-out')?.textContent.length > 30, null, { timeout: 15000 }).catch(() => {});
  check(await page.$eval('#term', t => t.textContent.length > 100), 'agent terminal produces a run');
  await page.evaluate(() => document.querySelector('.stats').scrollIntoView()); await page.waitForTimeout(2300);
  check((await page.textContent('[data-count="312"]')).trim() === '312%', 'stat counter reaches 312%');
  const t0 = await page.$eval('#track', t => t.style.transform);
  await page.evaluate(() => { const p = document.querySelector('#process'); scrollTo(0, p.offsetTop + p.offsetHeight / 2); }); await page.waitForTimeout(300);
  const t1 = await page.$eval('#track', t => t.style.transform);
  check(t0 !== t1 && /translate3d\(-\d/.test(t1), `process track scrolls horizontally (${t1})`);
  check(await page.$$eval('#homeProducts .product', x => x.length) === 3 && await page.$$eval('#homePosts .post-card', x => x.length) === 3, 'home shows 3 products + 3 posts');
  check(page.errors.length === 0, 'home: no errors during interaction ' + page.errors.join(' | '));
  await page.context().close();
}

/* ---------- 5. Services ---------- */
console.log('▶ Services');
{
  const page = await newPage();
  await page.goto(`${BASE}/services.html`); await settle(page);
  check(await page.$$eval('.svc-row', r => r.length) === 7, '7 service rows');
  await page.click('.pricing-toggle button:nth-of-type(2)'); await page.waitForTimeout(700);
  check((await page.textContent('.plan--hot [data-m]')).trim() === '$1,992', 'yearly pricing applies 20% discount');
  check((await page.$eval('.pricing-toggle button:nth-of-type(2)', b => b.getAttribute('aria-pressed'))) === 'true', 'pricing toggle aria-pressed');
  await page.click('.faq details:nth-of-type(3) summary'); await page.waitForTimeout(150);
  check(await page.$$eval('.faq details[open]', d => d.length) === 1, 'FAQ keeps one item open');
  await page.goto(`${BASE}/services.html#automation`); await page.waitForTimeout(400);
  check(await page.$eval('#automation', el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), 'deep link #automation scrolls into view');
  await page.context().close();
}

/* ---------- 6. Products ---------- */
console.log('▶ Products');
{
  const page = await newPage();
  await page.goto(`${BASE}/products.html`); await settle(page);
  const visible = () => page.$$eval('#productGrid .product:not(.is-hidden)', x => x.map(e => e.dataset.id));
  check((await visible()).length === 11, 'all 11 products listed');
  await page.click('.filter[data-cat="agents"]');
  check(JSON.stringify(await visible()) === '["budbot","leadhunter"]', 'filter: AI Agents');
  check(page.url().includes('cat=agents'), 'filter reflected in URL');
  await page.click('.filter[data-cat="all"]'); await page.fill('#pSearch', 'brand'); await page.waitForTimeout(250);
  check((await visible()).includes('brandkit-ai'), 'search finds BrandKit AI');
  await page.fill('#pSearch', 'zzzzqq'); await page.waitForTimeout(250);
  check(await page.isVisible('#productGrid .empty'), 'empty state for no results');
  check((await page.textContent('#pCount')).startsWith('0 products'), 'result count updates');
  await page.fill('#pSearch', ''); await page.waitForTimeout(250);
  await page.click('.product[data-id="flowforge"]'); await page.waitForTimeout(500);
  check(await page.isVisible('.modal.open #modalTitle'), 'product modal opens on click');
  check((await page.textContent('#modalTitle')) === 'FlowForge', 'modal shows the right product');
  check(await page.evaluate(() => document.activeElement.classList.contains('modal__close')), 'focus moves into modal');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  check(!(await page.isVisible('.modal.open')), 'Escape closes modal');
  check(await page.evaluate(() => document.activeElement?.dataset.id === 'flowforge'), 'focus returns to the product card');
  await page.focus('.product[data-id="pulse"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  check((await page.textContent('#modalTitle')) === 'Pulse Analytics', 'modal opens with keyboard');
  await page.goto(`${BASE}/products.html?cat=design`);
  check(JSON.stringify(await visible()) === '["brandkit-ai","pixelmuse"]', 'URL ?cat=design preselects filter');
  await page.goto(`${BASE}/products.html?cat=erp`);
  check(JSON.stringify(await visible()) === '["flosinc"]', 'ERP filter shows Flosinc');
  check((await page.$eval('.product[data-id="flosinc"] .price', e => e.textContent)) === '$99/yr', 'Flosinc priced $99/yr');
  await page.goto(`${BASE}/products.html?cat=finance`);
  check(JSON.stringify(await visible()) === '["finie"]', 'Finance filter shows Finie');
  check((await page.$eval('.product[data-id="finie"] .price', e => e.textContent)) === '$49/yr', 'Finie priced $49/yr');
  check(await page.$eval('.product[data-id="finie"]', a => a.getAttribute('href') === 'products/finie/'), 'Finie card links to its own page');
  await page.goto(`${BASE}/products.html?cat=erp`);
  check(await page.$eval('.product[data-id="flosinc"]', a => a.tagName === 'A' && a.getAttribute('href') === 'products/flosinc/'), 'Flosinc card links to its own page');
  check(await page.$eval('.product[data-id="flosinc"] .product__logo', i => (i.loading = 'eager', i.decode().then(() => i.naturalWidth > 0, () => false))), 'Flosinc logo renders on card');
  await page.click('.product[data-id="flosinc"]'); await page.waitForURL(/products\/flosinc\/$/);
  check(!(await page.isVisible('.modal.open')), 'Flosinc card navigates instead of opening the modal');
  await page.goto(`${BASE}/products.html?id=flosinc`); await page.waitForURL(/products\/flosinc\/$/);
  check(true, '?id=flosinc forwards to the product page');
  await page.context().close();
}

/* ---------- 6b. Flosinc product pages ---------- */
console.log('▶ Flosinc pages');
{
  const page = await newPage();
  await page.goto(`${BASE}/products/flosinc`); await page.waitForURL(/products\/flosinc\/$/);
  check(true, 'missing trailing slash is corrected');
  check(await page.$eval('.nav__links a[aria-current="page"]', a => a.textContent.trim()) === 'Products', 'Products nav item active on Flosinc page');
  check(await page.$eval('.nav .brand img', i => i.complete && i.naturalWidth > 0), 'shared logo resolves from sub-folder');
  check(await page.$eval('.nav__links a[href$="blog.html"]', a => new URL(a.href).pathname === '/blog.html'), 'nav links resolve to site root');
  check(await page.$$eval('.flo-mod', x => x.length) === 9, 'all 9 Flosinc modules shown');
  check((await page.$$eval('.flo-show img, .product__shot', imgs => Promise.all(imgs.map(i => (i.loading = 'eager', i.decode().then(() => i.naturalWidth > 0, () => false)))))).every(Boolean), 'product showcase screenshots load');
  check(await page.$eval('a[href$="/sign-in"]', a => a.href === 'https://flosinc.niceybud.com/sign-in' && a.target === '_blank'), 'web app CTA opens sign-in in new tab');
  await page.$eval('.flo-flow', e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(1400);
  check(await page.$$eval('.flo-flow li.on', x => x.length) >= 1, 'connected flow animates');
  await page.click('.flo-ctas a[href="download/"]'); await page.waitForURL(/flosinc\/download\/$/);
  check(await page.isVisible('#whats-new'), 'download page has #whats-new section');
  check(await page.$eval('#dlBtn', a => a.href.endsWith('/v2.1.1/Flosinc-Setup-2.1.1.exe')), 'download button points at the 2.1.1 installer');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click('[data-copy-text]'); await page.waitForTimeout(200);
  check((await page.evaluate(() => navigator.clipboard.readText())).length === 64, 'checksum copies to clipboard');
  await page.goto(`${BASE}/index.html`);
  check(await page.$eval('#homeProducts .product', a => a.dataset.id) === 'flosinc', 'Flosinc featured first on home');
  await page.context().close();
}

/* ---------- 6c. Finie product page ---------- */
console.log('▶ Finie page');
{
  const page = await newPage();
  await page.goto(`${BASE}/products/finie`); await page.waitForURL(/products\/finie\/$/);
  check(await page.$eval('.nav__links a[aria-current="page"]', a => a.textContent.trim()) === 'Products', 'Products nav item active on Finie page');
  check(await page.$$eval(`a[href="https://finie.niceybud.com"]`, as => as.length >= 2 && as.every(a => a.target === '_blank')), 'Open Finie buttons go to finie.niceybud.com');
  check((await page.textContent('.flo-cta')).includes('$49 a year'), 'Finie pricing shows $49 a year');
  check(await page.$$eval('.flo-mod', x => x.length) === 9, 'all 9 Finie features shown');
  await page.$eval('#tour', e => e.scrollIntoView());
  check((await page.$$eval('.flo-show img', imgs => Promise.all(imgs.map(i => (i.loading = 'eager', i.decode().then(() => i.naturalWidth > 0, () => false)))))).every(Boolean), 'Finie screenshots load');
  await page.click('.fin-tab:has-text("Goals")'); await page.waitForTimeout(600);
  check(await page.$eval('#tourShot', i => i.currentSrc.includes('goals') && i.naturalWidth > 0), 'tour tab swaps the screenshot');
  check((await page.textContent('#tourUrl')) === 'finie.niceybud.com/goals', 'tour updates the address bar');
  check(await page.$eval('.fin-tab:has-text("Goals")', b => b.getAttribute('aria-selected')) === 'true', 'selected tab marked aria-selected');
  await page.context().close();
}

/* ---------- 7. Blog + article ---------- */
console.log('▶ Blog & articles');
{
  const page = await newPage();
  await page.goto(`${BASE}/blog.html`); await settle(page);
  check(await page.isVisible('#featured .featured'), 'featured post shown');
  await page.click('#blogFilters .filter[data-cat="AI"]');
  check((await page.$$eval('#postGrid .post-card:not(.is-hidden)', x => x.length)) === 1, 'topic filter (AI → 1 besides featured)');
  await page.click('#blogFilters .filter[data-cat="all"]'); await page.keyboard.press('/');
  check(await page.evaluate(() => document.activeElement.id === 'bSearch'), '"/" focuses search');
  await page.keyboard.type('seo'); await page.waitForTimeout(250);
  check((await page.$$eval('#postGrid .post-card:not(.is-hidden)', x => x.map(e => e.dataset.slug))).join() === 'seo-ai-search', 'blog search');

  const bodies = new Set();
  const slugs = await page.evaluate(() => NB.posts.map(p => p.slug));
  for (const s of slugs) {
    await page.goto(`${BASE}/post.html?p=${s}`);
    const r = await page.evaluate(() => ({ title: document.title, h1: document.querySelector('h1 .sr-only').textContent, toc: document.querySelectorAll('#toc a').length, h2: document.querySelectorAll('#prose h2').length, body: document.querySelector('#prose').textContent.slice(0, 200), related: document.querySelectorAll('#related .post-card').length, nav: document.querySelectorAll('#postNav a').length }));
    check(r.title.startsWith(r.h1) && r.toc === r.h2 && r.h2 >= 3 && r.related === 3 && r.nav >= 1, `article ${s} renders (toc ${r.toc}/${r.h2}, related ${r.related})`);
    bodies.add(r.body);
  }
  check(bodies.size === slugs.length, 'every article has unique content');
  await page.goto(`${BASE}/post.html?p=does-not-exist`);
  check((await page.$eval('h1 .sr-only', h => h.textContent)).length > 10, 'unknown slug falls back gracefully');
  await page.click('#clapBtn'); await page.click('#clapBtn');
  check(/\d+ claps/.test(await page.textContent('#clapN')), 'clap counter');
  await page.context().close();
}

/* ---------- 8. Contact form ---------- */
console.log('▶ Contact');
{
  const page = await newPage();
  await page.goto(`${BASE}/contact.html?service=automation&plan=Growth`); await settle(page);
  check(await page.isChecked('input[value="automation"]'), '?service preselects interest');
  check((await page.inputValue('#msg')).includes('Growth plan'), '?plan pre-fills message');
  await page.fill('#msg', '');
  await page.click('#contactForm button[type="submit"]');
  check(await page.$$eval('.field.err', x => x.length) === 3, 'empty submit flags 3 required fields');
  check(await page.evaluate(() => document.activeElement.id === 'name'), 'focus jumps to first invalid field');
  await page.fill('#name', 'Test Person'); await page.fill('#email', 'not-an-email');
  await page.fill('#msg', 'We want an AI agent.'); await page.click('#contactForm button[type="submit"]');
  check(await page.$eval('#email', e => e.closest('.field').classList.contains('err')), 'invalid email rejected');
  await page.fill('#email', 'test@example.com');
  await page.$eval('#budget', el => { el.value = 20000; el.dispatchEvent(new Event('input')); });
  check((await page.textContent('#budgetOut')) === '$20k', 'budget slider output');
  await page.click('#contactForm button[type="submit"]'); await page.waitForTimeout(400);
  check(await page.isVisible('.form-success.show'), 'success state shown');
  const mail = await page.getAttribute('#mailFallback', 'href');
  check(mail.startsWith('mailto:support@niceybud.com') && decodeURIComponent(mail).includes('Test Person') && decodeURIComponent(mail).includes('$20k'), 'mailto fallback carries the form data');
  await page.context().close();
}

/* ---------- 9. Accessibility & resilience ---------- */
console.log('▶ Accessibility & resilience');
{
  const rm = await newPage({ reducedMotion: 'reduce' });
  await rm.goto(`${BASE}/index.html`); await rm.waitForTimeout(400);
  check(await rm.$eval('.hero__sub', e => getComputedStyle(e).opacity === '1'), 'reduced motion: content visible immediately');
  check(!(await rm.$('.cursor')), 'reduced motion: custom cursor disabled');
  await rm.context().close();

  const nojs = await browser.newContext({ javaScriptEnabled: false }); const p = await nojs.newPage();
  for (const name of ['index', 'services', 'about', 'contact', 'products/finie/', 'products/flosinc/', 'products/flosinc/download/']) {
    await p.goto(`${BASE}/${pageUrl(name)}`);
    check(await p.$eval('h1', h => getComputedStyle(h).opacity !== '0' && h.textContent.trim().length > 3), `no-JS: ${name} headline readable`);
    check(await p.$$eval('[data-reveal]', els => els.every(e => getComputedStyle(e).opacity === '1')), `no-JS: ${name} content not hidden`);
  }
  await nojs.close();

  const kb = await newPage();
  await kb.goto(`${BASE}/about.html`); await kb.keyboard.press('Tab');
  check(await kb.evaluate(() => document.activeElement.classList.contains('skip-link')), 'first Tab reaches skip link');
  await kb.keyboard.press('Enter'); await kb.waitForTimeout(200);
  check(await kb.evaluate(() => location.hash === '#main'), 'skip link jumps to main');
  await kb.context().close();

  const nf = await newPage();
  const res = await nf.goto(`${BASE}/does-not-exist.html`);
  check(res.status() === 404 && (await nf.textContent('.glitch')) === '404', '404 page served for unknown URLs');
  await nf.context().close();
}

/* ---------- 10. Performance budget ---------- */
console.log('▶ Performance');
{
  for (const [name, vp] of [['index', { width: 390, height: 844 }], ['index', { width: 1440, height: 900 }], ['blog', { width: 390, height: 844 }], ['post', { width: 390, height: 844 }], ['products/flosinc/', { width: 390, height: 844 }], ['products/finie/', { width: 390, height: 844 }], ['products/finie/', { width: 1440, height: 900 }], ['products/flosinc/download/', { width: 1440, height: 900 }]]) {
    const page = await newPage({ viewport: vp });
    const local = [], external = [];
    page.on('request', r => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.push(r.url()); });
    page.on('response', async r => { if (r.url().startsWith(BASE)) { try { local.push((await r.body()).length); } catch (e) {} } });
    await page.goto(`${BASE}/${pageUrl(name)}`, { waitUntil: 'load' }); await page.waitForTimeout(1500);
    const m = await page.evaluate(() => new Promise(res => {
      let lcp = 0, cls = 0;
      new PerformanceObserver(l => l.getEntries().forEach(e => lcp = e.startTime)).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => res({ lcp: Math.round(lcp), cls: +cls.toFixed(3), dcl: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd) }), 300);
    }));
    // frame-time sample while scrolling
    const fps = await page.evaluate(() => new Promise(res => { let f = 0; const t0 = performance.now(); const tick = () => { f++; scrollBy(0, 12); if (performance.now() - t0 < 1500) requestAnimationFrame(tick); else res(Math.round(f / 1.5)); }; requestAnimationFrame(tick); }));
    const kb = Math.round(local.reduce((a, b) => a + b, 0) / 1024);
    console.log(`  ${name} @${vp.width}px  LCP ${m.lcp}ms · CLS ${m.cls} · DCL ${m.dcl}ms · ${kb} KB local · ~${fps} fps while scrolling`);
    check(m.lcp < 2500, `${name}@${vp.width}: LCP under 2.5s (${m.lcp}ms)`);
    check(m.cls < 0.1, `${name}@${vp.width}: CLS under 0.1 (${m.cls})`);
    check(external.length === 0, `${name}@${vp.width}: no third-party requests ${external}`);
    check(kb < 400, `${name}@${vp.width}: page weight under 400 KB (${kb} KB)`);
    await page.context().close();
  }
}

await browser.close(); server.close();
console.log(`\n${failed ? '✗' : '✓'} ${passed} passed, ${failed} failed`);
if (failed) { console.log(failures.map(f => ' - ' + f).join('\n')); process.exit(1); }
