'use strict';
/* ==================== HẰNG SỐ & TIỆN ÍCH ==================== */
const STORAGE_KEY = 'goc-nho-hai-ta-v2';
const DAY = 86400000;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const pad2 = n => String(n).padStart(2, '0');
const toKey = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseKey = k => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || ''));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null;
};
const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const todayKey = () => toKey(new Date());
const escapeHTML = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const safeId = v => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(v)) ? v : uid();
const str = (v, max = 200) => typeof v === 'string' ? v.slice(0, max) : '';
const fmtInt = n => new Intl.NumberFormat('vi-VN').format(Math.max(0, Math.round(Number(n) || 0)));
const fmtVND = n => fmtInt(n) + ' đ';
const fmtDate = d => { const dt = (d instanceof Date) ? d : (parseKey(d) || new Date(d)); if (!dt || isNaN(dt)) return ''; return dt.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
const fmtDateLong = d => d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtWeekday = d => d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
function timeAgo(iso) {
  const t = new Date(iso).getTime();
  if (!isFinite(t)) return '';
  const diff = Date.now() - t;
  if (diff < 60000) return 'Vừa xong';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Hôm qua';
  if (days < 7) return `${days} ngày trước`;
  return fmtDate(new Date(t));
}
function normalizeUrl(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
  try {
    const u = new URL(s);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (s.length > 500) return null;
    return u.href;
  } catch (e) { return null; }
}
const safeHref = raw => { const u = normalizeUrl(raw); return u || ''; };

/* ==================== ICON ==================== */
const ICON_PATHS = {
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3v6.4M12 14.6V21M3 12h6.4M14.6 12H21M5.6 5.6l4.5 4.5M13.9 13.9l4.5 4.5M18.4 5.6l-4.5 4.5M10.1 13.9l-4.5 4.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1.2 1.2L6.5 4.8M3 12l1.2 1.2L6.5 10.8M3 18l1.2 1.2L6.5 16.8"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M12 8v13"/><path d="M12 8C10.5 4 7 3.5 6.2 5.3 5.5 7 8 8 12 8Zm0 0c1.5-4 5-4.5 5.8-2.7C18.5 7 16 8 12 8Z"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  sparkles: '<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  ticket: '<path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6Z"/><path d="M14 5v2M14 11v2M14 17v2"/>'
};
function icon(name, cls = 'w-4 h-4') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

/* ==================== CONFETTI ==================== */
const Confetti = (() => {
  const canvas = $('#confettiCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [], raf = 0, last = 0, dpr = 1;
  const COLORS = ['#F29BB0', '#E86A8C', '#F7C59F', '#F9E2AE', '#C8A2E8', '#9AD5C0', '#FFFFFF', '#D95D7C', '#B84063'];
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();
  function drawHeart(size, color) {
    const s = size / 12;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 3 * s);
    ctx.bezierCurveTo(0, 0, -6 * s, 0, -6 * s, 4.5 * s);
    ctx.bezierCurveTo(-6 * s, 8 * s, 0, 11 * s, 0, 12 * s);
    ctx.bezierCurveTo(0, 11 * s, 6 * s, 8 * s, 6 * s, 4.5 * s);
    ctx.bezierCurveTo(6 * s, 0, 0, 0, 0, 3 * s);
    ctx.closePath();
    ctx.fill();
  }
  function loop(now) {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.ttl || p.y > innerHeight + 60) { particles.splice(i, 1); continue; }
      p.vy += 760 * dt; p.vx *= (1 - 1.4 * dt); p.vy *= (1 - 0.35 * dt);
      p.x += (p.vx + Math.sin(p.life * 6 + p.wobble) * 22) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.ttl - p.life) / 0.45);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.shape === 'heart') drawHeart(p.size * 1.3, p.color);
      else if (p.shape === 'circle') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64); }
      ctx.restore();
    }
    if (particles.length) raf = requestAnimationFrame(loop);
    else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function burst(x, y, opts = {}) {
    if (REDUCED) return;
    const count = opts.count || 70;
    const power = opts.power || 1;
    for (let i = 0; i < count; i++) {
      const angle = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * (opts.spread || 1.9);
      const speed = (220 + Math.random() * 520) * power;
      const isHeart = Math.random() < 0.24;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 160,
        vy: Math.sin(angle) * speed - 60,
        size: isHeart ? 9 + Math.random() * 7 : 5 + Math.random() * 7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: isHeart ? 'heart' : (Math.random() < 0.35 ? 'circle' : 'rect'),
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 12,
        life: 0, ttl: 1.5 + Math.random() * 1.1, wobble: Math.random() * Math.PI * 2
      });
    }
    if (particles.length > 650) particles.splice(0, particles.length - 650);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function celebrate(x, y, count = 85) {
    burst(x, y, { count: Math.round(count * 0.65), spread: 1.7, power: 1 });
    setTimeout(() => burst(x, y, { count: Math.round(count * 0.35), spread: 2.6, power: 0.7 }), 120);
  }
  return { burst, celebrate };
})();

