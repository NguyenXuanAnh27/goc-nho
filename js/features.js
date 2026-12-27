/* Ảnh kỷ niệm, ngày đặc biệt, sao lưu, đăng nhập/đồng bộ và khởi động app. */

/* ---------- Album ảnh ---------- */
const MAX_PHOTOS = 6;
const photoURLs = new Map();
let viewingPhotoId = null;

function photoStripHTML(item) {
  const photos = state.photos.filter(p => p.bucketId === item.id);
  if (!item.done && !photos.length) return '';
  const thumbs = photos.map(p => `<button type="button" class="photo-thumb" data-photo-view="${escapeHTML(p.id)}" aria-label="Xem ảnh"><img data-photo="${escapeHTML(p.id)}" alt="Ảnh kỷ niệm"></button>`).join('');
  const add = item.done && photos.length < MAX_PHOTOS ? `<label class="photo-add">+ Ảnh<input type="file" accept="image/*" multiple class="sr-only" data-photo-add="${escapeHTML(item.id)}"></label>` : '';
  return `<div class="photo-strip">${thumbs}${add}</div>`;
}
async function photoURL(id) {
  if (photoURLs.has(id)) return photoURLs.get(id);
  let blob = await PhotoStore.get(id);
  if (!blob && Sync.client) {
    const { data } = await Sync.client.storage.from('photos').download(id + '.jpg');
    if (data) { blob = data; await PhotoStore.put(id, blob); }
  }
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  photoURLs.set(id, url);
  return url;
}
function hydratePhotos() {
  $$('img[data-photo]').forEach(img => photoURL(img.dataset.photo).then(u => { if (u) img.src = u; }).catch(e => console.warn('Không tải được ảnh', e)));
}
function removePhotos(match) {
  state.photos.filter(match).forEach(p => PhotoStore.del(p.id).catch(() => {}));
  state.photos = state.photos.filter(p => !match(p));
}
async function addPhotos(bucketId, files) {
  const room = MAX_PHOTOS - state.photos.filter(p => p.bucketId === bucketId).length;
  let added = 0;
  for (const file of files.slice(0, room)) {
    try {
      const blob = await PhotoStore.compress(file), id = uid();
      await PhotoStore.put(id, blob);
      state.photos.push({ id, bucketId, createdAt: new Date().toISOString() });
      added++;
    } catch (e) { console.warn(e); showToast('Có ảnh không đọc được, thử ảnh khác nhé.', 'error'); }
  }
  if (added) { saveState(); renderBucket(); showToast(`Đã thêm ${added} ảnh 📸`); }
  if (files.length > room) showToast(`Mỗi mục tối đa ${MAX_PHOTOS} ảnh thôi nhé.`, 'info');
}
function bindPhotos() {
  $('#bucketList').addEventListener('change', e => {
    const input = e.target.closest('[data-photo-add]');
    if (input && input.files.length) addPhotos(input.dataset.photoAdd, [...input.files]);
  });
  $('#bucketList').addEventListener('click', async e => {
    const btn = e.target.closest('[data-photo-view]');
    if (!btn) return;
    viewingPhotoId = btn.dataset.photoView;
    $('#photoBig').src = await photoURL(viewingPhotoId);
    openModal('photoModal');
  });
  $('#photoDelete').addEventListener('click', () => {
    const id = viewingPhotoId;
    openConfirm({ title: 'Xóa ảnh này?', message: 'Ảnh sẽ bị xóa ở cả hai máy.', okText: 'Xóa ảnh', onConfirm: () => { removePhotos(p => p.id === id); saveState(); renderBucket(); } });
  });
}

