/* NiceyBud — page-specific behaviour */
(() => {
  const { $, $$, icons: I } = NB;
  const page = document.body.dataset.page;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const after = fn => { fn(); NB.bindCards(); NB.magnet(); };

  const marquee = (el, words) => { if (!el) return; const s = words.map(w => `<span>${w}</span>`).join(''); el.innerHTML = s + s; };

  /* ================= HOME ================= */
  if (page === 'home') after(() => {
    // rotating word with scramble
    const words = ['Growth', 'Creativity', 'Automation', 'Agents', 'Branding'];
    const rot = $('#rotator'); let wi = 0;
    const startRot = () => setInterval(() => { if (document.hidden || rot.getBoundingClientRect().bottom < 0) return; wi = (wi + 1) % words.length; NB.scramble(rot, words[wi]); }, 2600);
    if (NB.ready) startRot(); else document.addEventListener('nb:ready', startRot, { once: true });

    // orbit chips
    const chipWrap = $('#chips');
    const chipData = NB.services.slice(0, 7);
    const short = { 'Branding & Identity': 'Branding', 'Web & Product Design': 'Web Design', 'Research & Innovation': 'Research', 'Productivity Solutions': 'Productivity' };
    chipWrap.innerHTML = chipData.map(s => `<a class="chip" href="services.html#${s.id}">${I[s.icon]}${short[s.title] || s.title}</a>`).join('');
    const chips = $$('.chip', chipWrap), core = $('#core');
    let ang = -Math.PI / 2, R = core.offsetWidth / 2, orbVisible = true, oraf = 0;
    const place = () => chips.forEach((c, i) => {
      const a = ang + i / chips.length * Math.PI * 2, rr = R * (i % 2 ? .8 : .97);
      c.style.transform = `translate3d(${R + Math.cos(a) * rr}px, ${R + Math.sin(a) * rr * .92}px, 0) translate(-50%, -50%)`;
    });
    new ResizeObserver(() => { R = core.offsetWidth / 2; place(); }).observe(core);
    const orbit = () => { oraf = 0; if (!orbVisible || document.hidden) return; ang += .0016; place(); oraf = requestAnimationFrame(orbit); };
    place();
    if (!reduce) {
      new IntersectionObserver(([e]) => { orbVisible = e.isIntersecting; if (orbVisible && !oraf) oraf = requestAnimationFrame(orbit); }).observe(core);
      document.addEventListener('visibilitychange', () => { if (!oraf && orbVisible) oraf = requestAnimationFrame(orbit); });
    }
    // parallax tilt core
    const stage = $('#coreStage');
    $('.hero').addEventListener('pointermove', e => {
      if (reduce || e.pointerType !== 'mouse') return;
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      stage.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
    });
    // click logo → spin + confetti
    let clicks = 0;
    const coreLogo = $('#coreLogo');
    coreLogo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); coreLogo.click(); } });
    coreLogo.addEventListener('click', () => {
      const img = $('#coreLogo'); img.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(720deg) scale(1.2)' }, { transform: 'rotate(720deg) scale(1)' }], { duration: 1100, easing: 'cubic-bezier(.16,1,.3,1)' });
      if (++clicks % 3 === 0) { NB.confetti(); NB.toast('🌱 You found the secret bud. Stay curious!'); }
    });

    marquee($('#mq1'), NB.services.map(s => s.title));
    marquee($('#mq2'), ['Think bigger', 'Automate smarter', 'Grow faster', 'Design bolder', 'Ship weekly']);

    // bento services
    const visuals = [
      '<svg class="svc__visual" viewBox="0 0 200 200"><g fill="none" stroke="currentColor" stroke-width=".8" style="color:var(--mint)"><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="60"/><circle cx="100" cy="100" r="90"/><path d="M100 10v180M10 100h180M36 36l128 128M164 36L36 164"/></g></svg>',
      '<svg class="svc__visual" viewBox="0 0 200 200"><g fill="none" stroke="var(--cyan)" stroke-width=".8">' + Array.from({ length: 10 }, (_, i) => `<rect x="${10 + i * 9}" y="${10 + i * 9}" width="${180 - i * 18}" height="${180 - i * 18}" rx="20"/>`).join('') + '</g></svg>'
    ];
    $('#bento').innerHTML = NB.services.map((s, i) => {
      const cls = i === 0 || i === 6 ? 'svc--wide' : '';
      return `<a href="services.html#${s.id}" class="card svc ${cls}" data-tilt data-reveal style="--d:${(i % 3) * .08}s" data-cursor="Explore">
        <span class="svc__num">0${i + 1}</span><div class="svc__icon">${I[s.icon]}</div>
        <h3 class="h3">${s.title}</h3><p>${s.short}</p><div class="svc__tags">${s.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        ${cls ? visuals[i % 2] : ''}</a>`;
    }).join('') + `<a href="contact.html" class="card svc" data-reveal style="grid-column:span 4;background:var(--mint);color:#022;border-color:var(--mint)" data-cursor="Let's go"><span class="svc__num" style="color:#022">✦</span><div class="svc__icon" style="background:#022;color:var(--mint);border-color:#022">${I.spark}</div><h3 class="h3">Something custom?</h3><p style="color:#044">Tell us the wild idea. We love the ones that sound impossible.</p></a>`;
    // process horizontal scroll
    const proc = $('#process'), track = $('#track'), pbar = $('#pbar');
    const mqSmall = matchMedia('(max-width: 760px)');
    let dist = 0;
    const setH = () => {
      if (mqSmall.matches) { proc.style.height = ''; return; }
      dist = Math.max(0, track.scrollWidth - innerWidth + 80);
      proc.style.height = (dist + innerHeight * 1.2) + 'px';
    };
    setH(); addEventListener('resize', setH, { passive: true });
    NB.onScroll(() => {
      if (mqSmall.matches) return;
      const r = proc.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const max = proc.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -r.top / max));
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      pbar.style.transform = `scaleX(${p})`;
    });

    // agent terminal
    const tasks = [
      { q: 'Find 20 qualified leads for my SaaS', steps: [['plan', 'Defining ICP: B2B SaaS, 10–200 staff, US/EU'], ['tool', 'search.web("SaaS companies hiring RevOps")'], ['tool', 'enrich.apollo(batch=48)'], ['think', 'Scoring by intent signals + tech stack…'], ['tool', 'crm.hubspot.create(20 contacts)']], out: '✅ 20 leads added to HubSpot · avg fit score 87/100 · 3 personalized email drafts ready for review.' },
      { q: 'Automate my weekly marketing report', steps: [['plan', 'Sources: GA4, Meta Ads, Google Ads, Stripe'], ['tool', 'ga4.query(last_7_days)'], ['tool', 'ads.meta.insights() · ads.google.report()'], ['think', 'Detecting anomalies vs. 4-week baseline…'], ['tool', 'slack.post("#growth", report.pdf)']], out: '📈 Report scheduled every Monday 9:00. This week: ROAS +23%, CAC −11%, 1 anomaly flagged (Meta CPM spike).' },
      { q: 'Draft a brand name for an eco coffee shop', steps: [['plan', 'Brief: sustainable, warm, Gen‑Z friendly'], ['think', 'Exploring metaphors: roots, sprout, roast, loop…'], ['tool', 'domains.check(12 candidates)'], ['tool', 'trademark.screen(shortlist)']], out: '☕ Top picks: “Sproast”, “Loop & Bean”, “Rootbrew”. sproast.co is available — want a logo moodboard next?' },
      { q: 'Answer customer emails in my inbox', steps: [['tool', 'gmail.fetch(unread=34)'], ['think', 'Classifying: 19 FAQ · 9 orders · 4 refunds · 2 urgent'], ['tool', 'kb.search() → drafting 28 replies'], ['plan', 'Escalating 2 urgent + 4 refunds to humans']], out: '✉️ 28 replies sent in your brand voice · 6 escalated with summaries · est. 3.5 hours saved today.' }
    ];
    const term = $('#term'), pr = $('#prompts');
    pr.innerHTML = tasks.map((t, i) => `<button class="prompt-chip" type="button" data-i="${i}" aria-controls="term">${t.q}</button>`).join('');
    let running = false;
    const line = (html, cls = '') => { const d = document.createElement('div'); d.className = 'ln ' + cls; d.innerHTML = html; term.appendChild(d); term.scrollTop = term.scrollHeight; return d; };
    const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
    const typeInto = async (el, txt) => { for (const ch of txt) { el.textContent += ch; await wait(14); term.scrollTop = term.scrollHeight; } };
    const run = async i => {
      if (running) return; running = true;
      $$('.prompt-chip').forEach(b => b.classList.toggle('active', +b.dataset.i === i));
      const t = tasks[i]; term.innerHTML = '';
      await typeInto(line('', 't-user'), t.q); await wait(300);
      line('<span class="t-dim">bud ▸ thinking</span> <span class="t-bar"><i></i></span>'); await wait(1100);
      for (const [k, s] of t.steps) {
        const lab = { plan: '◆ plan', tool: '⚙ tool', think: '◌ think' }[k];
        const el = line(`<b>${lab}</b> `, 't-step'); await typeInto(el, s); el.insertAdjacentHTML('beforeend', ' <span class="t-ok">✓</span>'); await wait(350);
      }
      const o = line('', 't-out'); await typeInto(o, t.out);
      line('<span class="t-dim">// done in ' + (2 + Math.random() * 3).toFixed(1) + 's · tokens ' + (1800 + Math.floor(Math.random() * 3000)) + '</span>');
      line('<span class="caret"></span>');
      running = false;
    };
    pr.addEventListener('click', e => { const b = e.target.closest('.prompt-chip'); if (b) run(+b.dataset.i); });
    let auto = new IntersectionObserver(([e]) => { if (e.isIntersecting) { auto.disconnect(); setTimeout(() => run(0), 600); } }, { threshold: .5 });
    auto.observe(term);

    // products / posts
    $('#homeProducts').innerHTML = NB.products.slice(0, 3).map(NB.productCard).join('');
    $('#homePosts').innerHTML = NB.posts.slice(0, 3).map(NB.postCard).join('');

    // testimonials
    const T = [
      ['NiceyBud built us an AI support agent in 3 weeks. It now resolves 71% of tickets — and customers actually like it.', 'Amara Okafor', 'COO, Lumio', '#2ef2b6'],
      ['The rebrand was stunning, but the automations behind it are what changed our business. 30 hours a week back.', 'Jonas Keller', 'Founder, Verdant Labs', '#22d3ee'],
      ['They feel like an in-house team that happens to be ridiculously good at AI. Weekly demos kept us hooked.', 'Mei Sato', 'Head of Growth, Kairo', '#b6ff5c'],
      ['Our lead pipeline tripled in a quarter. LeadHunter + their outbound playbook is a cheat code.', 'Diego Ramos', 'CEO, Nexa Freight', '#a78bfa'],
      ['Every interaction is thoughtful, creative and fast. Best agency experience we\'ve had, hands down.', 'Fatima Noor', 'CMO, Bloomwell', '#fb923c']
    ];
    const tc = (hidden) => T.map(t => `<figure class="card testi"${hidden ? ' aria-hidden="true"' : ''}><div class="stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote><p>“${t[0]}”</p></blockquote><figcaption><span class="av" style="background:${t[3]}" aria-hidden="true">${t[1].split(' ').map(x => x[0]).join('')}</span><div><b>${t[1]}</b><span>${t[2]}</span></div></figcaption></figure>`).join('');
    $('#testi').innerHTML = tc(false) + tc(true);

    // CTA blob follows cursor
    const cta = $('#cta'), blob = $('#ctaBlob');
    if (NB.fine && !reduce) {
      let raf = 0;
      cta.addEventListener('pointermove', e => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const r = cta.getBoundingClientRect(); blob.style.left = (e.clientX - r.left) + 'px'; blob.style.top = (e.clientY - r.top) + 'px'; }); });
      cta.addEventListener('pointerleave', () => { blob.style.left = '50%'; blob.style.top = '50%'; });
    }
  });

  /* ================= SERVICES ================= */
  if (page === 'services') after(() => {
    $('#svcList').innerHTML = NB.services.map((s, i) => `
      <div class="svc-row" id="${s.id}" data-reveal>
        <span class="svc-row__n">0${i + 1} /</span>
        <div><div class="svc__icon svc-row__icon" aria-hidden="true">${I[s.icon]}</div><h2 class="svc-row__title">${s.title}</h2></div>
        <div><p>${s.long}</p><div class="svc__tags">${s.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div></div>
        <a href="contact.html?service=${s.id}" class="arrow-btn" aria-label="Enquire about ${s.title}">${I.arrow}</a>
      </div>`).join('');
    marquee($('#mq1'), NB.services.map(s => s.title));
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) { t.classList.add('in', 'svc-row--hit'); setTimeout(() => t.scrollIntoView({ block: 'center' }), 50); } }

    const plans = [
      { n: 'Spark', d: 'For founders testing the AI waters.', m: 990, f: ['1 automation workflow / month', 'AI strategy session', 'Brand & content audit', 'Email support'] },
      { n: 'Growth', d: 'Our most-loved plan for scaling teams.', m: 2490, hot: 1, f: ['1 custom AI agent', '5 automation workflows', 'Monthly marketing sprint', 'Design hours included', 'Priority Slack channel'] },
      { n: 'Autopilot', d: 'A full AI & creative department.', m: 5990, f: ['Unlimited workflows', 'Multiple AI agents', 'Full brand & web studio', 'Dedicated strategist', 'Quarterly R&D sprint'] }
    ];
    const plansEl = $('#plans');
    plansEl.innerHTML = plans.map((p, i) => `
      <div class="card plan ${p.hot ? 'plan--hot' : ''}" data-reveal style="--d:${i * .1}s">
        ${p.hot ? '<span class="ribbon">Most popular</span>' : ''}
        <h3 class="h3">${p.n}</h3><p class="plan__desc">${p.d}</p>
        <div class="plan__price"><span class="grad-text" data-m="${p.m}">$${p.m.toLocaleString('en-US')}</span><small> /month</small></div>
        <p class="plan__bill">Billed monthly · cancel anytime</p>
        <ul>${p.f.map(x => `<li>${I.check}${x}</li>`).join('')}</ul>
        <a href="contact.html?plan=${p.n}" class="btn ${p.hot ? 'btn--primary' : 'btn--ghost'}">Choose ${p.n}</a>
      </div>`).join('');
    const tg = $('.pricing-toggle'), knob = $('.knob', tg), bs = $$('button', tg);
    const place = b => { knob.style.transform = `translateX(${b.offsetLeft - 5}px)`; knob.style.width = b.offsetWidth + 'px'; };
    requestAnimationFrame(() => place(bs[0])); addEventListener('resize', () => place($('button.on', tg)));
    if (document.fonts) document.fonts.ready.then(() => place($('button.on', tg)));
    bs.forEach((b, i) => b.addEventListener('click', () => {
      bs.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); place(b);
      const yearly = i === 1;
      $$('[data-m]', plansEl).forEach(el => {
        const from = parseInt(el.textContent.replace(/\D/g, '')), to = yearly ? Math.round(+el.dataset.m * .8) : +el.dataset.m, t0 = performance.now();
        const step = t => { const p = Math.min(1, (t - t0) / 500), v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); el.textContent = '$' + v.toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
      $$('.plan__bill', plansEl).forEach(el => el.textContent = yearly ? 'Billed yearly · save 20%' : 'Billed monthly · cancel anytime');
    }));
    // FAQ: only one open
    $$('.faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.faq details').forEach(o => o !== d && (o.open = false)); }));
  });

  /* Shared list filter (products + blog) */
  const listFilter = ({ grid, items, match, chips, search, count, noun, param }) => {
    const qs = new URLSearchParams(location.search);
    let cat = qs.get(param) || 'all', q = '';
    if (![...$$('.filter', chips)].some(f => f.dataset.cat === cat)) cat = 'all';
    const apply = (animate = true) => {
      let n = 0;
      $$(items, grid).forEach(c => {
        const ok = match(c, cat, q);
        c.classList.toggle('is-hidden', !ok);
        if (ok && animate) { c.classList.remove('flip-anim'); void c.offsetWidth; c.classList.add('flip-anim', 'in'); c.style.animationDelay = (n * 50) + 'ms'; }
        if (ok) n++;
      });
      $('.empty', grid).classList.toggle('is-hidden', n > 0);
      count.textContent = `${n} ${noun}${n === 1 ? '' : 's'}`;
      $$('.filter', chips).forEach(f => { f.classList.toggle('on', f.dataset.cat === cat); f.setAttribute('aria-pressed', f.dataset.cat === cat); });
      const u = new URL(location.href); if (cat === 'all') u.searchParams.delete(param); else u.searchParams.set(param, cat); history.replaceState(null, '', u);
    };
    chips.addEventListener('click', e => { const b = e.target.closest('.filter'); if (!b) return; cat = b.dataset.cat; apply(); });
    let tmr; search.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { q = search.value.toLowerCase().trim(); apply(); }, 120); });
    addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); } });
    apply(false);
  };

  /* ================= PRODUCTS ================= */
  if (page === 'products') after(() => {
    const grid = $('#productGrid');
    grid.innerHTML = NB.products.map(NB.productCard).join('') + '<p class="empty is-hidden">No products match. Try another search ✦</p>';
    listFilter({
      grid, items: '.product', chips: $('#productFilters'), search: $('#pSearch'), count: $('#pCount'), noun: 'product', param: 'cat',
      match: (c, cat, q) => { const p = NB.products.find(x => x.id === c.dataset.id); return (cat === 'all' || p.cat === cat) && (p.name + ' ' + p.desc + ' ' + NB.catLabel(p.cat)).toLowerCase().includes(q); }
    });
    const id = new URLSearchParams(location.search).get('id'); if (id) setTimeout(() => NB.openProduct(id), 400);
  });

  /* ================= BLOG ================= */
  if (page === 'blog') after(() => {
    const f = NB.posts.find(p => p.featured) || NB.posts[0], rest = NB.posts.filter(p => p !== f);
    $('#featured').innerHTML = `
      <a href="post.html?p=${f.slug}" class="card post-card featured" data-cursor="Read" data-reveal>
        <div class="post-card__cover">${NB.cover(f, true)}</div>
        <div class="post-card__body"><span class="tag tag--solid">Featured</span>
          <div class="post-card__meta"><b>${f.cat}</b><span>${NB.fmt(f.date)}</span><span>${f.read} min read</span></div>
          <h2 class="featured__title">${f.title}</h2><p>${f.excerpt}</p><span class="btn btn--ghost btn--sm">Read article →</span></div>
      </a>`;
    const grid = $('#postGrid');
    grid.innerHTML = rest.map(NB.postCard).join('') + '<p class="empty is-hidden">Nothing found. Maybe we should write it? 😉</p>';
    const cats = ['all', ...new Set(NB.posts.map(p => p.cat))];
    $('#blogFilters').innerHTML = cats.map(c => `<button class="filter" type="button" data-cat="${c}">${c === 'all' ? 'All' : c}</button>`).join('');
    listFilter({
      grid, items: '.post-card', chips: $('#blogFilters'), search: $('#bSearch'), count: $('#bCount'), noun: 'article', param: 'topic',
      match: (c, cat, q) => { const p = NB.posts.find(x => x.slug === c.dataset.slug); return (cat === 'all' || p.cat === cat) && (p.title + ' ' + p.excerpt + ' ' + p.cat).toLowerCase().includes(q); }
    });
  });

  /* ================= POST ================= */
  if (page === 'post') after(() => {
    const slug = new URLSearchParams(location.search).get('p');
    const idx = Math.max(0, NB.posts.findIndex(x => x.slug === slug)), p = NB.posts[idx];
    document.title = p.title + ' — NiceyBud Blog';
    const md = $('meta[name="description"]'); if (md) md.content = p.excerpt;
    $$('meta[property="og:title"]').forEach(m => m.content = p.title);
    $$('meta[property="og:description"]').forEach(m => m.content = p.excerpt);
    const crumb = $('#pCat'); crumb.innerHTML = `<a href="blog.html?topic=${encodeURIComponent(p.cat)}">${p.cat}</a>`;
    const h = $('#pTitle'); h.textContent = p.title; NB.split(h);
    $('#pMeta').innerHTML = `<div class="author"><span class="av" aria-hidden="true">${p.author.split(' ').map(x => x[0]).join('')}</span><div><b>${p.author}</b><br><span class="muted">NiceyBud Team</span></div></div><span class="meta-item">${I.clock} ${p.read} min read</span><time datetime="${p.date}">${NB.fmt(p.date)}</time>`;
    $('#pCover').innerHTML = NB.cover(p, true);
    $('#prose').innerHTML = NB.postBody(p);
    $('#toc').innerHTML = '<h2 class="toc__h">On this page</h2>' + $$('#prose h2').map(h2 => `<a href="#${h2.id}">${h2.textContent}</a>`).join('');
    const tocLinks = $$('#toc a');
    const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) tocLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
    $$('#prose h2').forEach(x => sio.observe(x));
    const bar = $('.reading-bar'), art = $('#prose');
    NB.onScroll(() => { const r = art.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))})`; });
    $('#copyLink').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href); NB.toast('🔗 Link copied!'); } catch (e) { NB.toast('Copy failed — use your browser\'s share menu'); }
    });
    $('#shareX').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(p.title) + '&url=' + encodeURIComponent(location.href);
    $('#shareIn').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(location.href);
    let claps = 0; const cb = $('#clapBtn'), cn = $('#clapN'), base = 40 + (p.slug.length * 7) % 160;
    cn.textContent = base + ' claps';
    cb.addEventListener('click', () => { claps++; cn.textContent = (base + claps) + ' claps'; const s = document.createElement('span'); s.className = 'burst'; s.setAttribute('aria-hidden', 'true'); s.textContent = '+' + claps; cb.appendChild(s); setTimeout(() => s.remove(), 800); if (claps === 10) NB.confetti(); });
    const prev = NB.posts[idx - 1], next = NB.posts[idx + 1];
    $('#postNav').innerHTML = (prev ? `<a href="post.html?p=${prev.slug}" class="card post-nav__link"><small>← Newer</small><b>${prev.title}</b></a>` : '<span></span>') + (next ? `<a href="post.html?p=${next.slug}" class="card post-nav__link post-nav__link--next"><small>Older →</small><b>${next.title}</b></a>` : '');
    const related = NB.posts.filter(x => x !== p).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 3);
    $('#related').innerHTML = related.map(NB.postCard).join('');
  });

  /* ================= ABOUT ================= */
  if (page === 'about') after(() => {
    const m = $('#manifesto');
    m.setAttribute('aria-label', m.textContent.trim());
    m.innerHTML = m.textContent.trim().split(/\s+/).map(w => `<span class="wd" aria-hidden="true">${w}</span>`).join(' ');
    const wds = $$('.wd', m);
    let lastN = -1;
    const tl = $('.timeline'), fill = $('.timeline__fill');
    NB.onScroll(() => {
      const r = m.getBoundingClientRect();
      if (r.bottom > -200 && r.top < innerHeight + 200) {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .25)));
        const n = Math.floor(p * wds.length);
        if (n !== lastN) { wds.forEach((w, i) => w.classList.toggle('lit', i < n)); lastN = n; }
      }
      const t = tl.getBoundingClientRect();
      if (t.bottom > 0 && t.top < innerHeight) fill.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * .6 - t.top) / t.height))})`;
    });
    marquee($('#mq1'), ['Curious', 'Kind', 'Relentless', 'Playful', 'Honest', 'Future-proof']);
  });

  /* ================= CONTACT ================= */
  if (page === 'contact') after(() => {
    const form = $('#contactForm'), range = $('#budget'), out = $('#budgetOut');
    const upd = () => { const v = +range.value; out.textContent = v >= 50000 ? '$50k+' : '$' + (v / 1000).toFixed(v < 10000 ? 1 : 0).replace('.0', '') + 'k'; range.style.setProperty('--p', ((v - range.min) / (range.max - range.min) * 100) + '%'); range.setAttribute('aria-valuetext', out.textContent); };
    range.addEventListener('input', upd); upd();
    const params = new URLSearchParams(location.search), sv = params.get('service'), pl = params.get('plan'), pr = NB.products.find(x => x.id === params.get('product'));
    if (sv) { const cb = $(`input[name="interest"][value="${CSS.escape(sv)}"]`); if (cb) cb.checked = true; }
    const msg = $('#msg');
    if (pl && /^[\w ]{1,20}$/.test(pl)) msg.value = `Hi NiceyBud! I'm interested in the ${pl} plan. `;
    if (pr) msg.value = `Hi NiceyBud! I have a question about ${pr.name}: `;
    const validate = el => { const bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value.trim())); const f = el.closest('.field'); f.classList.toggle('err', bad); el.setAttribute('aria-invalid', bad); return !bad; };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = $$('[required]', form).filter(el => !validate(el));
      if (bad.length) { NB.toast('Please fill the highlighted fields ✦'); bad[0].focus(); return; }
      if ($('#website', form).value) return; // honeypot
      const data = new FormData(form);
      const interests = data.getAll('interest').join(', ') || '—';
      const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nCompany: ${data.get('company') || '—'}\nInterests: ${interests}\nBudget: ${out.textContent}\n\n${data.get('message')}`;
      $('#mailFallback').href = `mailto:support@niceybud.com?subject=${encodeURIComponent('New project — ' + data.get('name'))}&body=${encodeURIComponent(body)}`;
      const endpoint = form.dataset.endpoint; let sent = false;
      const btn = $('button[type="submit"]', form);
      if (endpoint) {
        btn.disabled = true; btn.classList.add('is-busy');
        try { const r = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } }); sent = r.ok; } catch (er) { sent = false; }
        btn.disabled = false; btn.classList.remove('is-busy');
      }
      $('#successText').textContent = sent ? 'Thanks — your message is in our inbox. We reply within one business day.' : 'Almost there! Tap below to send it from your email app — everything is pre-filled.';
      form.hidden = true; const ok = $('.form-success'); ok.classList.add('show'); ok.focus(); NB.confetti();
    });
    $$('.field input, .field textarea', form).forEach(el => { el.addEventListener('input', () => { if (el.closest('.field').classList.contains('err')) validate(el); }); el.addEventListener('blur', () => { if (el.required && el.value) validate(el); }); });
    $$('[data-copy]').forEach(b => b.addEventListener('click', async e => {
      e.preventDefault();
      try { await navigator.clipboard.writeText(b.dataset.copy); NB.toast('📋 Copied ' + b.dataset.copy); } catch (er) { NB.toast(b.dataset.copy); }
    }));
  });

  /* ================= FLOSINC (products/flosinc/…) ================= */
  if (page && /^(flosinc|finie)/.test(page)) after(() => {
    // Light up the connected flow step by step while it's on screen
    const flow = $('.flo-flow');
    if (flow) {
      const steps = $$('li', flow); let i = 0, t = 0;
      const tick = () => { steps.forEach((s, k) => s.classList.toggle('on', k === i)); i = (i + 1) % steps.length; };
      if (reduce) steps.forEach(s => s.classList.add('on'));
      else new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) { tick(); t = setInterval(tick, 1100); } }).observe(flow);
    }
    // Screenshot tour tabs (Finie): swap the framed screenshot
    const tabs = $$('.fin-tab'), shot = $('#tourShot'), bar = $('#tourUrl');
    tabs.forEach(t => t.addEventListener('click', () => {
      if (t.getAttribute('aria-selected') === 'true') return;
      tabs.forEach(x => x.setAttribute('aria-selected', x === t));
      shot.classList.add('is-swapping');
      const img = new Image(); img.src = NB.root + t.dataset.src + '-1280.webp';
      const swap = () => { shot.srcset = `${NB.root}${t.dataset.src}-720.webp 720w, ${NB.root}${t.dataset.src}-1280.webp 1280w`; shot.src = img.src; shot.alt = t.dataset.alt; bar.textContent = t.dataset.url; shot.classList.remove('is-swapping'); };
      img.decode().then(swap, swap);
    }));
    $$('[data-copy-text]').forEach(b => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copyText); NB.toast('📋 Copied ' + (b.dataset.copyLabel || 'text')); } catch (er) { NB.toast('Copy failed — select the text manually'); }
    }));
  });

  /* Pause marquees / tickers while off-screen (saves CPU & battery) */
  const pio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting)));
  $$('.marquee, .testi-wrap, .core, .page-hero__deco, .flo-show').forEach(el => pio.observe(el));
})();