/* ==================== TOAST & MODAL ==================== */
function showToast(message, type = 'success') {
  const box = $('#toastContainer');
  while (box.children.length >= 3) box.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'info' ? ' toast-info' : '');
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(type === 'error' ? 'alert' : type === 'info' ? 'heart' : 'check', 'w-4 h-4')}<span>${escapeHTML(message)}</span>`;
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 320); }, 3200);
}
const modalState = { current: null, lastFocus: null, confirmAction: null };
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  if (modalState.current && modalState.current !== modal) {
    const prev = modalState.lastFocus;
    closeModal(modalState.current);
    modalState.lastFocus = prev;
  }
  modalState.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modalState.current = modal;
  setTimeout(() => {
    const dialog = modal.querySelector('.modal-dialog');
    const focusables = $$('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', dialog).filter(el => el.offsetParent !== null);
    const fieldTarget = dialog.querySelector('input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])');
    const target = modal.querySelector('[data-autofocus]') || fieldTarget || focusables[0] || dialog;
    if (target && target.focus) target.focus({ preventScroll: true });
  }, 60);
}
function closeModal(modal) {
  if (!modal) modal = modalState.current;
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  if (modalState.current === modal) modalState.current = null;
  if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
  if (modal.id === 'couponUseModal') ui.usingCouponId = null;
  if (modal.id === 'giftModal') ui.editingGiftId = null;
  if (modal.id === 'confirmModal') modalState.confirmAction = null;
  if (modalState.lastFocus && document.contains(modalState.lastFocus)) {
    try { modalState.lastFocus.focus({ preventScroll: true }); } catch (e) { /* noop */ }
  }
  modalState.lastFocus = null;
}
function openConfirm({ title, message, okText = 'Xóa', cancelText = 'Để sau', iconEmoji = '🗑️', danger = true, onConfirm }) {
  $('#confirmIcon').textContent = iconEmoji;
  $('#confirmTitle').textContent = title;
  $('#confirmMsg').textContent = message;
  const ok = $('#confirmOk');
  ok.textContent = okText;
  ok.className = 'btn flex-1 ' + (danger ? 'btn-danger' : 'btn-primary');
  $('#confirmCancel').textContent = cancelText;
  modalState.confirmAction = typeof onConfirm === 'function' ? onConfirm : null;
  openModal('confirmModal');
}
function showFormError(el, message) {
  if (!el) return;
  const span = el.querySelector('span');
  if (span) span.textContent = message;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}
function clearFormError(el) { if (el) el.classList.remove('show'); }
/* ==================== DỮ LIỆU MẪU & LƯU TRỮ ==================== */
const MOODS = [
  { emoji: '🥰', label: 'Vui vẻ' }, { emoji: '😍', label: 'Hạnh phúc' }, { emoji: '😌', label: 'Bình yên' }, { emoji: '🤩', label: 'Hào hứng' },
  { emoji: '🥺', label: 'Nhớ nhung' }, { emoji: '😴', label: 'Hơi mệt' }, { emoji: '😤', label: 'Đang giận' }, { emoji: '😔', label: 'Buồn nhẹ' }
];
const AVATARS = ['🐻', '🐰', '🐱', '🐶', '🦊', '🐼', '🐨', '🦁', '🐯', '🐹', '🐧', '🦄', '🌸', '🍓', '🌙', '⭐'];
const BUCKET_CATS = {
  travel: { label: 'Du lịch', emoji: '✈️' }, food: { label: 'Ăn uống', emoji: '🍜' }, experience: { label: 'Trải nghiệm', emoji: '🎢' },
  home: { label: 'Tổ ấm', emoji: '🏡' }, learn: { label: 'Học hỏi', emoji: '📚' }, other: { label: 'Khác', emoji: '✨' }
};
const GIFT_STATUS = { todo: 'Chưa mua', bought: 'Đã mua', given: 'Đã tặng' };
const COUPON_THEMES = { rose: 'Hồng đào', peach: 'Đào ngọt', lilac: 'Oải hương', mint: 'Bạc hà', gold: 'Nắng vàng', sky: 'Bầu trời' };
const COUPON_EMOJIS = ['🎟️', '💆', '🍝', '🕊️', '🎬', '🤗', '🧽', '🍰', '☕', '🌹', '💌', '🧸', '🎁', '🍿', '🛁', '💅', '🚗', '🎤'];
const WHEEL_COLORS = ['#F8B4C4', '#FBD5B5', '#F9E6A8', '#BFE3D2', '#BBD9F2', '#D7C4F2', '#F7C2D0', '#F3D9B1'];
const TABS = [
  { id: 'home', label: 'Trang chủ', short: 'Trang chủ', icon: 'heart' },
  { id: 'notes', label: 'Lọ lời nhắn', short: 'Lời nhắn', icon: 'mail' },
  { id: 'roulette', label: 'Vòng quay', short: 'Vòng quay', icon: 'wheel' },
  { id: 'bucket', label: 'Bucket list', short: 'Bucket', icon: 'list' },
  { id: 'gifts', label: 'Quà tặng', short: 'Quà tặng', icon: 'gift' }
];

function makeDefaultState() {
  const wheel = [['🍲', 'Ăn lẩu'], ['🎬', 'Xem phim'], ['☕', 'Cà phê'], ['🌃', 'Dạo phố'], ['🍳', 'Nấu ăn'], ['🧋', 'Trà sữa'], ['🍣', 'Sushi'], ['🧺', 'Picnic']];
  return {
    version: 2,
    couple: { p1: { name: 'Anh', avatar: '🐻', birthday: '' }, p2: { name: 'Em', avatar: '🐰', birthday: '' }, startDate: todayKey(), configured: false },
    moods: { p1: null, p2: null }, notes: [],
    // id cố định để hai máy không sinh ra lựa chọn trùng nhau
    roulette: { items: wheel.map(([emoji, label], i) => ({ id: 'w' + (i + 1), emoji, label, order: i + 1 })), lastResultId: null },
    bucket: [], gifts: [], coupons: [], events: [], photos: []
  };
}

const isoOrNow = v => { const t = new Date(v).getTime(); return isFinite(t) ? new Date(t).toISOString() : new Date().toISOString(); };
const isoOrNull = v => { if (!v) return null; const t = new Date(v).getTime(); return isFinite(t) ? new Date(t).toISOString() : null; };

function sanitizeState(raw) {
  const def = makeDefaultState();
  if (!raw || typeof raw !== 'object') return def;
  // Không giới hạn số bản ghi: cắt mảng ở đây từng làm mất dữ liệu mới nhất.
  const list = (v, key) => (Array.isArray(v) ? v : []).filter(x => x && typeof x === 'object' && str(x[key], 1000).trim());
  const day = v => { const d = parseKey(v); return d ? toKey(d) : ''; };
  const c = raw.couple && typeof raw.couple === 'object' ? raw.couple : {};
  const person = k => {
    const src = c[k] && typeof c[k] === 'object' ? c[k] : {};
    return { name: str(src.name, 20).trim() || def.couple[k].name, avatar: str(src.avatar, 8).trim() || def.couple[k].avatar, birthday: day(src.birthday) };
  };
  const sd = parseKey(c.startDate);
  const s = { ...def, couple: { p1: person('p1'), p2: person('p2'), startDate: (sd && sd <= startOfDay(new Date())) ? toKey(sd) : def.couple.startDate, configured: !!c.configured } };
  ['p1', 'p2'].forEach(k => {
    const m = raw.moods && raw.moods[k];
    if (m && typeof m === 'object' && MOODS.some(x => x.emoji === m.emoji) && parseKey(m.date)) {
      s.moods[k] = { emoji: m.emoji, label: MOODS.find(x => x.emoji === m.emoji).label, note: str(m.note, 120).trim(), date: day(m.date), updatedAt: isoOrNow(m.updatedAt) };
    }
  });
  s.notes = list(raw.notes, 'text').map(n => ({ id: safeId(n.id), author: n.author === 'p2' ? 'p2' : 'p1', text: str(n.text, 240).trim(), createdAt: isoOrNow(n.createdAt), unlockAt: day(n.unlockAt), openedAt: isoOrNull(n.openedAt) }));
  const r = raw.roulette && typeof raw.roulette === 'object' ? raw.roulette : {};
  const items = (Array.isArray(r.items) ? list(r.items, 'label') : def.roulette.items).map((it, i) => ({ id: safeId(it.id), emoji: str(it.emoji, 8).trim() || '🎲', label: str(it.label, 24).trim(), order: Number(it.order) || i + 1 }));
  s.roulette = { items, lastResultId: items.some(it => it.id === r.lastResultId) ? r.lastResultId : null };
  s.bucket = list(raw.bucket, 'title').map(x => ({ id: safeId(x.id), title: str(x.title, 80).trim(), category: BUCKET_CATS[x.category] ? x.category : 'other', done: !!x.done, createdAt: isoOrNow(x.createdAt), completedAt: x.done ? isoOrNull(x.completedAt) : null }));
  s.gifts = list(raw.gifts, 'name').map(g => {
    const price = Number(g.price);
    return { id: safeId(g.id), name: str(g.name, 70).trim(), price: (isFinite(price) && price >= 0) ? Math.min(Math.round(price), 999999999999) : 0,
      link: normalizeUrl(str(g.link, 500)) || '', recipient: g.recipient === 'p2' ? 'p2' : 'p1', secret: !!g.secret,
      status: GIFT_STATUS[g.status] ? g.status : 'todo', statusSet: !!g.statusSet, createdAt: isoOrNow(g.createdAt), updatedAt: isoOrNow(g.updatedAt || g.createdAt) };
  });
  s.coupons = list(raw.coupons, 'title').map(cp => ({ id: safeId(cp.id), title: str(cp.title, 60).trim(), description: str(cp.description, 120).trim(),
    emoji: str(cp.emoji, 8).trim() || '🎟️', theme: COUPON_THEMES[cp.theme] ? cp.theme : 'rose', used: !!cp.used, usedAt: cp.used ? isoOrNull(cp.usedAt) : null,
    timesUsed: Math.max(0, Math.floor(Number(cp.timesUsed) || 0)), createdAt: isoOrNow(cp.createdAt) }));
  s.events = list(raw.events, 'title').filter(e => day(e.date)).map(e => ({ id: safeId(e.id), title: str(e.title, 40).trim(), date: day(e.date), yearly: !!e.yearly, createdAt: isoOrNow(e.createdAt) }));
  s.photos = list(raw.photos, 'bucketId').map(p => ({ id: safeId(p.id), bucketId: safeId(p.bucketId), createdAt: isoOrNow(p.createdAt) }));
  return s;
}

let state;
function loadState() {
  let raw = null;
  try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { console.warn('Không truy cập được localStorage.', e); }
  if (!raw) return makeDefaultState();
  try { return sanitizeState(JSON.parse(raw)); }
  catch (e) {
    console.warn('Dữ liệu đã lưu bị hỏng, đã giữ lại một bản sao.', e);
    // Giữ chuỗi gốc để còn cứu được, trước khi bị ghi đè.
    try { localStorage.setItem(STORAGE_KEY + '.hong-' + Date.now(), raw); } catch (err) { /* hết dung lượng */ }
    return makeDefaultState();
  }
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch (e) {
    console.warn('Không lưu được dữ liệu.', e);
    showToast('Không thể lưu dữ liệu trên trình duyệt này. Hãy kiểm tra dung lượng lưu trữ nhé.', 'error');
    return false;
  }
}
function saveState() { const ok = persist(); Sync.schedule(); return ok; }

const ui = {
  me: localStorage.getItem('gnht-me') === 'p2' ? 'p2' : 'p1',
  activeTab: 'home', giftSub: 'wishlist', giftFilter: { recipient: 'all', status: 'all' }, bucketFilter: 'all',
  moodDrafts: { p1: null, p2: null }, spinning: false, wheelRotation: 0, lastDrawnNoteId: null,
  usingCouponId: null, editingGiftId: null, justCompletedId: null, lastTickDay: '',
  editAvatars: { p1: '🐻', p2: '🐰' }, newCouponEmoji: '🎟️', newCouponTheme: 'rose'
};
/* ==================== ĐIỀU HƯỚNG TAB ==================== */
function renderNav() {
  const desktop = $('#desktopNav'), mobile = $('#mobileNav');
  desktop.innerHTML = TABS.map(t => `<button type="button" class="nav-tab" id="tab-desktop-${t.id}" role="tab" data-tab="${t.id}" aria-controls="panel-${t.id}" aria-selected="false" tabindex="-1">${icon(t.icon)}<span>${t.label}</span></button>`).join('');
  mobile.innerHTML = TABS.map(t => `<button type="button" class="mnav-item" id="tab-mobile-${t.id}" role="tab" data-tab="${t.id}" aria-controls="panel-${t.id}" aria-selected="false" tabindex="-1">${icon(t.icon)}<span>${t.short}</span></button>`).join('');
  $$('[data-tab]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.tab;
    if (id !== ui.activeTab) location.hash = id;
  }));
  [desktop, mobile].forEach(nav => nav.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const btns = $$('[data-tab]', nav);
    const idx = btns.indexOf(document.activeElement);
    if (idx < 0) return;
    e.preventDefault();
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % btns.length;
    if (e.key === 'ArrowLeft') next = (idx - 1 + btns.length) % btns.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = btns.length - 1;
    btns[next].focus();
    btns[next].click();
  }));
}
function setActiveTab(id, opts = {}) {
  if (!TABS.some(t => t.id === id)) id = 'home';
  const changed = ui.activeTab !== id || !!opts.force;
  const activeEl = document.activeElement;
  const activePanel = activeEl && activeEl.closest ? activeEl.closest('.tab-panel') : null;
  const focusWillHide = !!(activePanel && activePanel.id !== 'panel-' + id);
  ui.activeTab = id;
  $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
  $$('[data-tab]').forEach(btn => {
    const on = btn.dataset.tab === id;
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
    btn.tabIndex = on ? 0 : -1;
  });
  if (opts.updateHash !== false && location.hash !== '#' + id) {
    try { history.pushState(null, '', '#' + id); } catch (e) { location.hash = id; }
  }
  const tab = TABS.find(t => t.id === id);
  document.title = id === 'home' ? 'Góc Nhỏ Hai Ta 💗' : `${tab.label} • Góc Nhỏ Hai Ta`;
  if (changed && opts.scroll !== false) window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
  // Chỉ đưa focus vào panel khi phần tử đang focus bị ẩn đi (ví dụ bấm thẻ điều hướng trong trang chủ);
  // khi điều hướng bằng phím mũi tên thì focus ở lại trên tab để tiếp tục điều hướng được.
  if (changed && opts.focus !== false && focusWillHide) { const panel = document.getElementById('panel-' + id); if (panel) panel.focus({ preventScroll: true }); }
}
function initTabs() {
  let id = location.hash.replace('#', '');
  if (!TABS.some(t => t.id === id)) {
    id = 'home';
    try { history.replaceState(null, '', '#home'); } catch (e) { /* noop */ }
  }
  setActiveTab(id, { updateHash: false, scroll: false, focus: false, force: true });
  const sync = () => { const next = location.hash.replace('#', ''); setActiveTab(TABS.some(t => t.id === next) ? next : 'home', { updateHash: false }); };
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  $$('[data-goto]').forEach(btn => btn.addEventListener('click', () => { const target = btn.dataset.goto; if (TABS.some(t => t.id === target)) location.hash = target; }));
}

/* ==================== TRANG CHỦ: ĐẾM NGÀY & CỘT MỐC ==================== */
function personInfo(key) {
  const p = state.couple[key] || state.couple.p1;
  return { key, name: p.name, avatar: p.avatar };
}
function renderCouple() {
  const { p1, p2 } = state.couple;
  $('#brandMark').innerHTML = icon('heart', 'w-5 h-5 fill-current');
  const block = (p, key) => `<div class="flex min-w-0 max-w-[42%] flex-col items-center gap-1.5 text-center"><span class="avatar avatar-lg" aria-hidden="true">${escapeHTML(p.avatar)}</span><span class="max-w-full truncate text-sm font-bold text-wine sm:text-base" title="${escapeHTML(p.name)}">${escapeHTML(p.name)}</span></div>`;
  $('#heroCouple').innerHTML = `<div class="flex items-center justify-center gap-3 sm:gap-6">${block(p1, 'p1')}<span class="heart-link" aria-hidden="true">${icon('heart', 'w-[18px] h-[18px]')}</span>${block(p2, 'p2')}</div>`;
  const sd = parseKey(state.couple.startDate) || startOfDay(new Date());
  $('#startDateText').textContent = `Từ ngày ${fmtDateLong(sd)}`;
  updateTicker(true);
}
function updateTicker(force = false) {
  const start = parseKey(state.couple.startDate) || startOfDay(new Date());
  const elapsed = Math.max(0, Date.now() - start.getTime());
  const days = Math.floor(elapsed / DAY);
  $('#daysNumber').textContent = fmtInt(days);
  $('#headerDays').textContent = fmtInt(days) + ' ngày';
  $('#tHours').textContent = pad2(Math.floor((elapsed % DAY) / 3600000));
  $('#tMins').textContent = pad2(Math.floor((elapsed % 3600000) / 60000));
  $('#tSecs').textContent = pad2(Math.floor((elapsed % 60000) / 1000));
  const tk = todayKey();
  if (force || ui.lastTickDay !== tk) {
    ui.lastTickDay = tk;
    renderMilestones();
    if (!force) { initMoodDrafts(); renderMoods(); renderNotes(); Sync.schedule(); }
  }
}
function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function addMonthsClamped(date, months) {
  const total = date.getFullYear() * 12 + date.getMonth() + months;
  const ny = Math.floor(total / 12), nm = ((total % 12) + 12) % 12;
  return new Date(ny, nm, Math.min(date.getDate(), daysInMonth(ny, nm)));
}
function getMilestones() {
  const start = parseKey(state.couple.startDate) || startOfDay(new Date());
  const today = startOfDay(new Date());
  const days = Math.max(0, Math.floor((Date.now() - start.getTime()) / DAY));
  let k = 1, target = addMonthsClamped(start, k);
  while (target <= today && k < 6000) { k++; target = addMonthsClamped(start, k); }
  const prev = k > 1 ? addMonthsClamped(start, k - 1) : null;
  let monthly;
  if (prev && prev.getTime() === today.getTime()) monthly = { months: k - 1, date: prev, isToday: true, daysLeft: 0 };
  else monthly = { months: k, date: target, isToday: false, daysLeft: Math.max(0, Math.round((target - today) / DAY)) };
  let hundred;
  if (days > 0 && days % 100 === 0) hundred = { days, date: today, isToday: true, daysLeft: 0 };
  else {
    const next = (Math.floor(days / 100) + 1) * 100;
    hundred = { days: next, date: new Date(start.getFullYear(), start.getMonth(), start.getDate() + next), isToday: false, daysLeft: next - days };
  }
  let yk = 1, yTarget = addMonthsClamped(start, 12);
  while (yTarget <= today && yk < 500) { yk++; yTarget = addMonthsClamped(start, yk * 12); }
  const prevY = yk > 1 ? addMonthsClamped(start, (yk - 1) * 12) : null;
  let yearly;
  if (prevY && prevY.getTime() === today.getTime()) yearly = { years: yk - 1, date: prevY, isToday: true, daysLeft: 0 };
  else yearly = { years: yk, date: yTarget, isToday: false, daysLeft: Math.max(0, Math.round((yTarget - today) / DAY)) };
  return { monthly, hundred, yearly };
}
function nextYearly(date) {
  const today = startOfDay(new Date());
  let k = Math.max(0, today.getFullYear() - date.getFullYear());
  let d = addMonthsClamped(date, k * 12);
  if (d < today) d = addMonthsClamped(date, (k + 1) * 12);
  return d;
}
function renderMilestones() {
  const box = $('#milestones');
  if (!box) return;
  const { monthly, hundred, yearly } = getMilestones();
  const today = startOfDay(new Date());
  const left = d => Math.round((d - today) / DAY);
  const rows = [];
  // Khi mốc tháng trùng mốc năm thì chỉ giữ dòng "năm"
  if (monthly.date.getTime() !== yearly.date.getTime()) rows.push(['💞', monthly.months % 12 === 0 ? `Kỷ niệm ${monthly.months / 12} năm` : `Kỷ niệm ${monthly.months} tháng`, monthly.date]);
  rows.push(['🌟', `Mốc ${fmtInt(hundred.days)} ngày`, hundred.date], ['✨', `Kỷ niệm ${yearly.years} năm`, yearly.date]);
  ['p1', 'p2'].forEach(k => {
    const p = state.couple[k], b = parseKey(p.birthday);
    if (b) rows.push(['🎂', `Sinh nhật ${escapeHTML(p.name)}`, nextYearly(b)]);
  });
  state.events.forEach(ev => {
    const d = parseKey(ev.date), when = ev.yearly ? nextYearly(d) : d;
    if (when >= today) rows.push(['📌', escapeHTML(ev.title), when]);
  });
  box.innerHTML = rows.sort((a, b) => a[2] - b[2]).slice(0, 5).map(([ic, title, date]) => `<div class="milestone-row"><span class="milestone-icon" aria-hidden="true">${ic}</span><div class="min-w-0 flex-1"><p class="milestone-title">${title}</p><p class="milestone-sub">${escapeHTML(fmtWeekday(date))}</p></div><span class="milestone-badge ${left(date) === 0 ? 'today' : ''}">${left(date) === 0 ? 'Hôm nay 🎉' : `còn ${fmtInt(left(date))} ngày`}</span></div>`).join('');
}

/* ==================== TÂM TRẠNG HÔM NAY ==================== */
function getTodayMood(person) {
  const m = state.moods && state.moods[person];
  return (m && m.date === todayKey()) ? m : null;
}
function initMoodDrafts() {
  ['p1', 'p2'].forEach(k => {
    const m = getTodayMood(k);
    ui.moodDrafts[k] = m ? { emoji: m.emoji, label: m.label, note: m.note || '' } : { emoji: '', label: '', note: '' };
  });
}
function renderHeroMoodChips() {
  const box = $('#heroMoodChips');
  if (!box) return;
  box.innerHTML = ['p1', 'p2'].map(k => {
    const p = personInfo(k), m = getTodayMood(k);
    return `<span class="person-chip"><span class="mini-avatar" aria-hidden="true">${escapeHTML(p.avatar)}</span><span>${escapeHTML(p.name)}</span><span class="font-normal text-muted">·</span><span>${m ? `${escapeHTML(m.emoji)} ${escapeHTML(m.label)}` : 'chưa check-in'}</span></span>`;
  }).join('');
}
function renderMoods() {
  const savedCount = ['p1', 'p2'].filter(k => getTodayMood(k)).length;
  $('#moodTodayBadge').textContent = savedCount === 2 ? '💞 Cả hai đã check-in hôm nay' : savedCount === 1 ? '💌 Một người đã check-in hôm nay' : 'Hôm nay chưa ai check-in';
  $('#moodCards').innerHTML = [ui.me, Records.other(ui.me)].map(k => {
    const p = personInfo(k), saved = getTodayMood(k);
    const draft = ui.moodDrafts[k] || { emoji: '', label: '', note: '' };
    const emojiButtons = MOODS.map(m => `<button type="button" class="mood-emoji" data-action="pick-mood" data-person="${k}" data-emoji="${m.emoji}" data-label="${escapeHTML(m.label)}" aria-pressed="${draft.emoji === m.emoji ? 'true' : 'false'}" aria-label="${escapeHTML(m.label)}"><span class="em" aria-hidden="true">${m.emoji}</span><span class="lb">${escapeHTML(m.label)}</span></button>`).join('');
    const bubble = saved ? `<div class="mood-bubble"><span class="who">${escapeHTML(p.name)}</span> thấy <strong>${escapeHTML(saved.emoji)} ${escapeHTML(saved.label)}</strong>${saved.note ? ` — “${escapeHTML(saved.note)}”` : '.'}<span class="mt-1 block text-[11px] font-normal text-muted">Đã cập nhật hôm nay</span></div>` : '';
    if (k !== ui.me) return `<article class="mood-card" data-mood-person="${k}"><div class="flex items-center gap-2.5"><span class="avatar" aria-hidden="true">${escapeHTML(p.avatar)}</span><div class="min-w-0"><p class="truncate text-sm font-bold text-wine">${escapeHTML(p.name)}</p><p class="text-[11px] text-muted">Tâm trạng của người ấy</p></div></div>${bubble || '<div class="mood-bubble">Hôm nay chưa check-in.</div>'}</article>`;
    return `<article class="mood-card" data-mood-person="${k}">
      <div class="flex items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2.5"><span class="avatar" aria-hidden="true">${escapeHTML(p.avatar)}</span><div class="min-w-0"><p class="truncate text-sm font-bold text-wine">${escapeHTML(p.name)}</p><p class="text-[11px] text-muted">${saved ? 'Đã check-in hôm nay' : 'Hôm nay bạn thấy thế nào?'}</p></div></div>
        ${saved ? '<span class="soft-badge green">✓ Đã check-in</span>' : '<span class="soft-badge">Chưa check-in</span>'}
      </div>
      ${bubble}
      <div class="mood-emojis" role="group" aria-label="Chọn tâm trạng của ${escapeHTML(p.name)}">${emojiButtons}</div>
      <div class="field">
        <label class="sr-only" for="moodNote-${k}">Ghi chú tâm trạng của ${escapeHTML(p.name)}</label>
        <div class="mood-note-wrap">
          <textarea id="moodNote-${k}" class="textarea" data-mood-note="${k}" maxlength="120" rows="2" placeholder="Một dòng ghi chú nhỏ... (không bắt buộc)">${escapeHTML(draft.note)}</textarea>
          <span class="mood-count" data-mood-count="${k}">${draft.note.length}/120</span>
        </div>
      </div>
      <div class="flex justify-end"><button type="button" class="btn ${saved ? 'btn-soft' : 'btn-primary'} btn-sm" data-action="save-mood" data-person="${k}" ${draft.emoji ? '' : 'disabled title="Chọn một biểu tượng cảm xúc trước nhé"'}>${saved ? 'Cập nhật tâm trạng' : 'Lưu tâm trạng'} ${icon('heart', 'w-4 h-4')}</button></div>
    </article>`;
  }).join('');
  renderHeroMoodChips();
}
function bindMoods() {
  const box = $('#moodCards');
  box.addEventListener('click', e => {
    const pick = e.target.closest('[data-action="pick-mood"]');
    if (pick) {
      const k = pick.dataset.person;
      const noteEl = $(`[data-mood-note="${k}"]`);
      ui.moodDrafts[k] = { emoji: pick.dataset.emoji, label: pick.dataset.label, note: noteEl ? noteEl.value.slice(0, 120) : (ui.moodDrafts[k] && ui.moodDrafts[k].note) || '' };
      renderMoods();
      const card = $(`[data-mood-person="${k}"]`);
      if (card) { const again = $$('[data-action="pick-mood"]', card).find(b => b.dataset.emoji === pick.dataset.emoji); if (again) again.focus({ preventScroll: true }); }
      return;
    }
    const save = e.target.closest('[data-action="save-mood"]');
    if (save) {
      const k = save.dataset.person;
      const draft = ui.moodDrafts[k] || { emoji: '', label: '', note: '' };
      if (!draft.emoji) { showToast('Chọn một biểu tượng cảm xúc trước nhé!', 'info'); return; }
      const noteEl = $(`[data-mood-note="${k}"]`);
      const note = (noteEl ? noteEl.value : draft.note || '').trim().slice(0, 120);
      const label = draft.label || (MOODS.find(m => m.emoji === draft.emoji) || {}).label || '';
      state.moods[k] = { emoji: draft.emoji, label, note, date: todayKey(), updatedAt: new Date().toISOString() };
      ui.moodDrafts[k] = { emoji: draft.emoji, label, note };
      saveState();
      renderMoods();
      const card = $(`[data-mood-person="${k}"]`);
      if (card) { const again = $('[data-action="save-mood"]', card); if (again) again.focus({ preventScroll: true }); }
      showToast(`Đã lưu tâm trạng của ${personInfo(k).name} 💗`);
    }
  });
  box.addEventListener('input', e => {
    const ta = e.target.closest('[data-mood-note]');
    if (!ta) return;
    const k = ta.dataset.moodNote;
    if (!ui.moodDrafts[k]) ui.moodDrafts[k] = { emoji: '', label: '', note: '' };
    const value = ta.value.slice(0, 120);
    ui.moodDrafts[k].note = value;
    const cnt = $(`[data-mood-count="${k}"]`);
    if (cnt) cnt.textContent = `${value.length}/120`;
  });
}

/* ==================== MODAL: CHỈNH SỬA HAI ĐỨA ==================== */
function renderAvatarPicker(container, person) {
  container.innerHTML = AVATARS.map(a => `<button type="button" class="avatar-pick" data-action="pick-avatar" data-person="${person}" data-avatar="${a}" aria-pressed="${ui.editAvatars[person] === a ? 'true' : 'false'}" aria-label="Ảnh đại diện ${a}">${a}</button>`).join('');
}
function openCoupleModal() {
  const c = state.couple;
  ui.editAvatars = { p1: c.p1.avatar, p2: c.p2.avatar };
  $('#editName1').value = c.p1.name;
  $('#editName2').value = c.p2.name;
  $('#editStartDate').value = c.startDate;
  $('#editStartDate').max = todayKey();
  renderAvatarPicker($('#avatarPicker1'), 'p1');
  renderAvatarPicker($('#avatarPicker2'), 'p2');
  $('#editBirthday1').value = c.p1.birthday; $('#editBirthday2').value = c.p2.birthday;
  if (!c.configured) $('#editStartDate').value = '';
  clearFormError($('#coupleError'));
  openModal('coupleModal');
}
function bindCouple() {
  $('#editCoupleBtn').addEventListener('click', openCoupleModal);
  $('#coupleModal').addEventListener('click', e => {
    const pick = e.target.closest('[data-action="pick-avatar"]');
    if (!pick) return;
    const person = pick.dataset.person;
    ui.editAvatars[person] = pick.dataset.avatar;
    const container = $(person === 'p1' ? '#avatarPicker1' : '#avatarPicker2');
    renderAvatarPicker(container, person);
    const again = $$('.avatar-pick', container).find(b => b.dataset.avatar === pick.dataset.avatar);
    if (again) again.focus({ preventScroll: true });
  });
  $('#coupleForm').addEventListener('submit', e => {
    e.preventDefault();
    clearFormError($('#coupleError'));
    const name1 = $('#editName1').value.trim(), name2 = $('#editName2').value.trim();
    const d = parseKey($('#editStartDate').value);
    if (!name1 || !name2) { showFormError($('#coupleError'), 'Tên của cả hai không được để trống nhé.'); (!name1 ? $('#editName1') : $('#editName2')).focus(); return; }
    if (name1.length > 20 || name2.length > 20) { showFormError($('#coupleError'), 'Tên mỗi người tối đa 20 ký tự thôi nhé.'); return; }
    if (!d) { showFormError($('#coupleError'), 'Ngày bắt đầu chưa hợp lệ. Hãy chọn lại nhé.'); $('#editStartDate').focus(); return; }
    if (d > startOfDay(new Date())) { showFormError($('#coupleError'), 'Ngày bắt đầu yêu không thể ở tương lai đâu nhé.'); $('#editStartDate').focus(); return; }
    state.couple = { p1: { name: name1, avatar: ui.editAvatars.p1 || '🐻', birthday: $('#editBirthday1').value }, p2: { name: name2, avatar: ui.editAvatars.p2 || '🐰', birthday: $('#editBirthday2').value }, startDate: toKey(d), configured: true };
    saveState();
    closeModal($('#coupleModal'));
    renderCouple();
    renderMoods();
    renderNotes();
    renderGifts();
    showToast('Đã cập nhật góc nhỏ của hai đứa 💗');
  });
}
/* ==================== LỌ LỜI NHẮN ==================== */
const JAR_COLORS = ['#F9C7D3', '#FBD9B8', '#F6E3A1', '#C7E8D8', '#C9E0F7', '#E0D0F7', '#F8C9D6', '#F2DDB5'];
function noteAuthorInfo(author) { return personInfo(author === 'p2' ? 'p2' : 'p1'); }
function renderNoteAuthorPicker() {
  const p = personInfo(ui.me);
  $('#noteAuthorGroup').innerHTML = `<span class="text-xs font-semibold text-muted">Gửi từ:</span><span class="person-chip"><span class="mini-avatar" aria-hidden="true">${escapeHTML(p.avatar)}</span>${escapeHTML(p.name)}</span>`;
}
const isLocked = n => !!n.unlockAt && n.unlockAt > todayKey();
// Thư của người kia chưa đến ngày mở thì coi như chưa tồn tại.
const visibleNotes = () => state.notes.filter(n => n.author === ui.me || !isLocked(n));
function renderNotes() {
  const notes = visibleNotes().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  $('#jarCount').textContent = notes.length;
  $('#notesBadge').textContent = notes.length;
  $('#drawNoteBtn').disabled = notes.length === 0;
  const jar = $('#jarNotes');
  const shown = Math.min(notes.length, 14);
  let jarHTML = '';
  for (let i = 0; i < shown; i++) {
    const x = 10 + ((i * 29 + 7) % 64);
    const y = 46 + ((i * 17 + 5) % 112);
    const r = ((i * 47) % 50) - 25;
    jarHTML += `<span class="jar-note" style="left:${x}%;bottom:${y}px;--r:${r}deg;--c:${JAR_COLORS[i % JAR_COLORS.length]}"></span>`;
  }
  if (notes.length === 0) jarHTML = '<span class="jar-heart" style="left:44%;bottom:78px;animation-delay:-1s">♡</span><span style="position:absolute;left:10px;right:10px;bottom:64px;text-align:center;font-size:11px;color:#8C6A74">Lọ đang chờ lời nhắn đầu tiên...</span>';
  else if (notes.length < 4) jarHTML += '<span class="jar-heart" style="left:44%;bottom:126px;animation-delay:-2s">♡</span>';
  jar.innerHTML = jarHTML;
  const list = $('#notesList');
  if (!notes.length) {
    list.innerHTML = '<div class="empty-state sm:col-span-2"><span class="empty-emoji" aria-hidden="true">🫙</span><p class="empty-title">Lọ còn trống trơn</p><p>Hãy là người đầu tiên thả một lời ngọt ngào vào lọ nhé.</p></div>';
  } else {
    list.innerHTML = notes.map(n => {
      const p = noteAuthorInfo(n.author), mine = n.author === ui.me;
      if (!mine && !n.openedAt) return `<article class="note-card sealed"><span class="text-3xl" aria-hidden="true">💌</span><p class="text-sm font-bold text-wine">Thư mới từ ${escapeHTML(p.name)}</p><button type="button" class="btn btn-primary btn-sm" data-action="open-note" data-id="${escapeHTML(n.id)}">Mở thư</button></article>`;
      const info = !mine ? '' : isLocked(n) ? `🔒 Mở ngày ${fmtDate(n.unlockAt)}` : n.openedAt ? '✓ Đã đọc' : 'Chưa đọc';
      return `<article class="note-card">
        <div class="flex items-start justify-between gap-2">
          <div class="flex min-w-0 items-center gap-2">
            <span class="avatar avatar-sm" aria-hidden="true">${escapeHTML(p.avatar)}</span>
            <div class="min-w-0"><p class="truncate text-sm font-bold text-wine">${escapeHTML(p.name)}</p><p class="text-[11px] text-muted">${escapeHTML(timeAgo(n.createdAt))}</p></div>
          </div>
          ${mine ? `<button type="button" class="icon-btn danger" data-action="delete-note" data-id="${escapeHTML(n.id)}" aria-label="Xóa lời nhắn" title="Xóa lời nhắn">${icon('trash', 'w-4 h-4')}</button>` : ''}
        </div>
        <p class="note-text">${escapeHTML(n.text)}</p>
        <div class="note-footer"><span>💌 ${escapeHTML(fmtDate(new Date(n.createdAt)))}</span><span>${info}</span></div>
      </article>`;
    }).join('');
  }
  renderNoteAuthorPicker();
}
function renderDrawModal(note) {
  const p = noteAuthorInfo(note.author);
  $('#drawAvatar').textContent = p.avatar;
  $('#drawAuthor').textContent = p.name;
  $('#drawDate').textContent = `${fmtDate(new Date(note.createdAt))} · ${timeAgo(note.createdAt)}`;
  $('#drawText').textContent = note.text;
  $('#drawSign').textContent = p.name;
  const letter = $('#drawLetter');
  letter.classList.remove('animate');
  void letter.offsetWidth;
  letter.classList.add('animate');
  $('#drawHearts').innerHTML = Array.from({ length: 7 }).map((_, i) => {
    const left = 8 + ((i * 13) % 80), top = 18 + ((i * 23) % 55), size = 13 + (i % 3) * 5, delay = (i * 0.12).toFixed(2);
    return `<span style="left:${left}%;top:${top}%;font-size:${size}px;animation-delay:${delay}s">${i % 2 ? '♥' : '♡'}</span>`;
  }).join('');
  const again = $('#drawAgainBtn');
  again.disabled = visibleNotes().filter(n => n.author !== ui.me).length < 2;
}
function markOpened(note) {
  if (note.author === ui.me || note.openedAt) return;
  note.openedAt = new Date().toISOString();
  saveState();
  renderNotes();
}
function showNote(note) {
  ui.lastDrawnNoteId = note.id;
  markOpened(note);
  renderDrawModal(note);
  if (!modalState.current || modalState.current.id !== 'noteModal') openModal('noteModal');
}
function drawNote() {
  // Rút trong các lời của người kia, ưu tiên thư chưa mở.
  const theirs = visibleNotes().filter(n => n.author !== ui.me);
  if (!theirs.length) { showToast('Chưa có lời nhắn nào từ người ấy gửi cho bạn.', 'info'); return; }
  const unread = theirs.filter(n => !n.openedAt);
  let pool = unread.length ? unread : theirs;
  if (pool.length > 1) pool = pool.filter(n => n.id !== ui.lastDrawnNoteId);
  showNote(pool[Math.floor(Math.random() * pool.length)]);
}
function bindNotes() {
  const ta = $('#noteText'), cnt = $('#noteCount'), err = $('#noteError');
  ta.addEventListener('input', () => {
    const len = ta.value.length;
    cnt.textContent = `${len}/240`;
    cnt.classList.toggle('over', len >= 240);
    ta.classList.remove('invalid');
    clearFormError(err);
  });
  $('#noteForm').addEventListener('submit', e => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) { ta.classList.add('invalid'); showFormError(err, 'Lời nhắn chưa có chữ nào. Viết một câu ngắn thôi cũng được nhé!'); ta.focus(); return; }
    if (text.length > 240) { ta.classList.add('invalid'); showFormError(err, 'Lời nhắn tối đa 240 ký tự thôi nhé.'); ta.focus(); return; }
    const unlockAt = $('#noteUnlock').value;
    state.notes.push({ id: uid(), author: ui.me, text, createdAt: new Date().toISOString(), unlockAt: unlockAt > todayKey() ? unlockAt : '', openedAt: null });
    $('#noteUnlock').value = '';
    saveState();
    ta.value = ''; cnt.textContent = '0/240'; cnt.classList.remove('over');
    clearFormError(err);
    renderNotes();
    const jar = $('#jar'); jar.classList.remove('wiggle'); void jar.offsetWidth; jar.classList.add('wiggle');
    showToast('Đã thả lời nhắn vào lọ 💌');
    ta.focus();
  });
  $('#notesList').addEventListener('click', e => {
    const open = e.target.closest('[data-action="open-note"]');
    if (open) { const n = state.notes.find(x => x.id === open.dataset.id); if (n) showNote(n); return; }
    const btn = e.target.closest('[data-action="delete-note"]');
    if (!btn) return;
    const note = state.notes.find(n => n.id === btn.dataset.id);
    if (!note) return;
    const preview = note.text.length > 70 ? note.text.slice(0, 70) + '…' : note.text;
    openConfirm({
      title: 'Xóa lời nhắn này?', message: `“${preview}” sẽ không còn trong lọ nữa.`, okText: 'Xóa lời nhắn', iconEmoji: '💔',
      onConfirm: () => {
        state.notes = state.notes.filter(n => n.id !== note.id);
        if (ui.lastDrawnNoteId === note.id) ui.lastDrawnNoteId = null;
        saveState();
        renderNotes();
        showToast('Đã xóa lời nhắn.', 'info');
      }
    });
  });
  $('#drawNoteBtn').addEventListener('click', drawNote);
  $('#drawAgainBtn').addEventListener('click', drawNote);
}

/* ==================== SỰ KIỆN MODAL DÙNG CHUNG ==================== */
function bindGlobalModal() {
  document.addEventListener('click', e => {
    const closer = e.target.closest('[data-close-modal]');
    if (closer && modalState.current) { e.preventDefault(); closeModal(modalState.current); }
  });
  document.addEventListener('keydown', e => {
    const modal = modalState.current;
    if (!modal) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(modal); return; }
    if (e.key === 'Tab') {
      const dialog = modal.querySelector('.modal-dialog');
      const f = $$('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', dialog).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#confirmOk').addEventListener('click', () => {
    const fn = modalState.confirmAction;
    closeModal($('#confirmModal'));
    if (fn) fn();
  });
}
/* ==================== VÒNG QUAY HÔM NAY ==================== */
function truncateLabel(label, max) { return label.length > max ? label.slice(0, max - 1).trimEnd() + '…' : label; }
function renderWheel(reset = false) {
  const svg = $('#wheelSvg');
  const items = state.roulette.items;
  const n = Math.max(1, items.length), seg = 360 / n, R = 186, cx = 200, cy = 200;
  let parts = '<circle cx="200" cy="200" r="198" fill="#FFFDFB"/><circle cx="200" cy="200" r="198" fill="none" stroke="#F6D9E0" stroke-width="3"/>';
  for (let i = 0; i < n; i++) {
    const a0 = (-90 + i * seg) * Math.PI / 180, a1 = (-90 + (i + 1) * seg) * Math.PI / 180;
    const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    const large = seg > 180 ? 1 : 0;
    parts += `<path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${WHEEL_COLORS[i % WHEEL_COLORS.length]}" stroke="#FFFDFB" stroke-width="3"/>`;
  }
  const labelR = n <= 2 ? 128 : n <= 4 ? 132 : n <= 8 ? 130 : 126;
  const maxChars = n > 9 ? 9 : n > 6 ? 12 : 15;
  for (let i = 0; i < n; i++) {
    const item = items[i];
    const mid = (-90 + (i + 0.5) * seg) * Math.PI / 180;
    const x = cx + labelR * Math.cos(mid), y = cy + labelR * Math.sin(mid);
    const label = escapeHTML(truncateLabel(item.label, maxChars));
    parts += `<text x="${x.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="20" aria-hidden="true">${escapeHTML(item.emoji)}</text><text x="${x.toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="middle" font-size="${n > 9 ? 12 : 14}" font-weight="700" fill="#6B2A3F" font-family="'Be Vietnam Pro', sans-serif">${label}</text>`;
  }
  parts += '<circle cx="200" cy="200" r="50" fill="#FFFDFB" stroke="#F5D2DB" stroke-width="5"/><circle cx="200" cy="200" r="41" fill="#FFE9EE"/><text x="200" y="212" text-anchor="middle" font-size="30" fill="#C2476A" aria-hidden="true">♥</text>';
  svg.innerHTML = parts;
  if (reset) {
    svg.style.transition = 'none';
    svg.style.transform = 'rotate(0deg)';
    ui.wheelRotation = 0;
    void svg.getBoundingClientRect();
    svg.style.transition = '';
  } else {
    svg.style.transition = 'none';
    svg.style.transform = `rotate(${ui.wheelRotation}deg)`;
    void svg.getBoundingClientRect();
    svg.style.transition = '';
  }
}
function initWheelRotation() {
  const items = state.roulette.items;
  const idx = items.findIndex(it => it.id === state.roulette.lastResultId);
  if (idx >= 0) { const seg = 360 / items.length; ui.wheelRotation = (360 - (idx * seg + seg / 2)) % 360; }
  else ui.wheelRotation = 0;
}
function renderWheelItems() {
  const items = state.roulette.items;
  $('#wheelCountBadge').textContent = `${items.length}/12`;
  $('#wheelItems').innerHTML = items.map((it, i) => `<div class="wheel-item"><span class="dot" style="background:${WHEEL_COLORS[i % WHEEL_COLORS.length]}" aria-hidden="true"></span><span class="em" aria-hidden="true">${escapeHTML(it.emoji)}</span><span class="lb" title="${escapeHTML(it.label)}">${escapeHTML(it.label)}</span><button type="button" class="icon-btn danger" data-action="delete-wheel" data-id="${escapeHTML(it.id)}" aria-label="Xóa lựa chọn ${escapeHTML(it.label)}" title="${items.length <= 2 ? 'Cần ít nhất 2 lựa chọn để quay' : 'Xóa lựa chọn'}" ${items.length <= 2 || ui.spinning ? 'disabled' : ''}>${icon('trash', 'w-4 h-4')}</button></div>`).join('');
  const locked = ui.spinning || items.length >= 12;
  $('#addWheelBtn').disabled = locked;
  $('#rouletteLabel').disabled = locked;
  $('#rouletteEmoji').disabled = locked;
}
function setSpinBusy(busy) {
  const btn = $('#spinBtn');
  btn.disabled = busy || state.roulette.items.length < 2;
  btn.innerHTML = busy ? '<span class="inline-block spin-icon" aria-hidden="true">🎡</span> Đang quay...' : 'Quay ngay 🎡';
}
function renderRouletteResult() {
  const box = $('#rouletteResult');
  if (ui.spinning) { box.innerHTML = '<div class="result-empty"><div class="mb-1 text-3xl" aria-hidden="true">🎡</div>Vòng quay đang xoay đều... chờ chút xem vũ trụ chọn gì nhé!</div>'; return; }
  const item = state.roulette.items.find(i => i.id === state.roulette.lastResultId);
  if (!item) { box.innerHTML = '<div class="result-empty"><div class="mb-1 text-3xl" aria-hidden="true">✨</div>Hai bạn đang phân tâm không biết đi đâu, ăn gì?<br>Nhấn <strong class="text-wine">Quay ngay</strong> để vũ trụ chọn giúp một ý tưởng thật hợp gu nhé!</div>'; return; }
  box.innerHTML = `<div class="result-card"><span class="result-emoji" aria-hidden="true">${escapeHTML(item.emoji)}</span><span class="eyebrow">Vũ trụ đã chọn</span><h3 class="result-title">${escapeHTML(item.label)}</h3><p class="text-xs leading-relaxed text-muted">Hai đứa chốt kèo luôn nhé? Một buổi hẹn ngọt ngào đang chờ phía trước!</p><button type="button" class="btn btn-primary btn-sm mt-1" data-action="lock-date">Chốt kèo nào ${icon('sparkles', 'w-4 h-4')}</button></div>`;
}
function renderRoulette() { renderWheel(false); renderWheelItems(); renderRouletteResult(); setSpinBusy(ui.spinning); }
function spinWheel() {
  if (ui.spinning) return;
  const items = state.roulette.items;
  if (items.length < 2) { showToast('Cần ít nhất 2 lựa chọn để quay nhé!', 'info'); return; }
  ui.spinning = true;
  clearFormError($('#rouletteError'));
  const idx = Math.floor(Math.random() * items.length), item = items[idx];
  const n = items.length, seg = 360 / n, center = idx * seg + seg / 2;
  const current = ((ui.wheelRotation % 360) + 360) % 360, targetMod = (360 - center) % 360;
  const delta = (targetMod - current + 360) % 360, turns = 6 + Math.floor(Math.random() * 3);
  ui.wheelRotation += turns * 360 + delta;
  const svg = $('#wheelSvg'), dur = REDUCED ? 0.7 : 4.2;
  svg.style.transition = `transform ${dur}s cubic-bezier(.12,.72,.08,1)`;
  svg.style.transform = `rotate(${ui.wheelRotation}deg)`;
  setSpinBusy(true); renderWheelItems(); renderRouletteResult();
  const token = (ui.spinToken = (ui.spinToken || 0) + 1);
  setTimeout(() => {
    if (token !== ui.spinToken) return;
    ui.spinning = false;
    state.roulette.lastResultId = item.id;
    saveState();
    setSpinBusy(false); renderWheelItems(); renderRouletteResult();
    const r = $('#rouletteResult').getBoundingClientRect();
    Confetti.celebrate(r.left + r.width / 2, Math.min(innerHeight * 0.55, Math.max(110, r.top + 30)), 60);
    showToast(`Vòng quay chọn: ${item.emoji} ${item.label}`);
  }, Math.round(dur * 1000) + 160);
}
function addWheelItem() {
  if (ui.spinning) { showToast('Đợi vòng quay dừng lại rồi thêm nhé!', 'info'); return; }
  const input = $('#rouletteLabel'), err = $('#rouletteError');
  clearFormError(err); input.classList.remove('invalid');
  const label = input.value.trim();
  if (!label) { input.classList.add('invalid'); showFormError(err, 'Nhập một ý tưởng trước đã nhé!'); input.focus(); return; }
  if (state.roulette.items.length >= 12) { showFormError(err, 'Vòng quay tối đa 12 lựa chọn để dễ nhìn thôi nhé. Hãy xóa bớt một ý tưởng trước.'); return; }
  if (state.roulette.items.some(it => it.label.toLocaleLowerCase('vi') === label.toLocaleLowerCase('vi'))) { input.classList.add('invalid'); showFormError(err, 'Lựa chọn này đã có trong vòng quay rồi.'); input.focus(); return; }
  state.roulette.items.push({ id: uid(), emoji: $('#rouletteEmoji').value || '🎲', label: label.slice(0, 24), order: Date.now() });
  state.roulette.lastResultId = null;
  saveState();
  input.value = '';
  renderWheel(true); renderWheelItems(); renderRouletteResult();
  showToast(`Đã thêm “${label}” vào vòng quay 🎡`);
  input.focus();
}
function bindRoulette() {
  $('#spinBtn').addEventListener('click', spinWheel);
  $('#rouletteForm').addEventListener('submit', e => { e.preventDefault(); addWheelItem(); });
  $('#rouletteLabel').addEventListener('input', e => { e.target.classList.remove('invalid'); clearFormError($('#rouletteError')); });
  $('#wheelItems').addEventListener('click', e => {
    const btn = e.target.closest('[data-action="delete-wheel"]');
    if (!btn) return;
    if (ui.spinning) { showToast('Đợi vòng quay dừng lại nhé!', 'info'); return; }
    const items = state.roulette.items;
    if (items.length <= 2) { showToast('Cần ít nhất 2 lựa chọn để quay nhé!', 'info'); return; }
    const item = items.find(i => i.id === btn.dataset.id);
    if (!item) return;
    openConfirm({
      title: 'Xóa lựa chọn này?', message: `“${item.label}” sẽ không còn trên vòng quay nữa.`, okText: 'Xóa lựa chọn', iconEmoji: '🎡',
      onConfirm: () => {
        state.roulette.items = state.roulette.items.filter(i => i.id !== item.id);
        state.roulette.lastResultId = null;
        saveState();
        renderWheel(true); renderWheelItems(); renderRouletteResult();
        showToast('Đã xóa lựa chọn.', 'info');
      }
    });
  });
  $('#rouletteResult').addEventListener('click', e => {
    const btn = e.target.closest('[data-action="lock-date"]');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    Confetti.celebrate(r.left + r.width / 2, Math.min(innerHeight * 0.55, r.top), 95);
    showToast('Chốt kèo! Hẹn hò liền thôi 💕');
  });
}
/* ==================== BUCKET LIST ==================== */
function renderBucket() {
  const items = state.bucket, total = items.length, done = items.filter(i => i.done).length;
  const pct = total ? Math.round(done / total * 100) : 0;
  $('#bucketPercent').textContent = pct + '%';
  $('#bucketCounts').textContent = total ? `${done}/${total} mục tiêu đã hoàn thành` : 'Chưa có mục tiêu nào — thêm điều đầu tiên nhé!';
  $('#bucketProgressBar').style.width = pct + '%';
  $('#bucketProgress').setAttribute('aria-valuenow', String(pct));
  $('#bucketMessage').textContent = total === 0 ? 'Hai bạn cùng viết ra những điều muốn làm chung nhé.' : pct === 100 ? 'Tuyệt vời! Hai bạn đã chạm tới mọi mục tiêu rồi 🎉' : pct >= 50 ? 'Đi được hơn nửa chặng rồi, cùng nhau cố thêm chút nữa nhé!' : pct === 0 ? 'Khởi đầu ngọt ngào — tick mục đầu tiên nào!' : 'Từng chút một thôi, miễn là cùng nhau.';
  const filters = [{ id: 'all', label: 'Tất cả', count: total }, { id: 'todo', label: 'Đang ấp ủ', count: total - done }, { id: 'done', label: 'Đã hoàn thành', count: done }];
  $('#bucketFilters').innerHTML = filters.map(f => `<button type="button" class="filter-chip" data-bucket-filter="${f.id}" aria-pressed="${ui.bucketFilter === f.id}">${f.label}<span class="chip-count">${f.count}</span></button>`).join('');
  const visible = items.filter(it => ui.bucketFilter === 'all' || (ui.bucketFilter === 'done' ? it.done : !it.done));
  const list = $('#bucketList');
  if (!visible.length) {
    if (!total) list.innerHTML = '<div class="empty-state"><span class="empty-emoji" aria-hidden="true">🗺️</span><p class="empty-title">Bucket list đang trống</p><p>Thêm điều đầu tiên hai đứa muốn làm cùng nhau ở khung bên cạnh nhé.</p></div>';
    else if (ui.bucketFilter === 'done') list.innerHTML = '<div class="empty-state"><span class="empty-emoji" aria-hidden="true">🌱</span><p class="empty-title">Chưa có mục nào hoàn thành</p><p>Mục tiêu nào cũng bắt đầu từ một bước nhỏ. Tick thử một mục nhé!</p></div>';
    else list.innerHTML = '<div class="empty-state"><span class="empty-emoji" aria-hidden="true">🎉</span><p class="empty-title">Không còn mục nào đang ấp ủ</p><p>Hai bạn đã hoàn thành hết rồi — giỏi quá! Thêm mục mới hoặc xem lại thành quả nhé.</p></div>';
    return;
  }
  list.innerHTML = visible.map(it => {
    const cat = BUCKET_CATS[it.category] || BUCKET_CATS.other;
    const doneDate = it.done && it.completedAt ? ` • ${fmtDate(new Date(it.completedAt))}` : '';
    return `<article class="bucket-item ${it.done ? 'is-done' : ''} ${ui.justCompletedId === it.id ? 'just-completed' : ''}" data-bucket-id="${escapeHTML(it.id)}">
      <button type="button" class="check-btn" role="checkbox" aria-checked="${it.done ? 'true' : 'false'}" aria-label="${it.done ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'}: ${escapeHTML(it.title)}" data-action="toggle-bucket" data-id="${escapeHTML(it.id)}">${it.done ? icon('check', 'w-4 h-4') : ''}</button>
      <div class="min-w-0 flex-1">
        <p class="bucket-title">${escapeHTML(it.title)}</p>
        <div class="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span class="cat-chip" data-cat="${escapeHTML(it.category)}">${cat.emoji} ${escapeHTML(cat.label)}</span>
          ${it.done ? `<span class="done-chip">${icon('check', 'w-3.5 h-3.5')} Đã hoàn thành${escapeHTML(doneDate)}</span>` : ''}
        </div>
        ${photoStripHTML(it)}
      </div>
      <button type="button" class="icon-btn danger" data-action="delete-bucket" data-id="${escapeHTML(it.id)}" aria-label="Xóa mục tiêu: ${escapeHTML(it.title)}" title="Xóa mục tiêu">${icon('trash', 'w-4 h-4')}</button>
    </article>`;
  }).join('');
  hydratePhotos();
}
function bindBucket() {
  const input = $('#bucketTitle'), err = $('#bucketError');
  input.addEventListener('input', () => { input.classList.remove('invalid'); clearFormError(err); });
  $('#bucketForm').addEventListener('submit', e => {
    e.preventDefault();
    clearFormError(err); input.classList.remove('invalid');
    const title = input.value.trim();
    if (!title) { input.classList.add('invalid'); showFormError(err, 'Nhập điều hai đứa muốn làm cùng nhau trước nhé!'); input.focus(); return; }
    if (title.length > 80) { input.classList.add('invalid'); showFormError(err, 'Mục tiêu tối đa 80 ký tự thôi nhé.'); input.focus(); return; }
    if (state.bucket.some(b => b.title.toLocaleLowerCase('vi') === title.toLocaleLowerCase('vi'))) { input.classList.add('invalid'); showFormError(err, 'Mục tiêu này đã có trong bucket list rồi.'); input.focus(); return; }
    const catEl = $('input[name="bucketCat"]:checked');
    const category = catEl && BUCKET_CATS[catEl.value] ? catEl.value : 'other';
    state.bucket.push({ id: uid(), title, category, done: false, createdAt: new Date().toISOString(), completedAt: null });
    saveState();
    input.value = '';
    if (ui.bucketFilter === 'done') ui.bucketFilter = 'all';
    renderBucket();
    showToast('Đã thêm mục tiêu mới ✨');
    input.focus();
  });
  $('#bucketFilters').addEventListener('click', e => {
    const btn = e.target.closest('[data-bucket-filter]');
    if (!btn) return;
    ui.bucketFilter = btn.dataset.bucketFilter;
    renderBucket();
    const again = $(`[data-bucket-filter="${ui.bucketFilter}"]`);
    if (again) again.focus({ preventScroll: true });
  });
  $('#bucketList').addEventListener('click', e => {
    const toggle = e.target.closest('[data-action="toggle-bucket"]');
    if (toggle) {
      const item = state.bucket.find(b => b.id === toggle.dataset.id);
      if (!item) return;
      const rect = toggle.getBoundingClientRect();
      const willDone = !item.done;
      item.done = willDone;
      item.completedAt = willDone ? new Date().toISOString() : null;
      ui.justCompletedId = willDone ? item.id : null;
      saveState();
      const allDone = state.bucket.length > 0 && state.bucket.every(b => b.done);
      renderBucket();
      if (willDone) {
        Confetti.celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2, 95);
        if (allDone) {
          setTimeout(() => { Confetti.celebrate(innerWidth / 2, innerHeight * 0.28, 140); }, 280);
          showToast('Tuyệt vời! Hai bạn đã hoàn thành tất cả mục tiêu 🎉');
        } else showToast('Đã hoàn thành một mục tiêu! 🎉');
        setTimeout(() => { ui.justCompletedId = null; }, 900);
      } else showToast('Đã chuyển mục tiêu về “đang ấp ủ”.', 'info');
      return;
    }
    const del = e.target.closest('[data-action="delete-bucket"]');
    if (!del) return;
    const item = state.bucket.find(b => b.id === del.dataset.id);
    if (!item) return;
    openConfirm({
      title: 'Xóa mục tiêu này?', message: `“${item.title}” sẽ được bỏ khỏi bucket list của hai đứa.`, okText: 'Xóa mục tiêu', iconEmoji: '🗺️',
      onConfirm: () => {
        state.bucket = state.bucket.filter(b => b.id !== item.id);
        removePhotos(p => p.bucketId === item.id);
        if (ui.justCompletedId === item.id) ui.justCompletedId = null;
        saveState();
        renderBucket();
        showToast('Đã xóa mục tiêu.', 'info');
      }
    });
  });
}
/* ==================== QUÀ TẶNG: WISHLIST ==================== */
function setGiftSub(sub) {
  ui.giftSub = sub === 'coupons' ? 'coupons' : 'wishlist';
  const isWish = ui.giftSub === 'wishlist';
  const bW = $('#subtabWishlist'), bC = $('#subtabCoupons');
  bW.setAttribute('aria-selected', isWish ? 'true' : 'false'); bW.tabIndex = isWish ? 0 : -1;
  bC.setAttribute('aria-selected', isWish ? 'false' : 'true'); bC.tabIndex = isWish ? -1 : 0;
  $('#giftPanelWishlist').classList.toggle('hidden', !isWish);
  $('#giftPanelCoupons').classList.toggle('hidden', isWish);
}
function renderGiftFilters() {
  const gifts = visibleGifts();
  const p1 = personInfo('p1'), p2 = personInfo('p2');
  const rec = [
    { value: 'all', label: 'Tất cả', count: gifts.length },
    { value: 'p1', label: p1.name, avatar: p1.avatar, count: gifts.filter(g => g.recipient === 'p1').length },
    { value: 'p2', label: p2.name, avatar: p2.avatar, count: gifts.filter(g => g.recipient === 'p2').length }
  ];
  const statuses = [{ value: 'all', label: 'Tất cả', count: gifts.length }].concat(Object.keys(GIFT_STATUS).map(s => ({ value: s, label: GIFT_STATUS[s], count: gifts.filter(g => g.recipient !== ui.me && g.status === s).length })));
  const chip = (type, item) => `<button type="button" class="filter-chip" data-filter="${type}" data-value="${item.value}" aria-pressed="${ui.giftFilter[type] === item.value}">${item.avatar ? `<span class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px]" aria-hidden="true">${escapeHTML(item.avatar)}</span>` : ''}${escapeHTML(item.label)}<span class="chip-count">${item.count}</span></button>`;
  $('#giftFilters').innerHTML = `<div class="flex flex-wrap items-center gap-x-2 gap-y-1.5"><span class="w-[92px] flex-none text-[11px] font-semibold uppercase tracking-wide text-muted">Người nhận</span><div class="flex flex-wrap gap-1.5">${rec.map(it => chip('recipient', it)).join('')}</div></div><div class="flex flex-wrap items-center gap-x-2 gap-y-1.5"><span class="w-[92px] flex-none text-[11px] font-semibold uppercase tracking-wide text-muted">Trạng thái</span><div class="flex flex-wrap gap-1.5">${statuses.map(it => chip('status', it)).join('')}</div></div>`;
  const active = ui.giftFilter.recipient !== 'all' || ui.giftFilter.status !== 'all';
  $('#clearGiftFilters').classList.toggle('hidden', !active);
}
const visibleGifts = () => state.gifts.filter(g => !(g.secret && g.recipient === ui.me));
function getFilteredGifts() {
  const f = ui.giftFilter;
  return visibleGifts().filter(g => (f.recipient === 'all' || g.recipient === f.recipient) && (f.status === 'all' || (g.recipient !== ui.me && g.status === f.status)));
}
function renderGiftList() {
  const all = visibleGifts(), list = getFilteredGifts();
  const totalValue = list.reduce((sum, g) => sum + (Number(g.price) || 0), 0);
  const filtered = ui.giftFilter.recipient !== 'all' || ui.giftFilter.status !== 'all';
  $('#giftSummary').textContent = all.length === 0 ? 'Chưa có món quà nào — thêm mong ước đầu tiên nhé.' : filtered ? `Hiển thị ${list.length}/${all.length} món • Tổng dự kiến: ${fmtVND(totalValue)}` : `${all.length} món quà • Tổng dự kiến: ${fmtVND(totalValue)}`;
  $('#countWishlist').textContent = all.length;
  const box = $('#giftList');
  if (!all.length) { box.innerHTML = '<div class="empty-state md:col-span-2 xl:col-span-3"><span class="empty-emoji" aria-hidden="true">🎁</span><p class="empty-title">Wishlist đang trống</p><p>Thêm một món quà bạn muốn tặng hoặc muốn được tặng nhé.</p><button type="button" class="btn btn-primary btn-sm mt-1" data-action="open-add-gift">+ Thêm món quà đầu tiên</button></div>'; return; }
  if (!list.length) { box.innerHTML = '<div class="empty-state md:col-span-2 xl:col-span-3"><span class="empty-emoji" aria-hidden="true">🔎</span><p class="empty-title">Không tìm thấy món quà phù hợp</p><p>Thử đổi bộ lọc người nhận hoặc trạng thái xem sao nhé.</p><button type="button" class="btn btn-soft btn-sm mt-1" data-action="clear-gift-filters">Xóa bộ lọc</button></div>'; return; }
  box.innerHTML = list.map(g => {
    const p = personInfo(g.recipient), url = safeHref(g.link);
    const options = Object.keys(GIFT_STATUS).map(s => `<option value="${s}" ${g.status === s ? 'selected' : ''}>${GIFT_STATUS[s]}</option>`).join('');
    return `<article class="gift-card" data-gift-id="${escapeHTML(g.id)}">
      <div class="flex items-start justify-between gap-2">
        <span class="gift-icon" aria-hidden="true">🎁</span>
        ${g.recipient === ui.me ? '<span class="soft-badge">🤫 Giữ bất ngờ</span>' : `<select class="status-select status-${g.status}" data-action="gift-status" data-id="${escapeHTML(g.id)}" aria-label="Trạng thái quà ${escapeHTML(g.name)}">${options}</select>`}
      </div>
      <h3 class="gift-name">${escapeHTML(g.name)}</h3>
      <div class="flex flex-wrap items-center gap-2">
        <span class="person-chip"><span class="mini-avatar" aria-hidden="true">${escapeHTML(p.avatar)}</span>${escapeHTML(p.name)} nhận</span>
        ${g.secret ? '<span class="soft-badge amber">🔒 Bí mật</span>' : ''}
        ${url ? `<a class="gift-link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">Link tham khảo ${icon('external', 'w-3.5 h-3.5')}</a>` : ''}
      </div>
      <div class="gift-price">${g.price > 0 ? escapeHTML(fmtVND(g.price)) : '<span class="text-sm font-semibold text-muted">Chưa rõ giá</span>'}</div>
      <div class="gift-actions">
        <button type="button" class="btn btn-soft btn-sm" data-action="edit-gift" data-id="${escapeHTML(g.id)}">${icon('pencil', 'w-3.5 h-3.5')} Sửa</button>
        <button type="button" class="btn btn-danger-soft btn-sm" data-action="delete-gift" data-id="${escapeHTML(g.id)}">${icon('trash', 'w-3.5 h-3.5')} Xóa</button>
      </div>
    </article>`;
  }).join('');
}
function renderGifts() {
  renderGiftFilters();
  renderGiftList();
  setGiftSub(ui.giftSub);
}
function renderGiftRecipientRadios(selected) {
  $('#giftRecipients').innerHTML = ['p1', 'p2'].map(k => {
    const p = personInfo(k);
    return `<label class="recipient-opt"><input type="radio" name="giftRecipient" value="${k}" ${selected === k ? 'checked' : ''}><span><span aria-hidden="true">${escapeHTML(p.avatar)}</span>${escapeHTML(p.name)}</span></label>`;
  }).join('');
}
function openGiftModal(id = null) {
  const g = id ? state.gifts.find(x => x.id === id) : null;
  ui.editingGiftId = g ? g.id : null;
  $('#giftModalTitle').textContent = g ? 'Sửa món quà' : 'Thêm món quà';
  $('#giftSubmitBtn').textContent = g ? 'Lưu thay đổi' : 'Lưu món quà';
  $('#giftName').value = g ? g.name : '';
  $('#giftPrice').value = g ? (g.price > 0 ? String(g.price) : '') : '';
  $('#giftLink').value = g ? (g.link || '') : '';
  $('#giftStatus').value = g ? g.status : 'todo';
  renderGiftRecipientRadios(g ? g.recipient : Records.other(ui.me));
  // Không cho đổi người nhận khi sửa: trạng thái bí mật gắn với người nhận.
  $$('input[name="giftRecipient"]').forEach(r => { r.disabled = !!g; });
  $('#giftSecret').checked = !!(g && g.secret);
  syncGiftFields();
  ['#giftName', '#giftPrice', '#giftLink'].forEach(s => $(s).classList.remove('invalid'));
  clearFormError($('#giftError'));
  openModal('giftModal');
}
function syncGiftFields() {
  const sel = $('input[name="giftRecipient"]:checked');
  const mine = !!sel && sel.value === ui.me;
  $('#giftStatusField').classList.toggle('hidden', mine);
  $('#giftSecretField').classList.toggle('hidden', mine);
}
function ensureGiftVisible(g) {
  if (g.recipient === ui.me) ui.giftFilter.status = 'all';
  if (ui.giftFilter.recipient !== 'all' && ui.giftFilter.recipient !== g.recipient) ui.giftFilter.recipient = 'all';
  if (ui.giftFilter.status !== 'all' && ui.giftFilter.status !== g.status) ui.giftFilter.status = 'all';
}
function bindGifts() {
  $('#giftSubtabs').addEventListener('click', e => {
    const btn = e.target.closest('[data-gift-sub]');
    if (!btn) return;
    setGiftSub(btn.dataset.giftSub);
  });
  $('#giftSubtabs').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    setGiftSub(ui.giftSub === 'wishlist' ? 'coupons' : 'wishlist');
    (ui.giftSub === 'wishlist' ? $('#subtabWishlist') : $('#subtabCoupons')).focus();
  });
  $('#addGiftBtn').addEventListener('click', () => openGiftModal(null));
  $('#giftRecipients').addEventListener('change', syncGiftFields);
  $('#giftFilters').addEventListener('click', e => {
    const chip = e.target.closest('[data-filter]');
    if (!chip) return;
    const type = chip.dataset.filter, value = chip.dataset.value;
    if (type === 'recipient') ui.giftFilter.recipient = (value === 'p1' || value === 'p2') ? value : 'all';
    if (type === 'status') ui.giftFilter.status = GIFT_STATUS[value] ? value : 'all';
    renderGifts();
    const again = $(`#giftFilters [data-filter="${type}"][data-value="${value}"]`);
    if (again) again.focus({ preventScroll: true });
  });
  $('#clearGiftFilters').addEventListener('click', () => { ui.giftFilter = { recipient: 'all', status: 'all' }; renderGifts(); showToast('Đã xóa bộ lọc.', 'info'); });
  ['#giftName', '#giftPrice', '#giftLink'].forEach(sel => $(sel).addEventListener('input', () => { $(sel).classList.remove('invalid'); clearFormError($('#giftError')); }));
  $('#giftForm').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#giftError'); clearFormError(err);
    ['#giftName', '#giftPrice', '#giftLink'].forEach(s => $(s).classList.remove('invalid'));
    const name = $('#giftName').value.trim();
    if (!name) { $('#giftName').classList.add('invalid'); showFormError(err, 'Tên món quà không được để trống nhé.'); $('#giftName').focus(); return; }
    if (name.length > 70) { $('#giftName').classList.add('invalid'); showFormError(err, 'Tên món quà tối đa 70 ký tự thôi nhé.'); $('#giftName').focus(); return; }
    // Chấp nhận "1.200.000", "1,200,000", "1200000đ"
    const priceRaw = $('#giftPrice').value.trim();
    const cleaned = priceRaw.replace(/[\s.,đ₫]|vnd/gi, '');
    if (priceRaw && !/^\d+$/.test(cleaned)) { $('#giftPrice').classList.add('invalid'); showFormError(err, 'Giá chỉ nhập số, ví dụ 1.200.000 nhé.'); $('#giftPrice').focus(); return; }
    const price = Number(cleaned || 0);
    if (price > 999999999999) { $('#giftPrice').classList.add('invalid'); showFormError(err, 'Giá dự kiến hơi lớn rồi, kiểm tra lại giúp nhé.'); $('#giftPrice').focus(); return; }
    const linkRaw = $('#giftLink').value.trim();
    let link = '';
    if (linkRaw) {
      const normalized = normalizeUrl(linkRaw);
      if (normalized === null) { $('#giftLink').classList.add('invalid'); showFormError(err, 'Link tham khảo chưa hợp lệ. Hãy dùng link bắt đầu bằng http:// hoặc https:// nhé.'); $('#giftLink').focus(); return; }
      link = normalized;
    }
    const recEl = $('input[name="giftRecipient"]:checked');
    const recipient = recEl && (recEl.value === 'p1' || recEl.value === 'p2') ? recEl.value : 'p1';
    const status = GIFT_STATUS[$('#giftStatus').value] ? $('#giftStatus').value : 'todo';
    const nowIso = new Date().toISOString();
    const wasEdit = !!ui.editingGiftId;
    let gift;
    if (wasEdit) {
      gift = state.gifts.find(x => x.id === ui.editingGiftId);
      if (!gift) { closeModal($('#giftModal')); showToast('Không tìm thấy món quà cần sửa.', 'error'); return; }
      Object.assign(gift, { name, price, link, updatedAt: nowIso });
    } else {
      gift = { id: uid(), name, price, link, recipient, secret: false, status: 'todo', statusSet: false, createdAt: nowIso, updatedAt: nowIso };
      state.gifts.unshift(gift);
    }
    if (gift.recipient !== ui.me) {
      gift.secret = $('#giftSecret').checked;
      gift.statusSet = gift.statusSet || status !== 'todo';
      gift.status = status;
    }
    saveState();
    closeModal($('#giftModal'));
    ensureGiftVisible(gift);
    renderGifts();
    showToast(wasEdit ? 'Đã cập nhật món quà 🎁' : 'Đã thêm món quà mới 🎁');
  });
  $('#giftList').addEventListener('change', e => {
    const sel = e.target.closest('[data-action="gift-status"]');
    if (!sel) return;
    const g = state.gifts.find(x => x.id === sel.dataset.id);
    if (!g || !GIFT_STATUS[sel.value]) return;
    const prev = g.status;
    if (prev === sel.value) return;
    const rect = sel.getBoundingClientRect();
    g.status = sel.value; g.statusSet = true; g.updatedAt = new Date().toISOString();
    saveState();
    renderGifts();
    if (g.status === 'given') {
      Confetti.celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2, 85);
      showToast('Tuyệt! Món quà đã đến tay người nhận 🎁');
    } else if (g.status === 'bought') showToast('Đã đánh dấu là đã mua 🛍️');
    else showToast('Đã chuyển về trạng thái chưa mua.', 'info');
  });
  $('#giftList').addEventListener('click', e => {
    const add = e.target.closest('[data-action="open-add-gift"]');
    if (add) { openGiftModal(null); return; }
    const clear = e.target.closest('[data-action="clear-gift-filters"]');
    if (clear) { ui.giftFilter = { recipient: 'all', status: 'all' }; renderGifts(); return; }
    const edit = e.target.closest('[data-action="edit-gift"]');
    if (edit) { openGiftModal(edit.dataset.id); return; }
    const del = e.target.closest('[data-action="delete-gift"]');
    if (!del) return;
    const g = state.gifts.find(x => x.id === del.dataset.id);
    if (!g) return;
    openConfirm({
      title: 'Xóa món quà này?', message: `“${g.name}” sẽ được bỏ khỏi wishlist của hai đứa.`, okText: 'Xóa món quà', iconEmoji: '🎁',
      onConfirm: () => { state.gifts = state.gifts.filter(x => x.id !== g.id); saveState(); renderGifts(); showToast('Đã xóa món quà.', 'info'); }
    });
  });
}
/* ==================== VOUCHER TÌNH YÊU ==================== */
function renderCoupons() {
  const list = state.coupons;
  const available = list.filter(c => !c.used).length;
  $('#couponSummary').textContent = list.length ? `${available}/${list.length} voucher còn hiệu lực • Dùng xong có thể cấp lại bất cứ lúc nào.` : 'Chưa có voucher nào — tạo một lời hứa ngọt ngào nhé.';
  $('#countCoupons').textContent = list.length;
  const box = $('#couponList');
  if (!list.length) {
    box.innerHTML = '<div class="empty-state md:col-span-2 xl:col-span-3"><span class="empty-emoji" aria-hidden="true">🎟️</span><p class="empty-title">Chưa có voucher tình yêu</p><p>Tạo một đặc quyền nhỏ xinh dành riêng cho người kia nhé.</p><button type="button" class="btn btn-primary btn-sm mt-1" data-action="open-add-coupon">+ Tạo voucher đầu tiên</button></div>';
    return;
  }
  box.innerHTML = list.map(c => {
    const theme = COUPON_THEMES[c.theme] ? c.theme : 'rose';
    const times = Math.max(Number(c.timesUsed) || 0, c.used ? 1 : 0);
    const meta = c.used ? `Đã dùng ${times} lần${c.usedAt ? ` • Gần nhất ${fmtDate(new Date(c.usedAt))}` : ''}` : `Sẵn sàng sử dụng${times > 0 ? ` • Đã dùng ${times} lần trước đây` : ''}`;
    return `<article class="coupon theme-${theme} ${c.used ? 'is-used' : ''}" data-coupon-id="${escapeHTML(c.id)}">
      
      <div class="coupon-top">
        <span class="coupon-emoji" aria-hidden="true">${escapeHTML(c.emoji)}</span>
        <span class="coupon-status">${c.used ? 'Đã sử dụng' : '● Còn hiệu lực'}</span>
      </div>
      <div class="coupon-body">
        <h3 class="coupon-title">${escapeHTML(c.title)}</h3>
        ${c.description ? `<p class="coupon-desc">${escapeHTML(c.description)}</p>` : ''}
      </div>
      <div class="coupon-cut" aria-hidden="true"><span class="notch l"></span><span class="dash"></span><span class="notch r"></span></div>
      <div class="coupon-foot">
        <p class="coupon-meta">${escapeHTML(meta)}</p>
        <div class="coupon-actions">
          <button type="button" class="btn btn-primary" data-action="use-coupon" data-id="${escapeHTML(c.id)}" ${c.used ? 'disabled' : ''}>${c.used ? 'Đã sử dụng' : `Sử dụng ngay ${icon('heart', 'w-3.5 h-3.5')}`}</button>
          <button type="button" class="btn btn-soft" data-action="reissue-coupon" data-id="${escapeHTML(c.id)}" ${c.used ? '' : 'disabled title="Voucher chưa sử dụng"'}>${icon('refresh', 'w-3.5 h-3.5')} Cấp lại</button>
          <button type="button" class="icon-btn danger" data-action="delete-coupon" data-id="${escapeHTML(c.id)}" aria-label="Xóa voucher ${escapeHTML(c.title)}" title="Xóa voucher">${icon('trash', 'w-4 h-4')}</button>
        </div>
      </div>
    </article>`;
  }).join('');
}
function renderCouponEmojiPicker() {
  $('#couponEmojiPicker').innerHTML = COUPON_EMOJIS.map(e => `<button type="button" class="emoji-opt" data-action="pick-coupon-emoji" data-emoji="${e}" aria-pressed="${ui.newCouponEmoji === e}" aria-label="Biểu tượng ${e}">${e}</button>`).join('');
}
function renderCouponThemePicker() {
  const swatch = { rose: 'linear-gradient(140deg,#FFE4EA,#FFD1DC)', peach: 'linear-gradient(140deg,#FFEEDF,#FFD8C0)', lilac: 'linear-gradient(140deg,#F3E9FF,#E3D2FF)', mint: 'linear-gradient(140deg,#E8F8F1,#CFF0E2)', gold: 'linear-gradient(140deg,#FFF6DC,#FFE5AC)', sky: 'linear-gradient(140deg,#E9F4FF,#CFE7FF)' };
  $('#couponThemePicker').innerHTML = Object.keys(COUPON_THEMES).map(t => `<button type="button" class="theme-opt" data-action="pick-coupon-theme" data-theme="${t}" aria-pressed="${ui.newCouponTheme === t}"><span class="sw" style="background:${swatch[t]}" aria-hidden="true"></span>${COUPON_THEMES[t]}</button>`).join('');
}
function openCouponModal() {
  ui.newCouponEmoji = '🎟️'; ui.newCouponTheme = 'rose';
  $('#couponTitle').value = ''; $('#couponDesc').value = '';
  $('#couponTitle').classList.remove('invalid'); $('#couponDesc').classList.remove('invalid');
  clearFormError($('#couponError'));
  renderCouponEmojiPicker(); renderCouponThemePicker();
  openModal('couponModal');
}
function openCouponUseModal(id) {
  const c = state.coupons.find(x => x.id === id);
  if (!c || c.used) return;
  ui.usingCouponId = id;
  const theme = COUPON_THEMES[c.theme] ? c.theme : 'rose';
  $('#couponUsePreview').innerHTML = `<div class="coupon theme-${theme}" style="box-shadow:none"><div class="coupon-top"><span class="coupon-emoji" aria-hidden="true">${escapeHTML(c.emoji)}</span><span class="coupon-status">● Còn hiệu lực</span></div><div class="coupon-body" style="padding-bottom:1.1rem"><h3 class="coupon-title">${escapeHTML(c.title)}</h3>${c.description ? `<p class="coupon-desc">${escapeHTML(c.description)}</p>` : ''}</div></div>`;
  openModal('couponUseModal');
}
function bindCoupons() {
  $('#addCouponBtn').addEventListener('click', openCouponModal);
  $('#couponModal').addEventListener('click', e => {
    const em = e.target.closest('[data-action="pick-coupon-emoji"]');
    if (em) { ui.newCouponEmoji = em.dataset.emoji; renderCouponEmojiPicker(); const again = $$('#couponEmojiPicker .emoji-opt').find(b => b.dataset.emoji === ui.newCouponEmoji); if (again) again.focus({ preventScroll: true }); return; }
    const th = e.target.closest('[data-action="pick-coupon-theme"]');
    if (th) { ui.newCouponTheme = th.dataset.theme; renderCouponThemePicker(); const again = $$('#couponThemePicker .theme-opt').find(b => b.dataset.theme === ui.newCouponTheme); if (again) again.focus({ preventScroll: true }); }
  });
  $('#couponTitle').addEventListener('input', e => { e.target.classList.remove('invalid'); clearFormError($('#couponError')); });
  $('#couponDesc').addEventListener('input', e => { e.target.classList.remove('invalid'); clearFormError($('#couponError')); });
  $('#couponForm').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#couponError'); clearFormError(err);
    $('#couponTitle').classList.remove('invalid'); $('#couponDesc').classList.remove('invalid');
    const title = $('#couponTitle').value.trim();
    const description = $('#couponDesc').value.trim();
    if (!title) { $('#couponTitle').classList.add('invalid'); showFormError(err, 'Voucher cần có tên nhé — ví dụ: “1 bữa ăn theo ý thích”.'); $('#couponTitle').focus(); return; }
    if (title.length > 60) { $('#couponTitle').classList.add('invalid'); showFormError(err, 'Tên voucher tối đa 60 ký tự thôi nhé.'); $('#couponTitle').focus(); return; }
    if (description.length > 120) { $('#couponDesc').classList.add('invalid'); showFormError(err, 'Mô tả ngắn tối đa 120 ký tự thôi nhé.'); $('#couponDesc').focus(); return; }
    const emoji = COUPON_EMOJIS.includes(ui.newCouponEmoji) ? ui.newCouponEmoji : '🎟️';
    const theme = COUPON_THEMES[ui.newCouponTheme] ? ui.newCouponTheme : 'rose';
    state.coupons.unshift({ id: uid(), title, description, emoji, theme, used: false, usedAt: null, timesUsed: 0, createdAt: new Date().toISOString() });
    saveState();
    closeModal($('#couponModal'));
    renderCoupons();
    showToast('Đã tạo voucher tình yêu mới 🎟️');
  });
  $('#couponList').addEventListener('click', e => {
    const add = e.target.closest('[data-action="open-add-coupon"]');
    if (add) { openCouponModal(); return; }
    const use = e.target.closest('[data-action="use-coupon"]');
    if (use) { openCouponUseModal(use.dataset.id); return; }
    const re = e.target.closest('[data-action="reissue-coupon"]');
    if (re) {
      const c = state.coupons.find(x => x.id === re.dataset.id);
      if (!c || !c.used) return;
      c.used = false; c.usedAt = null;
      saveState();
      renderCoupons();
      const again = $$('#couponList [data-action="use-coupon"]').find(b => b.dataset.id === c.id);
      if (again) again.focus({ preventScroll: true });
      showToast(`Đã cấp lại voucher “${c.title}” ✨`);
      return;
    }
    const del = e.target.closest('[data-action="delete-coupon"]');
    if (!del) return;
    const c = state.coupons.find(x => x.id === del.dataset.id);
    if (!c) return;
    openConfirm({
      title: 'Xóa voucher này?', message: `“${c.title}” sẽ không còn trong bộ sưu tập voucher nữa.`, okText: 'Xóa voucher', iconEmoji: '🎟️',
      onConfirm: () => { state.coupons = state.coupons.filter(x => x.id !== c.id); saveState(); renderCoupons(); showToast('Đã xóa voucher.', 'info'); }
    });
  });
  $('#couponUseConfirm').addEventListener('click', () => {
    const id = ui.usingCouponId;
    const c = state.coupons.find(x => x.id === id);
    closeModal($('#couponUseModal'));
    if (!c || c.used) return;
    c.used = true;
    c.usedAt = new Date().toISOString();
    c.timesUsed = Math.max(0, Number(c.timesUsed) || 0) + 1;
    saveState();
    renderCoupons();
    Confetti.celebrate(innerWidth / 2, innerHeight * 0.3, 130);
    showToast(`Đã dùng voucher “${c.title}” 💕`);
  });
}
/* ==================== KHỞI TẠO ==================== */
function renderAll() {
  renderCouple();
  initMoodDrafts();
  renderMoods();
  renderNotes();
  initWheelRotation();
  renderRoulette();
  renderBucket();
  renderGifts();
  renderCoupons();
  renderEventList();
}
