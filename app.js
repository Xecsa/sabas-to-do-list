/* Saba's to do list (Starbloom): a to-do list where finished days bloom. Vanilla JS, localStorage only. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORAGE_KEY = 'starbloom.v1';
  const VIEWS = ['today', 'upcoming', 'someday', 'done'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON3 = MONTHS.map(m => m.slice(0, 3));
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const DAY3 = DAYS.map(d => d.slice(0, 3));
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const todayKey = () => keyOf(today());
  const shortDate = k => { const d = fromKey(k); return `${DAY3[d.getDay()]} ${d.getDate()} ${MON3[d.getMonth()]}`; };
  const relLabel = k => {
    const t = today();
    if (k === keyOf(t)) return 'Today';
    if (k === keyOf(addDays(t, 1))) return 'Tomorrow';
    if (k === keyOf(addDays(t, -1))) return 'Yesterday';
    return shortDate(k);
  };
  const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* ---------- Icons ---------- */
  const ICON = {
    grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="box" cx="12" cy="12" r="10"/><path class="tick" d="M7.4 12.4l3.1 3.2 6.2-6.6"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
  };

  /* Bloom glyphs: 8 shapes x 6 colours, chosen by a hash of the date. */
  const starPoly = (n, r1, r2) => {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / n;
      p.push(`${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`);
    }
    return `<polygon points="${p.join(' ')}" fill="currentColor"/>`;
  };
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const STAMP = [0, 72, 144, 216, 288].map(a => `<ellipse cx="12" cy="6.6" rx="3.6" ry="5.2" fill="var(--petal)" transform="rotate(${a} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="3" fill="var(--petal-mid)"/>';
  const glyphSVG = k => `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${(hash(k) % 4) * 15}deg)">${STAMP}</svg>`;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const truncate = (s, n = 28) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  /* ---------- Stickers ---------- */
  // Fixed colours: stickers are physical objects, so they look the same in light and dark.
  const S_INK = '#1E1B18', S_RED = '#C23A1C', S_BLUSH = '#F2C4BE', S_BUTTER = '#F2DF9B', S_SAGE = '#CDEBB0', S_WHITE = '#FFFDF6';
  const sv = (vb, body) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
  const petals = [0, 1, 2, 3, 4].map(i => `<ellipse cx="50" cy="27" rx="13" ry="21" transform="rotate(${i * 72} 50 50)" fill="${S_BLUSH}" stroke="${S_INK}" stroke-width="2.6"/>`).join('');
  const STICKERS = {
    coffee: { label: 'Coffee', w: 76, art: sv('0 0 100 100', `<g fill="none" stroke="${S_INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M38 24c-5-5 5-8 0-14M50 24c-5-5 5-8 0-14M62 24c-5-5 5-8 0-14"/><path d="M74 46c11-3 16 4 14 12-2 8-10 10-17 8"/><path d="M20 34h56l-6 46c-.7 5-4.3 8-9.3 8H35.3c-5 0-8.6-3-9.3-8z" fill="${S_WHITE}"/><path d="M27 52c14 3 28 3 44 0" stroke="${S_RED}" stroke-width="3"/></g>`) },
    flower: { label: 'Flower', w: 56, art: sv('0 0 100 100', petals + `<circle cx="50" cy="50" r="10" fill="${S_BUTTER}" stroke="${S_INK}" stroke-width="2.6"/>`) },
    sparkle: { label: 'Sparkle', w: 36, art: sv('0 0 100 100', `<path d="M50 6C54 38 62 46 94 50 62 54 54 62 50 94 46 62 38 54 6 50 38 46 46 38 50 6z" fill="${S_BUTTER}" stroke="${S_INK}" stroke-width="3.6" stroke-linejoin="round"/>`) },
    heart: { label: 'Heart', w: 50, art: sv('0 0 100 100', `<path d="M50 88C20 66 7 48 13 31 19 14 42 12 50 31 58 12 81 14 87 31 93 48 80 66 50 88z" fill="${S_BLUSH}" stroke="${S_INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M27 33c3-6 9-8 14-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`) },
    smiley: { label: 'Smiley', w: 54, art: sv('0 0 100 100', `<path d="M50 8c25 0 43 17 42 42-1 25-19 42-43 41C25 90 8 73 9 49 10 25 26 8 50 8z" fill="${S_BUTTER}" stroke="${S_INK}" stroke-width="3.4"/><ellipse cx="37" cy="42" rx="5" ry="7" fill="${S_INK}"/><ellipse cx="63" cy="42" rx="5" ry="7" fill="${S_INK}"/><path d="M31 60c10 13 28 13 38 0" fill="none" stroke="${S_INK}" stroke-width="3.6" stroke-linecap="round"/>`) },
    sun: { label: 'Sun', w: 58, art: sv('0 0 100 100', `<g stroke="${S_INK}" stroke-width="3.4" stroke-linecap="round"><path d="M50 6v12M50 82v12M6 50h12M82 50h12M19 19l8 8M73 73l8 8M19 81l8-8M73 27l8-8"/></g><circle cx="50" cy="50" r="22" fill="${S_BUTTER}" stroke="${S_INK}" stroke-width="3.4"/>`) },
    book: { label: 'Open book', w: 66, art: sv('0 0 100 80', `<g stroke="${S_INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M50 18C38 10 22 8 8 12v54c14-4 30-2 42 6 12-8 28-10 42-6V12C78 8 62 10 50 18z" fill="${S_WHITE}"/><path d="M50 18v54" fill="none"/><path d="M18 26c8-2 16-1 24 2M18 36c8-2 16-1 24 2M18 46c8-2 16-1 24 2M58 28c8-3 16-4 24-2M58 38c8-3 16-4 24-2M58 48c8-3 16-4 24-2" fill="none" stroke-width="2.2" opacity=".55"/></g>`) },
    pin: { label: 'Push pin', w: 34, art: sv('0 0 60 84', `<path d="M30 44v36" stroke="#8C877E" stroke-width="3.4" stroke-linecap="round"/><circle cx="30" cy="28" r="21" fill="${S_RED}"/><circle cx="22" cy="20" r="6.5" fill="#fff" opacity=".55"/>`) },
    arrow: { label: 'Squiggle arrow', w: 66, art: sv('0 0 100 100', `<g fill="none" stroke="${S_INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 84c20-3 35-14 40-30 6-18-6-27-15-19-9 9 6 22 23 15 14-6 23-20 28-36"/><path d="M73 17l13-4 2 14"/></g>`) },
    stamp: { label: 'Star stamp', w: 46, art: sv('0 0 24 24', starPoly(8, 11.5, 5).replace('currentColor', S_RED)) },
    tape: { label: 'Washi tape', w: 100, art: sv('0 0 120 34', `<defs><pattern id="wt" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="${S_SAGE}"/><rect width="3.5" height="9" fill="#fff" opacity=".5"/></pattern></defs><path d="M4 3l4 4-4 4 4 4-4 4 4 4-4 4 4 4h104l4-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4z" fill="url(#wt)" opacity=".92"/>`) },
    make: { label: 'Make it happen', w: 122, text: true, art: `<span class="tx tx-marker">make<br>it happen</span>${sv('0 0 120 14', `<path d="M6 8c30-6 70-6 108-2" fill="none" stroke="${S_INK}" stroke-width="3" stroke-linecap="round"/>`)}` },
    slow: { label: 'Slow morning', w: 116, text: true, art: `<span class="tx tx-pill" style="background:${S_BLUSH}">slow morning</span>` },
    priority: { label: 'High priority', w: 112, text: true, art: `<span class="tx tx-pill" style="background:${S_BUTTER}">high priority</span>` },
    note: { label: 'Sticky note', w: 98, text: true, art: `<span class="tx tx-note">life's tough,<br>take a <b>break</b> ♡</span>` },
    gotthis: { label: 'You got this', w: 112, text: true, art: `<span class="tx tx-circled">YOU GOT<br>THIS${sv('0 0 120 70', `<path d="M60 5C26 4 5 18 6 36c1 18 26 29 56 28 31-1 52-14 51-31C112 16 88 6 54 9" fill="none" stroke="${S_RED}" stroke-width="3" stroke-linecap="round"/>`)}</span>` },
    appreciate: { label: 'Appreciate everything', w: 134, text: true, art: `<span class="tx tx-marker tx-big">APPRECIATE<br>EVERYTHING</span>` },
    rest: { label: 'Find rest', w: 106, text: true, art: `<span class="tx tx-marker">find rest</span>${sv('0 0 120 16', `<path d="M8 5c34 4 70 4 106 0M22 12c26 2 52 2 78 0" fill="none" stroke="${S_INK}" stroke-width="2.6" stroke-linecap="round"/>`)}` },
  };
  const DEFAULT_STICKERS = () => [
    { type: 'coffee', where: 'paper', x: 86, y: 64, r: 8 },
    { type: 'flower', where: 'paper', x: 67, y: 38, r: -10 },
    { type: 'sparkle', where: 'paper', x: 73, y: 86, r: 12 },
    { type: 'pin', where: 'bloom', x: 90, y: 6, r: 0 },
    { type: 'make', where: 'bloom', x: 78, y: -30, r: -6 },
  ].map(s => ({ id: uid(), s: 1, ...s }));
  const cleanSticker = s => (s && STICKERS[s.type] && (s.where === 'paper' || s.where === 'bloom') ? {
    id: typeof s.id === 'string' && s.id ? s.id : uid(), type: s.type, where: s.where,
    x: Math.min(Math.max(Number(s.x) || 50, 0), 100), y: Number.isFinite(s.y) ? Math.round(s.y) : 40,
    r: Number.isFinite(s.r) ? s.r % 360 : 0, s: Math.min(Math.max(Number(s.s) || 1, .5), 2),
  } : null);

  function stickerHTML(st) {
    const def = STICKERS[st.type];
    const sel = ui.selSticker === st.id;
    const cls = ['stk'];
    if (def.text) cls.push('stk-text');
    if (sel) cls.push('sel');
    if (st.y < 0) cls.push('b');
    if (ui.newSticker === st.id) cls.push('slap');
    const pos = st.y < 0 ? `bottom:${-st.y}px` : `top:${st.y}px`;
    return `<div class="${cls.join(' ')}" data-sid="${st.id}" tabindex="0" role="group" aria-roledescription="sticker" aria-label="${def.label}${sel ? '. Arrow keys move it, R rotates, plus and minus resize, Delete removes' : '. Press Enter to select'}" style="left:${st.x}%;${pos};--w:${Math.round(def.w * st.s)}px;--r:${st.r}deg">${def.art}${sel ? `<button type="button" class="stk-x" data-stk-remove aria-label="Remove ${def.label} sticker">${ICON.x}</button>` : ''}</div>`;
  }
  function renderStickers() {
    document.body.classList.toggle('no-stickers', !!state.settings.stickersHidden);
    for (const where of ['paper', 'bloom']) {
      $(`#stk-${where}`).innerHTML = state.stickers.filter(s => s.where === where).map(stickerHTML).join('');
    }
    ui.newSticker = null;
    $('#stkHide').checked = !!state.settings.stickersHidden;
  }
  const focusSticker = id => { const el = id && $(`.stk[data-sid="${id}"]`); if (el) el.focus({ preventScroll: true }); };
  const stickerById = id => state.stickers.find(s => s.id === id);

  function addSticker(type) {
    const st = { id: uid(), type, where: 'paper', x: Math.round(55 + Math.random() * 35), y: Math.round(34 + Math.random() * 56), r: Math.round(Math.random() * 24 - 12), s: 1 };
    state.stickers.push(st);
    state.settings.stickersHidden = false;
    ui.newSticker = st.id;
    ui.selSticker = st.id;
    save();
    renderStickers();
    announce(`${STICKERS[type].label} sticker added to your page. Drag it, or use the arrow keys to move it.`);
  }
  function removeSticker(id) {
    const st = stickerById(id);
    if (!st) return;
    const before = snapshot();
    state.stickers = state.stickers.filter(s => s.id !== id);
    ui.selSticker = null;
    save();
    renderStickers();
    toast(`Removed the ${STICKERS[st.type].label.toLowerCase()} sticker.`, { undo: before });
    $('#stkBtn').focus();
  }
  function updateSticker(id, fn) {
    const st = stickerById(id);
    if (!st) return;
    fn(st);
    st.x = Math.min(Math.max(st.x, 0), 100);
    st.s = Math.min(Math.max(st.s, .5), 2);
    save();
    renderStickers();
    focusSticker(id);
  }
  function stickerKey(e, el) {
    const id = el.dataset.sid, k = e.key;
    const st = stickerById(id);
    if (!st) return;
    const big = e.shiftKey;
    const handled = () => e.preventDefault();
    if (k === 'Enter' || k === ' ') { handled(); ui.selSticker = ui.selSticker === id ? null : id; renderStickers(); focusSticker(id); }
    else if (k === 'Escape') { handled(); ui.selSticker = null; renderStickers(); focusSticker(id); }
    else if (k === 'Delete' || k === 'Backspace') { handled(); removeSticker(id); }
    else if (k === 'ArrowLeft' || k === 'ArrowRight') { handled(); updateSticker(id, s => { s.x += (k === 'ArrowLeft' ? -1 : 1) * (big ? 5 : 1); }); }
    else if (k === 'ArrowUp' || k === 'ArrowDown') {
      handled();
      updateSticker(id, s => {
        s.y += (k === 'ArrowUp' ? -1 : 1) * (big ? 20 : 4);
        if (st.y < 0 && s.y >= 0) s.y = -1; // stay anchored to the bottom
      });
    }
    else if (k.toLowerCase() === 'r') { handled(); updateSticker(id, s => { s.r = (s.r + (big ? -15 : 15)) % 360; }); }
    else if (k === '+' || k === '=') { handled(); updateSticker(id, s => { s.s = +(s.s + .1).toFixed(2); }); }
    else if (k === '-' || k === '_') { handled(); updateSticker(id, s => { s.s = +(s.s - .1).toFixed(2); }); }
  }
  function stickerPointerDown(e) {
    const el = e.target.closest('.stk');
    if (!el || e.target.closest('.stk-x')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const st = stickerById(el.dataset.sid);
    const layer = el.parentElement;
    const lr = layer.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const cx0 = er.left + er.width / 2 - lr.left, cy0 = er.top + er.height / 2 - lr.top;
    const halfH = el.offsetHeight / 2;
    const sx = e.clientX, sy = e.clientY;
    let moved = false, pos = null;
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    const move = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      const cx = Math.min(Math.max(cx0 + dx, 0), lr.width);
      const cy = Math.min(Math.max(cy0 + dy, -halfH), lr.height + halfH);
      pos = { x: cx / lr.width * 100, cy };
      el.classList.remove('b');
      el.style.left = pos.x + '%';
      el.style.top = cy + 'px';
      el.style.bottom = 'auto';
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.classList.remove('dragging');
      if (moved && pos) {
        st.x = +pos.x.toFixed(2);
        // Keep each sticker anchored to the edge it is nearest, so it stays put as lists grow.
        st.y = pos.cy > lr.height / 2 ? -Math.max(1, Math.round(lr.height - pos.cy)) : Math.round(pos.cy);
        ui.selSticker = st.id;
        save();
      } else {
        ui.selSticker = ui.selSticker === st.id ? null : st.id;
      }
      renderStickers();
      focusSticker(st.id);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  function openTray(open) {
    const tray = $('#tray'), btn = $('#stkBtn');
    tray.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) { openMenu(false); tray.querySelector('.tray-item').focus(); }
  }
  function bindStickers() {
    $('#trayGrid').innerHTML = Object.entries(STICKERS).map(([k, d]) =>
      `<button type="button" class="tray-item" data-add="${k}" aria-label="Add ${d.label} sticker" title="${d.label}"><span class="tray-art ${d.text ? 'stk-text' : ''}" style="--w:${Math.min(d.w, 68)}px">${d.art}</span></button>`).join('');
    $('#stkBtn').addEventListener('click', () => openTray($('#tray').hidden));
    $('#trayGrid').addEventListener('click', e => {
      const b = e.target.closest('[data-add]');
      if (b) addSticker(b.dataset.add);
    });
    $('#stkHide').addEventListener('change', e => { state.settings.stickersHidden = e.target.checked; ui.selSticker = null; save(); renderStickers(); });
    $('#stkReset').addEventListener('click', () => {
      const before = snapshot();
      state.stickers = DEFAULT_STICKERS(); state.settings.stickersHidden = false; ui.selSticker = null;
      save(); renderStickers();
      toast('Stickers reset.', { undo: before });
    });
    $('#stkClear').addEventListener('click', () => {
      if (!state.stickers.length) return;
      const before = snapshot();
      state.stickers = []; ui.selSticker = null;
      save(); renderStickers();
      toast('Removed all stickers.', { undo: before });
    });
    $('#tray').addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); openTray(false); $('#stkBtn').focus(); }
    });
    for (const where of ['paper', 'bloom']) {
      const layer = $(`#stk-${where}`);
      layer.addEventListener('pointerdown', stickerPointerDown);
      layer.addEventListener('click', e => { const x = e.target.closest('[data-stk-remove]'); if (x) removeSticker(x.closest('.stk').dataset.sid); });
    }
    document.addEventListener('pointerdown', e => {
      if (ui.selSticker && !e.target.closest('.stk')) { ui.selSticker = null; renderStickers(); }
      if (!$('#tray').hidden && !e.target.closest('#tray, #stkBtn')) openTray(false);
    });
  }


  /* ---------- Projects ---------- */
  const PROJECTS = [
    { id: 'atmx', label: 'ATMx', color: '#6FA3D6', tags: ['atmx'] },
    { id: 'atmx-ksa', label: 'ATMx KSA', color: '#7DB85F', tags: ['ksa', 'atmxksa', 'atmx-ksa'] },
    { id: 'atmx-egypt', label: 'ATMx Egypt', color: '#E39A55', tags: ['egypt', 'atmxegypt', 'atmx-egypt'] },
    { id: 'credit', label: 'Credit proposal', color: '#9C88DD', tags: ['credit', 'cp', 'creditproposal', 'credit-proposal'] },
    { id: 'others', label: 'Others', color: '#E58FAE', tags: ['others', 'other'] },
  ];
  const PROJ = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const TAG_TO_PROJ = Object.fromEntries(PROJECTS.flatMap(p => p.tags.map(t => [t, p.id])));
  const projPill = (id, extra = '') => `<span class="pill proj-pill" data-proj="${id}"${extra}>${esc(PROJ[id].label)}</span>`;

  /* ---------- State & storage ---------- */
  const defaultState = () => ({ version: 1, tasks: [], history: {}, stickers: DEFAULT_STICKERS(), settings: { theme: 'system', singleKey: true, doneTodayOpen: false, stickersHidden: false, projectFilter: 'all', lastProject: 'others', scene: 'auto', notesView: 'grid', notesSeeded: false } , notes: [] });
  const cleanTask = t => ({
    id: typeof t.id === 'string' && t.id ? t.id : uid(),
    text: String(t.text).slice(0, 500),
    due: KEY_RE.test(t.due) ? t.due : null,
    starred: !!t.starred,
    done: !!t.done,
    doneAt: Number.isFinite(t.doneAt) ? t.doneAt : (t.done ? Date.now() : null),
    createdAt: Number.isFinite(t.createdAt) ? t.createdAt : Date.now(),
    order: Number.isFinite(t.order) ? t.order : 0,
    project: PROJ[t.project] ? t.project : 'others',
    priority: [1, 2, 3].includes(t.priority) ? t.priority : 0,
    remind: /^\d{2}:\d{2}$/.test(t.remind) ? t.remind : null,
    remindedOn: KEY_RE.test(t.remindedOn) ? t.remindedOn : null,
  });
  const NOTE_TYPES = ['note', 'checklist', 'journal'];
  const COVERS = ['sage', 'lavender', 'cream', 'blue', 'butter', 'blush'];
  const cleanNote = n => ({
    id: typeof n.id === 'string' && n.id ? n.id : uid(),
    type: NOTE_TYPES.includes(n.type) ? n.type : 'note',
    title: String(n.title || '').slice(0, 200),
    html: typeof n.html === 'string' ? n.html.slice(0, 200000) : '',
    items: Array.isArray(n.items) ? n.items.filter(i => i && typeof i.text === 'string').slice(0, 500).map(i => ({ id: typeof i.id === 'string' && i.id ? i.id : uid(), text: i.text.slice(0, 500), done: !!i.done })) : [],
    cover: COVERS.includes(n.cover) ? n.cover : 'cream',
    pattern: Number.isInteger(n.pattern) && n.pattern >= 0 && n.pattern < 4 ? n.pattern : 0,
    mood: Number.isInteger(n.mood) && n.mood >= 0 && n.mood < 5 ? n.mood : null,
    pinned: !!n.pinned,
    fav: !!n.fav,
    createdAt: Number.isFinite(n.createdAt) ? n.createdAt : Date.now(),
    updatedAt: Number.isFinite(n.updatedAt) ? n.updatedAt : Date.now(),
  });
  const normalize = s => {
    const d = defaultState();
    if (!s || typeof s !== 'object') return d;
    const tasks = Array.isArray(s.tasks) ? s.tasks.filter(t => t && typeof t.text === 'string' && t.text.trim()).map(cleanTask) : [];
    const seen = new Set();
    tasks.forEach(t => { if (seen.has(t.id)) t.id = uid(); seen.add(t.id); });
    tasks.sort((a, b) => a.order - b.order).forEach((t, i) => { t.order = i; });
    const history = {};
    if (s.history && typeof s.history === 'object') {
      for (const [k, v] of Object.entries(s.history)) {
        if (KEY_RE.test(k) && v && Number.isFinite(v.total) && Number.isFinite(v.done)) history[k] = { total: v.total, done: v.done };
      }
    }
    const settings = { ...d.settings, ...(s.settings && typeof s.settings === 'object' ? s.settings : {}) };
    if (!['system', 'light', 'dark'].includes(settings.theme)) settings.theme = 'system';
    if (!(s.settings && s.settings.scene)) settings.scene = settings.theme === 'dark' ? 'dusk' : settings.theme === 'light' ? 'lavender' : 'auto';
    if (!['auto', 'lavender', 'golden', 'pastel', 'meadow', 'dusk', 'canvas'].includes(settings.scene)) settings.scene = 'auto';
    if (!['grid', 'list'].includes(settings.notesView)) settings.notesView = 'grid';
    const notes = Array.isArray(s.notes) ? s.notes.filter(n => n && typeof n === 'object').map(cleanNote) : [];
    if (settings.projectFilter !== 'all' && !PROJ[settings.projectFilter]) settings.projectFilter = 'all';
    if (!PROJ[settings.lastProject]) settings.lastProject = 'others';
    const stickers = Array.isArray(s.stickers) ? s.stickers.map(cleanSticker).filter(Boolean) : DEFAULT_STICKERS();
    return { version: 1, tasks, history, stickers, settings, notes };
  };

  let storageOK = true;
  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      localStorage.setItem(STORAGE_KEY + '.probe', '1');
      localStorage.removeItem(STORAGE_KEY + '.probe');
      return normalize(raw ? JSON.parse(raw) : null);
    } catch (e) { storageOK = false; return defaultState(); }
  };
  let state = load();

  const ui = {
    view: 'today',
    editing: null,
    draft: '',
    justAdded: null,
    pending: new Map(),   // id -> timeout (checked tasks lingering in Today)
    ignored: new Set(),   // quick-add words the user un-chipped
    day: todayKey(),
    gridFocus: todayKey(),
    wasBloomed: false,
    rendering: false,
    selSticker: null,
    newSticker: null,
  };

  const byId = id => state.tasks.find(t => t.id === id);
  const doneDay = t => (t.doneAt ? keyOf(new Date(t.doneAt)) : null);

  const todayStats = () => {
    const tk = todayKey();
    const open = state.tasks.filter(t => !t.done && t.due && t.due <= tk).length;
    const done = state.tasks.filter(t => t.done && doneDay(t) === tk).length;
    return { total: open + done, done };
  };
  const isBloomed = e => !!e && e.total > 0 && e.done >= e.total;

  const save = () => {
    // Only today's entry is ever rewritten, so past days stay honest.
    state.history[todayKey()] = todayStats();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); storageOK = true; }
    catch (e) { storageOK = false; }
    $('#storageBanner').hidden = storageOK;
    document.dispatchEvent(new CustomEvent('saba:change'));
  };

  /* ---------- Quick-add parsing ---------- */
  const WD = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  const MO_RE = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  const PRE = '(?:\\b(?:on|by|due)\\s+)?';
  const monthDay = (mon, day) => {
    const mi = MON3.findIndex(m => m.toLowerCase() === mon.toLowerCase().slice(0, 3));
    const d = +day, t = today();
    if (mi < 0 || d < 1) return null;
    let dt = new Date(t.getFullYear(), mi, d);
    if (dt.getMonth() !== mi) return null;
    if (dt < t) dt = new Date(t.getFullYear() + 1, mi, d);
    return dt;
  };
  const DATE_RULES = [
    { re: new RegExp(PRE + '\\bin\\s+(\\d{1,3})\\s+days?\\b', 'gi'), fn: m => addDays(today(), +m[1]) },
    { re: new RegExp(PRE + '\\bnext\\s+week\\b', 'gi'), fn: () => { const t = today(); return addDays(t, ((1 - t.getDay() + 7) % 7) || 7); } },
    { re: /\b(today|tod)\b/gi, fn: () => today() },
    { re: /\b(tomorrow|tmrw?)\b/gi, fn: () => addDays(today(), 1) },
    { re: new RegExp(PRE + '\\b' + MO_RE + '\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b', 'gi'), fn: m => monthDay(m[1], m[2]) },
    { re: new RegExp(PRE + '\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+' + MO_RE + '\\b', 'gi'), fn: m => monthDay(m[2], m[1]) },
    { re: new RegExp(PRE + '\\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues|tue|wed|thurs|thur|thu|fri|sat)\\b', 'gi'),
      fn: m => { const t = today(); const w = WD[m[1].toLowerCase().slice(0, 3)]; return addDays(t, ((w - t.getDay() + 7) % 7) || 7); } },
  ];
  const STAR_RE = /(^|\s)!+(?=\s|$)/;
  const TAG_RE = /(^|\s)#([a-z][a-z-]*)(?=\s|$)/gi;

  function parse(input) {
    let text = input, due = null, starred = false, project = null;
    const chips = [];
    outer: for (const rule of DATE_RULES) {
      rule.re.lastIndex = 0;
      for (const m of text.matchAll(rule.re)) {
        const raw = m[0].trim().toLowerCase();
        if (ui.ignored.has(raw)) continue;
        const d = rule.fn(m);
        if (!d) continue;
        due = keyOf(d);
        text = text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length);
        chips.push({ kind: 'date', raw, label: relLabel(due) === shortDate(due) ? shortDate(due) : `${relLabel(due)} · ${shortDate(due)}` });
        break outer;
      }
    }
    if (!ui.ignored.has('!')) {
      const m = text.match(STAR_RE);
      if (m) {
        starred = true;
        text = text.slice(0, m.index) + m[1] + text.slice(m.index + m[0].length);
        chips.push({ kind: 'star', raw: '!', label: 'Highlighted' });
      }
    }
    for (const m of text.matchAll(TAG_RE)) {
      const raw = '#' + m[2].toLowerCase();
      const pid = TAG_TO_PROJ[m[2].toLowerCase()];
      if (!pid || ui.ignored.has(raw)) continue;
      project = pid;
      text = text.slice(0, m.index) + m[1] + text.slice(m.index + m[0].length);
      chips.push({ kind: 'project', raw, label: PROJ[pid].label });
      break;
    }
    text = text.replace(/\s+/g, ' ').trim();
    return { text, due, starred, project, chips };
  }

  /* ---------- Views ---------- */
  const inView = (view, t) => {
    const tk = todayKey();
    switch (view) {
      case 'today': return !t.done && !!t.due && t.due <= tk;
      case 'upcoming': return !t.done && !!t.due && t.due > tk;
      case 'someday': return !t.done && !t.due;
      case 'done': return t.done;
    }
    return false;
  };
  const TITLES = {
    today: '<span class="vt-big">Today’s To-Do List</span>',
    upcoming: '<span class="vt-big">Coming Up</span>',
    someday: '<span class="vt-big">Someday</span>',
    done: '<span class="vt-big">Done &amp; dusted</span>',
  };
  const defaultDue = () => ({ today: todayKey(), upcoming: keyOf(addDays(today(), 1)), someday: null, done: todayKey() }[ui.view]);
  const viewOfTask = t => VIEWS.find(v => inView(v, t));
  const byOrder = (a, b) => a.order - b.order;
  const filt = () => state.settings.projectFilter;
  const visible = t => filt() === 'all' || t.project === filt();
  const projIndex = id => PROJECTS.findIndex(p => p.id === id);

  /* ---------- Rendering ---------- */
  function taskHTML(t, { drag = true, meta = '', metaClass = '' } = {}) {
    const editing = ui.editing === t.id;
    const cls = ['task'];
    if (t.done) cls.push('done');
    if (t.starred) cls.push('starred');
    if (ui.justAdded === t.id) cls.push('enter');
    if (editing) cls.push('editing');
    const label = esc(t.text);
    const extra = (t.priority ? `<span class="prio p${t.priority}">${PRIO[t.priority]}</span>` : '') +
      (t.remind && !t.done ? `<span class="remind">${ICON.bell}${fmtTime(t.remind)}</span>` : '');
    const body = editing
      ? `<input class="edit-input" type="text" maxlength="500" value="${esc(ui.draft)}" aria-label="Edit task text">
         <div class="edit-tools" role="group" aria-label="Task options">
           <label class="tool-date">${ICON.cal}<span class="sr-only">Date</span><input type="date" class="edit-date" value="${t.due || ''}" aria-label="Date"></label>
           ${t.due ? '<button type="button" class="tool-btn" data-act="clear-date">Clear date</button>' : ''}
           <label class="tool-proj"><span class="sr-only">Project</span><select class="edit-project proj-select" data-proj="${t.project}" aria-label="Project">${PROJECTS.map(p => `<option value="${p.id}" ${p.id === t.project ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select></label>
           <label class="tool-prio"><span class="sr-only">Priority</span><select class="edit-priority prio-select" data-p="${t.priority}" aria-label="Priority">${PRIO.map((p, i) => `<option value="${i}" ${i === t.priority ? 'selected' : ''}>${i ? p + ' priority' : 'No priority'}</option>`).join('')}</select></label>
           <label class="tool-date tool-time">${ICON.bell}<span class="sr-only">Reminder</span><input type="time" class="edit-remind" value="${t.remind || ''}" aria-label="Reminder time${t.due ? '' : ' (sets the date to today)'}"></label>
           <button type="button" class="tool-btn" data-act="star" aria-pressed="${t.starred}">${t.starred ? 'Unstar' : 'Star'}</button>
           <button type="button" class="tool-btn danger" data-act="delete">Delete</button>
           <button type="button" class="tool-btn primary" data-act="save">Save</button>
         </div>`
      : `<span class="text" data-act="edit"><span class="s">${label}</span></span>${meta || extra ? `<span class="meta ${metaClass}">${extra}${meta ? `<span>${meta}</span>` : ''}</span>` : ''}`;
    return `<li class="${cls.join(' ')}" data-id="${t.id}">
      ${drag && !editing ? `<button type="button" class="icon-btn handle" tabindex="-1" aria-hidden="true" title="Drag to reorder (or Alt+↑/↓)">${ICON.grip}</button>` : '<span class="handle-spacer"></span>'}
      <label class="check"><input type="checkbox" ${t.done ? 'checked' : ''} aria-label="${label}">${ICON.box}</label>
      <div class="body">${body}</div>
      ${editing ? '' : `<div class="actions">
        <button type="button" class="icon-btn star" data-act="star" aria-pressed="${t.starred}" aria-label="Highlight ${label}" title="Highlight (S)">${ICON.star}</button>
        <button type="button" class="icon-btn del" data-act="delete" aria-label="Delete ${label}" title="Delete">${ICON.x}</button>
      </div>`}
    </li>`;
  }

  const PRIO = ['None', 'Low', 'Medium', 'High'];
  const fmtTime = hm => { const [h, m] = hm.split(':').map(Number); return `${((h + 11) % 12) + 1}${m ? ':' + pad(m) : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const listHTML = (tasks, group, opts = {}) =>
    `<ul class="tasks" data-group="${group}">${tasks.map(t => taskHTML(t, typeof opts === 'function' ? opts(t) : opts)).join('')}</ul>`;

  const STAR_ART = '<svg viewBox="0 0 24 24" aria-hidden="true">' + starPoly(8, 11.5, 5.6) + '</svg>';

  function emptyHTML(kind) {
    const copy = {
      today: ['A blank page. What will <mark class="hl">today</mark> hold?', 'Type below and press Enter.'],
      bloomed: ['All done. Today <mark class="hl">bloomed</mark>.', 'Your year just grew a little.'],
      upcoming: ['Nothing on the <mark class="hl">horizon</mark>. Enjoy the quiet.', 'Try “dentist fri” or “pay rent dec 1”.'],
      someday: ['Ideas without a date <mark class="hl">live here</mark>.', 'Anything you add here stays undated.'],
      done: ['Nothing crossed off yet. <mark class="hl">Start small</mark>.', ''],
    }[kind];
    const art = { today: 'coffee', bloomed: 'flower', upcoming: 'sun', someday: 'book', done: 'heart' }[kind];
    return `<div class="empty ${kind === 'bloomed' ? 'bloomed' : ''}"><span class="empty-art" style="--w:${kind === 'bloomed' ? 70 : 62}px">${STICKERS[art].art}</span><span>${copy[0]}</span>${copy[1] ? `<span class="sub">${copy[1]}</span>` : ''}</div>`;
  }

  function renderPanel({ avoid = null } = {}) {
    const panel = $('#panel');
    // Remember focus so keyboard users never lose their place.
    const active = document.activeElement;
    const focusRowEl = active && active.closest ? active.closest('#panel li.task') : null;
    let focusId = focusRowEl ? focusRowEl.dataset.id : null;
    let neighbours = [];
    if (focusRowEl) {
      const rows = $$('#panel li.task');
      const i = rows.indexOf(focusRowEl);
      neighbours = [...rows.slice(i + 1), ...rows.slice(0, i).reverse()].map(r => r.dataset.id);
    }
    const focusedAct = active && active.dataset ? active.dataset.act : null;

    const tk = todayKey();
    const v = ui.view;
    let html = '';
    const all = filt() === 'all';
    const fromLabel = t => `Carried over · from ${relLabel(t.due).toLowerCase() === 'yesterday' ? 'yesterday' : shortDate(t.due)}`;
    // One section per project (only when showing all projects and the project has pending tasks).
    const byProject = (tasks, renderList) => PROJECTS.map(p => {
      const list = tasks.filter(t => t.project === p.id);
      if (!list.length) return '';
      return `<section class="group proj-group"><h2 class="group-title">${projPill(p.id)}<span class="group-count" aria-label="${list.length} pending">${list.length}</span></h2>${renderList(list, p.id)}</section>`;
    }).join('');
    if (v === 'today') {
      const inToday = t => (ui.pending.has(t.id) || inView('today', t)) && visible(t);
      const tasks = state.tasks.filter(inToday).sort(byOrder);
      const doneToday = state.tasks.filter(t => t.done && !ui.pending.has(t.id) && doneDay(t) === tk && visible(t)).sort((a, b) => b.doneAt - a.doneAt);
      if (all) {
        html += byProject(tasks, (list, pid) => listHTML(list, 'p-' + pid, t => (t.due < tk ? { meta: fromLabel(t), metaClass: 'overdue' } : {})));
      } else {
        const overdue = tasks.filter(t => t.due < tk);
        const main = tasks.filter(t => t.due === tk);
        if (overdue.length) {
          html += `<section class="group"><h2 class="group-title carried"><span class="pill pill-blush">Carried over</span></h2>${listHTML(overdue, 'overdue', t => ({ meta: fromLabel(t).replace('Carried over · f', 'F'), metaClass: 'overdue' }))}</section>`;
        }
        if (main.length) html += (overdue.length ? '<section class="group"><h2 class="group-title"><span class="pill pill-sage">Today</span></h2>' : '<section>') + listHTML(main, 'today') + '</section>';
      }
      if (!tasks.length) html += emptyHTML(doneToday.length ? 'bloomed' : 'today');
      if (doneToday.length) {
        html += `<details class="done-today" ${state.settings.doneTodayOpen ? 'open' : ''}><summary>${ICON.chev}Done today (${doneToday.length})</summary>${listHTML(doneToday, 'donetoday', t => ({ drag: false, meta: all ? esc(PROJ[t.project].label) : '' }))}</details>`;
      }
    } else if (v === 'upcoming') {
      const tasks = state.tasks.filter(t => inView('upcoming', t) && visible(t)).sort(byOrder);
      if (all) {
        const byDate = (x, y) => (x.due < y.due ? -1 : x.due > y.due ? 1 : x.order - y.order);
        html = byProject(tasks, (list, pid) => listHTML(list.sort(byDate), 'u-' + pid, t => ({ drag: false, meta: relLabel(t.due) === shortDate(t.due) ? shortDate(t.due) : `${relLabel(t.due)} · ${shortDate(t.due)}` }))) || emptyHTML('upcoming');
      } else {
        const dates = [...new Set(tasks.map(t => t.due))].sort();
        html = dates.map(d => `<section class="group"><h2 class="group-title"><span><span class="pill">${relLabel(d) === shortDate(d) ? shortDate(d) : relLabel(d)}</span>${relLabel(d) === shortDate(d) ? '' : ` <span class="pill-sub">${shortDate(d)}</span>`}</span></h2>${listHTML(tasks.filter(t => t.due === d), 'd-' + d)}</section>`).join('') || emptyHTML('upcoming');
      }
    } else if (v === 'someday') {
      const tasks = state.tasks.filter(t => inView('someday', t) && visible(t)).sort(byOrder);
      html = !tasks.length ? emptyHTML('someday') : all ? byProject(tasks, (list, pid) => listHTML(list, 's-' + pid)) : listHTML(tasks, 'someday');
    } else {
      const tasks = state.tasks.filter(t => t.done && visible(t)).sort((a, b) => b.doneAt - a.doneAt);
      const days = [...new Set(tasks.map(doneDay))];
      html = tasks.length
        ? days.map((d, i) => `<section class="group"><h2 class="group-title"><span class="pill pill-sage">${relLabel(d)}</span>${i === 0 ? '<button type="button" class="clear-done" data-act="clear-done">Clear done</button>' : ''}</h2>${listHTML(tasks.filter(t => doneDay(t) === d), 'done-' + d, t => ({ drag: false, meta: all ? esc(PROJ[t.project].label) : '' }))}</section>`).join('')
        : emptyHTML('done');
    }
    ui.rendering = true;
    panel.innerHTML = html;
    ui.rendering = false;
    ui.justAdded = null;

    if (ui.editing) return;
    if (focusId === avoid) focusId = null;
    const target = [focusId, ...neighbours].find(id => id && panel.querySelector(`li[data-id="${id}"]`));
    if (target) {
      const li = panel.querySelector(`li[data-id="${target}"]`);
      const el = (target === focusId && focusedAct && li.querySelector(`[data-act="${focusedAct}"]`)) || li.querySelector('input[type=checkbox]');
      el.focus({ preventScroll: false });
    } else if (focusRowEl) {
      $('#addInput').focus();
    }
  }

  function renderHeader() {
    const t = today();
    $('#dateline').textContent = `${DAYS[t.getDay()]} ${t.getDate()} ${MONTHS[t.getMonth()]}`;
    $('#viewTitle').innerHTML = TITLES[ui.view];
    const counts = {
      today: state.tasks.filter(x => inView('today', x) && visible(x)).length,
      upcoming: state.tasks.filter(x => inView('upcoming', x) && visible(x)).length,
      someday: state.tasks.filter(x => inView('someday', x) && visible(x)).length,
      done: state.tasks.filter(x => x.done && visible(x)).length,
    };
    renderProjectBar();
    $$('#tabs [role=tab]').forEach(tab => {
      const v = tab.dataset.view, sel = v === ui.view;
      tab.setAttribute('aria-selected', sel);
      tab.tabIndex = sel ? 0 : -1;
      tab.querySelector('.count').textContent = counts[v] || '';
    });
    $('#panel').setAttribute('aria-labelledby', 'tab-' + ui.view);
    const todayAll = state.tasks.filter(x => inView('today', x)).length;
    document.title = todayAll ? `(${todayAll}) Saba’s to do list` : 'Saba’s to do list';
  }

  function renderProjectBar() {
    const f = filt();
    const pending = id => state.tasks.filter(t => !t.done && (id === 'all' || t.project === id)).length;
    $('#projects').innerHTML = [{ id: 'all', label: 'All projects' }, ...PROJECTS].map(p =>
      `<button type="button" class="proj-chip" data-filter="${p.id}" aria-pressed="${f === p.id}"${p.id !== 'all' ? ` style="--pc:${p.color}"` : ''}>${p.id !== 'all' ? '<i aria-hidden="true"></i>' : ''}${esc(p.label)}<span class="pc-count">${pending(p.id) || ''}</span></button>`).join('');
    const sel = $('#addProject');
    if (f !== 'all') sel.value = f;
    else if (!sel.dataset.touched) sel.value = state.settings.lastProject;
    sel.dataset.proj = sel.value;
  }
  function setFilter(f) {
    if (f !== 'all' && !PROJ[f]) return;
    if (ui.editing) commitEdit({ refocus: false });
    state.settings.projectFilter = f;
    if (f !== 'all') { $('#addProject').value = f; $('#addProject').dataset.touched = ''; }
    save();
    renderHeader();
    renderPanel();
    renderChips();
    announce(f === 'all' ? 'Showing all projects.' : `Showing ${PROJ[f].label}.`);
  }

  function streaks() {
    const keys = Object.keys(state.history).sort();
    const tk = todayKey();
    const first = keys[0];
    let cur = isBloomed(state.history[tk]) ? 1 : 0;
    let d = addDays(today(), -1);
    while (first && keyOf(d) >= first) {
      const e = state.history[keyOf(d)];
      if (!e || e.total === 0) { d = addDays(d, -1); continue; } // empty days are skipped, not punished
      if (!isBloomed(e)) break;
      cur++; d = addDays(d, -1);
    }
    let best = 0, run = 0;
    for (const k of keys) {
      const e = state.history[k];
      if (!e || e.total === 0) continue;
      if (isBloomed(e)) { run++; best = Math.max(best, run); } else if (k !== tk) run = 0;
    }
    return { cur, best: Math.max(best, cur) };
  }

  function cellState(k, tk) {
    const e = state.history[k];
    if (k > tk) return 'future';
    if (isBloomed(e)) return 'flower';
    if (k === tk) return 'today';
    if (e && e.total > 0) return 'partial';
    return 'blank';
  }
  function cellLabel(k, st) {
    const d = fromKey(k), e = state.history[k];
    const name = `${d.getDate()} ${MONTHS[d.getMonth()]}${k === todayKey() ? ' (today)' : ''}`;
    if (st === 'future') return `${name}: not yet`;
    if (st === 'flower') return `${name}: bloomed, ${e.done} of ${e.total} done`;
    if (!e || e.total === 0) return `${name}: no tasks`;
    return `${name}: ${e.done} of ${e.total} done`;
  }
  const cellInner = (k, st) => (st === 'flower' ? glyphSVG(k) : '<i></i>');

  function renderBloom({ animate = false } = {}) {
    const tk = todayKey();
    const year = today().getFullYear();
    let html = '', blooms = 0;
    for (let m = 0; m < 12; m++) {
      html += `<div class="g-row" role="row"><span class="g-month" role="rowheader" aria-label="${MONTHS[m]}">${MONTHS[m][0]}</span>`;
      for (let day = 1; day <= 31; day++) {
        const date = new Date(year, m, day);
        if (date.getMonth() !== m) { html += '<span class="g-cell void" role="gridcell" aria-hidden="true"></span>'; continue; }
        const k = keyOf(date), st = cellState(k, tk);
        if (st === 'flower') blooms++;
        const cls = ['g-cell', st];
        if (k === tk) cls.push('is-today');
        if (k === tk && animate === 'pulse' && st === 'today') cls.push('pulse');
        if (k === tk && animate === 'bloom' && st === 'flower') cls.push('just-bloomed');
        html += `<span class="${cls.join(' ')}" role="gridcell" data-key="${k}" tabindex="${k === ui.gridFocus ? 0 : -1}" aria-label="${cellLabel(k, st)}">${cellInner(k, st)}</span>`;
      }
      html += '</div>';
    }
    $('#grid').innerHTML = html;
    $('#bloomYear').textContent = year;
    $('#bloomCount').textContent = `${blooms} bloom${blooms === 1 ? '' : 's'}`;

    const s = streaks(), td = todayStats();
    $('#statStreak').innerHTML = `${s.cur}<small>${s.cur === 1 ? 'day' : 'days'}</small>`;
    $('#statBest').textContent = s.best;
    $('#statToday').innerHTML = `${td.done}<small>of ${td.total}</small>`;
    $('#bloomNote').textContent = isBloomed(td)
      ? 'Today bloomed. See you tomorrow.'
      : td.total ? `${td.total - td.done} to go until today blooms.` : "Add something to today's page to start a bloom.";

    // Month strip for narrow screens.
    const t = today(), mo = t.getMonth();
    let strip = '', mBlooms = 0;
    for (let day = 1; day <= 31; day++) {
      const date = new Date(year, mo, day);
      if (date.getMonth() !== mo) { strip += '<span class="g-cell void"></span>'; continue; }
      const k = keyOf(date), st = cellState(k, tk);
      if (st === 'flower') mBlooms++;
      strip += `<span class="g-cell ${st}">${cellInner(k, st)}</span>`;
    }
    $('#monthStripCells').innerHTML = strip;
    $('#monthStripLabel').textContent = `${MONTHS[mo]} · ${mBlooms} bloom${mBlooms === 1 ? '' : 's'} · streak ${s.cur}`;
  }

  function renderAll(opts = {}) {
    renderHeader();
    renderPanel(opts);
    renderBloom(opts);
    renderStickers();
  }

  /* After any change: save, update header + bloom, and celebrate a fresh bloom. */
  function commit({ panel = true, avoid = null } = {}) {
    save();
    const nowBloomed = isBloomed(state.history[todayKey()]);
    const animate = nowBloomed && !ui.wasBloomed ? 'bloom' : false;
    if (animate) announce('Today bloomed.');
    ui.wasBloomed = nowBloomed;
    renderHeader();
    if (panel) renderPanel({ avoid });
    renderBloom({ animate });
    if (animate) {
      const cell = $(`#grid [data-key="${todayKey()}"]`);
      if (cell && cell.offsetParent) {
        const d = today();
        showTip(cell); $('#gridTip').textContent = `${d.getDate()} ${MON3[d.getMonth()]} · bloomed`;
        setTimeout(() => { $('#gridTip').hidden = true; }, 2000);
      }
    }
  }

  /* ---------- Toast & announcements ---------- */
  let undoSnap = null, toastTimer = null;
  const snapshot = () => JSON.stringify({ tasks: state.tasks, stickers: state.stickers, notes: state.notes });
  function toast(msg, { undo = null } = {}) {
    const el = $('#toast');
    $('#toastMsg').textContent = msg;
    undoSnap = undo;
    $('#toastUndo').hidden = !undo;
    el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    armToast();
  }
  function armToast() { clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 6000); }
  function hideToast() { clearTimeout(toastTimer); $('#toast').hidden = true; undoSnap = null; }
  function doUndo() {
    if (!undoSnap) return;
    const snap = JSON.parse(undoSnap);
    state.tasks = snap.tasks;
    state.stickers = snap.stickers;
    if (Array.isArray(snap.notes)) state.notes = snap.notes;
    ui.editing = null;
    ui.selSticker = null;
    hideToast();
    commit();
    renderStickers();
    announce('Undone.');
  }
  let announceTimer;
  function announce(msg) {
    const a = $('#announcer');
    a.textContent = '';
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { a.textContent = msg; }, 50);
  }

  /* ---------- Actions ---------- */
  function addTask(raw, opts = {}) {
    const p = parse(raw);
    const text = p.text || raw.trim();
    if (!text) return;
    const maxOrder = state.tasks.reduce((m, t) => Math.max(m, t.order), -1);
    const project = p.project || opts.project || $('#addProject').value || 'others';
    const t = { id: uid(), text, due: p.due !== null ? p.due : ('due' in opts ? opts.due : defaultDue()), priority: 0, remind: null, remindedOn: null, starred: p.starred, done: false, doneAt: null, createdAt: Date.now(), order: maxOrder + 1, project };
    state.settings.lastProject = project;
    const before = snapshot();
    state.tasks.push(t);
    ui.justAdded = t.id;
    commit();
    const v = viewOfTask(t);
    if (opts.quiet) { announce(`Added: ${text}.`); return t; }
    if (v !== ui.view || !visible(t)) {
      const where = v === 'someday' ? 'Someday' : v === 'today' ? 'Today' : `Upcoming · ${shortDate(t.due)}`;
      toast(`Added to ${PROJ[project].label} · ${where}.`, { undo: before });
    } else {
      announce(`Added: ${text}.`);
    }
  }

  function toggleDone(id, li) {
    const t = byId(id);
    if (!t) return;
    t.done = !t.done;
    t.doneAt = t.done ? Date.now() : null;
    const stillPending = ui.pending.has(id);
    if (stillPending) { clearTimeout(ui.pending.get(id)); ui.pending.delete(id); }

    if (t.done && li) {
      li.classList.add('done');
      const cb = li.querySelector('input[type=checkbox]');
      if (cb) cb.checked = true;
      const pop = document.createElement('span');
      pop.className = 'pop';
      pop.innerHTML = STAR_ART;
      li.querySelector('.check').appendChild(pop);
      setTimeout(() => pop.remove(), 450);
    }

    if (t.done && ui.view === 'today' && li) {
      // Let the strike-through land before the row moves to "Done today".
      ui.pending.set(id, setTimeout(() => { ui.pending.delete(id); if (ui.view === 'today') renderPanel({ avoid: id }); }, reduceMotion() ? 300 : 1200));
      commit({ panel: false });
    } else if (t.done && li && ui.view !== 'done') {
      setTimeout(() => { if (byId(id)) commit({ avoid: id }); }, reduceMotion() ? 150 : 500);
      save();
      renderBloom();
      renderHeader();
    } else {
      commit({ avoid: t.done ? null : (ui.view === 'done' ? id : null) });
    }
    const s = todayStats();
    if (t.done) announce(`Completed. ${s.done} of ${s.total} done today.`);
    else if (ui.view === 'done') toast(`Marked “${truncate(t.text)}” not done.`);
    else announce(`Marked not done: ${t.text}.`);
  }

  function toggleStar(id) {
    const t = byId(id);
    if (!t) return;
    t.starred = !t.starred;
    commit();
    announce(t.starred ? 'Highlighted.' : 'Highlight removed.');
  }

  function deleteTask(id) {
    const t = byId(id);
    if (!t) return;
    const before = snapshot();
    const finish = () => {
      state.tasks = state.tasks.filter(x => x.id !== id);
      if (ui.editing === id) ui.editing = null;
      commit({ avoid: id });
      toast(`Deleted “${truncate(t.text)}”.`, { undo: before });
    };
    const li = $(`#panel li[data-id="${id}"]`);
    if (li && !reduceMotion()) {
      // Move focus first so it does not get lost when the row disappears.
      li.style.height = li.offsetHeight + 'px';
      void li.offsetHeight;
      li.classList.add('leaving');
      li.style.height = '0px';
      setTimeout(finish, 200);
    } else finish();
  }

  function clearDone() {
    const n = state.tasks.filter(t => t.done).length;
    if (!n) return;
    const before = snapshot();
    state.tasks = state.tasks.filter(t => !t.done);
    commit();
    toast(`Cleared ${n} done task${n === 1 ? '' : 's'}.`, { undo: before });
    $('#addInput').focus();
  }

  function reorder(ids) {
    const orders = ids.map(id => byId(id).order).sort((a, b) => a - b);
    ids.forEach((id, i) => { byId(id).order = orders[i]; });
  }

  function moveTask(id, dir) {
    const li = $(`#panel li[data-id="${id}"]`);
    if (!li) return;
    const ul = li.parentElement;
    if (!li.querySelector('.handle')) return;
    const ids = $$(':scope > li.task', ul).map(r => r.dataset.id);
    const i = ids.indexOf(id), j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorder(ids);
    commit();
    announce(`Moved to position ${j + 1} of ${ids.length}.`);
  }

  /* Editing */
  function startEdit(id, focusDate = false, focusProject = false) {
    const t = byId(id);
    if (!t) return;
    if (ui.editing && ui.editing !== id) commitEdit({ refocus: false });
    ui.editing = id;
    ui.draft = t.text;
    renderPanel();
    const li = $(`#panel li[data-id="${id}"]`);
    if (!li) return;
    const el = focusProject ? li.querySelector('.edit-project') : focusDate ? li.querySelector('.edit-date') : li.querySelector('.edit-input');
    el.focus();
    if (focusProject) return;
    if (!focusDate) el.setSelectionRange(el.value.length, el.value.length);
    if (focusDate && el.showPicker) { try { el.showPicker(); } catch (e) { /* needs user gesture */ } }
  }
  function commitEdit({ refocus = true } = {}) {
    const id = ui.editing;
    if (!id) return;
    const t = byId(id);
    ui.editing = null;
    if (!t) { renderPanel(); return; }
    const text = ui.draft.replace(/\s+/g, ' ').trim();
    if (!text) { renderPanel(); deleteTask(id); return; }
    t.text = text;
    commit();
    if (refocus) focusRow(id);
  }
  function cancelEdit() {
    const id = ui.editing;
    ui.editing = null;
    renderPanel();
    focusRow(id);
  }
  function setDue(id, due) {
    const t = byId(id);
    if (!t) return;
    const before = snapshot();
    if (ui.editing === id) { const txt = ui.draft.replace(/\s+/g, ' ').trim(); if (txt) t.text = txt; }
    t.due = due;
    if (!inView(ui.view, t)) {
      ui.editing = null;
      commit({ avoid: id });
      const where = !due ? 'Someday' : relLabel(due) === shortDate(due) ? shortDate(due) : relLabel(due).toLowerCase();
      toast(`Moved to ${where}.`, { undo: before });
    } else {
      commit();
      const li = $(`#panel li[data-id="${id}"]`);
      if (li) (li.querySelector('.edit-date') || li.querySelector('input[type=checkbox]')).focus();
    }
  }
  function setProject(id, pid) {
    const t = byId(id);
    if (!t || !PROJ[pid] || t.project === pid) return;
    const before = snapshot();
    if (ui.editing === id) { const txt = ui.draft.replace(/\s+/g, ' ').trim(); if (txt) t.text = txt; }
    t.project = pid;
    if (!visible(t)) {
      ui.editing = null;
      commit({ avoid: id });
      toast(`Moved to ${PROJ[pid].label}.`, { undo: before });
    } else {
      commit();
      const li = $(`#panel li[data-id="${id}"]`);
      if (li) (li.querySelector('.edit-project') || li.querySelector('input[type=checkbox]')).focus();
      announce(`Moved to ${PROJ[pid].label}.`);
    }
  }
  function setPriority(id, p) {
    const t = byId(id);
    if (!t) return;
    if (ui.editing === id) { const txt = ui.draft.replace(/\s+/g, ' ').trim(); if (txt) t.text = txt; }
    t.priority = p;
    commit();
    const li = $(`#panel li[data-id="${id}"]`);
    if (li) (li.querySelector('.edit-priority') || li.querySelector('input[type=checkbox]')).focus();
    announce(p ? `${PRIO[p]} priority.` : 'Priority removed.');
  }
  function setRemind(id, hm) {
    const t = byId(id);
    if (!t) return;
    if (ui.editing === id) { const txt = ui.draft.replace(/\s+/g, ' ').trim(); if (txt) t.text = txt; }
    t.remind = hm || null;
    t.remindedOn = null;
    const movedToday = hm && !t.due;
    if (movedToday) t.due = todayKey();
    if (hm && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (e) { /* ignore */ } }
    commit();
    const li = $(`#panel li[data-id="${id}"]`);
    if (li) (li.querySelector('.edit-remind') || li.querySelector('input[type=checkbox]')).focus();
    announce(hm ? `Reminder set for ${fmtTime(hm)}${movedToday ? ' today' : ''}.` : 'Reminder removed.');
  }
  function focusRow(id) {
    const li = id && $(`#panel li[data-id="${id}"]`);
    if (li) li.querySelector('input[type=checkbox]').focus();
  }

  function setView(v) {
    if (!VIEWS.includes(v) || v === ui.view) return;
    if (ui.editing) commitEdit({ refocus: false });
    ui.view = v;
    renderHeader();
    renderPanel();
    renderChips();
  }

  /* ---------- Quick-add UI ---------- */
  function renderChips() {
    const input = $('#addInput');
    if (!input.value.trim()) { ui.ignored.clear(); $('#chips').innerHTML = ''; return; }
    const p = parse(input.value);
    $('#chips').innerHTML = p.chips.map(c =>
      `<button type="button" class="chip ${c.kind}" data-raw="${esc(c.raw)}" aria-label="${c.kind === 'date' ? 'Date' : c.kind === 'project' ? 'Project' : 'Highlight'}: ${esc(c.label)}. Remove, keep as text">
        ${c.kind === 'date' ? ICON.cal : c.kind === 'project' ? '<i class="chip-dot" style="--pc:' + PROJ[TAG_TO_PROJ[c.raw.slice(1)]].color + '"></i>' : ICON.star}<span>${esc(c.label)}</span><span class="chip-x">${ICON.x}</span></button>`).join('');
  }

  /* ---------- Drag to reorder (pointer events, works on touch) ---------- */
  function startDrag(e, handle) {
    if (e.button !== undefined && e.button !== 0) return;
    const li = handle.closest('li.task');
    const ul = li.parentElement;
    const rows = $$(':scope > li.task', ul);
    if (rows.length < 2) return;
    e.preventDefault();
    const idx = rows.indexOf(li);
    const rects = rows.map(r => r.getBoundingClientRect());
    const h = rects[idx].height;
    const startY = e.clientY;
    let target = idx;
    handle.setPointerCapture(e.pointerId);
    li.classList.add('dragging');
    ul.classList.add('drag-active');
    document.body.classList.add('is-dragging');

    const move = ev => {
      const dy = ev.clientY - startY;
      li.style.transform = `translateY(${dy}px) scale(1.02)`;
      const center = rects[idx].top + h / 2 + dy;
      target = idx;
      for (let j = idx + 1; j < rows.length; j++) if (center > rects[j].top + rects[j].height / 2) target = j;
      for (let j = idx - 1; j >= 0; j--) if (center < rects[j].top + rects[j].height / 2) target = j;
      rows.forEach((r, j) => {
        if (j === idx) return;
        let shift = 0;
        if (idx < j && j <= target) shift = -h;
        else if (target <= j && j < idx) shift = h;
        r.style.transform = shift ? `translateY(${shift}px)` : '';
      });
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      document.body.classList.remove('is-dragging');
      rows.forEach(r => { r.style.transform = ''; });
      li.classList.remove('dragging');
      ul.classList.remove('drag-active');
      if (target !== idx) {
        const ids = rows.map(r => r.dataset.id);
        const [moved] = ids.splice(idx, 1);
        ids.splice(target, 0, moved);
        reorder(ids);
        commit();
        announce(`Moved to position ${target + 1} of ${ids.length}.`);
      }
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  /* ---------- Theme ---------- */
  // Landscape themes live in shell.js; this just asks it to repaint.
  function applyTheme() { document.dispatchEvent(new CustomEvent('saba:theme')); }

  /* ---------- Menu, export, import ---------- */
  function openMenu(open) {
    const menu = $('#menu'), btn = $('#menuBtn');
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) { $('#tray').hidden = true; $('#stkBtn').setAttribute('aria-expanded', false); menu.querySelector('button').focus(); }
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sabas-to-do-list-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Exported your tasks and notes.');
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(reader.result); } catch (e) { data = null; }
      if (!data || (!Array.isArray(data.tasks) && !Array.isArray(data.notes))) { toast("That file isn't an export from this list."); return; }
      const incoming = normalize(data);
      const before = snapshot();
      if (Array.isArray(data.tasks)) state.tasks = incoming.tasks;
      if (Array.isArray(data.notes)) state.notes = incoming.notes;
      state.history = { ...incoming.history, ...state.history };
      if (Array.isArray(data.stickers)) state.stickers = incoming.stickers;
      ui.editing = null;
      commit();
      toast(`Imported ${incoming.tasks.length} task${incoming.tasks.length === 1 ? '' : 's'} and ${incoming.notes.length} note${incoming.notes.length === 1 ? '' : 's'}.`, { undo: before });
    };
    reader.readAsText(file);
  }

  /* ---------- Bloom grid keyboard + tooltip ---------- */
  function showTip(cell) {
    const tip = $('#gridTip');
    if (!cell || !cell.dataset.key) { tip.hidden = true; return; }
    tip.textContent = cell.getAttribute('aria-label').replace(' (today)', ', today');
    const card = $('#bloomCard').getBoundingClientRect();
    const r = cell.getBoundingClientRect();
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max(r.left - card.left + r.width / 2, half + 8), card.width - half - 8);
    tip.style.left = x + 'px';
    tip.style.top = (r.top - card.top) + 'px';
  }
  function moveGridFocus(cell, key) {
    const d = fromKey(cell.dataset.key);
    let n;
    switch (key) {
      case 'ArrowLeft': n = addDays(d, -1); break;
      case 'ArrowRight': n = addDays(d, 1); break;
      case 'ArrowUp': case 'ArrowDown': {
        const m = d.getMonth() + (key === 'ArrowUp' ? -1 : 1);
        if (m < 0 || m > 11) return;
        const last = new Date(d.getFullYear(), m + 1, 0).getDate();
        n = new Date(d.getFullYear(), m, Math.min(d.getDate(), last));
        break;
      }
      case 'Home': n = new Date(d.getFullYear(), d.getMonth(), 1); break;
      case 'End': n = new Date(d.getFullYear(), d.getMonth() + 1, 0); break;
      default: return;
    }
    if (n.getFullYear() !== d.getFullYear()) return;
    const next = $(`#grid [data-key="${keyOf(n)}"]`);
    if (!next) return;
    cell.tabIndex = -1;
    next.tabIndex = 0;
    ui.gridFocus = keyOf(n);
    next.focus();
    return true;
  }

  /* ---------- Shortcuts dialog ---------- */
  function openShortcuts() {
    const dlg = $('#shortcuts');
    $('#singleKeyToggle').checked = state.settings.singleKey;
    if (!dlg.open) dlg.showModal();
  }

  /* ---------- Events ---------- */
  function bind() {
    // Quick add
    $('#addForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#addInput');
      if (!input.value.trim()) { input.focus(); return; }
      addTask(input.value);
      input.value = '';
      ui.ignored.clear();
      renderChips();
      input.focus();
    });
    $('#addInput').addEventListener('input', renderChips);
    $('#addInput').addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.currentTarget.value = ''; renderChips(); e.currentTarget.blur(); }
    });
    $('#chips').addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      ui.ignored.add(chip.dataset.raw);
      renderChips();
      $('#addInput').focus();
    });

    // Projects
    $('#projects').addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (b) setFilter(b.dataset.filter); });
    $('#addProject').addEventListener('change', e => { e.target.dataset.touched = '1'; e.target.dataset.proj = e.target.value; state.settings.lastProject = e.target.value; save(); });

    // Tabs
    $('#tabs').addEventListener('click', e => {
      const tab = e.target.closest('[role=tab]');
      if (tab) setView(tab.dataset.view);
    });
    $('#tabs').addEventListener('keydown', e => {
      const tabs = $$('#tabs [role=tab]');
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      setView(tabs[j].dataset.view);
      tabs[j].focus();
    });

    // Panel: clicks
    const panel = $('#panel');
    panel.addEventListener('click', e => {
      const actEl = e.target.closest('[data-act]');
      const li = e.target.closest('li.task');
      const id = li && li.dataset.id;
      if (!actEl) return;
      const act = actEl.dataset.act;
      if (act === 'clear-done') return clearDone();
      if (!id) return;
      if (act === 'edit') startEdit(id);
      else if (act === 'star') {
        if (ui.editing === id) {
          const t = byId(id); t.starred = !t.starred; save(); renderPanel();
          const b = $(`#panel li[data-id="${id}"] [data-act=star]`); if (b) b.focus();
        } else toggleStar(id);
      }
      else if (act === 'delete') deleteTask(id);
      else if (act === 'clear-date') setDue(id, null);
      else if (act === 'save') commitEdit();
    });
    panel.addEventListener('change', e => {
      if (e.target.matches('.check input')) {
        const li = e.target.closest('li.task');
        toggleDone(li.dataset.id, li);
      } else if (e.target.matches('.edit-priority')) {
        setPriority(e.target.closest('li.task').dataset.id, +e.target.value);
      } else if (e.target.matches('.edit-remind')) {
        setRemind(e.target.closest('li.task').dataset.id, e.target.value);
      } else if (e.target.matches('.edit-project')) {
        setProject(e.target.closest('li.task').dataset.id, e.target.value);
      } else if (e.target.matches('.edit-date')) {
        const li = e.target.closest('li.task');
        const v = e.target.value;
        setDue(li.dataset.id, KEY_RE.test(v) ? v : null);
      }
    });
    panel.addEventListener('input', e => {
      if (e.target.matches('.edit-input')) ui.draft = e.target.value;
    });
    panel.addEventListener('keydown', e => {
      if (e.target.matches('.edit-input, .edit-date, .edit-project, .edit-priority, .edit-remind')) {
        if (e.key === 'Enter' && e.target.matches('.edit-input')) { e.preventDefault(); commitEdit(); }
        else if (e.key === 'Escape') { e.preventDefault(); cancelEdit(); }
        e.stopPropagation();
      } else if (e.target.closest('li.editing') && e.key === 'Escape') {
        e.preventDefault(); cancelEdit();
      }
    });
    panel.addEventListener('focusout', e => {
      if (ui.rendering || !ui.editing) return;
      const li = e.target.closest('li.editing');
      if (!li) return;
      const id = ui.editing;
      setTimeout(() => {
        if (ui.editing !== id) return;
        const cur = $(`#panel li[data-id="${id}"]`);
        if (cur && cur.contains(document.activeElement)) return;
        commitEdit({ refocus: false });
      }, 0);
    });
    panel.addEventListener('pointerdown', e => {
      const handle = e.target.closest('.handle');
      if (handle) startDrag(e, handle);
    });
    panel.addEventListener('toggle', e => {
      if (e.target.matches('.done-today')) { state.settings.doneTodayOpen = e.target.open; save(); }
    }, true);

    // Global keyboard
    document.addEventListener('keydown', e => {
      const tgt = e.target;
      const typing = tgt.matches && tgt.matches('input:not([type=checkbox]):not([type=file]), textarea, select, [contenteditable]');
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z' && !typing) {
        if (undoSnap) { e.preventDefault(); doUndo(); }
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
      if ($('#shortcuts').open) return;
      const stkEl = tgt.closest && tgt.closest('.stk');
      if (stkEl && !tgt.matches('.stk-x')) { stickerKey(e, stkEl); return; }
      if (!$('#tray').hidden) { if (e.key === 'Escape') { openTray(false); $('#stkBtn').focus(); } return; }
      if (!$('#menu').hidden) {
        if (e.key === 'Escape') { openMenu(false); $('#menuBtn').focus(); }
        return;
      }
      const single = state.settings.singleKey;
      const k = e.key;
      const lk = k.length === 1 ? k.toLowerCase() : k;

      const cell = tgt.closest && tgt.closest('#grid .g-cell');
      if (cell) {
        if (moveGridFocus(cell, k)) { e.preventDefault(); showTip(document.activeElement); }
        if (k === 'Escape') $('#gridTip').hidden = true;
        return;
      }

      const row = tgt.closest && tgt.closest('#panel li.task');
      if (row && !row.classList.contains('editing')) {
        const id = row.dataset.id;
        const onButton = tgt.matches('button');
        if (e.altKey && (k === 'ArrowUp' || k === 'ArrowDown')) { e.preventDefault(); moveTask(id, k === 'ArrowUp' ? -1 : 1); return; }
        if (e.altKey) return;
        if (k === 'ArrowUp' || k === 'ArrowDown' || (single && (lk === 'j' || lk === 'k'))) {
          e.preventDefault();
          const rows = $$('#panel li.task');
          const next = rows[rows.indexOf(row) + ((k === 'ArrowUp' || lk === 'k') ? -1 : 1)];
          if (next) next.querySelector('input[type=checkbox]').focus();
          return;
        }
        if (k === ' ' && !onButton && !tgt.matches('input[type=checkbox]')) { e.preventDefault(); toggleDone(id, row); return; }
        if (single && lk === 'x') { e.preventDefault(); toggleDone(id, row); return; }
        if (k === 'Enter' && !onButton) { e.preventDefault(); startEdit(id); return; }
        if (single && lk === 'e') { e.preventDefault(); startEdit(id); return; }
        if (single && lk === 's') { e.preventDefault(); toggleStar(id); return; }
        if (single && lk === 'd') { e.preventDefault(); startEdit(id, true); return; }
        if (single && lk === 'p') { e.preventDefault(); startEdit(id, false, true); return; }
        if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); deleteTask(id); return; }
      }
      if (e.altKey) return;
      if (document.documentElement.dataset.route !== 'tasks') { if (single && k === '?') { e.preventDefault(); openShortcuts(); } return; }
      if (single && (lk === 'n' || k === '/')) { e.preventDefault(); $('#addInput').focus(); return; }
      if (single && /^[1-4]$/.test(k)) { e.preventDefault(); setView(VIEWS[+k - 1]); return; }
      if (single && k === '?') { e.preventDefault(); openShortcuts(); }
    });

    // Toast
    $('#toastUndo').addEventListener('click', doUndo);
    $('#toastClose').addEventListener('click', hideToast);
    $('#toast').addEventListener('pointerenter', () => clearTimeout(toastTimer));
    $('#toast').addEventListener('pointerleave', armToast);
    $('#toast').addEventListener('focusin', () => clearTimeout(toastTimer));
    $('#toast').addEventListener('focusout', armToast);

    // Menu
    $('#menuBtn').addEventListener('click', () => openMenu($('#menu').hidden));
    document.addEventListener('click', e => { if (!e.target.closest('.menu-wrap') && !$('#menu').hidden) openMenu(false); });
    $('#menu').addEventListener('keydown', e => {
      const items = $$('#menu button');
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Tab') openMenu(false);
    });
    $('#menu').addEventListener('click', e => {
      const b = e.target.closest('[data-menu]');
      if (!b) return;
      openMenu(false);
      if (b.dataset.menu === 'shortcuts') openShortcuts();
      else if (b.dataset.menu === 'export') exportData();
      else if (b.dataset.menu === 'import') $('#importFile').click();
    });
    $('#importFile').addEventListener('change', e => {
      const f = e.target.files[0];
      if (f) importData(f);
      e.target.value = '';
    });

    // Shortcuts dialog
    $('#shortcutsClose').addEventListener('click', () => $('#shortcuts').close());
    $('#shortcuts').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
    $('#singleKeyToggle').addEventListener('change', e => { state.settings.singleKey = e.target.checked; save(); });

    // Bloom grid tooltip
    const grid = $('#grid');
    grid.addEventListener('pointerover', e => showTip(e.target.closest('.g-cell:not(.void)')));
    grid.addEventListener('pointerleave', () => { $('#gridTip').hidden = true; });
    grid.addEventListener('focusin', e => showTip(e.target.closest('.g-cell')));
    grid.addEventListener('focusout', () => { $('#gridTip').hidden = true; });
    grid.addEventListener('click', e => {
      const c = e.target.closest('.g-cell:not(.void)');
      if (!c) return;
      $$('#grid .g-cell[tabindex="0"]').forEach(x => { x.tabIndex = -1; });
      c.tabIndex = 0; ui.gridFocus = c.dataset.key; c.focus();
    });
    $('#monthStrip').addEventListener('click', () => {
      $('#bloomCard').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      const c = $('#grid [tabindex="0"]');
      if (c) setTimeout(() => c.focus({ preventScroll: true }), reduceMotion() ? 0 : 400);
    });

    // Midnight rollover
    const checkDay = () => {
      const k = todayKey();
      if (k === ui.day) return;
      ui.day = k;
      ui.gridFocus = k;
      ui.wasBloomed = isBloomed(state.history[k]);
      commit();
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDay(); });
    setInterval(checkDay, 60 * 1000);

    // Keep tabs in sync if another tab of the app changes data.
    window.addEventListener('storage', e => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try { state = normalize(JSON.parse(e.newValue)); ui.editing = null; applyTheme(); renderAll(); } catch (err) { /* ignore */ }
    });
  }

  /* ---------- First run ---------- */
  function seedIfEmpty() {
    if (state.tasks.length || Object.keys(state.history).length) return;
    const tk = todayKey();
    const samples = [
      { text: 'Drink an iced coffee in the sun', due: tk },
      { text: 'Take an early morning walk', due: tk, starred: true },
      { text: 'Tick this off to see your first bloom grow →', due: tk },
      { text: 'Start a new book', due: keyOf(addDays(today(), 1)) },
      { text: 'Draw a summer sketch', due: null },
    ];
    state.tasks = samples.map((s, i) => ({ id: uid(), text: s.text, due: s.due, starred: !!s.starred, done: false, doneAt: null, createdAt: Date.now(), order: i, project: 'others', priority: 0, remind: null, remindedOn: null }));
  }

  const addBar = $('#addForm');
  const setAddH = () => document.documentElement.style.setProperty('--add-h', addBar.offsetHeight + 'px');
  if (window.ResizeObserver) new ResizeObserver(setAddH).observe(addBar);
  setAddH();

  seedIfEmpty();
  applyTheme();
  bind();
  bindStickers();
  save();
  ui.wasBloomed = isBloomed(state.history[todayKey()]);
  renderAll({ animate: 'pulse' });
  $('#storageBanner').hidden = storageOK;

  /* ---------- Small API for the Home and Notes pages (shell.js) ---------- */
  window.Saba = {
    get state() { return state; },
    ui, PROJECTS, PROJ, PRIO, ICON, COVERS, NOTE_TYPES, MONTHS, MON3, DAYS, DAY3,
    esc, uid, pad, keyOf, fromKey, today, addDays, todayKey, shortDate, relLabel, truncate, fmtTime,
    todayStats, streaks, isBloomed, inView, doneDay, byId, glyphSVG, cleanNote, snapshot,
    save, commit, toast, announce, reduceMotion,
    addTask, toggleDone, setView, openShortcuts, storageOK: () => storageOK,
    renderAll: () => renderAll(),
  };
  document.dispatchEvent(new CustomEvent('saba:ready'));
})();