/* ---------- Ngày đặc biệt ---------- */
function renderEventList() {
  $('#eventList').innerHTML = state.events.map(ev => `<div class="wheel-item"><span class="em" aria-hidden="true">📌</span><span class="lb">${escapeHTML(ev.title)} · ${escapeHTML(fmtDate(ev.date))}${ev.yearly ? ' · hằng năm' : ''}</span><button type="button" class="icon-btn danger" data-event-delete="${escapeHTML(ev.id)}" aria-label="Xóa ${escapeHTML(ev.title)}">${icon('trash')}</button></div>`).join('');
}
function bindEvents() {
  $('#addEventBtn').addEventListener('click', () => { $('#eventForm').reset(); clearFormError($('#eventError')); renderEventList(); openModal('eventModal'); });
  $('#eventForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#eventTitle').value.trim(), date = $('#eventDate').value;
    if (!title || !parseKey(date)) { showFormError($('#eventError'), 'Nhập tên và chọn ngày giúp nhé.'); return; }
    state.events.push({ id: uid(), title, date, yearly: $('#eventYearly').checked, createdAt: new Date().toISOString() });
    saveState(); renderEventList(); renderMilestones(); $('#eventForm').reset();
    showToast('Đã thêm ngày đặc biệt 📌');
  });
  $('#eventList').addEventListener('click', e => {
    const btn = e.target.closest('[data-event-delete]');
    if (!btn) return;
    state.events = state.events.filter(ev => ev.id !== btn.dataset.eventDelete);
    saveState(); renderEventList(); renderMilestones();
  });
}

/* ---------- Sao lưu ---------- */
async function exportBackup() {
  const file = new File([JSON.stringify(state, null, 2)], `goc-nho-sao-luu-${todayKey()}.json`, { type: 'application/json' });
  if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (e) { /* người dùng đóng bảng chia sẻ */ }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
// Khôi phục kiểu "gộp": chỉ thêm/ghi đè theo id, không xóa gì đang có.
function mergeBackup(data) {
  const inc = sanitizeState(data);
  ['notes', 'bucket', 'gifts', 'coupons', 'events', 'photos'].forEach(k => {
    const map = new Map(state[k].map(x => [x.id, x]));
    inc[k].forEach(x => map.set(x.id, x));
    state[k] = [...map.values()];
  });
  inc.roulette.items.forEach(it => {
    if (state.roulette.items.length < 12 && !state.roulette.items.some(x => x.id === it.id || x.label === it.label)) state.roulette.items.push(it);
  });
  if (inc.couple.configured) state.couple = inc.couple;
}
function bindBackup() {
  $('#exportBtn').addEventListener('click', exportBackup);
  $('#importFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let data;
    try { data = JSON.parse(await file.text()); if (!data || !Array.isArray(data.notes) || !data.couple) throw new Error('sai định dạng'); }
    catch (err) { showToast('File này không phải bản sao lưu hợp lệ.', 'error'); return; }
    openConfirm({ title: 'Khôi phục từ bản sao lưu?', message: 'Dữ liệu trong file sẽ được gộp vào dữ liệu hiện tại.', okText: 'Khôi phục', iconEmoji: '🔄', danger: false,
      onConfirm: () => { mergeBackup(data); saveState(); renderAll(); showToast('Đã khôi phục.'); } });
  });
}

