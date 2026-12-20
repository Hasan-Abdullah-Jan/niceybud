/* NiceyBud — shared layout + interaction engine (vanilla JS, no dependencies) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const I = NB.icons;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = matchMedia('(max-width: 760px)').matches;
  const page = document.body.dataset.page || '';
  const R = root.dataset.root || ''; // path back to site root for pages in sub-folders (e.g. products/flosinc/)
  Object.assign(NB, { $, $$, reduce, fine, small, root: R });

  /* ---------- Shared frame-batched scroll ---------- */
  const scrollFns = [];
  let ticking = false;
  NB.onScroll = fn => { scrollFns.push(fn); fn(); };
  const runScroll = () => { ticking = false; for (const fn of scrollFns) fn(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }, { passive: true });
  addEventListener('resize', () => { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }, { passive: true });

  /* ---------- Layout injection ---------- */
  const links = [['index.html', 'Home', 'home'], ['services.html', 'Services', 'services'], ['products.html', 'Products', 'products'], ['blog.html', 'Blog', 'blog'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];
  const cur = l => (page === l[2] || (page === 'post' && l[2] === 'blog') || (/^(flosinc|finie)/.test(page) && l[2] === 'products')) ? ' aria-current="page"' : '';
  const logoImg = (size, alt = '') => `<img src="${R}assets/logo-96.webp" srcset="${R}assets/logo-96.webp 1x, ${R}assets/logo-192.webp 2x" width="${size}" height="${size}" alt="${alt}">`;
  const navHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true"></div>
  <nav class="nav" aria-label="Main">
    <a href="${R}index.html" class="brand" aria-label="NiceyBud home">${logoImg(36)}<span><b>Nicey</b><em>Bud</em></span></a>
    <ul class="nav__links"><li class="nav__pill" aria-hidden="true"></li>${links.slice(1).map(l => `<li><a href="${R}${l[0]}"${cur(l)}>${l[1]}</a></li>`).join('')}</ul>
    <div class="nav__actions">
      <button class="theme-toggle" type="button" aria-label="Switch colour theme">
        <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      </button>
      <a href="${R}contact.html" class="btn btn--primary btn--sm nav__cta">Let's talk ${I.arrow}</a>
      <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span></button>
    </div>
  </nav>
  <div class="mobile-menu" id="mobileMenu" aria-hidden="true">
    <nav aria-label="Mobile">${links.map((l, i) => `<a href="${R}${l[0]}"${cur(l)} style="--i:${i}"><small>0${i + 1}</small>${l[1]}</a>`).join('')}</nav>
    <div class="mobile-menu__foot"><a href="mailto:support@niceybud.com">support@niceybud.com</a><a href="mailto:niceybud@gmail.com">niceybud@gmail.com</a></div>
  </div>`;

  const footerHTML = `
  <footer class="footer">
    <div class="container">
      <div class="footer__grid">
        <div class="footer__about">
          <a href="${R}index.html" class="brand" aria-label="NiceyBud home">${logoImg(36)}<span><b>Nicey</b><em>Bud</em></span></a>
          <p>Your AI partner for growth, creativity &amp; automation. We build agents, brands and systems that make businesses feel unstoppable.</p>
          <form class="newsletter" data-newsletter><input type="email" placeholder="Your email for AI insights" required aria-label="Email address"><button class="btn btn--primary btn--sm">Join</button></form>
          <div class="socials"><a href="#" aria-label="NiceyBud on X">${I.x}</a><a href="#" aria-label="NiceyBud on LinkedIn">${I.linkedin}</a><a href="#" aria-label="NiceyBud on Instagram">${I.instagram}</a><a href="#" aria-label="NiceyBud on GitHub">${I.github}</a></div>
        </div>
        <div><h2 class="footer__h">Explore</h2><ul>${links.map(l => `<li><a href="${R}${l[0]}">${l[1]}</a></li>`).join('')}</ul></div>
        <div><h2 class="footer__h">Services</h2><ul>${NB.services.map(s => `<li><a href="${R}services.html#${s.id}">${s.title}</a></li>`).join('')}</ul></div>
        <div><h2 class="footer__h">Contact</h2><ul>
          <li><a href="mailto:support@niceybud.com">support@niceybud.com</a></li>
          <li><a href="mailto:niceybud@gmail.com">niceybud@gmail.com</a></li>
          <li><a href="${R}contact.html">Book a strategy call →</a></li>
        </ul></div>
      </div>
      <div class="footer__mega" aria-hidden="true">NiceyBud</div>
      <div class="footer__bottom"><span>© ${new Date().getFullYear()} NiceyBud. Crafted with AI &amp; a lot of coffee.</span><span class="status">All systems operational</span><span><a href="#">Privacy</a> · <a href="#">Terms</a></span></div>
    </div>
  </footer>
  <button class="to-top" type="button" aria-label="Back to top"><svg class="ring" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25.5"/></svg><svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>`;

  const fxHTML = `<div class="aurora" aria-hidden="true"><span></span><span></span><span></span></div><div class="grid-bg" aria-hidden="true"></div>${small ? '' : '<div class="grain" aria-hidden="true"></div>'}
  <div class="cursor" aria-hidden="true"></div><div class="cursor-ring" aria-hidden="true"></div><div class="page-wipe" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="toast" role="status" aria-live="polite"></div>`;

  document.body.insertAdjacentHTML('afterbegin', fxHTML + navHTML);
  const main = $('main'); if (main) main.id = 'main';
  const footerSlot = $('#footer');
  if (footerSlot) footerSlot.outerHTML = footerHTML;

  /* ---------- Preloader (first home visit per session) ---------- */
  const pre = $('.preloader');
  const startPage = () => { document.body.classList.remove('is-loading'); NB.ready = true; document.dispatchEvent(new Event('nb:ready')); };
  let seen = false; try { seen = sessionStorage.getItem('nb-loaded'); } catch (e) {}
  if (pre && !seen && !reduce) {
    document.body.classList.add('is-loading');
    const cnt = $('.preloader__count', pre), bar = $('.preloader__bar i', pre), lbl = $('.preloader__label', pre);
    const msgs = ['Booting neural core', 'Loading creativity', 'Wiring automations', 'Calibrating growth', 'Ready'];
    const t0 = performance.now(), dur = 1100;
    const tick = t => {
      const n = Math.min(100, (t - t0) / dur * 100);
      cnt.textContent = String(Math.floor(n)).padStart(2, '0');
      bar.style.transform = `scaleX(${n / 100})`;
      lbl.textContent = msgs[Math.min(msgs.length - 1, Math.floor(n / 22))];
      if (n < 100) requestAnimationFrame(tick);
      else { pre.classList.add('done'); try { sessionStorage.setItem('nb-loaded', 1); } catch (e) {} setTimeout(startPage, 250); setTimeout(() => pre.remove(), 1300); }
    };
    requestAnimationFrame(tick);
  } else { if (pre) pre.remove(); requestAnimationFrame(startPage); }

  /* ---------- Theme toggle ---------- */
  const setThemeColor = () => $$('meta[name="theme-color"]').forEach(m => m.content = root.dataset.theme === 'light' ? '#f2f8f7' : '#04090f');
  setThemeColor();
  $('.theme-toggle').addEventListener('click', e => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const apply = () => { root.dataset.theme = next; setThemeColor(); try { localStorage.setItem('nb-theme', next); } catch (er) {} };
    if (document.startViewTransition && !reduce) {
      const x = e.clientX || innerWidth - 60, y = e.clientY || 45, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(apply);
      t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    } else apply();
  });

  /* ---------- Mobile menu ---------- */
  const burger = $('.burger'), mm = $('#mobileMenu');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mm.setAttribute('aria-hidden', !open);
    if (open) setTimeout(() => $('a', mm).focus({ preventScroll: true }), 300);
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', mm).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('resize', () => { if (innerWidth > 860 && document.body.classList.contains('menu-open')) setMenu(false); });

  /* ---------- Nav hover pill ---------- */
  const pill = $('.nav__pill'), navList = $('.nav__links');
  $$('.nav__links a').forEach(a => a.addEventListener('mouseenter', () => {
    pill.style.transform = `translateX(${a.parentElement.offsetLeft}px)`; pill.style.width = a.offsetWidth + 'px'; pill.style.opacity = 1;
  }));
  navList.addEventListener('mouseleave', () => pill.style.opacity = 0);

  /* ---------- Scroll: progress, nav hide, to-top ---------- */
  const nav = $('.nav'), prog = $('.scroll-progress'), toTop = $('.to-top'), ring = $('.to-top circle');
  let lastY = scrollY;
  NB.onScroll(() => {
    const y = scrollY, h = root.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, y / h) : 0;
    prog.style.transform = `scaleX(${p})`;
    nav.classList.toggle('scrolled', y > 30);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle('hidden', y > lastY && y > 400 && !document.body.classList.contains('menu-open') && !nav.contains(document.activeElement)); lastY = y; }
    toTop.classList.toggle('show', y > 700);
    ring.style.strokeDashoffset = 160 - 160 * p;
  });
  toTop.addEventListener('click', () => { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); $('.brand').focus({ preventScroll: true }); });

  /* ---------- Custom cursor ---------- */
  if (fine && !reduce) {
    document.body.classList.add('has-cursor');
    const dot = $('.cursor'), cr = $('.cursor-ring');
    let mx = -100, my = -100, rx = -100, ry = -100, running = false;
    const loop = () => {
      rx += (mx - rx) * .2; ry += (my - ry) * .2;
      cr.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(loop); else running = false;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (rx < -50) { rx = e.clientX; ry = e.clientY; }
      mx = e.clientX; my = e.clientY; document.body.classList.add('cursor-on');
      dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-on'));
    addEventListener('pointerdown', () => cr.classList.add('is-down'));
    addEventListener('pointerup', () => cr.classList.remove('is-down'));
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a, button, input, textarea, select, label, summary, .chip, [role="button"]');
      cr.classList.toggle('is-label', !!lab); cr.textContent = lab ? lab.dataset.cursor : '';
      cr.classList.toggle('is-hover', !!hov && !lab);
    });
  } else { $('.cursor').remove(); $('.cursor-ring').remove(); }

  /* ---------- Page transitions + hover prefetch ---------- */
  const wipe = $('.page-wipe');
  const internal = a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || /^(mailto:|tel:|https?:|javascript:)/.test(href) || a.target === '_blank' || a.hasAttribute('download')) return null;
    const url = new URL(href, location.href);
    return url.origin === location.origin ? url : null;
  };
  const prefetched = new Set();
  document.addEventListener('pointerover', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const url = internal(a); if (!url || url.pathname === location.pathname || prefetched.has(url.pathname)) return;
    prefetched.add(url.pathname);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = url.pathname; document.head.appendChild(l);
  }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || reduce || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = internal(a); if (!url) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault(); wipe.classList.add('active');
    setTimeout(() => location.href = url.href, 320);
  });
  addEventListener('pageshow', () => wipe.classList.remove('active'));

  /* ---------- Toast ---------- */
  NB.toast = msg => { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2800); };
  $$('[data-newsletter]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('input', f);
    if (!/^\S+@\S+\.\S+$/.test(inp.value)) { NB.toast('Please enter a valid email ✦'); inp.focus(); return; }
    f.reset(); NB.toast('🎉 You\'re in! Welcome to the NiceyBud circle.'); NB.confetti();
  }));

  /* ---------- Split text ---------- */
  NB.split = el => {
    let i = 0;
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    const wrap = inner => { const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true'); const s = document.createElement('span'); s.style.setProperty('--i', i++); s.appendChild(inner); o.appendChild(s); return o; };
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            frag.appendChild(/^\s+$/.test(w) ? document.createTextNode(' ') : wrap(document.createTextNode(w)));
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName === 'BR') { /* keep */ }
        else if (n.nodeType === 1 && !n.hasAttribute('data-nosplit')) walk(n);
        else if (n.nodeType === 1) { const ph = document.createComment(''); n.replaceWith(ph); ph.replaceWith(wrap(n)); }
      });
    };
    walk(el); el.classList.add('split');
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text; el.prepend(sr);
  };
  $$('[data-split]').forEach(NB.split);

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  NB.observe = (scope = document) => $$('[data-reveal]:not(.in), .split:not(.in)', scope).forEach(el => io.observe(el));
  // Safety sweep: fast flings / anchor jumps can skip past elements between frames — reveal anything already above the fold.
  let sweepT;
  const sweep = () => $$('[data-reveal]:not(.in), .split:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('in'); io.unobserve(el); } });
  addEventListener('scroll', () => { clearTimeout(sweepT); sweepT = setTimeout(sweep, 120); }, { passive: true });
  addEventListener('hashchange', () => setTimeout(sweep, 60));
  if (NB.ready) NB.observe(); else document.addEventListener('nb:ready', () => NB.observe(), { once: true });

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, suf = el.dataset.suffix || '', t0 = performance.now(), dur = reduce ? 1 : 1800;
    const step = t => { const p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 4)); el.textContent = v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Spotlight + tilt cards ---------- */
  NB.bindCards = (scope = document) => { if (!fine) return; $$('.card', scope).forEach(c => {
    if (c._b) return; c._b = 1;
    let raf = 0, ev;
    const tilt = c.hasAttribute('data-tilt') && !reduce;
    c.addEventListener('pointermove', e => { ev = e; if (raf) return; raf = requestAnimationFrame(() => {
      raf = 0; const r = c.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (tilt) c.style.transform = `perspective(900px) rotateX(${((y / r.height) - .5) * -7}deg) rotateY(${((x / r.width) - .5) * 7}deg)`;
    }); });
    c.addEventListener('pointerleave', () => { if (tilt) c.style.transform = ''; });
  }); };
  NB.bindCards();

  /* ---------- Magnetic ---------- */
  NB.magnet = (scope = document) => { if (!fine || reduce) return; $$('[data-magnetic], .btn', scope).forEach(el => {
    if (el._m) return; el._m = 1;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * .22}px, ${y * .3}px)`;
      el.style.setProperty('--bx', ((e.clientX - r.left) / r.width * 100) + '%'); el.style.setProperty('--by', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  }); };
  NB.magnet();

  /* ---------- Text scramble ---------- */
  NB.scramble = (el, text) => new Promise(res => {
    if (reduce) { el.textContent = text; return res(); }
    const chars = '!<>-_\\/[]{}—=+*^?#01', old = el.textContent, len = Math.max(old.length, text.length), q = [];
    for (let i = 0; i < len; i++) { const s = Math.floor(Math.random() * 18), e = s + Math.floor(Math.random() * 18); q.push({ from: old[i] || '', to: text[i] || '', s, e }); }
    let f = 0;
    const up = () => {
      let out = '', done = 0;
      q.forEach(c => { if (f >= c.e) { done++; out += c.to; } else if (f >= c.s) { out += `<span class="scr">${chars[Math.floor(Math.random() * chars.length)]}</span>`; } else out += c.from; });
      el.innerHTML = out;
      if (done === q.length) { el.textContent = text; res(); } else { f++; requestAnimationFrame(up); }
    };
    up();
  });

  /* ---------- Confetti ---------- */
  NB.confetti = () => {
    if (reduce) return;
    let cv = $('#confetti'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); }
    const ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#2ef2b6', '#22d3ee', '#b6ff5c', '#3b82f6', '#ffffff'];
    const ps = Array.from({ length: small ? 90 : 160 }, () => ({ x: innerWidth / 2, y: innerHeight * .6, vx: (Math.random() - .5) * 18, vy: -Math.random() * 18 - 6, r: Math.random() * 6 + 3, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let fr = 0;
    (function draw() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(p => { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++fr < 170) requestAnimationFrame(draw); else ctx.clearRect(0, 0, cv.width, cv.height);
    })();
  };

  /* ---------- Shared renderers ---------- */
  const catLabel = { erp: 'ERP', finance: 'Finance', agents: 'AI Agents', automation: 'Automation', marketing: 'Marketing', design: 'Design', productivity: 'Productivity' };
  NB.catLabel = c => catLabel[c] || c;
  NB.mock = (hue, seed = 1) => {
    const bars = Array.from({ length: 9 }, (_, i) => `<b style="--h:${30 + ((i * 37 + seed * 13) % 65)}%;--dl:${i * .12}s"></b>`).join('');
    return `<div class="mock" aria-hidden="true" style="background:radial-gradient(circle at 80% 0%, ${hue[0]}33, transparent 55%),radial-gradient(circle at 0% 100%, ${hue[1]}33, transparent 55%)"><div class="mock__top"><i></i><i></i><i></i></div><div class="mock__body"><div class="mock__col"><i class="g" style="background:linear-gradient(90deg,${hue[0]},${hue[1]})"></i><i></i><i></i><i style="width:70%"></i><i></i><i style="width:50%"></i></div><div class="mock__chart" style="--b1:${hue[0]};--b2:${hue[1]}">${bars}</div></div></div>`;
  };
  NB.cover = (p, big) => `<div class="cover-art" aria-hidden="true" style="--c1:${p.hue[0]};--c2:${p.hue[1]}"><svg viewBox="0 0 400 250" preserveAspectRatio="none"><defs><pattern id="g${p.slug}${big ? 'b' : ''}" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#fff" stroke-width=".5"/></pattern></defs><rect width="400" height="250" fill="url(#g${p.slug}${big ? 'b' : ''})"/><circle cx="320" cy="60" r="${big ? 70 : 40}" fill="none" stroke="#fff" stroke-width=".8"/><path d="M0 200 Q100 120 200 180 T400 140" fill="none" stroke="#fff" stroke-width="1"/></svg><span>${p.word}</span></div>`;
  const fmt = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  NB.fmt = fmt;
  const priceHTML = p => p.priceLabel ? `${p.priceLabel}<small>${p.unit || ''}</small>` : `$${p.price}<small>${p.unit}</small>`;
  NB.productCard = (p, i = 0) => {
    const inner = `
      <div class="product__media">${p.badge ? `<span class="product__badge">${p.badge}</span>` : ''}${p.logo ? `<img class="product__logo" src="${R}${p.logo}"${p.logo2x ? ` srcset="${R}${p.logo} 1x, ${R}${p.logo2x} 2x"` : ''} width="56" height="56" alt="" loading="lazy" decoding="async">` : ''}${p.shot ? `<img class="product__shot" src="${R}${p.shot}" width="640" height="400" alt="${p.shotAlt || ''}" loading="lazy" decoding="async">` : NB.mock(p.hue, i + 1)}</div>
      <div class="product__body">
        <span class="tag">${NB.catLabel(p.cat)}</span>
        <h3 class="h3">${p.name}</h3><p>${p.desc}</p>
        <div class="product__foot"><span class="price">${priceHTML(p)}</span><span class="arrow-btn" aria-hidden="true">${I.arrow}</span></div>
      </div>`;
    const common = `data-tilt data-reveal style="--d:${(i % 3) * .08}s;${p.hue ? `--ph:${p.hue[0]};--ph2:${p.hue[1]}` : ''}" data-id="${p.id}" data-cat="${p.cat}"`;
    return p.href
      ? `<a class="card product product--page" href="${R}${p.href}" data-cursor="Open" ${common} aria-label="${p.name}: ${p.tagline || 'open product page'}">${inner}</a>`
      : `<article class="card product" data-cursor="View" ${common} tabindex="0" role="button" aria-haspopup="dialog" aria-label="${p.name}: view details">${inner}</article>`;
  };
  NB.postCard = (p, i = 0) => `
    <a href="${R}post.html?p=${p.slug}" class="card post-card" data-tilt data-cursor="Read" data-reveal style="--d:${(i % 3) * .08}s" data-slug="${p.slug}" data-cat="${p.cat}">
      <div class="post-card__cover">${NB.cover(p)}</div>
      <div class="post-card__body">
        <div class="post-card__meta"><b>${p.cat}</b><span>${fmt(p.date)}</span><span>${p.read} min read</span></div>
        <h3>${p.title}</h3><p>${p.excerpt}</p>
      </div>
    </a>`;

  /* ---------- Product modal (focus-trapped dialog) ---------- */
  let lastFocus = null;
  NB.openProduct = id => {
    const p = NB.products.find(x => x.id === id); if (!p) return;
    if (p.href) { location.href = R + p.href; return; }
    let m = $('.modal');
    if (!m) {
      document.body.insertAdjacentHTML('beforeend', '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal__bg"></div><div class="modal__box"></div></div>');
      m = $('.modal'); $('.modal__bg', m).onclick = NB.closeModal;
      m.addEventListener('keydown', e => {
        if (e.key !== 'Tab') return;
        const f = $$('button, a[href]', m); const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }
    lastFocus = document.activeElement;
    $('.modal__box', m).innerHTML = `
      <button class="modal__close" type="button" aria-label="Close">×</button>
      <div class="modal__media product__media">${NB.mock(p.hue, 3)}</div>
      <div class="modal__content">
        <span class="tag">${NB.catLabel(p.cat)}${p.badge ? ' · ' + p.badge : ''}</span>
        <h2 class="h2 modal__title" id="modalTitle">${p.name}</h2><p>${p.desc}</p>
        <ul class="features">${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
        <div class="price price--lg">${priceHTML(p)}</div>
        <div class="modal__actions"><button class="btn btn--primary" type="button" data-buy>Get ${p.name} ${I.arrow}</button><a class="btn btn--ghost" href="${R}contact.html?product=${p.id}">Ask a question</a></div>
      </div>`;
    $('.modal__close', m).onclick = NB.closeModal;
    $('[data-buy]', m).onclick = () => { NB.closeModal(); NB.toast(`✨ ${p.name} reserved — we'll email setup steps shortly.`); NB.confetti(); };
    m.classList.add('open'); document.body.classList.add('modal-open'); NB.magnet(m);
    setTimeout(() => $('.modal__close', m).focus(), 60);
  };
  NB.closeModal = () => {
    const m = $('.modal'); if (!m || !m.classList.contains('open')) return;
    m.classList.remove('open'); document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  addEventListener('keydown', e => { if (e.key === 'Escape') { NB.closeModal(); if (document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } } });
  document.addEventListener('click', e => { const c = e.target.closest('.product[data-id]:not(a)'); if (c) NB.openProduct(c.dataset.id); });
  document.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('.product[data-id]:not(a)'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); NB.openProduct(c.dataset.id); } });

  /* ---------- Neural network canvas ---------- */
  NB.neural = canvas => {
    const ctx = canvas.getContext('2d'); let w = 0, h = 0, pts = [];
    const dpr = Math.min(small ? 1.5 : 2, devicePixelRatio || 1);
    const mouse = { x: -999, y: -999 }, pulses = [];
    const host = canvas.parentElement;
    const size = () => {
      const r = canvas.getBoundingClientRect(); if (r.width === w && Math.abs(r.height - h) < 120 && pts.length) return;
      w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(small ? 45 : 100, Math.floor(w * h / (small ? 14000 : 13000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .8 }));
    };
    size(); addEventListener('resize', size, { passive: true });
    host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    host.addEventListener('click', e => { if (e.target.closest('a, button, [role="button"]')) return; const r = canvas.getBoundingClientRect(); pulses.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0 }); });
    let visible = true, raf = 0;
    const light = () => root.dataset.theme === 'light';
    const frame = () => {
      raf = 0; if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      const col = light() ? '11,150,120' : '46,242,182', col2 = light() ? '8,145,178' : '34,211,238';
      for (let i = pulses.length - 1; i >= 0; i--) { const p = pulses[i]; p.r += 6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.strokeStyle = `rgba(${col},${Math.max(0, 1 - p.r / 400)})`; ctx.lineWidth = 2; ctx.stroke(); if (p.r > 400) pulses.splice(i, 1); }
      for (const p of pts) {
        if (!reduce) { p.x += p.vx; p.y += p.vy; }
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140 && d > 0) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }
        for (const q of pulses) { const dd = Math.hypot(p.x - q.x, p.y - q.y); if (dd > 0 && Math.abs(dd - q.r) < 20) { p.x += (p.x - q.x) / dd * 3; p.y += (p.y - q.y) / dd * 3; } }
      }
      // Batch links into 4 opacity buckets: 4 stroke calls per frame instead of hundreds
      ctx.lineWidth = 1;
      const buckets = [[], [], [], []];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 16900) buckets[Math.min(3, Math.floor(Math.sqrt(d2) / 32.5))].push(a, b);
      }
      buckets.forEach((bk, k) => {
        if (!bk.length) return;
        ctx.beginPath();
        for (let i = 0; i < bk.length; i += 2) { ctx.moveTo(bk[i].x, bk[i].y); ctx.lineTo(bk[i + 1].x, bk[i + 1].y); }
        ctx.strokeStyle = `rgba(${col},${(.28 * (1 - (k + .5) / 4)).toFixed(3)})`; ctx.stroke();
      });
      if (mouse.x > -999) for (const p of pts) {
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 220) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.strokeStyle = `rgba(${col2},${(1 - dm / 220) * .5})`; ctx.stroke(); }
      }
      ctx.fillStyle = `rgba(${col},.9)`; ctx.beginPath();
      for (const p of pts) { ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, 6.2832); }
      ctx.fill();
      if (!reduce || pulses.length) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(canvas);
    document.addEventListener('visibilitychange', kick);
    host.addEventListener('click', kick);
    kick();
  };
  $$('canvas[data-neural]').forEach(NB.neural);
})();
