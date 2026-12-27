/* Hàm thuần: đổi state <-> "bản ghi" để đồng bộ. Không đụng DOM hay mạng. */
(function (root) {
  const stable = v => {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
    return JSON.stringify(v ?? null);
  };
  const ms = v => v ? new Date(v).getTime() : null;
  const sig = r => stable([r.data, r.hidden_from || null, ms(r.visible_from)]);
  const keyOf = r => r.kind + ':' + r.id;
  const other = slot => slot === 'p1' ? 'p2' : 'p1';

  function fromState(s, me) {
    const map = {};
    const put = (kind, id, data, hidden_from = null, visible_from = null) => {
      map[kind + ':' + id] = { kind, id, data: JSON.parse(JSON.stringify(data)), hidden_from, visible_from };
    };
    if (s.couple.configured) put('couple', 'main', s.couple);
    ['p1', 'p2'].forEach(k => { if (s.moods[k]) put('mood', k, s.moods[k]); });
    s.notes.forEach(({ id, ...d }) => put('note', id, d, null, d.unlockAt ? new Date(d.unlockAt + 'T00:00:00').toISOString() : null));
    s.roulette.items.forEach(({ id, ...d }) => put('wheel', id, d));
    s.bucket.forEach(({ id, ...d }) => put('bucket', id, d));
    s.gifts.forEach(({ id, status, statusSet, ...d }) => {
      put('gift', id, d, d.secret ? d.recipient : null);
      // Trạng thái nằm ở bản ghi riêng mà người nhận KHÔNG đọc được.
      if (d.recipient !== me && statusSet) put('giftstatus', id, { status }, d.recipient);
    });
    s.coupons.forEach(({ id, ...d }) => put('coupon', id, d));
    s.events.forEach(({ id, ...d }) => put('event', id, d));
    s.photos.forEach(({ id, ...d }) => put('photo', id, d));
    return map;
  }

  // Dựng lại object thô; app sẽ chạy qua sanitizeState() trước khi dùng.
  function toState(map, fallback) {
    const raw = { version: 2, couple: fallback.couple, moods: { p1: null, p2: null }, notes: [], roulette: { items: [], lastResultId: fallback.roulette.lastResultId }, bucket: [], gifts: [], coupons: [], events: [], photos: [] };
    const status = {};
    Object.values(map).forEach(r => {
      const item = { ...r.data, id: r.id };
      if (r.kind === 'couple') raw.couple = r.data;
      else if (r.kind === 'mood') raw.moods[r.id] = r.data;
      else if (r.kind === 'note') raw.notes.push(item);
      else if (r.kind === 'wheel') raw.roulette.items.push(item);
      else if (r.kind === 'bucket') raw.bucket.push(item);
      else if (r.kind === 'gift') raw.gifts.push(item);
      else if (r.kind === 'giftstatus') status[r.id] = r.data.status;
      else if (r.kind === 'coupon') raw.coupons.push(item);
      else if (r.kind === 'event') raw.events.push(item);
      else if (r.kind === 'photo') raw.photos.push(item);
    });
    raw.gifts.forEach(g => { if (status[g.id]) { g.status = status[g.id]; g.statusSet = true; } });
    const t = (a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) || String(a.id).localeCompare(String(b.id));
    raw.notes.sort(t); raw.bucket.sort(t); raw.photos.sort(t); raw.events.sort(t);
    raw.gifts.sort((a, b) => t(b, a)); raw.coupons.sort((a, b) => t(b, a));
    raw.roulette.items.sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.id).localeCompare(String(b.id)));
    return raw;
  }

  // Thay đổi cục bộ so với bản đã đồng bộ lần trước.
  function diff(local, base) {
    const out = [];
    Object.keys(local).forEach(k => { if (!base[k] || sig(base[k]) !== sig(local[k])) out.push({ ...local[k], deleted: false }); });
    Object.keys(base).forEach(k => { if (!local[k]) out.push({ ...base[k], data: {}, deleted: true }); });
    return out;
  }

  function applyChanges(map, changes) {
    changes.forEach(c => {
      if (c.deleted) delete map[keyOf(c)];
      else map[keyOf(c)] = { kind: c.kind, id: c.id, data: c.data, hidden_from: c.hidden_from, visible_from: c.visible_from };
    });
    return map;
  }

  root.Records = { fromState, toState, diff, applyChanges, keyOf, stable, other };
})(window);
