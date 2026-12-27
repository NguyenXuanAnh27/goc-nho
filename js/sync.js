/* Đồng bộ offline-first: đẩy thay đổi cục bộ lên, kéo toàn bộ về, ghi đè theo "lần đẩy sau thắng". */
const Sync = (() => {
  const BASE_KEY = 'gnht-base', UP_KEY = 'gnht-uploaded';
  const PAGE = 1000; // Supabase mặc định trả tối đa 1000 dòng mỗi lần
  const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  let client = null, hooks = null, running = false, again = false, timer = 0, ready = false;

  const enabled = () => !!(window.APP_CONFIG && APP_CONFIG.supabaseUrl && APP_CONFIG.supabaseKey);
  function init(h) {
    hooks = h;
    client = window.supabase.createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseKey);
    return client;
  }

  async function pull() {
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await client.from('items').select('kind,id,data,hidden_from,visible_from,deleted').order('kind').order('id').range(from, from + PAGE - 1);
      if (error) throw error;
      rows.push(...data);
      if (data.length < PAGE) return rows;
    }
  }

  async function uploadPhoto(id) {
    const done = readJSON(UP_KEY, []);
    if (done.includes(id)) return true;
    const blob = await PhotoStore.get(id);
    if (!blob) return false; // mất blob thì bỏ qua, không chặn các dữ liệu khác
    const { error } = await client.storage.from('photos').upload(id + '.jpg', blob, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;
    localStorage.setItem(UP_KEY, JSON.stringify([...done, id]));
    return true;
  }

  async function push(changes) {
    const rows = [];
    for (const c of changes) {
      if (c.kind === 'photo') {
        if (c.deleted) { const { error } = await client.storage.from('photos').remove([c.id + '.jpg']); if (error) throw error; }
        else if (!(await uploadPhoto(c.id))) continue;
      }
      rows.push({ kind: c.kind, id: c.id, data: c.data, hidden_from: c.hidden_from || null, visible_from: c.visible_from || null, deleted: !!c.deleted });
    }
    if (!rows.length) return;
    const { error } = await client.from('items').upsert(rows, { onConflict: 'kind,id' });
    if (!error) return;
    if (error.code !== '42501') throw error;
    // Một dòng bị RLS từ chối (vd. vừa bị chuyển thành bí mật): đẩy từng dòng để không kẹt cả hàng đợi.
    for (const row of rows) {
      const r = await client.from('items').upsert([row], { onConflict: 'kind,id' });
      if (r.error && r.error.code !== '42501') throw r.error;
    }
  }

  const loadBase = () => readJSON(BASE_KEY, null);
  const saveBase = b => localStorage.setItem(BASE_KEY, JSON.stringify(b));

  async function once() {
    const me = hooks.me();
    // Chặn sớm: không phải thành viên thì RLS trả rỗng, dễ tưởng nhầm là "đã bị xóa hết".
    const { data: auth } = await client.auth.getSession();
    if (!auth.session) throw new Error('Phiên đăng nhập đã hết hạn');
    const member = await client.from('members').select('slot').maybeSingle();
    if (member.error) throw member.error;
    if (!member.data || member.data.slot !== me) throw new Error('Tài khoản chưa được cấp quyền');
    let base = loadBase();
    if (base) {
      const changes = Records.diff(Records.fromState(hooks.getState(), me), base);
      if (changes.length) { await push(changes); saveBase(Records.applyChanges(base, changes)); }
    }
    const rows = await pull();
    // Đọc lại state SAU khi kéo về để không mất thao tác người dùng vừa làm trong lúc chờ mạng.
    const current = Records.fromState(hooks.getState(), me);
    const remote = {}, known = new Set();
    rows.forEach(r => { known.add(Records.keyOf(r)); if (!r.deleted) remote[Records.keyOf(r)] = { kind: r.kind, id: r.id, data: r.data, hidden_from: r.hidden_from, visible_from: r.visible_from }; });
    base = loadBase();
    // Lần đầu: server thắng, chỉ đẩy lên những thứ server chưa từng có.
    const pending = base ? Records.diff(current, base) : Object.entries(current).filter(([k]) => !known.has(k)).map(([, r]) => ({ ...r, deleted: false }));
    const merged = Records.applyChanges({ ...remote }, pending);
    saveBase(remote);
    hooks.apply(Records.toState(merged, hooks.getState()));
    if (pending.length) { await push(pending); saveBase(Records.applyChanges({ ...remote }, pending)); }
  }

  async function now() {
    if (!ready) return;
    if (running) { again = true; return; }
    if (hooks.busy()) return schedule(1500);
    running = true;
    hooks.status('syncing');
    try {
      await once();
      hooks.status('ok');
    } catch (e) {
      console.warn('Đồng bộ lỗi', e);
      hooks.status(navigator.onLine ? 'error' : 'offline', e && e.message);
    } finally {
      running = false;
      if (again) { again = false; schedule(); }
    }
  }
  function schedule(delay = 600) { clearTimeout(timer); timer = setTimeout(now, delay); }

  function start() {
    ready = true;
    client.channel('items').on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, () => schedule()).subscribe();
    window.addEventListener('online', () => schedule(100));
    window.addEventListener('offline', () => hooks.status('offline'));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(100); });
    setInterval(() => { if (!document.hidden) now(); }, 60000); // phòng khi realtime rớt
    return now();
  }

  const hasPending = () => { const b = loadBase(); return !b ? false : Records.diff(Records.fromState(hooks.getState(), hooks.me()), b).length > 0; };
  const forget = () => { localStorage.removeItem(BASE_KEY); localStorage.removeItem(UP_KEY); };

  return { enabled, init, start, schedule, now, hasPending, forget, get client() { return client; } };
})();