/* ---------- Đồng bộ & đăng nhập ---------- */
function setSyncStatus(status, detail) {
  const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const text = { local: 'Chế độ một máy: dữ liệu chỉ nằm trên máy này', syncing: 'Đang đồng bộ...', ok: `Đã đồng bộ lúc ${time}`, offline: 'Mất mạng, sẽ đồng bộ sau', error: `Đồng bộ lỗi: ${detail || 'thử lại sau'}` }[status];
  $('#syncDot').dataset.s = status;
  $('#syncDot').title = text;
  $('#syncText').textContent = text;
}
function applyRemote(raw) {
  const next = sanitizeState(raw);
  if (Records.stable(next) === Records.stable(state)) return;
  // Giữ lại tâm trạng đang gõ dở và con trỏ.
  const draft = ui.moodDrafts[ui.me], saved = getTodayMood(ui.me);
  const dirty = draft && (draft.emoji !== (saved ? saved.emoji : '') || draft.note !== (saved ? saved.note : ''));
  const el = document.activeElement, focusId = el && el.id, caret = el && el.selectionStart;
  state = next;
  persist();
  renderAll();
  if (dirty) { ui.moodDrafts[ui.me] = draft; renderMoods(); }
  const again = focusId && document.getElementById(focusId);
  if (again && again !== document.activeElement) { again.focus({ preventScroll: true }); if (typeof caret === 'number' && again.setSelectionRange) again.setSelectionRange(caret, caret); }
}
async function wipeLocal() {
  [STORAGE_KEY, 'gnht-me', 'gnht-uid'].forEach(k => localStorage.removeItem(k));
  Sync.forget();
  await PhotoStore.clear().catch(() => {});
  state = makeDefaultState();
}
function askSetup() { if (!state.couple.configured) openCoupleModal(); }
async function onSession(session) {
  const client = Sync.client, previous = localStorage.getItem('gnht-uid');
  if (previous && previous !== session.user.id) await wipeLocal();
  const { data, error } = await client.from('members').select('slot').maybeSingle();
  if (!error && !data) {
    await client.auth.signOut({ scope: 'local' });
    $('#loginGate').classList.add('open');
    showFormError($('#loginError'), 'Tài khoản này chưa được thêm vào bảng members.');
    return;
  }
  if (data) { localStorage.setItem('gnht-me', data.slot); localStorage.setItem('gnht-uid', session.user.id); }
  else if (!localStorage.getItem('gnht-uid')) {
    $('#loginGate').classList.add('open');
    showFormError($('#loginError'), 'Chưa kết nối được máy chủ: ' + error.message);
    return;
  }
  ui.me = localStorage.getItem('gnht-me') === 'p2' ? 'p2' : 'p1';
  $('#loginGate').classList.remove('open');
  renderAll();
  await Sync.start();
  askSetup();
}
async function startSync() {
  const client = Sync.init({ me: () => ui.me, getState: () => state, apply: applyRemote, busy: () => ui.spinning, status: setSyncStatus });
  $('#accountBtn').textContent = 'Đăng xuất';
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    clearFormError($('#loginError'));
    $('#loginBtn').disabled = true;
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: $('#loginEmail').value.trim(), password: $('#loginPass').value });
      if (error) showFormError($('#loginError'), 'Không đăng nhập được: ' + error.message);
      else { $('#loginPass').value = ''; await onSession(data.session); }
    } finally { $('#loginBtn').disabled = false; }
  });
  let session = null;
  try { session = (await client.auth.getSession()).data.session; } catch (e) { console.warn(e); }
  if (session) return onSession(session);
  // Mất mạng mà máy đã từng đăng nhập: vẫn cho dùng, có mạng thì đồng bộ tiếp.
  if (!navigator.onLine && localStorage.getItem('gnht-uid')) return Sync.start();
  $('#loginGate').classList.add('open');
}
function openWhoGate() {
  $('#whoOptions').innerHTML = ['p1', 'p2'].map(k => `<button type="button" class="btn btn-soft" data-who="${k}">${escapeHTML(state.couple[k].avatar)} ${escapeHTML(state.couple[k].name)}</button>`).join('');
  $('#whoGate').classList.add('open');
}
function startLocal() {
  setSyncStatus('local');
  $('#whoOptions').addEventListener('click', e => {
    const btn = e.target.closest('[data-who]');
    if (!btn) return;
    ui.me = btn.dataset.who;
    localStorage.setItem('gnht-me', ui.me);
    $('#whoGate').classList.remove('open');
    renderAll();
    askSetup();
  });
  if (!localStorage.getItem('gnht-me')) openWhoGate();
}
function bindAccount() {
  $('#accountBtn').addEventListener('click', () => {
    if (!Sync.client) return openWhoGate();
    openConfirm({ title: 'Đăng xuất?', okText: 'Đăng xuất', iconEmoji: '👋',
      message: Sync.hasPending() ? 'CÓ THAY ĐỔI CHƯA ĐỒNG BỘ, đăng xuất sẽ mất. Nên đợi có mạng đã.' : 'Dữ liệu trên máy này sẽ được xóa, bản trên máy chủ vẫn còn.',
      onConfirm: async () => { await Sync.client.auth.signOut({ scope: 'local' }); await wipeLocal(); location.reload(); } });
  });
}

/* ---------- Khởi động ---------- */
function init() {
  state = loadState();
  renderNav();
  [bindGlobalModal, bindCouple, bindMoods, bindNotes, bindRoulette, bindBucket, bindGifts, bindCoupons, bindPhotos, bindEvents, bindBackup, bindAccount].forEach(f => f());
  renderAll();
  initTabs();
  setInterval(() => updateTicker(false), 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateTicker(false); });
  // Mở 2 tab cùng lúc thì tab này nạp lại dữ liệu tab kia vừa lưu.
  window.addEventListener('storage', e => { if (e.key === STORAGE_KEY && e.newValue) { state = loadState(); renderAll(); } });
  if (Sync.enabled()) startSync(); else startLocal();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
}
init();
