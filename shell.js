/* Saba's to do list: app shell. Landscapes, navigation, the Home dashboard and Notes.
   Builds on the task engine in app.js through window.Saba. */
(() => {
  'use strict';
  const S = window.Saba;
  if (!S) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const { esc, ICON } = S;
  const st = () => S.state;
  const set = () => S.state.settings;
  const NAME = 'Saba';

  /* ======================= Landscapes ======================= */
  const SCENES = [
    { id: 'auto', name: 'Match my device', desc: 'Lavender Valley by day, Quiet Dusk at night' },
    { id: 'lavender', name: 'Lavender Valley', desc: 'Rolling hills and lavender fields' },
    { id: 'golden', name: 'Golden Hour', desc: 'Warm sun on golden grass' },
    { id: 'pastel', name: 'Pastel Paradise', desc: 'Pink clouds and colourful meadows' },
    { id: 'meadow', name: 'Morning Meadow', desc: 'Fresh greens in soft morning light' },
    { id: 'dusk', name: 'Quiet Dusk', desc: 'Muted purples and twilight hills' },
    { id: 'canvas', name: 'Soft Canvas', desc: 'Cream paper and gentle shapes' },
  ];
  // Swatch colours only (the real scene colours live in styles.css).
  const SWATCH = {
    lavender: ['#BFDDF2', '#F3F1E9', '#A3CD76', '#6FAA4A', '#B9A6E8'],
    golden: ['#F4CF9A', '#FFF1D8', '#DCC57E', '#A89A4C', '#F2C14E'],
    pastel: ['#8FC3EE', '#E6F1FB', '#B8E08E', '#7CC25E', '#F4A9C0'],
    meadow: ['#D7ECF2', '#F6F8EC', '#C5E3A8', '#86C163', '#FFFFFF'],
    dusk: ['#2E3150', '#8C7C9E', '#3F5E43', '#263D2A', '#8A7CC4'],
    canvas: ['#F4EEE3', '#F4EEE3', '#C9C2EE', '#F3D7C2', '#D5E3C8'],
  };
  const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = () => { const sc = set().scene || 'auto'; return sc === 'auto' ? (dark() ? 'dusk' : 'lavender') : sc; };
  function applyScene() {
    const sc = resolved();
    root.dataset.scene = sc;
    root.dataset.theme = sc === 'dusk' ? 'dark' : 'light';
    const meta = $('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', SWATCH[sc][0]);
    renderThemePicker();
  }

  // Seeded random so the meadow looks the same on every visit.
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function flowers(patches, scale = 1) {
    let out = '';
    for (const [cx, cy, rx, ry] of patches) {
      const n = Math.round(rx * ry / 8);
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
        const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r * 0.9;
        const k = rnd(), c = k < .5 ? 'f1' : k < .82 ? 'f2' : 'f3';
        out += `<circle class="${c}" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${((1.3 + rnd() * 1.9) * scale).toFixed(1)}"/>`;
      }
    }
    return out;
  }
  function cloud(x, y, s) {
    const puffs = [[0, 0, 60], [-62, 18, 44], [64, 16, 48], [-24, -26, 44], [30, -30, 50], [-100, 34, 30], [104, 34, 32]];
    return `<g transform="translate(${x} ${y}) scale(${s})">${puffs.map(([dx, dy, r]) => `<circle cx="${dx}" cy="${dy}" r="${r}"/>`).join('')}<ellipse class="cloud-hi" cx="10" cy="-30" rx="58" ry="22"/></g>`;
  }
  function buildScene() {
    const el = $('#scene');
    if (!el) return;
    seed = 7;
    const stars = Array.from({ length: 18 }, () => `<circle cx="${(40 + rnd() * 1360).toFixed(0)}" cy="${(30 + rnd() * 360).toFixed(0)}" r="${(0.9 + rnd() * 1.2).toFixed(1)}"/>`).join('');
    const H = [
      'M0 560 C 140 500 260 470 380 500 S 600 560 720 520 S 960 440 1100 470 S 1340 520 1440 490 V1200 H0Z',
      'M0 620 C 120 560 230 540 330 575 S 520 650 640 600 S 820 520 950 560 S 1180 650 1300 600 S 1410 560 1440 570 V1200 H0Z',
      'M0 690 C 90 640 200 620 300 650 S 470 730 600 690 S 800 610 930 650 S 1120 740 1260 690 S 1400 640 1440 650 V1200 H0Z',
      'M0 770 C 120 720 260 700 380 735 S 560 810 700 770 S 900 700 1040 735 S 1260 815 1440 760 V1200 H0Z',
      'M0 840 C 160 800 320 790 470 815 S 760 870 940 830 S 1240 790 1440 820 V1200 H0Z',
    ];
    const F = [
      [],
      [[300, 600, 60, 9], [985, 586, 70, 10], [1290, 612, 50, 8]],
      [[140, 690, 80, 12], [760, 654, 95, 13], [1180, 712, 110, 14]],
      [[520, 772, 120, 12], [1300, 784, 90, 11], [90, 760, 60, 10]],
      [[220, 862, 210, 22], [1060, 852, 170, 18]],
    ];
    el.innerHTML = `<div class="sky"></div>
      <svg class="scene-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="sunG"><stop offset="0" class="sun-a"/><stop offset="1" class="sun-b"/></radialGradient>
          ${H.map((_, i) => `<linearGradient id="hg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="h${i}a"/><stop offset="1" class="h${i}b"/></linearGradient>`).join('')}
          <filter id="cloudBlur" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
          <filter id="blobBlur"><feGaussianBlur stdDeviation="1"/></filter>
        </defs>
        <g class="stars">${stars}</g>
        <circle class="sun" cx="1160" cy="190" r="300" fill="url(#sunG)"/>
        <g class="blobs">
          <path class="b1" d="M-60 120 C 120 40 260 160 220 300 S 40 480 -60 420Z"/>
          <path class="b2" d="M1500 80 C 1300 40 1120 150 1180 300 S 1400 420 1500 360Z"/>
          <path class="b3" d="M980 1000 C 940 800 1100 700 1260 760 S 1520 900 1500 1000Z"/>
          <path class="b1" d="M200 1000 C 260 860 420 820 520 900 S 600 1000 560 1000Z"/>
        </g>
        <g class="clouds" filter="url(#cloudBlur)">
          <g class="drift d1">${cloud(1180, 300, 1.25)}</g>
          <g class="drift d2">${cloud(300, 200, .7)}</g>
          <g class="drift d3">${cloud(640, 120, .45)}</g>
        </g>
        ${H.map((d, i) => `<g class="layer" data-depth="${i}"><path class="hill" fill="url(#hg${i})" d="${d}"/><g class="flowers">${flowers(F[i], 0.8 + i * 0.18)}</g></g>`).join('')}
        <rect class="fog" x="0" y="430" width="1440" height="260"/>
      </svg>
      <div class="scene-grain"></div>`;
    requestAnimationFrame(() => el.classList.add('ready'));
  }

  // The landscape grows more vivid as today's tasks get done.
  function updateVivid() {
    const s = S.todayStats();
    const p = !set().gamify ? 0.75 : s.total ? s.done / s.total : 0.55;
    root.style.setProperty('--p', p.toFixed(3));
  }

  // Gentle parallax: nearer hills move a little more.
  let px = 0.5, py = 0, raf = 0;
  function parallax() {
    raf = 0;
    const calm = S.reduceMotion() || set().motion === false;
    $$('#scene .layer').forEach(l => {
      const d = +l.dataset.depth;
      l.style.transform = calm ? '' : `translate(${((px - 0.5) * d * 7).toFixed(1)}px, ${(-Math.min(py, 600) * d * 0.018).toFixed(1)}px)`;
    });
  }
  const queueParallax = () => { if (!raf) raf = requestAnimationFrame(parallax); };

  /* ======================= Theme picker ======================= */
  function swatchSVG(id) {
    if (id === 'auto') return `<svg viewBox="0 0 60 40" aria-hidden="true"><defs><clipPath id="half"><rect width="30" height="40"/></clipPath></defs>${miniScene('dusk')}<g clip-path="url(#half)">${miniScene('lavender')}</g></svg>`;
    return `<svg viewBox="0 0 60 40" aria-hidden="true">${miniScene(id)}</svg>`;
  }
  function miniScene(id) {
    const [s1, s2, h1, h2, f] = SWATCH[id];
    if (id === 'canvas') return `<rect width="60" height="40" fill="${s1}"/><path d="M-4 10 C 10 0 22 10 18 22 S 0 34 -4 30Z" fill="${h1}"/><path d="M64 26 C 50 22 40 32 46 42 L 64 42Z" fill="${h2}"/><circle cx="44" cy="12" r="6" fill="${f}"/>`;
    return `<rect width="60" height="40" fill="${s1}"/><rect y="14" width="60" height="12" fill="${s2}" opacity=".7"/><path d="M0 26 C 12 18 22 20 30 24 S 48 18 60 22 V40 H0Z" fill="${h1}"/><path d="M0 33 C 14 28 28 30 38 33 S 52 30 60 31 V40 H0Z" fill="${h2}"/><circle cx="12" cy="34" r="1.6" fill="${f}"/><circle cx="16" cy="35" r="1.4" fill="${f}"/><circle cx="44" cy="36" r="1.6" fill="${f}"/>`;
  }
  function renderThemePicker() {
    const g = $('#themeGrid');
    if (!g) return;
    const cur = set().scene || 'auto';
    if (g.firstChild) {
      $$('.theme-opt', g).forEach(o => { const on = o.dataset.scene === cur; o.setAttribute('aria-checked', on); o.tabIndex = on ? 0 : -1; });
      return;
    }
    g.innerHTML = SCENES.map(s => `<button type="button" role="radio" class="theme-opt" data-scene="${s.id}" aria-checked="${cur === s.id}" tabindex="${cur === s.id ? 0 : -1}">
      ${swatchSVG(s.id)}<span class="t-name">${s.name}</span><span class="t-desc">${s.desc}</span></button>`).join('') +
      `<div class="theme-switches">
        <label class="switch"><input type="checkbox" id="optGamify" ${set().gamify !== false ? 'checked' : ''}><span>Bloom progress<small>The landscape brightens as you finish today’s tasks.</small></span></label>
        <label class="switch"><input type="checkbox" id="optMotion" ${set().motion !== false ? 'checked' : ''}><span>Gentle motion<small>Drifting clouds and soft parallax.</small></span></label>
      </div>`;
  }
  function openTheme(open) {
    const pop = $('#themePop'), btn = $('#themeBtn');
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) { const c = $('.theme-opt[aria-checked="true"]', pop) || $('.theme-opt', pop); c && c.focus(); }
  }
  function pickScene(id) {
    set().scene = id;
    S.save();
    applyScene();
    const opt = $(`.theme-opt[data-scene="${id}"]`);
    if (opt) opt.focus();
    S.announce(`${SCENES.find(s => s.id === id).name} theme.`);
  }

  /* ======================= Router ======================= */
  let route = { page: 'home', id: null };
  const parseHash = () => {
    const m = location.hash.match(/^#\/(home|tasks|notes)(?:\/([\w-]+))?/);
    return m ? { page: m[1], id: m[2] || null } : { page: 'home', id: null };
  };
  let firstRoute = true;
  function onRoute() {
    const prev = route;
    route = parseHash();
    if (prev.page === 'notes' && prev.id && prev.id !== route.id) leaveNote(prev.id);
    if (route.page === 'notes' && route.id && !st().notes.find(n => n.id === route.id)) { location.replace('#/notes'); return; }
    if (route.page === 'tasks') { location.replace('#/home'); return; }
    root.dataset.route = route.page;
    root.classList.toggle('in-editor', route.page === 'notes' && !!route.id);
    if (!(route.page === 'notes' && route.id)) root.classList.remove('focus-mode');
    $$('.page').forEach(p => { const on = p.dataset.page === route.page; p.hidden = !on; if (on && !firstRoute) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); } });
    $$('#nav a').forEach(a => { if (a.dataset.route === route.page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (route.page === 'home') renderHome();
    else if (route.page === 'notes') { if (route.id) renderEditor(route.id); else renderLibrary(); }
    else S.renderAll();
    document.title = route.page === 'notes' ? 'Notes · Saba’s to do list' : route.page === 'tasks' ? document.title : 'Saba’s to do list';
    if (!firstRoute && !(route.page === 'notes' && route.id)) {
      const h = $(`.page[data-page="${route.page}"] h1`);
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    firstRoute = false;
  }

  /* ======================= Shared bits ======================= */
  const projDot = id => `<i class="pdot" style="--pc:${S.PROJ[id].color}" title="${esc(S.PROJ[id].label)}"></i>`;
  const ago = ts => {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} hr ago`;
    const d = new Date(ts), k = S.keyOf(d);
    if (k === S.keyOf(S.addDays(S.today(), -1))) return 'yesterday';
    return S.shortDate(k);
  };
  const TYPE = {
    note: { label: 'Note', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h9l4 4v13H6z"/><path d="M15 3.5v4h4M9 12h7M9 16h5"/></svg>' },
    checklist: { label: 'Checklist', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="7" r="2.5"/><path d="M5.4 7l.8.8 1.6-1.6"/><circle cx="6.5" cy="16.5" r="2.5"/><path d="M11.5 7h8.5M11.5 16.5h8.5"/></svg>' },
    journal: { label: 'Journal', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4.5h11a2 2 0 0 1 2 2v13h-11a2 2 0 0 1-2-2z"/><path d="M5.5 17.5a2 2 0 0 1 2-2h11M9 4.5v11"/></svg>' },
  };
  const MOODS = [
    { label: 'Heavy', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14.5a4 4 0 0 1 .6-8 5 5 0 0 1 9.6 1.5 3.3 3.3 0 0 1-.7 6.5z"/><path d="M8.5 17.5l-1 2M12.5 17.5l-1 2M16.5 17.5l-1 2"/></svg>' },
    { label: 'Low', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17.5a4.5 4.5 0 0 1 .6-9 5.5 5.5 0 0 1 10.5 1.6 3.7 3.7 0 0 1-.6 7.4z"/></svg>' },
    { label: 'Okay', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="3.5"/><path d="M9 2.5v1.2M3.5 9H2.3M4.6 4.6l.9.9M13.4 4.6l-.9.9"/><path d="M9.5 19.5a3.5 3.5 0 0 1 .4-7 4.5 4.5 0 0 1 8.6 1.3 2.9 2.9 0 0 1-.5 5.7z"/></svg>' },
    { label: 'Good', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>' },
    { label: 'Glowing', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg>' },
  ];
  function coverSVG(pattern, seedKey) {
    let h = 0; for (const c of String(seedKey)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const r = n => { h = (h * 1103515245 + 12345) >>> 0; return (h % 1000) / 1000 * n; };
    let body = '';
    if (pattern === 0) body = `<path class="cv-a" d="M-20 ${40 + r(30)} C 60 ${-10 + r(20)} 140 ${60 + r(20)} 210 ${20 + r(30)} S 330 ${-20 + r(20)} 420 ${30 + r(20)} V-20 H-20Z"/><path class="cv-b" d="M${240 + r(60)} 130 C ${260 + r(40)} 70 ${340 + r(30)} 60 ${380 + r(20)} 90 S 430 130 420 140Z"/>`;
    else if (pattern === 1) body = [0, 1, 2, 3].map(i => `<path class="${i % 2 ? 'cv-b' : 'cv-a'}" d="M-20 ${130 - i * 26} C 70 ${100 - i * 26 - r(16)} 150 ${120 - i * 22} 230 ${104 - i * 26} S 360 ${88 - i * 24} 420 ${100 - i * 26} V140 H-20Z" opacity="${0.55 + i * 0.12}"/>`).join('');
    else if (pattern === 2) { for (let i = 0; i < 22; i++) { const x = r(400), y = 10 + r(110), s = 3 + r(4); body += `<g class="${i % 3 ? 'cv-a' : 'cv-b'}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${[0, 72, 144, 216, 288].map(a => `<circle r="${s.toFixed(1)}" cx="0" cy="${(-s).toFixed(1)}" transform="rotate(${a})"/>`).join('')}</g>`; } }
    else body = [80, 60, 40, 22].map((rr, i) => `<circle class="${i % 2 ? 'cv-b' : 'cv-a'}" cx="${330 + r(40)}" cy="${120}" r="${rr * 1.6}"/>`).join('') + `<path class="cv-b" d="M-20 140 C 60 100 120 96 200 120 V140Z"/>`;
    return `<svg class="cover-art" viewBox="0 0 400 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  }
  const textOf = html => { const t = document.createElement('template'); t.innerHTML = html; t.content.querySelectorAll('li,p,div,h2,h3,br').forEach(n => n.append(' ')); return t.content.textContent.replace(/\s+/g, ' ').trim(); };
  const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'H2', 'H3', 'UL', 'OL', 'LI', 'P', 'DIV', 'BR', 'BLOCKQUOTE', 'SPAN']);
  const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'svg', 'MATH', 'LINK', 'META', 'IMG', 'VIDEO', 'AUDIO', 'FORM', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);
  function sanitize(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    const walk = node => {
      [...node.childNodes].forEach(c => {
        if (c.nodeType === 8) { c.remove(); return; }
        if (c.nodeType !== 1) return;
        if (DROP.has(c.tagName) || DROP.has(c.tagName.toUpperCase())) { c.remove(); return; }
        walk(c);
        if (!ALLOWED.has(c.tagName)) { c.replaceWith(...c.childNodes); return; }
        [...c.attributes].forEach(a => c.removeAttribute(a.name));
      });
    };
    walk(t.content);
    return t.innerHTML;
  }
  const noteTitle = n => n.title.trim() || (n.type === 'checklist' ? (n.items.find(i => i.text.trim()) || {}).text || 'Untitled checklist' : textOf(n.html).slice(0, 48) || (n.type === 'journal' ? 'Journal entry' : 'Untitled note'));
  const noteSnippet = n => n.type === 'checklist' ? '' : textOf(n.html).slice(0, 180);
  const journalTitle = () => { const d = S.today(); return `${S.DAYS[d.getDay()]}, ${d.getDate()} ${S.MONTHS[d.getMonth()]}`; };

  /* ======================= Home ======================= */
  let homeBuilt = false;
  function buildHome() {
    const el = $('#page-home');
    el.innerHTML = `
      <header class="hero">
        <p class="hero-date" id="hDate"></p>
        <h1 class="hero-greet" id="hGreet"></h1>
        <p class="hero-sub" id="hSub"></p>
        <div class="quick" role="group" aria-label="Quick actions">
          <button type="button" class="q-btn" data-q="task"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New task</button>
          <button type="button" class="q-btn" data-q="note">${TYPE.note.icon}New note</button>
          <button type="button" class="q-btn" data-q="checklist">${TYPE.checklist.icon}Checklist</button>
          <button type="button" class="q-btn" data-q="journal">${TYPE.journal.icon}Today’s journal</button>
        </div>
      </header>
      <div class="bento">
        <section class="card b-today" aria-labelledby="hTodayTitle">
          <div class="card-head"><h2 id="hTodayTitle">Tasks</h2><span class="h-sub" id="hTaskSub"></span></div>
          <div class="seg h-views" role="tablist" aria-label="Task views" id="hViews">
            ${HVIEWS.map(([v, l]) => `<button type="button" role="tab" id="hv-${v}" data-hview="${v}" aria-controls="hToday">${l} <span class="count"></span></button>`).join('')}
          </div>
          <div class="projects h-projects" id="hProjects" role="group" aria-label="Filter by project"></div>
          <form class="h-add" id="hAdd" autocomplete="off">
            <label class="sr-only" for="hAddInput">Add a task</label>
            <span class="ring" aria-hidden="true"></span>
            <input id="hAddInput" type="text" maxlength="500" placeholder="Add something for today…" enterkeyhint="done" aria-describedby="hAddHint">
            <label class="sr-only" for="hAddProj">Project</label>
            <select id="hAddProj" class="proj-select mini">${S.PROJECTS.map(p => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</select>
            <span class="sr-only" id="hAddHint">Words like tomorrow, fri or dec 3 set the date, ! stars it, and #atmx, #ksa, #egypt, #credit or #others pick the project.</span>
          </form>
          <div id="hToday" role="tabpanel"></div>
        </section>
        <section class="card b-bloom" aria-labelledby="hBloomTitle"><div id="hBloom"></div></section>
        <section class="card b-next" aria-labelledby="hNextTitle">
          <div class="card-head"><h2 id="hNextTitle">Up next</h2></div>
          <div id="hNext"></div>
        </section>
      </div>`;
    homeBuilt = true;
    // Stickers and the year grid used to live on the Tasks page: bring them here.
    const paperStk = $('#stk-paper'); if (paperStk) $('.b-today').prepend(paperStk);
    const year = $('#bloomCard'); if (year) { year.classList.add('card', 'b-year'); $('.bento').appendChild(year); }
    const sel = $('#hAddProj');
    sel.value = set().lastProject; sel.dataset.proj = sel.value;
  }
  const HVIEWS = [['today', 'Today'], ['upcoming', 'Upcoming'], ['someday', 'Someday'], ['done', 'Done']];
  let hView = 'today', homeEditJust = false, dragId = null;
  function homeTaskHTML(t, { showDate = false, drag = false, doneMeta = false } = {}) {
    const editing = homeEdit === t.id;
    const meta = [
      t.due && t.due < S.todayKey() && !t.done ? `<span class="late">From ${S.relLabel(t.due).toLowerCase() === 'yesterday' ? 'yesterday' : S.shortDate(t.due)}</span>` : '',
      showDate && t.due ? `<span>${S.relLabel(t.due)}</span>` : '',
      doneMeta ? `<span>${esc(S.PROJ[t.project].label)}</span>` : '',
      t.remind && !t.done ? `<span class="remind">${ICON.bell}${S.fmtTime(t.remind)}</span>` : '',
      t.priority ? `<span class="prio p${t.priority}">${S.PRIO[t.priority]}</span>` : '',
    ].join('');
    const label = esc(t.text);
    const tools = `<div class="h-tools" role="group" aria-label="Task options">
        <label class="tool-date">${ICON.cal}<span class="sr-only">Date</span><input type="date" data-f="date" value="${t.due || ''}" aria-label="Date"></label>
        ${t.due ? '<button type="button" class="tool-btn" data-f="nodate">Someday</button>' : ''}
        <select class="proj-select" data-f="proj" data-proj="${t.project}" aria-label="Project">${S.PROJECTS.map(p => `<option value="${p.id}" ${p.id === t.project ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select>
        <select class="prio-select" data-f="prio" data-p="${t.priority}" aria-label="Priority">${S.PRIO.map((p, i) => `<option value="${i}" ${i === t.priority ? 'selected' : ''}>${i ? p + ' priority' : 'No priority'}</option>`).join('')}</select>
        <label class="tool-date tool-time">${ICON.bell}<span class="sr-only">Reminder</span><input type="time" data-f="remind" value="${t.remind || ''}" aria-label="Reminder time"></label>
        <button type="button" class="tool-btn danger" data-f="delete">Delete</button>
        <button type="button" class="tool-btn primary" data-f="save">Done</button>
      </div>`;
    return `<li class="h-task${t.done ? ' done' : ''}${t.starred ? ' starred' : ''}${editing ? ' editing' : ''}" data-id="${t.id}"${drag && !editing ? ' draggable="true"' : ''}>
      <label class="check"><input type="checkbox" data-f="check" ${t.done ? 'checked' : ''} aria-label="${label}">${ICON.box}</label>
      <div class="h-body">${editing
        ? `<input class="h-edit" data-f="text" type="text" maxlength="500" value="${label}" aria-label="Edit task">${tools}`
        : `<button type="button" class="h-text" data-act="edit" data-f="textbtn" aria-label="Edit: ${label}"><span class="s">${label}</span></button>`}
        ${meta && !editing ? `<span class="h-meta">${meta}</span>` : ''}</div>
      <div class="h-side">${editing ? '' : `<button type="button" class="h-star" data-f="star" aria-pressed="${t.starred}" aria-label="Star ${label}" title="Star">${ICON.star}</button>`}${projDot(t.project)}</div>
    </li>`;
  }
  let homeEdit = null;
  function flowerSVG(p, big = true) {
    // Five petals unfold one by one as the day fills in.
    const petals = [0, 72, 144, 216, 288].map((a, i) => {
      const k = Math.max(0, Math.min(1, p * 5 - i));
      return `<g transform="rotate(${a} 60 60)"><ellipse class="petal" cx="60" cy="33" rx="15" ry="24" style="transform:scale(${(0.4 + k * 0.6).toFixed(2)});opacity:${(0.45 + k * 0.55).toFixed(2)}"/></g>`;
    }).join('');
    return `<svg class="bloom-flower${big ? '' : ' small'}" viewBox="0 0 120 150" aria-hidden="true">
      <path class="stem" d="M60 80 C 60 105 58 125 60 148"/>
      <path class="leaf" d="M60 122 C 44 110 34 114 30 120 C 40 128 52 128 60 122Z"/>
      <path class="leaf" d="M60 110 C 76 98 86 102 90 108 C 80 116 68 116 60 110Z"/>
      ${petals}<circle class="core" cx="60" cy="60" r="${(9 + p * 4).toFixed(1)}"/></svg>`;
  }
  function renderHome() {
    if (!homeBuilt) buildHome();
    const tk = S.todayKey(), d = S.today(), h = new Date().getHours();
    const s = S.todayStats();
    const left = s.total - s.done;
    $('#hDate').textContent = `${S.DAYS[d.getDay()]}, ${d.getDate()} ${S.MONTHS[d.getMonth()]}`;
    $('#hGreet').textContent = `${h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Good night'}, ${NAME}.`;
    $('#hSub').textContent = !s.total ? 'Nothing planned yet. A clear sky to start with.'
      : !left ? 'Everything’s done. Your valley is in full bloom.'
      : `${left} ${left === 1 ? 'thing' : 'things'} left for today${s.done ? `, ${s.done} done` : ''}. One small step at a time.`;

    renderHomeTasks();

    // Bloom progress
    const { cur, best } = S.streaks();
    const p = s.total ? s.done / s.total : 0;
    const week = Array.from({ length: 7 }, (_, i) => S.addDays(d, i - 6)).map(x => {
      const k = S.keyOf(x), e = st().history[k], b = S.isBloomed(e);
      return `<li class="${b ? 'b' : e && e.total ? 'part' : ''}${k === tk ? ' now' : ''}"><span class="wk-glyph">${b ? S.glyphSVG(k) : '<i></i>'}</span><span class="wk-day">${S.DAY3[x.getDay()][0]}</span><span class="sr-only">${S.DAYS[x.getDay()]}: ${b ? 'bloomed' : e && e.total ? `${e.done} of ${e.total}` : 'no tasks'}</span></li>`;
    }).join('');
    const gam = set().gamify !== false;
    $('#hBloom').innerHTML = `
      <div class="card-head"><h2 id="hBloomTitle">Today’s bloom</h2><span class="pct">${s.total ? Math.round(p * 100) + '%' : ''}</span></div>
      <div class="bloom-main">
        ${gam ? flowerSVG(p) : `<svg class="ring-prog" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="48" class="rp-track"/><circle cx="60" cy="60" r="48" class="rp-fill" style="stroke-dasharray:${(p * 301.6).toFixed(1)} 302"/></svg>`}
        <div class="bloom-text">
          <p class="big-num">${s.done}<span> of ${s.total}</span></p>
          <p class="muted">${!s.total ? 'Add a task to plant today’s flower.' : p >= 1 ? 'In full bloom. Beautifully done.' : p >= .5 ? 'Opening up nicely.' : 'A bud, ready to open.'}</p>
          <div class="progress" role="progressbar" aria-label="Today’s progress" aria-valuemin="0" aria-valuemax="${s.total}" aria-valuenow="${s.done}"><i style="width:${(p * 100).toFixed(0)}%"></i></div>
        </div>
      </div>
      <ul class="week" aria-label="Last 7 days">${week}</ul>
      <dl class="mini-stats"><div><dt>Streak</dt><dd>${cur}<small> ${cur === 1 ? 'day' : 'days'}</small></dd></div><div><dt>Best</dt><dd>${best}</dd></div><div><dt>This year</dt><dd>${Object.entries(st().history).filter(([k, e]) => k.startsWith(String(d.getFullYear())) && S.isBloomed(e)).length}<small> blooms</small></dd></div></dl>`;

    // Up next: today's reminders, then upcoming dates
    const nowHM = `${S.pad(new Date().getHours())}:${S.pad(new Date().getMinutes())}`;
    const rem = st().tasks.filter(t => !t.done && t.due === tk && t.remind).sort((a, b) => a.remind < b.remind ? -1 : 1);
    const up = st().tasks.filter(t => !t.done && t.due && t.due > tk).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : a.order - b.order).slice(0, 6);
    let nx = '';
    if (rem.length) nx += `<h3 class="tl-head">Reminders today</h3><ul class="timeline">${rem.map(t => `<li class="${t.remind <= nowHM ? 'past' : ''}"><span class="tl-time">${S.fmtTime(t.remind)}</span><span class="tl-text">${esc(t.text)}</span>${projDot(t.project)}</li>`).join('')}</ul>`;
    if (up.length) {
      let last = '';
      nx += `<ul class="timeline">${up.map(t => { const lab = S.relLabel(t.due); const head = lab !== last ? `<li class="tl-date">${lab === S.shortDate(t.due) ? lab : `${lab} · ${S.shortDate(t.due)}`}</li>` : ''; last = lab; return `${head}<li><span class="tl-time">${t.remind ? S.fmtTime(t.remind) : ''}</span><span class="tl-text">${esc(t.text)}${t.priority ? ` <span class="prio p${t.priority}">${S.PRIO[t.priority]}</span>` : ''}</span>${projDot(t.project)}</li>`; }).join('')}</ul>`;
    }
    $('#hNext').innerHTML = nx || '<p class="soft-empty">Nothing on the horizon. Enjoy the quiet.<br><span>Add a date like “fri” or “dec 12” to plan ahead.</span></p>';

  }

  const hFilt = () => set().projectFilter || 'all';
  const hVisible = t => hFilt() === 'all' || t.project === hFilt();
  function hInView(v, t) {
    const tk = S.todayKey();
    if (v === 'today') return !t.done && t.due && t.due <= tk;
    if (v === 'upcoming') return !t.done && t.due && t.due > tk;
    if (v === 'someday') return !t.done && !t.due;
    return t.done;
  }
  function renderHomeTasks() {
    const tk = S.todayKey();
    const all = st().tasks;
    // View tabs + counts
    $$('#hViews [data-hview]').forEach(b => {
      const v = b.dataset.hview, on = v === hView;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      b.querySelector('.count').textContent = all.filter(t => hInView(v, t) && hVisible(t)).length || '';
    });
    // Project chips
    const pending = id => all.filter(t => !t.done && (id === 'all' || t.project === id)).length;
    $('#hProjects').innerHTML = [{ id: 'all', label: 'All projects' }, ...S.PROJECTS].map(p =>
      `<button type="button" class="proj-chip" data-hfilter="${p.id}" aria-pressed="${hFilt() === p.id}"${p.id !== 'all' ? ` style="--pc:${p.color}"` : ''}>${p.id !== 'all' ? '<i aria-hidden="true"></i>' : ''}${esc(p.label)}<span class="pc-count">${pending(p.id) || ''}</span></button>`).join('');
    // Add bar follows the view and filter
    $('#hAdd').hidden = hView === 'done';
    $('#hAddInput').placeholder = { today: 'Add something for today…', upcoming: 'Add for tomorrow, or type a day like “fri”…', someday: 'Add an idea for someday…', done: '' }[hView];
    const sel = $('#hAddProj');
    if (hFilt() !== 'all') sel.value = hFilt(); else if (!sel.dataset.touched) sel.value = set().lastProject;
    sel.dataset.proj = sel.value;
    const s = S.todayStats();
    $('#hTaskSub').textContent = hView === 'today' && s.total ? `${s.done} of ${s.total} done` : '';

    const list = (tasks, o) => `<ul class="h-list" data-list="${hView}">${tasks.map(t => homeTaskHTML(t, o)).join('')}</ul>`;
    const empty = (title, sub, p = 0.2) => `<div class="h-empty">${flowerSVG(p, false)}<p><strong>${title}</strong><span>${sub}</span></p></div>`;
    const proj = hFilt() === 'all' ? '' : ` in ${S.PROJ[hFilt()].label}`;
    let html = '';
    if (hView === 'today') {
      const open = all.filter(t => hInView('today', t) && hVisible(t)).sort((a, b) => (b.due < tk) - (a.due < tk) || a.order - b.order);
      const doneT = all.filter(t => t.done && S.doneDay(t) === tk && hVisible(t)).sort((a, b) => b.doneAt - a.doneAt);
      html = open.length ? list(open, { drag: true })
        : doneT.length ? empty('All done for today.', 'Take the win. Tomorrow can wait.', 1) : empty(`Nothing for today${proj}.`, 'Add the first thing above, or enjoy the calm.');
      if (doneT.length) html += `<details class="h-done" ${set().homeDoneOpen ? 'open' : ''}><summary>${ICON.chev}Completed <span class="count">${doneT.length}</span></summary><ul class="h-list">${doneT.map(t => homeTaskHTML(t)).join('')}</ul></details>`;
    } else if (hView === 'upcoming') {
      const up = all.filter(t => hInView('upcoming', t) && hVisible(t)).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : a.order - b.order);
      const dates = [...new Set(up.map(t => t.due))];
      html = dates.map(d => { const lab = S.relLabel(d); return `<h3 class="h-group">${lab === S.shortDate(d) ? lab : `${lab} · ${S.shortDate(d)}`}</h3>${list(up.filter(t => t.due === d))}`; }).join('')
        || empty(`Nothing on the horizon${proj}.`, 'Type a day like “fri” or “dec 12” to plan ahead.');
    } else if (hView === 'someday') {
      const sd = all.filter(t => hInView('someday', t) && hVisible(t)).sort((a, b) => a.order - b.order);
      html = sd.length ? list(sd, { drag: true }) : empty(`No someday ideas${proj}.`, 'Anything you add here stays undated.');
    } else {
      const dn = all.filter(t => t.done && hVisible(t)).sort((a, b) => b.doneAt - a.doneAt);
      const days = [...new Set(dn.map(S.doneDay))];
      html = dn.length ? `<div class="h-done-head"><button type="button" class="clear-done" data-f="clear">Clear done</button></div>` + days.map(d => `<h3 class="h-group">${S.relLabel(d)}</h3>${list(dn.filter(t => S.doneDay(t) === d), { doneMeta: hFilt() === 'all' })}`).join('')
        : empty('Nothing crossed off yet.', 'Start small. One tick is enough.');
    }
    // Keep focus where it was across re-renders.
    const act = document.activeElement;
    const li = act && act.closest ? act.closest('#hToday li') : null;
    const keep = li ? { id: li.dataset.id, f: act.dataset.f } : null;
    $('#hToday').innerHTML = html;
    $('#hToday').setAttribute('aria-labelledby', 'hv-' + hView);
    if (keep) {
      const nli = $(`#hToday li[data-id="${keep.id}"]`);
      const el = nli && (nli.querySelector(`[data-f="${keep.f}"]`) || nli.querySelector('[data-f="textbtn"]') || nli.querySelector('[data-f="check"]'));
      if (el) el.focus();
    }
    const ed = $('#hToday .h-edit');
    if (ed && homeEditJust) { homeEditJust = false; ed.focus(); ed.setSelectionRange(ed.value.length, ed.value.length); }
  }
  function setHView(v) {
    if (homeEdit) homeCommitEdit(true, false);
    hView = v;
    renderHomeTasks();
  }
  function hUpdate(id, fn, { msg = '', toastMsg = '' } = {}) {
    const t = S.byId(id);
    if (!t) return;
    const before = S.snapshot();
    const inp = $('#hToday .h-edit');
    if (inp && homeEdit === id) { const v = inp.value.replace(/\s+/g, ' ').trim(); if (v) t.text = v; }
    fn(t);
    const stillHere = hInView(hView, t) && hVisible(t);
    if (!stillHere) homeEdit = null;
    S.commit();
    renderHomeTasks();
    if (!stillHere && toastMsg) S.toast(toastMsg, { undo: before });
    else if (msg) S.announce(msg);
  }
  const whereLabel = t => t.done ? 'Done' : !t.due ? 'Someday' : t.due <= S.todayKey() ? 'Today' : S.relLabel(t.due);
  function hDelete(id) {
    const t = S.byId(id);
    if (!t) return;
    const before = S.snapshot();
    st().tasks = st().tasks.filter(x => x.id !== id);
    if (homeEdit === id) homeEdit = null;
    S.commit();
    renderHomeTasks();
    S.toast(`Deleted “${S.truncate(t.text)}”.`, { undo: before });
    const first = $('#hToday [data-f="textbtn"]'); if (first) first.focus(); else $('#hAddInput').focus();
  }
  function hMove(li, dir) {
    const ul = li.parentElement;
    if (!li.hasAttribute('draggable')) return;
    const ids = $$(':scope > li', ul).map(x => x.dataset.id);
    const i = ids.indexOf(li.dataset.id), j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    hReorder(ids);
    S.announce(`Moved to position ${j + 1} of ${ids.length}.`);
  }
  function hReorder(ids) {
    const orders = ids.map(id => S.byId(id).order).sort((a, b) => a - b);
    ids.forEach((id, i) => { S.byId(id).order = orders[i]; });
    S.commit();
    renderHomeTasks();
  }
  function homeToggle(li) {
    const id = li.dataset.id, t = S.byId(id);
    if (!t) return;
    const going = !t.done;
    if (going && !S.reduceMotion()) {
      li.classList.add('done', 'completing');
      setTimeout(() => S.toggleDone(id), 520);
    } else S.toggleDone(id);
  }
  function homeCommitEdit(save, refocus = true) {
    const id = homeEdit;
    if (!id) return;
    const inp = $('#hToday .h-edit');
    const val = inp ? inp.value.replace(/\s+/g, ' ').trim() : '';
    homeEdit = null;
    const t = S.byId(id);
    if (save && t && !val) { hDelete(id); return; }
    if (save && t && val !== t.text) { t.text = val; S.commit(); S.announce('Saved.'); }
    renderHomeTasks();
    if (!refocus) return;
    const li = $(`#hToday li[data-id="${id}"]`);
    if (li) li.querySelector('[data-f="textbtn"]').focus();
  }

  function bindHome() {
    const el = $('#page-home');
    el.addEventListener('submit', e => {
      if (e.target.id !== 'hAdd') return;
      e.preventDefault();
      const inp = $('#hAddInput');
      if (!inp.value.trim()) return;
      const due = { today: S.todayKey(), upcoming: S.keyOf(S.addDays(S.today(), 1)), someday: null }[hView];
      const t = S.addTask(inp.value, { due, project: $('#hAddProj').value, quiet: true });
      inp.value = '';
      if (t && (!hInView(hView, t) || !hVisible(t))) S.toast(`Added to ${S.PROJ[t.project].label} · ${whereLabel(t)}.`);
      inp.focus();
    });
    el.addEventListener('change', e => {
      const tg = e.target, li = tg.closest && tg.closest('#hToday li'), f = tg.dataset.f;
      if (tg.id === 'hAddProj') { tg.dataset.touched = '1'; tg.dataset.proj = tg.value; set().lastProject = tg.value; S.save(); return; }
      if (!li) return;
      const id = li.dataset.id;
      if (f === 'check') homeToggle(li);
      else if (f === 'date') hUpdate(id, t => { t.due = /^\d{4}-\d{2}-\d{2}$/.test(tg.value) ? tg.value : null; }, { msg: 'Date changed.', toastMsg: `Moved to ${tg.value ? S.relLabel(tg.value) : 'Someday'}.` });
      else if (f === 'proj') hUpdate(id, t => { t.project = tg.value; }, { msg: `Moved to ${S.PROJ[tg.value].label}.`, toastMsg: `Moved to ${S.PROJ[tg.value].label}.` });
      else if (f === 'prio') hUpdate(id, t => { t.priority = +tg.value; }, { msg: +tg.value ? `${S.PRIO[+tg.value]} priority.` : 'Priority removed.' });
      else if (f === 'remind') {
        hUpdate(id, t => { t.remind = tg.value || null; t.remindedOn = null; if (tg.value && !t.due) t.due = S.todayKey(); }, { msg: tg.value ? `Reminder set for ${S.fmtTime(tg.value)}.` : 'Reminder removed.', toastMsg: 'Moved to Today with a reminder.' });
        if (tg.value && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (err) { /* ignore */ } }
      }
    });
    el.addEventListener('click', e => {
      const q = e.target.closest('[data-q]');
      if (q) { quick(q.dataset.q); return; }
      const hv = e.target.closest('[data-hview]'); if (hv) { setHView(hv.dataset.hview); hv.focus(); return; }
      const hf = e.target.closest('[data-hfilter]'); if (hf) { if (homeEdit) homeCommitEdit(true, false); set().projectFilter = hf.dataset.hfilter; S.save(); renderHomeTasks(); $(`[data-hfilter="${hf.dataset.hfilter}"]`).focus(); return; }
      const fb = e.target.closest('#hToday [data-f]');
      if (fb && fb.tagName === 'BUTTON') {
        const li = fb.closest('li'), id = li && li.dataset.id, f = fb.dataset.f;
        if (f === 'clear') { const n = st().tasks.filter(t => t.done && hVisible(t)).length; const before = S.snapshot(); st().tasks = st().tasks.filter(t => !(t.done && hVisible(t))); S.commit(); renderHomeTasks(); S.toast(`Cleared ${n} done task${n === 1 ? '' : 's'}.`, { undo: before }); return; }
        if (f === 'star') { hUpdate(id, t => { t.starred = !t.starred; }, { msg: S.byId(id).starred ? 'Unstarred.' : 'Starred.' }); return; }
        if (f === 'nodate') { hUpdate(id, t => { t.due = null; }, { toastMsg: 'Moved to Someday.' }); return; }
        if (f === 'delete') { hDelete(id); return; }
        if (f === 'save') { homeCommitEdit(true); return; }
      }
      const ed = e.target.closest('[data-act="edit"]');
      if (ed) { if (homeEdit) homeCommitEdit(true, false); homeEdit = ed.closest('li').dataset.id; homeEditJust = true; renderHomeTasks(); return; }
      const pin = e.target.closest('[data-pin],[data-fav]');
      if (pin) togglePinFav(pin);
    });
    el.addEventListener('keydown', e => {
      const li = e.target.closest && e.target.closest('#hToday li');
      if (li && li.classList.contains('editing')) {
        if (e.key === 'Enter' && e.target.matches('.h-edit')) { e.preventDefault(); homeCommitEdit(true); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); homeCommitEdit(false); }
        return;
      }
      if (e.target.closest('#hViews') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const i = HVIEWS.findIndex(([v]) => v === hView), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + HVIEWS.length) % HVIEWS.length;
        e.preventDefault(); setHView(HVIEWS[j][0]); $(`[data-hview="${HVIEWS[j][0]}"]`).focus(); return;
      }
      if (!li || e.target.matches('input[type=text], input[type=date], input[type=time], select')) return;
      if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); hMove(li, e.key === 'ArrowUp' ? -1 : 1); const n = $(`#hToday li[data-id="${li.dataset.id}"] [data-f="textbtn"]`); if (n) n.focus(); return; }
      if (e.key === 'Delete' || (e.key === 'Backspace' && !e.target.matches('input'))) { e.preventDefault(); hDelete(li.dataset.id); }
    });
    el.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!homeEdit) return;
        const cur = $(`#hToday li[data-id="${homeEdit}"]`);
        if (cur && cur.contains(document.activeElement)) return;
        homeCommitEdit(true, false);
      }, 0);
    });
    // Drag to reorder (Today and Someday)
    el.addEventListener('dragstart', e => { const li = e.target.closest && e.target.closest('#hToday li[draggable]'); if (!li) return; dragId = li.dataset.id; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (err) { /* ignore */ } });
    el.addEventListener('dragover', e => {
      if (!dragId) return;
      const over = e.target.closest && e.target.closest('#hToday li[draggable]');
      const src = $(`#hToday li[data-id="${dragId}"]`);
      if (!over || !src || over === src || over.parentElement !== src.parentElement) return;
      e.preventDefault();
      const r = over.getBoundingClientRect();
      over.parentElement.insertBefore(src, e.clientY < r.top + r.height / 2 ? over : over.nextSibling);
    });
    el.addEventListener('drop', e => { if (dragId) e.preventDefault(); });
    el.addEventListener('dragend', () => {
      const src = dragId && $(`#hToday li[data-id="${dragId}"]`);
      dragId = null;
      if (!src) return;
      src.classList.remove('dragging');
      hReorder($$(':scope > li', src.parentElement).map(x => x.dataset.id));
    });
    el.addEventListener('toggle', e => { if (e.target.matches('.h-done')) { set().homeDoneOpen = e.target.open; S.save(); } }, true);
  }
  function quick(kind) {
    if (kind === 'task') { if (route.page !== 'home') location.hash = '#/home'; setTimeout(() => $('#hAddInput').focus(), 0); return; }
    if (kind === 'journal') {
      const jt = journalTitle();
      const ex = st().notes.find(n => n.type === 'journal' && S.keyOf(new Date(n.createdAt)) === S.todayKey());
      if (ex) { location.hash = '#/notes/' + ex.id; return; }
      createNote('journal', jt);
      return;
    }
    createNote(kind);
  }

  /* ======================= Notes ======================= */
  const nui = { q: '', type: 'all', only: '' };
  let libBuilt = false;
  function noteCard(n, compact = false) {
    const title = esc(noteTitle(n));
    const done = n.items.filter(i => i.done).length;
    const preview = n.type === 'checklist'
      ? `<ul class="nc-items">${n.items.slice(0, compact ? 3 : 4).map(i => `<li class="${i.done ? 'd' : ''}"><i></i>${esc(i.text) || '&nbsp;'}</li>`).join('')}</ul>${n.items.length ? `<span class="nc-prog"><i style="width:${(done / n.items.length * 100).toFixed(0)}%"></i></span>` : ''}`
      : `<p class="nc-snip">${esc(noteSnippet(n)) || '<span class="faint">Empty note</span>'}</p>`;
    return `<article class="ncard cover-${n.cover}${compact ? ' compact' : ''}" data-id="${n.id}">
      <div class="nc-cover">${coverSVG(n.pattern, n.id)}<span class="nc-type">${TYPE[n.type].icon}${TYPE[n.type].label}${n.type === 'journal' && n.mood !== null ? ` · ${MOODS[n.mood].label}` : ''}</span></div>
      <div class="nc-body">
        <h3 class="nc-title"><a href="#/notes/${n.id}">${title}</a></h3>
        ${preview}
        <p class="nc-foot"><span>${ago(n.updatedAt)}</span></p>
      </div>
      <div class="nc-acts">
        <button type="button" class="mini-btn" data-pin="${n.id}" aria-pressed="${n.pinned}" aria-label="${n.pinned ? 'Unpin' : 'Pin'} ${title}" title="${n.pinned ? 'Unpin' : 'Pin'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5h6l-1 5 3.5 3.5h-11L10 8.5z"/><path d="M12 12v8.5"/></svg></button>
        <button type="button" class="mini-btn" data-fav="${n.id}" aria-pressed="${n.fav}" aria-label="${n.fav ? 'Remove from favourites' : 'Favourite'} ${title}" title="Favourite">${ICON.star}</button>
      </div>
    </article>`;
  }
  function buildLibrary() {
    $('#page-notes').innerHTML = `
      <div class="lib" id="lib">
        <header class="lib-head">
          <div><p class="hero-date">Your journal</p><h1 class="page-title">Notes</h1></div>
          <div class="new-wrap">
            <button type="button" class="btn-primary new-btn" id="newNoteBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="newMenu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New</button>
            <div class="menu new-menu" id="newMenu" role="menu" hidden>
              ${['note', 'checklist', 'journal'].map(t => `<button type="button" role="menuitem" data-new="${t}">${TYPE[t].icon}<span>${t === 'journal' ? 'Journal entry' : TYPE[t].label}<small>${t === 'note' ? 'Free writing with simple formatting' : t === 'checklist' ? 'Items you can tick off' : 'Today’s page, with a mood'}</small></span></button>`).join('')}
            </div>
          </div>
        </header>
        <div class="lib-tools">
          <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><span class="sr-only">Search notes</span><input type="search" id="noteSearch" placeholder="Search notes" autocomplete="off"></label>
          <div class="seg" role="group" aria-label="Note type" id="typeSeg">
            ${[['all', 'All'], ['note', 'Notes'], ['checklist', 'Checklists'], ['journal', 'Journal']].map(([v, l]) => `<button type="button" data-type="${v}" aria-pressed="${nui.type === v}">${l}</button>`).join('')}
          </div>
          <div class="seg" role="group" aria-label="Show only" id="onlySeg">
            <button type="button" data-only="pinned" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5h6l-1 5 3.5 3.5h-11L10 8.5z"/><path d="M12 12v8.5"/></svg>Pinned</button>
            <button type="button" data-only="fav" aria-pressed="false">${ICON.star}Favourites</button>
          </div>
          <div class="seg view-seg" role="group" aria-label="Layout" id="viewSeg">
            <button type="button" data-view="grid" aria-label="Grid view" title="Grid"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg></button>
            <button type="button" data-view="list" aria-label="List view" title="List"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4.5" cy="6.5" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17.5" r="1"/></svg></button>
          </div>
        </div>
        <div id="libResults" aria-live="polite"></div>
      </div>
      <div class="editor" id="editor" hidden></div>`;
    libBuilt = true;
  }
  function renderLibrary() {
    if (!libBuilt) buildLibrary();
    $('#lib').hidden = false; $('#editor').hidden = true; $('#editor').innerHTML = '';
    $$('#typeSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.type === nui.type));
    $$('#onlySeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.only === nui.only));
    $$('#viewSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === set().notesView));
    const q = nui.q.trim().toLowerCase();
    const match = n => (nui.type === 'all' || n.type === nui.type) && (!nui.only || (nui.only === 'pinned' ? n.pinned : n.fav)) &&
      (!q || (n.title + ' ' + textOf(n.html) + ' ' + n.items.map(i => i.text).join(' ')).toLowerCase().includes(q));
    const list = st().notes.filter(match).sort((a, b) => b.updatedAt - a.updatedAt);
    const grid = set().notesView === 'list' ? 'notes-list' : 'notes-grid';
    let html;
    if (!st().notes.length) {
      html = `<div class="big-empty">${flowerSVG(0.3, false)}<h2>A fresh journal</h2><p>Capture ideas, plans and little moments. Pick a kind of page to begin.</p>
        <div class="quick">${['note', 'checklist', 'journal'].map(t => `<button type="button" class="q-btn" data-new="${t}">${TYPE[t].icon}${t === 'journal' ? 'Journal entry' : TYPE[t].label}</button>`).join('')}</div></div>`;
    } else if (!list.length) {
      html = `<div class="big-empty slim"><h2>Nothing matches${q ? ` “${esc(nui.q.trim())}”` : ''}</h2><p>Try another word, or clear the filters.</p><button type="button" class="text-btn" id="clearFilters">Clear search and filters</button></div>`;
    } else if (!q && !nui.only) {
      const pinned = list.filter(n => n.pinned), rest = list.filter(n => !n.pinned);
      html = (pinned.length ? `<h2 class="sec-title">Pinned</h2><div class="${grid}">${pinned.map(n => noteCard(n)).join('')}</div>` : '') +
        (rest.length ? `${pinned.length ? '<h2 class="sec-title">Everything else</h2>' : ''}<div class="${grid}">${rest.map(n => noteCard(n)).join('')}</div>` : '');
    } else html = `<p class="sec-title">${list.length} ${list.length === 1 ? 'note' : 'notes'}</p><div class="${grid}">${list.map(n => noteCard(n)).join('')}</div>`;
    $('#libResults').innerHTML = html;
  }
  function createNote(type, title = '') {
    const covers = { note: 'cream', checklist: 'butter', journal: 'lavender' };
    const n = S.cleanNote({ type, title, cover: covers[type], pattern: Math.floor(Math.random() * 4), items: type === 'checklist' ? [{ text: '' }] : [], html: '', createdAt: Date.now(), updatedAt: Date.now() });
    st().notes.unshift(n);
    S.save();
    pendingFocus = type === 'journal' ? 'body' : 'title';
    location.hash = '#/notes/' + n.id;
  }
  let pendingFocus = null;
  function togglePinFav(btn) {
    const id = btn.dataset.pin || btn.dataset.fav, n = st().notes.find(x => x.id === id);
    if (!n) return;
    const key = btn.dataset.pin ? 'pinned' : 'fav';
    n[key] = !n[key];
    S.save();
    S.announce(key === 'pinned' ? (n.pinned ? 'Pinned.' : 'Unpinned.') : (n.fav ? 'Added to favourites.' : 'Removed from favourites.'));
    const sel = `[data-${key === 'pinned' ? 'pin' : 'fav'}="${id}"]`;
    rerender();
    const again = $(`.page:not([hidden]) ${sel}`) || $(sel);
    if (again) again.focus();
  }

  /* ---------- Editor ---------- */
  let saveTimer = null, curNote = null;
  const getNote = id => st().notes.find(n => n.id === id);
  function status(txt, cls = '') { const s = $('#edStatus'); if (s) { s.textContent = txt; s.className = 'ed-status ' + cls; } }
  function touch(n, immediate = false) {
    n.updatedAt = Date.now();
    status('Saving…');
    clearTimeout(saveTimer);
    const run = () => { S.save(); if (S.storageOK()) status('Saved', 'ok'); else status('Couldn’t save on this device', 'err'); };
    if (immediate) run(); else saveTimer = setTimeout(run, 450);
  }
  function renderEditor(id) {
    if (!libBuilt) buildLibrary();
    const n = getNote(id);
    if (!n) return;
    curNote = id;
    $('#lib').hidden = true;
    const ed = $('#editor');
    ed.hidden = false;
    const d = new Date(n.createdAt);
    ed.innerHTML = `
      <div class="ed-bar">
        <a class="back" href="#/notes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Notes</a>
        <span class="ed-status ok" id="edStatus" role="status">Saved</span>
        <div class="ed-acts">
          <div class="cover-wrap">
            <button type="button" class="icon-btn" id="coverBtn" aria-haspopup="dialog" aria-expanded="false" aria-controls="coverPop" aria-label="Cover" title="Cover"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M3.5 14c3-3 5.5-3.5 8.5-1s5.5 2 8.5-1"/></svg></button>
            <div class="cover-pop" id="coverPop" role="dialog" aria-label="Cover" hidden>
              <p>Colour</p><div class="swatches" role="radiogroup" aria-label="Cover colour">${S.COVERS.map(c => `<button type="button" role="radio" class="sw cover-${c}" data-cover="${c}" aria-checked="${n.cover === c}" aria-label="${c[0].toUpperCase() + c.slice(1)}"></button>`).join('')}</div>
              <p>Pattern</p><div class="patterns" role="radiogroup" aria-label="Cover pattern">${[0, 1, 2, 3].map(p => `<button type="button" role="radio" class="pt cover-${n.cover}" data-pattern="${p}" aria-checked="${n.pattern === p}" aria-label="${['Blobs', 'Hills', 'Flowers', 'Sun'][p]}">${coverSVG(p, n.id)}</button>`).join('')}</div>
            </div>
          </div>
          <button type="button" class="icon-btn" data-ed="pin" aria-pressed="${n.pinned}" aria-label="Pin" title="Pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5h6l-1 5 3.5 3.5h-11L10 8.5z"/><path d="M12 12v8.5"/></svg></button>
          <button type="button" class="icon-btn" data-ed="fav" aria-pressed="${n.fav}" aria-label="Favourite" title="Favourite">${ICON.star}</button>
          <button type="button" class="icon-btn" data-ed="focus" aria-pressed="false" aria-label="Focus mode" title="Focus mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
          <button type="button" class="icon-btn danger" data-ed="delete" aria-label="Delete note" title="Delete">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/></svg>'}</button>
        </div>
      </div>
      <article class="sheet cover-${n.cover} t-${n.type}">
        <div class="sheet-cover">${coverSVG(n.pattern, n.id)}</div>
        <div class="sheet-body">
          <p class="sheet-meta">${TYPE[n.type].icon}<span>${TYPE[n.type].label} · ${S.DAY3[d.getDay()]} ${d.getDate()} ${S.MON3[d.getMonth()]}</span></p>
          <label class="sr-only" for="edTitle">Title</label>
          <textarea id="edTitle" class="sheet-title" rows="1" maxlength="200" placeholder="${n.type === 'checklist' ? 'Checklist title' : n.type === 'journal' ? 'Today' : 'Title'}">${esc(n.title)}</textarea>
          ${n.type === 'journal' ? `<div class="moods" role="radiogroup" aria-label="How are you feeling?"><span class="moods-q">How are you feeling?</span>${MOODS.map((m, i) => `<button type="button" role="radio" class="mood" data-mood="${i}" aria-checked="${n.mood === i}">${m.icon}<span>${m.label}</span></button>`).join('')}</div>` : ''}
          ${n.type === 'checklist' ? '<div id="ckWrap"></div>' : `
          <div class="fmt" role="toolbar" aria-label="Formatting" id="fmt">
            <button type="button" data-cmd="bold" aria-label="Bold" title="Bold (⌘B)"><b>B</b></button>
            <button type="button" data-cmd="italic" aria-label="Italic" title="Italic (⌘I)"><i>I</i></button>
            <button type="button" data-cmd="underline" aria-label="Underline" title="Underline (⌘U)"><u>U</u></button>
            <span class="fmt-sep"></span>
            <button type="button" data-cmd="h2" aria-label="Heading" title="Heading"><span class="fh">H</span></button>
            <button type="button" data-cmd="insertUnorderedList" aria-label="Bulleted list" title="Bulleted list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="17.5" r="1.2"/></svg></button>
            <button type="button" data-cmd="insertOrderedList" aria-label="Numbered list" title="Numbered list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6.5h10M10 12h10M10 17.5h10M4 5l1.5-1v5M3.5 14.5c.5-1 2.5-1 2.5.3 0 1-2.5 2-2.5 3.2h2.6"/></svg></button>
            <button type="button" data-cmd="quote" aria-label="Quote" title="Quote"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18V12.5C5 9 6.5 7 9.5 6M13.5 18v-5.5c0-3.5 1.5-5.5 4.5-6.5"/></svg></button>
          </div>
          <div class="sheet-text" id="edText" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note" data-ph="${n.type === 'journal' ? 'What’s on your mind today?' : 'Start writing…'}">${sanitize(n.html)}</div>`}
        </div>
      </article>
      <button type="button" class="focus-exit" data-ed="focus" aria-label="Leave focus mode">Leave focus <kbd>Esc</kbd></button>`;
    if (n.type === 'checklist') renderChecklist(n);
    autoGrow($('#edTitle'));
    const focusWhat = pendingFocus; pendingFocus = null;
    if (focusWhat === 'title') $('#edTitle').focus();
    else if (focusWhat === 'body') { const t = $('#edText'); if (t) { t.focus(); placeCaretEnd(t); } }
    else { const b = $('.back', ed); b && b.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0 });
  }
  const autoGrow = ta => { if (!ta) return; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
  function placeCaretEnd(el) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  function renderChecklist(n, focus = null) {
    const open = n.items.filter(i => !i.done), done = n.items.filter(i => i.done);
    const row = i => `<li class="ck${i.done ? ' done' : ''}" data-item="${i.id}">
        <label class="check"><input type="checkbox" ${i.done ? 'checked' : ''} aria-label="${esc(i.text) || 'Empty item'}">${ICON.box}</label>
        <input class="ck-text" type="text" value="${esc(i.text)}" maxlength="500" aria-label="Checklist item" placeholder="List item">
        <button type="button" class="mini-btn ck-x" data-del-item="${i.id}" aria-label="Remove item">${ICON.x}</button>
      </li>`;
    $('#ckWrap').innerHTML = `<ul class="ck-list">${open.map(row).join('')}</ul>
      <button type="button" class="add-item" id="addItem"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add item</button>
      ${done.length ? `<details class="h-done ck-done" ${n.doneOpen === false ? '' : 'open'}><summary>${ICON.chev}Completed <span class="count">${done.length}</span></summary><ul class="ck-list">${done.map(row).join('')}</ul></details>` : ''}`;
    if (focus) {
      const inp = $(`#ckWrap [data-item="${focus.id}"] ${focus.check ? 'input[type=checkbox]' : '.ck-text'}`);
      if (inp) { inp.focus(); if (!focus.check) { const p = focus.start ? 0 : inp.value.length; inp.setSelectionRange(p, p); } }
    }
  }
  function leaveNote(id) {
    const n = getNote(id);
    clearTimeout(saveTimer);
    if (!n) return;
    const empty = !n.title.trim() && !textOf(n.html) && !n.items.some(i => i.text.trim());
    if (empty) { st().notes = st().notes.filter(x => x !== n); S.save(); S.announce('Empty note discarded.'); }
    else S.save();
  }
  function setFocusMode(on) {
    root.classList.toggle('focus-mode', on);
    $$('[data-ed="focus"]').forEach(b => b.setAttribute('aria-pressed', on));
    const t = $('#edText') || $('#edTitle');
    if (on && t) t.focus();
    else if (!on) { const b = $('.ed-acts [data-ed="focus"]'); b && b.focus(); }
    S.announce(on ? 'Focus mode on. Press Escape to leave.' : 'Focus mode off.');
  }
  function bindNotes() {
    const el = $('#page-notes');
    el.addEventListener('input', e => {
      const n = curNote && getNote(curNote);
      if (e.target.id === 'noteSearch') { nui.q = e.target.value; renderLibrary(); return; }
      if (!n || route.page !== 'notes' || !route.id) return;
      if (e.target.id === 'edTitle') { n.title = e.target.value.replace(/\n/g, ' '); autoGrow(e.target); touch(n); }
      else if (e.target.id === 'edText') {
        if (!e.target.textContent.trim() && !e.target.querySelector('li')) e.target.innerHTML = '';
        n.html = sanitize(e.target.innerHTML); touch(n);
      } else if (e.target.matches('.ck-text')) { const it = n.items.find(i => i.id === e.target.closest('li').dataset.item); if (it) { it.text = e.target.value; touch(n); } }
    });
    el.addEventListener('change', e => {
      const n = curNote && getNote(curNote);
      if (!n || !e.target.matches('.ck .check input')) return;
      const li = e.target.closest('li'), it = n.items.find(i => i.id === li.dataset.item);
      if (!it) return;
      it.done = e.target.checked;
      li.classList.toggle('done', it.done);
      touch(n, true);
      const go = () => renderChecklist(n, { id: it.id, check: true });
      if (it.done && !S.reduceMotion()) setTimeout(go, 420); else go();
      S.announce(it.done ? 'Item done.' : 'Item not done.');
    });
    el.addEventListener('keydown', e => {
      const n = curNote && getNote(curNote);
      if (e.target.id === 'edTitle' && e.key === 'Enter') {
        e.preventDefault();
        if (n && n.type === 'checklist') { const f = n.items.find(i => !i.done); if (f) $(`[data-item="${f.id}"] .ck-text`).focus(); else addItem(n); }
        else { const t = $('#edText'); if (t) { t.focus(); placeCaretEnd(t); } }
        return;
      }
      if (e.target.id === 'edText' && (e.metaKey || e.ctrlKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
        setTimeout(updateFmt, 0);
      }
      if (e.target.matches('.ck-text') && n) {
        const id = e.target.closest('li').dataset.item, idx = n.items.findIndex(i => i.id === id);
        if (e.key === 'Enter') {
          e.preventDefault();
          const pos = e.target.selectionStart, cur = n.items[idx];
          const tail = cur.text.slice(pos); cur.text = cur.text.slice(0, pos);
          const it = { id: S.uid(), text: tail, done: false };
          n.items.splice(idx + 1, 0, it);
          touch(n); renderChecklist(n, { id: it.id, start: true });
        } else if (e.key === 'Backspace' && e.target.selectionStart === 0 && e.target.selectionEnd === 0 && n.items.length > 1) {
          e.preventDefault();
          const cur = n.items[idx];
          const prev = n.items.slice(0, idx).reverse().find(i => i.done === cur.done);
          n.items.splice(idx, 1);
          if (prev) { const at = prev.text.length; prev.text += cur.text; touch(n); renderChecklist(n, { id: prev.id }); const inp = $(`[data-item="${prev.id}"] .ck-text`); if (inp) inp.setSelectionRange(at, at); }
          else { touch(n); renderChecklist(n, n.items[0] ? { id: n.items[0].id, start: true } : null); }
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          const all = $$('#ckWrap .ck-text'), j = all.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
          if (all[j]) { e.preventDefault(); all[j].focus(); }
        }
      }
    });
    el.addEventListener('click', e => {
      const t = e.target;
      const nb = t.closest('[data-new]'); if (nb) { openNew(false); createNote(nb.dataset.new, nb.dataset.new === 'journal' ? journalTitle() : ''); return; }
      if (t.closest('#newNoteBtn')) { openNew($('#newMenu').hidden); return; }
      const ty = t.closest('[data-type]'); if (ty) { nui.type = ty.dataset.type; renderLibrary(); ty.focus(); return; }
      const on = t.closest('[data-only]'); if (on) { nui.only = nui.only === on.dataset.only ? '' : on.dataset.only; renderLibrary(); $(`[data-only="${on.dataset.only}"]`).focus(); return; }
      const vw = t.closest('#viewSeg [data-view]'); if (vw) { set().notesView = vw.dataset.view; S.save(); renderLibrary(); $(`#viewSeg [data-view="${vw.dataset.view}"]`).focus(); return; }
      if (t.closest('#clearFilters')) { nui.q = ''; nui.type = 'all'; nui.only = ''; $('#noteSearch').value = ''; renderLibrary(); $('#noteSearch').focus(); return; }
      const pf = t.closest('[data-pin],[data-fav]'); if (pf) { togglePinFav(pf); return; }
      const card = t.closest('.ncard'); if (card && !t.closest('a,button')) { location.hash = '#/notes/' + card.dataset.id; return; }

      const n = curNote && getNote(curNote);
      if (!n) return;
      if (t.closest('#coverBtn')) { openCover($('#coverPop').hidden); return; }
      const cv = t.closest('[data-cover]'); if (cv) { n.cover = cv.dataset.cover; touch(n, true); refreshCover(n); $(`[data-cover="${n.cover}"]`).focus(); return; }
      const pt = t.closest('[data-pattern]'); if (pt) { n.pattern = +pt.dataset.pattern; touch(n, true); refreshCover(n); $(`[data-pattern="${n.pattern}"]`).focus(); return; }
      const md = t.closest('[data-mood]'); if (md) { n.mood = n.mood === +md.dataset.mood ? null : +md.dataset.mood; touch(n, true); $$('.mood').forEach(m => m.setAttribute('aria-checked', +m.dataset.mood === n.mood)); return; }
      const fm = t.closest('[data-cmd]'); if (fm) { fmt(fm.dataset.cmd); return; }
      if (t.closest('#addItem')) { addItem(n); return; }
      const di = t.closest('[data-del-item]'); if (di) { const i = n.items.findIndex(x => x.id === di.dataset.delItem); if (i > -1) { n.items.splice(i, 1); touch(n, true); const nx = n.items[i] || n.items[i - 1]; renderChecklist(n, nx ? { id: nx.id } : null); if (!nx) $('#addItem').focus(); S.announce('Item removed.'); } return; }
      const act = t.closest('[data-ed]'); if (!act) return;
      const a = act.dataset.ed;
      if (a === 'pin' || a === 'fav') { const k = a === 'pin' ? 'pinned' : 'fav'; n[k] = !n[k]; act.setAttribute('aria-pressed', n[k]); touch(n, true); S.announce(k === 'pinned' ? (n.pinned ? 'Pinned.' : 'Unpinned.') : (n.fav ? 'Favourited.' : 'Removed from favourites.')); }
      else if (a === 'focus') setFocusMode(!root.classList.contains('focus-mode'));
      else if (a === 'delete') {
        const before = S.snapshot();
        st().notes = st().notes.filter(x => x.id !== n.id);
        curNote = null;
        S.save();
        location.hash = '#/notes';
        S.toast(`Deleted “${S.truncate(noteTitle(n))}”.`, { undo: before });
      }
    });
    el.addEventListener('toggle', e => { if (e.target.matches('.ck-done')) { const n = curNote && getNote(curNote); if (n) n.doneOpen = e.target.open; } }, true);
    document.addEventListener('selectionchange', () => { if (document.activeElement && document.activeElement.id === 'edText') updateFmt(); });
    el.addEventListener('paste', e => {
      if (e.target.closest && e.target.closest('#edText')) {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData('text/plain');
        document.execCommand('insertText', false, text);
      }
    });
  }
  function addItem(n) { const it = { id: S.uid(), text: '', done: false }; n.items.push(it); touch(n); renderChecklist(n, { id: it.id }); }
  function refreshCover(n) {
    const sheet = $('.sheet'); if (!sheet) return;
    sheet.className = `sheet cover-${n.cover} t-${n.type}`;
    $('.sheet-cover').innerHTML = coverSVG(n.pattern, n.id);
    $$('#coverPop [data-cover]').forEach(b => b.setAttribute('aria-checked', b.dataset.cover === n.cover));
    $$('#coverPop [data-pattern]').forEach(b => { b.setAttribute('aria-checked', +b.dataset.pattern === n.pattern); b.className = 'pt cover-' + n.cover; });
  }
  function fmt(cmd) {
    const t = $('#edText'); if (!t) return;
    if (document.activeElement !== t) { t.focus(); }
    if (cmd === 'h2' || cmd === 'quote') {
      const tag = cmd === 'h2' ? 'h2' : 'blockquote';
      const cur = (document.queryCommandValue('formatBlock') || '').toLowerCase();
      document.execCommand('formatBlock', false, cur === tag ? 'div' : tag);
    } else document.execCommand(cmd, false, null);
    t.dispatchEvent(new Event('input', { bubbles: true }));
    updateFmt();
  }
  function updateFmt() {
    $$('#fmt [data-cmd]').forEach(b => {
      const c = b.dataset.cmd;
      let on = false;
      try { on = c === 'h2' ? /h2/i.test(document.queryCommandValue('formatBlock')) : c === 'quote' ? /blockquote/i.test(document.queryCommandValue('formatBlock')) : document.queryCommandState(c); } catch (e) { on = false; }
      b.setAttribute('aria-pressed', on);
    });
  }
  function openNew(open) {
    const m = $('#newMenu'), b = $('#newNoteBtn'); if (!m) return;
    m.hidden = !open; b.setAttribute('aria-expanded', open);
    if (open) m.querySelector('button').focus();
  }
  function openCover(open) {
    const p = $('#coverPop'), b = $('#coverBtn'); if (!p) return;
    p.hidden = !open; b.setAttribute('aria-expanded', open);
    if (open) ($('[aria-checked="true"]', p) || $('button', p)).focus();
  }

  /* ======================= Reminders ======================= */
  function checkReminders() {
    const tk = S.todayKey(), now = new Date(), hm = `${S.pad(now.getHours())}:${S.pad(now.getMinutes())}`;
    const due = st().tasks.filter(t => !t.done && t.due === tk && t.remind && t.remind <= hm && t.remindedOn !== tk);
    if (!due.length) return;
    due.forEach(t => { t.remindedOn = tk; });
    S.save();
    const t = due[due.length - 1];
    S.toast(due.length > 1 ? `Reminders: ${due.map(x => S.truncate(x.text, 24)).join(', ')}` : `Reminder · ${t.text}`);
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
      due.forEach(x => { try { new Notification('Saba’s to do list', { body: x.text, icon: 'favicon.svg', tag: x.id }); } catch (e) { /* ignore */ } });
    }
  }

  /* ======================= Seed notes ======================= */
  function seedNotes() {
    if (set().notesSeeded) return;
    set().notesSeeded = true;
    if (st().notes.length) { S.save(); return; }
    const now = Date.now();
    st().notes = [
      S.cleanNote({ type: 'checklist', title: 'Weekend to-do list', cover: 'butter', pattern: 0, pinned: true, createdAt: now - 3e5, updatedAt: now - 3e5,
        items: [{ text: 'Laundry, candles and comfort shows' }, { text: 'Nighttime skincare in a matching pj set' }, { text: 'Sunday grocery run in an oversized sweatshirt' }, { text: 'Morning coffee & podcast walk', done: true }] }),
      S.cleanNote({ type: 'note', title: 'Welcome to your notes', cover: 'lavender', pattern: 1, fav: true, createdAt: now - 6e5, updatedAt: now - 6e5,
        html: '<p>A quiet place for ideas, meeting notes and plans.</p><ul><li>Pin the notes you need often.</li><li>Pick a cover from the toolbar above.</li><li>Press <b>Focus</b> to hide everything but your words.</li></ul>' }),
      S.cleanNote({ type: 'journal', title: journalTitle(), cover: 'sage', pattern: 2, mood: 3, createdAt: now - 9e5, updatedAt: now - 9e5,
        html: '<p>One small thing I’m grateful for today…</p>' }),
    ];
    S.save();
  }

  /* ======================= Wiring ======================= */
  let rr = 0;
  function rerender() {
    rr = 0;
    updateVivid();
    if (route.page === 'home') renderHome();
    else if (route.page === 'notes' && !route.id) renderLibrary();
  }
  const queue = () => { if (!rr) rr = requestAnimationFrame(rerender); };

  function bind() {
    window.addEventListener('hashchange', onRoute);
    document.addEventListener('saba:change', queue);
    document.addEventListener('saba:theme', applyScene);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyScene);
    window.addEventListener('scroll', () => { py = window.scrollY; queueParallax(); }, { passive: true });
    window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth; queueParallax(); } }, { passive: true });

    $('#themeBtn').addEventListener('click', () => openTheme($('#themePop').hidden));
    $('#themePop').addEventListener('click', e => { const o = e.target.closest('.theme-opt'); if (o) pickScene(o.dataset.scene); });
    $('#themePop').addEventListener('change', e => {
      if (e.target.id === 'optGamify') { set().gamify = e.target.checked; S.save(); updateVivid(); S.announce(e.target.checked ? 'Bloom progress on.' : 'Bloom progress off.'); }
      if (e.target.id === 'optMotion') { set().motion = e.target.checked; root.classList.toggle('still', !e.target.checked); S.save(); parallax(); }
    });
    $('#themePop').addEventListener('keydown', e => {
      const opts = $$('.theme-opt'), i = opts.indexOf(document.activeElement);
      if (e.key === 'Escape') { openTheme(false); $('#themeBtn').focus(); return; }
      if (i < 0) return;
      const j = ['ArrowDown', 'ArrowRight'].includes(e.key) ? (i + 1) % opts.length : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? (i - 1 + opts.length) % opts.length : -1;
      if (j > -1) { e.preventDefault(); pickScene(opts[j].dataset.scene); }
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.theme-wrap') && !$('#themePop').hidden) openTheme(false);
      if (!e.target.closest('.new-wrap') && $('#newMenu') && !$('#newMenu').hidden) openNew(false);
      if (!e.target.closest('.cover-wrap') && $('#coverPop') && !$('#coverPop').hidden) openCover(false);
    });

    let gWait = 0;
    document.addEventListener('keydown', e => {
      const tgt = e.target;
      const typing = tgt.matches && tgt.matches('input:not([type=checkbox]), textarea, select, [contenteditable]');
      if (e.key === 'Escape') {
        if ($('#newMenu') && !$('#newMenu').hidden) { openNew(false); $('#newNoteBtn').focus(); return; }
        if ($('#coverPop') && !$('#coverPop').hidden) { openCover(false); $('#coverBtn').focus(); return; }
        if (root.classList.contains('focus-mode')) { e.preventDefault(); setFocusMode(false); return; }
        if (tgt.closest && tgt.closest('.menu, .tray, .theme-pop, .toast, dialog')) return;
        if (!$('#menu').hidden || !$('#tray').hidden || !$('#themePop').hidden) return;
        if (route.page === 'notes' && route.id && !$('#shortcuts').open) { location.hash = '#/notes'; return; }
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !set().singleKey || $('#shortcuts').open) return;
      const k = e.key.toLowerCase();
      if (gWait && Date.now() - gWait < 1500) {
        gWait = 0;
        const to = { h: 'home', t: 'home', o: 'notes' }[k];
        if (to) { e.preventDefault(); location.hash = '#/' + to; }
        return;
      }
      if (k === 'g') { gWait = Date.now(); return; }
      if (k === 'c') { e.preventDefault(); createNote('note'); return; }
      if (route.page === 'home' && (k === 'n' || k === '/')) { e.preventDefault(); if (hView === 'done') setHView('today'); $('#hAddInput').focus(); }
      if (route.page === 'home' && /^[1-4]$/.test(k)) { e.preventDefault(); setHView(HVIEWS[+k - 1][0]); }
      if (route.page === 'notes' && !route.id && k === '/') { e.preventDefault(); $('#noteSearch').focus(); }
    });

    window.addEventListener('storage', e => { if (e.key === 'starbloom.v1') { applyScene(); queue(); } });
    setInterval(() => { checkReminders(); if (route.page === 'home' && !homeEdit && !(document.activeElement && document.activeElement.id === 'hAddInput')) renderHome(); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
  }

  // Go
  if (set().gamify === undefined) set().gamify = true;
  if (set().motion === false) root.classList.add('still');
  seedNotes();
  buildScene();
  applyScene();
  bindHome();
  bindNotes();
  bind();
  updateVivid();
  parallax();
  onRoute();
  checkReminders();
})();
