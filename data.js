/* Kaan Özmen Sanat Merkezi — veri katmanı (Supabase ya da deneme modu) */
(function () {
  const TABLES = ['settings', 'teachers', 'teacher_pay', 'private_notes', 'students', 'enrollments', 'slots', 'attendance',
    'payments', 'expenses', 'profiles', 'announcements', 'feedback', 'quiz_scores'];
  const KEY = { settings: 'id', teacher_pay: 'teacher_id' };
  const digits = s => String(s || '').replace(/\D/g, '');
  function normPhone(p) {
    let d = digits(p);
    if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 11 && d[0] === '0') d = '9' + d;
    else if (d.length === 10 && d[0] === '5') d = '90' + d;
    return d;
  }
  function phoneToEmail(p, base) {
    if (String(p).includes('@')) return String(p).trim().toLowerCase();
    const d = normPhone(p);
    if (d.length < 10) throw new Error('Geçerli bir telefon numarası yazın (ör. 0532 123 45 67)');
    if (!base || !base.includes('@')) throw new Error('Uygulama ayarı eksik: config.js içindeki HESAP_EPOSTASI boş');
    const [u, dom] = base.trim().toLowerCase().split('@');
    return `${u.split('+')[0]}+t${d}@${dom}`;
  }
  function trErr(e) {
    const m = String(e?.message || e || '');
    if (/Invalid login credentials/i.test(m)) return 'Telefon numarası veya şifre hatalı';
    if (/already registered|already been registered|User already|already exists/i.test(m)) return 'Bu telefon numarasıyla zaten bir hesap var. Giriş yapmayı deneyin.';
    if (/row-level security|permission denied|violates row/i.test(m)) return 'Bu işlem için yetkiniz yok';
    if (/Password should be|at least 6/i.test(m)) return 'Şifre en az 6 karakter olmalı';
    if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return 'İnternet bağlantısı yok ya da sunucuya ulaşılamıyor';
    if (/duplicate key/i.test(m)) return 'Bu kayıt zaten var';
    if (/Email not confirmed/i.test(m)) return 'Hesap onaylı değil. Yönetici Supabase’te “Confirm email” ayarını kapatmalı.';
    if (/Signups not allowed|signup.*disabled/i.test(m)) return 'Yeni kayıt kapalı. Hesabınızı yönetici açacak.';
    if (/rate limit|too many/i.test(m)) return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.';
    return m || 'Bilinmeyen hata';
  }

  /* ================================================================ SUPABASE */
  function supaApi(cfg) {
    const sb = window.supabase.createClient(cfg.SUPABASE_URL.trim().replace(/\/+$/, ''), cfg.SUPABASE_KEY.trim(), {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'ko-auth' },
    });
    const chk = ({ data, error }) => { if (error) throw new Error(trErr(error)); return data; };
    async function all(t, mod) {
      let out = [];
      for (let from = 0; ; from += 1000) {
        let q = sb.from(t).select('*').order(KEY[t] || 'id').range(from, from + 999);
        if (mod) q = mod(q);
        const rows = chk(await q);
        out = out.concat(rows);
        if (rows.length < 1000) break;
      }
      return out;
    }
    return {
      demo: false,
      normPhone, emailFor: p => phoneToEmail(p, cfg.HESAP_EPOSTASI),
      onAuth(cb) { sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') cb(null); }); },
      async session() { const { data } = await sb.auth.getSession(); return data.session?.user || null; },
      async signIn(phone, password) { chk(await sb.auth.signInWithPassword({ email: phoneToEmail(phone, cfg.HESAP_EPOSTASI), password })); },
      async signUp({ name, phone, password, role }) {
        const r = chk(await sb.auth.signUp({ email: phoneToEmail(phone, cfg.HESAP_EPOSTASI), password, options: { data: { name, phone: normPhone(phone), requested_role: role } } }));
        if (!r.session) throw new Error('Hesap oluşturuldu ama giriş açılamadı. Yönetici Supabase’te “Confirm email” ayarını kapatmalı.');
      },
      async signOut() { await sb.auth.signOut(); },
      async changePassword(pw) { chk(await sb.auth.updateUser({ password: pw })); },
      async me() {
        const { data: { session } } = await sb.auth.getSession();
        if (!session) return null;
        return chk(await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle());
      },
      async loadAll(fromDate) {
        const res = {};
        await Promise.all(TABLES.map(async t => { res[t] = t === 'attendance' ? await all(t, q => q.gte('date', fromDate)) : await all(t); }));
        return res;
      },
      loadAttendance: (from, to) => all('attendance', q => q.gte('date', from).lte('date', to)),
      async insert(t, row) { return chk(await sb.from(t).insert(row).select().single()); },
      async insertMany(t, rows) { return chk(await sb.from(t).insert(rows).select()); },
      async update(t, id, patch) { return chk(await sb.from(t).update(patch).eq(KEY[t] || 'id', id).select().maybeSingle()); },
      async upsert(t, row, onConflict) { return chk(await sb.from(t).upsert(row, { onConflict: onConflict || KEY[t] || 'id' }).select().single()); },
      async remove(t, id) { chk(await sb.from(t).delete().eq(KEY[t] || 'id', id)); },
      async removeAtt(slot, date, sid) { chk(await sb.from('attendance').delete().eq('slot_id', slot).eq('date', date).eq('student_id', sid)); },
      async rpc(n, a) { return chk(await sb.rpc(n, a)); },
      async fn(mode, body = {}) {
        const { data, error } = await sb.functions.invoke('islem', { body: { mode, ...body } });
        if (error) {
          let msg = error.message;
          try { const j = await error.context?.json(); if (j?.error) msg = j.error; } catch (_) {}
          if (/Failed to send|FunctionsFetchError|not found|404/i.test(msg)) msg = 'Sunucu fonksiyonu kurulmamış (kılavuz Adım 5)';
          throw new Error(msg);
        }
        return data;
      },
      async savePush(sub) { const j = sub.toJSON(); await this.rpc('save_push_sub', { p_endpoint: j.endpoint, p_sub: j }); },
      async removePush(endpoint) { await sb.from('push_subs').delete().eq('endpoint', endpoint); },
    };
  }

  /* ================================================================ DENEME MODU */
  function demoApi() {
    const LS = 'ko-demo-v1', LU = 'ko-demo-user';
    const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2));
    const pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    let db = null, uid = null, users = {};
    const save = () => { try { localStorage.setItem(LS, JSON.stringify({ db, users })); } catch (_) {} };
    try { const j = JSON.parse(localStorage.getItem(LS) || 'null'); if (j && j.db && j.db.profiles) { db = j.db; users = j.users; } } catch (_) {}
    try { uid = localStorage.getItem(LU); } catch (_) {}
    if (!db) seed();

    function seed() {
      db = Object.fromEntries(TABLES.map(t => [t, []]));
      users = {};
      const now = new Date(), start = new Date(now.getFullYear(), now.getMonth() - 3, 1), sm = ymd(start);
      db.settings.push({ id: 1, center_name: 'Kaan Özmen Sanat Merkezi', payment_day: 5, whatsapp: '0555 000 00 01', iban: 'TR00 0000 0000 0000 0000 0000 00', address: '' });
      const TT = [['Kaan Özmen', ['Bağlama', 'Klasik gitar', 'Elektro gitar', 'Piyano', 'Klarnet'], 'ders', 600], ['Ayşe Demir', ['Piyano', 'Ses eğitimi'], 'ders', 550],
        ['Selin Aydın', ['Keman', 'Koro çocuk', 'Koro yetişkin'], 'yuzde', 40], ['Burak Çelik', ['Bateri', 'Darbuka', 'Darbuka grup'], 'ders', 500],
        ['Ece Yıldız', ['Bale', 'Dans', 'Oryantal'], 'sabit', 15000], ['Kerem Aksoy', ['Robotik', 'İngilizce', 'Resim', 'Yaratıcı drama'], 'yuzde', 45]];
      const tid = {};
      TT.forEach(([n, c, pt, r], i) => { const id = uuid(); tid[n] = id; db.teachers.push({ id, name: n, phone: '0532 000 10 0' + i, courses: c, active: true }); db.teacher_pay.push({ teacher_id: id, pay_type: pt, pay_rate: r }); });
      const MAIN = { 'Piyano': 'Ayşe Demir' };
      const teachOf = c => MAIN[c] ? tid[MAIN[c]] : TT.find(t => t[1].includes(c)) ? tid[TT.find(t => t[1].includes(c))[0]] : null;
      const ST = [['Elif Kaya', 'Selma Kaya', [['Piyano', 2500], ['Bale', 1500]]], ['Can Yılmaz', 'Hakan Yılmaz', [['Klasik gitar', 2200]]], ['Zeynep Arslan', 'Derya Arslan', [['Keman', 2600], ['Koro çocuk', 900]]],
        ['Mert Öztürk', 'Ömer Öztürk', [['Bateri', 2400]]], ['Defne Koç', 'Gül Koç', [['Piyano', 2500], ['Koro çocuk', 900]]], ['Ali Polat', 'Nur Polat', [['Bağlama', 2400], ['Robotik', 1800]]],
        ['Ela Şen', 'Banu Şen', [['Bale', 1500], ['İngilizce', 1600]]], ['Deniz Avcı', '', [['Darbuka grup', 1200]]], ['Hülya Tan', '', [['Koro yetişkin', 1000], ['Oryantal', 1400]]], ['Anılcan Doğan', '', [['Bağlama', 5000]]]];
      const sid = {};
      ST.forEach(([n, p, cs], i) => {
        const id = uuid(); sid[n] = id;
        db.students.push({ id, name: n, parent: p, phone: '0533 000 20 ' + pad(i + 1), birth: null, start_date: sm, active: true });
        cs.forEach(([c, fee]) => db.enrollments.push({ id: uuid(), student_id: id, course: c, teacher_id: teachOf(c), fee, start_date: sm, end_date: null }));
      });
      const who = c => db.enrollments.filter(e => e.course === c).map(e => e.student_id);
      const SL = [['Piyano', 2, '16:00', 'Oda 1', 45, ['Elif Kaya']], ['Piyano', 4, '16:00', 'Oda 1', 45, ['Defne Koç']], ['Klasik gitar', 1, '17:00', 'Oda 2', 45, ['Can Yılmaz']],
        ['Bağlama', 3, '18:00', 'Oda 2', 45, ['Ali Polat']], ['Bağlama', 7, '16:00', 'Oda 2', 45, ['Anılcan Doğan']], ['Keman', 3, '15:30', 'Oda 3', 45, ['Zeynep Arslan']], ['Bateri', 6, '11:00', 'Davul odası', 45, ['Mert Öztürk']],
        ['Bale', 2, '17:30', 'Salon', 60, null], ['Bale', 6, '10:00', 'Salon', 60, null], ['Koro çocuk', 6, '13:00', 'Salon', 60, null], ['Koro yetişkin', 3, '19:30', 'Salon', 90, null],
        ['Oryantal', 5, '19:00', 'Salon', 60, null], ['Darbuka grup', 5, '18:00', 'Davul odası', 60, null], ['Robotik', 6, '14:30', 'Atölye', 90, null], ['İngilizce', 7, '11:00', 'Atölye', 60, null]];
      SL.forEach(([c, d, t, r, du, s]) => db.slots.push({ id: uuid(), course: c, teacher_id: teachOf(c), day: d, time: t, room: r, duration: du, student_ids: s ? s.map(n => sid[n]) : who(c) }));
      const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth() + 1;
      db.enrollments.forEach((e, j) => {
        for (let k = 0; k < months; k++) {
          const d = new Date(start.getFullYear(), start.getMonth() + k, 3 + (j % 9)); const per = ymd(d).slice(0, 7);
          if (k === months - 1 && j % 3 === 0) continue; if (j === 5 && k === months - 2) continue;
          const st = db.students.find(s => s.id === e.student_id);
          db.payments.push({ id: uuid(), student_id: e.student_id, student_name: st.name, enrollment_id: e.id, teacher_id: e.teacher_id, course: e.course, amount: e.fee, period: per, date: ymd(d) > ymd(now) ? ymd(now) : ymd(d), method: ['Nakit', 'Havale/EFT', 'Kredi kartı'][j % 3], note: '', created_at: d.toISOString() });
        }
      });
      for (let k = 0; k < months; k++) {
        const m = new Date(start.getFullYear(), start.getMonth() + k, 1);
        const dt = g => { const x = new Date(m.getFullYear(), m.getMonth(), g); return ymd(x > now ? now : x); };
        [['ic', 'Kira', 8000, 1, ''], ['ic', 'Elektrik', 900, 12, ''], ['ic', 'Doğalgaz', 1100, 14, ''], ['ic', 'İnternet / telefon', 500, 10, ''], ['ic', 'Temizlik', 800, 20, ''], ['dis', 'Muhasebe', 1500, 15, ''], ['dis', 'Sosyal medya', 800, 5, 'Instagram reklamı']]
          .forEach(([kind, cat, amt, g, desc]) => { if (new Date(m.getFullYear(), m.getMonth(), g) <= now || g === 1) db.expenses.push({ id: uuid(), kind, category: cat, amount: amt + (k % 3) * 50, date: dt(g), method: kind === 'dis' ? 'Kredi kartı' : 'Havale/EFT', description: desc, teacher_id: null, period: null }); });
      }
      for (let k = 1; k <= 28; k++) {
        const d = new Date(); d.setDate(d.getDate() - k); const ds = ymd(d), wd = d.getDay() || 7;
        db.slots.forEach((l, q) => { if (l.day !== wd) return; l.student_ids.forEach((s, r) => { const h = (k * 7 + q * 3 + r * 5) % 11; db.attendance.push({ id: uuid(), slot_id: l.id, student_id: s, date: ds, status: h === 0 ? 'gelmedi' : h === 1 ? 'izinli' : 'geldi', note: '', course: l.course, teacher_id: l.teacher_id }); }); });
      }
      // hesaplar
      const mk = (name, phone, role, extra = {}) => { const id = uuid(); users[normPhone(phone)] = { id, pw: '123456' }; db.profiles.push({ id, name, phone: normPhone(phone), role, requested_role: role === 'teacher' ? 'teacher' : 'student', student_ids: [], teacher_id: null, created_at: new Date().toISOString(), ...extra }); return id; };
      const aId = mk('Kaan Özmen', '05550000001', 'admin', { teacher_id: tid['Kaan Özmen'] });
      mk('Ayşe Demir', '05550000002', 'teacher', { teacher_id: tid['Ayşe Demir'] });
      const sId = mk('Selma Kaya (Elif’in velisi)', '05550000003', 'student', { student_ids: [sid['Elif Kaya']] });
      mk('Hakan Yılmaz', '05330002002', 'pending', { requested_role: 'student' });
      db.announcements.push({ id: uuid(), title: 'Yarıyıl konseri 🎻', body: 'Öğrencilerimizin yarıyıl konseri ayın son cumartesi saat 18:00’de salonumuzda. Tüm ailelerimizi bekliyoruz!', audience: 'herkes', created_at: new Date(Date.now() - 864e5).toISOString(), created_by: aId });
      db.announcements.push({ id: uuid(), title: 'Yılbaşı tatili', body: '1 Ocak’ta dersler yapılmayacaktır. Telafi dersleri için hocanızla görüşebilirsiniz.', audience: 'herkes', created_at: new Date(Date.now() - 3 * 864e5).toISOString(), created_by: aId });
      db.feedback.push({ id: uuid(), user_id: sId, name: 'Selma Kaya (Elif’in velisi)', role: 'student', kind: 'oneri', message: 'Bekleme salonuna su sebili konabilir mi?', status: 'yeni', reply: '', created_at: new Date(Date.now() - 2 * 864e5).toISOString() });
      [['Elif K.', 142], ['Can Y.', 118], ['Defne K.', 96], ['Ayşe D.', 155]].forEach(([n, s]) => db.quiz_scores.push({ id: uuid(), user_id: aId, name: n, mode: 'karisik', score: s, created_at: new Date().toISOString() }));
      save();
    }

    const prof = () => db.profiles.find(p => p.id === uid) || null;
    const isMember = p => p && ['admin', 'teacher', 'student'].includes(p.role);
    const slotOf = id => db.slots.find(s => s.id === id);
    function visible(t, r, p) {
      if (!isMember(p) && t !== 'profiles') return false;
      if (p.role === 'admin') return true;
      const mine = p.role === 'student' ? p.student_ids : [], tid = p.role === 'teacher' ? p.teacher_id : null;
      const teaches = s => tid && (db.enrollments.some(e => e.student_id === s && e.teacher_id === tid) || db.slots.some(l => l.teacher_id === tid && l.student_ids.includes(s)));
      switch (t) {
        case 'settings': case 'teachers': case 'quiz_scores': return true;
        case 'teacher_pay': return r.teacher_id === tid;
        case 'private_notes': return false;
        case 'students': return mine.includes(r.id) || teaches(r.id);
        case 'enrollments': return mine.includes(r.student_id) || (tid && r.teacher_id === tid);
        case 'slots': return (tid && r.teacher_id === tid) || r.student_ids.some(s => mine.includes(s));
        case 'attendance': return (tid && r.teacher_id === tid) || mine.includes(r.student_id);
        case 'payments': return mine.includes(r.student_id) || (tid && r.teacher_id === tid);
        case 'expenses': return r.kind === 'ic' && tid && r.teacher_id === tid;
        case 'profiles': return r.id === p.id;
        case 'announcements': return r.audience === 'herkes' || (r.audience === 'ogrenci' && p.role === 'student') || (r.audience === 'hoca' && p.role === 'teacher');
        case 'feedback': return r.user_id === p.id;
      }
      return false;
    }
    const today = () => ymd(new Date());
    function canWrite(t, r, p) {
      if (!isMember(p)) return false;
      if (p.role === 'admin') return true;
      if (t === 'attendance') {
        if (p.role === 'teacher') return slotOf(r.slot_id)?.teacher_id === p.teacher_id;
        return p.student_ids.includes(r.student_id) && r.status === 'izinli' && r.date >= today() && slotOf(r.slot_id)?.student_ids.includes(r.student_id);
      }
      if (t === 'feedback' || t === 'quiz_scores') return r.user_id === p.id;
      return false;
    }
    function fill(t, r) {
      if (t === 'attendance') { const s = slotOf(r.slot_id); if (s) { r.teacher_id = s.teacher_id; r.course = s.course; } r.updated_at = new Date().toISOString(); }
      if (t === 'payments') {
        const e = db.enrollments.find(x => x.id === r.enrollment_id);
        if (e) { r.teacher_id = e.teacher_id; r.course = e.course; r.student_id = r.student_id || e.student_id; }
        r.student_name = db.students.find(s => s.id === r.student_id)?.name || r.student_name || '';
      }
      return r;
    }
    const deny = () => { throw new Error('Bu işlem için yetkiniz yok'); };
    const k = t => KEY[t] || 'id';
    const clone = o => JSON.parse(JSON.stringify(o));
    const wait = (v) => new Promise(r => setTimeout(() => r(v), 60));
    return {
      demo: true, normPhone, emailFor: p => normPhone(p),
      demoUsers: [['Yönetici', '05550000001'], ['Hoca', '05550000002'], ['Öğrenci / veli', '05550000003']],
      onAuth() {},
      async session() { return prof() ? { id: uid } : null; },
      async signIn(phone, pw) { const u = users[normPhone(phone)]; if (!u || u.pw !== pw) throw new Error('Telefon numarası veya şifre hatalı'); uid = u.id; try { localStorage.setItem(LU, uid); } catch (_) {} },
      async signUp({ name, phone, password, role }) {
        const d = normPhone(phone); if (d.length < 10) throw new Error('Geçerli bir telefon numarası yazın'); if (users[d]) throw new Error('Bu telefon numarasıyla zaten bir hesap var. Giriş yapmayı deneyin.');
        if (String(password).length < 6) throw new Error('Şifre en az 6 karakter olmalı');
        const id = uuid(); users[d] = { id, pw: password };
        db.profiles.push({ id, name, phone: d, role: 'pending', requested_role: role, student_ids: [], teacher_id: null, created_at: new Date().toISOString() });
        uid = id; try { localStorage.setItem(LU, uid); } catch (_) {} save();
      },
      async signOut() { uid = null; try { localStorage.removeItem(LU); } catch (_) {} },
      async changePassword(pw) { const e = Object.entries(users).find(([, u]) => u.id === uid); if (e) e[1].pw = pw; save(); },
      async me() { return wait(clone(prof())); },
      async loadAll() { const p = prof(); const res = {}; for (const t of TABLES) res[t] = clone(db[t].filter(r => visible(t, r, p))); return wait(res); },
      async loadAttendance(from, to) { const p = prof(); return clone(db.attendance.filter(r => r.date >= from && r.date <= to && visible('attendance', r, p))); },
      async insert(t, row) { const r = fill(t, { id: uuid(), created_at: new Date().toISOString(), ...clone(row) }); if (t === 'feedback' || t === 'quiz_scores') r.user_id = uid; if (!canWrite(t, r, prof())) deny(); db[t].push(r); save(); return wait(clone(r)); },
      async insertMany(t, rows) { const out = []; for (const r of rows) out.push(await this.insert(t, r)); return out; },
      async update(t, id, patch) { const r = db[t].find(x => x[k(t)] === id); if (!r) throw new Error('Kayıt bulunamadı'); const n = fill(t, { ...r, ...clone(patch) }); if (!canWrite(t, n, prof()) || !canWrite(t, r, prof())) deny(); Object.assign(r, n); save(); return wait(clone(r)); },
      async upsert(t, row, onConflict) {
        const keys = (onConflict || k(t)).split(',');
        const ex = db[t].find(x => keys.every(c => x[c] === row[c]));
        if (ex) { const n = fill(t, { ...ex, ...clone(row), id: ex.id }); if (!canWrite(t, ex, prof()) || !canWrite(t, n, prof())) deny(); Object.assign(ex, n); save(); return wait(clone(ex)); }
        return this.insert(t, row);
      },
      async remove(t, id) { const r = db[t].find(x => x[k(t)] === id); if (r && !canWrite(t, r, prof())) deny(); db[t] = db[t].filter(x => x[k(t)] !== id); save(); },
      async removeAtt(slot, date, sid) { const r = db.attendance.find(a => a.slot_id === slot && a.date === date && a.student_id === sid); if (r && !canWrite('attendance', r, prof())) deny(); db.attendance = db.attendance.filter(a => a !== r); save(); },
      async rpc(n, a) {
        const p = prof();
        if (n === 'set_profile') {
          if (p.role !== 'admin') deny();
          if (a.p_id === uid && a.p_role !== 'admin' && db.profiles.filter(x => x.role === 'admin').length <= 1) throw new Error('Son yöneticinin yetkisini kaldıramazsınız');
          Object.assign(db.profiles.find(x => x.id === a.p_id), { role: a.p_role, student_ids: a.p_student_ids || [], teacher_id: a.p_teacher_id || null }); save(); return null;
        }
        if (n === 'update_my_profile') { Object.assign(p, { name: a.p_name, phone: a.p_phone }); save(); return null; }
        return null;
      },
      async fn(mode, body = {}) {
        const p = prof();
        if (mode === 'hesap') {
          if (p.role !== 'admin') deny();
          const d = normPhone(body.phone); if (users[d]) throw new Error('Bu telefon numarasıyla zaten bir hesap var');
          const id = uuid(); users[d] = { id, pw: body.password };
          db.profiles.push({ id, name: body.name, phone: d, role: body.role, requested_role: body.role, student_ids: body.student_ids || [], teacher_id: body.teacher_id || null, created_at: new Date().toISOString() }); save();
          return { ok: true, id };
        }
        if (mode === 'sifre') { const e = Object.entries(users).find(([, u]) => u.id === body.user_id); if (e) e[1].pw = body.password; save(); return { ok: true }; }
        return { ok: true, sent: 0, demo: true };
      },
      async savePush() {}, async removePush() {},
      reset() { try { localStorage.removeItem(LS); localStorage.removeItem(LU); } catch (_) {} uid = null; seed(); },
    };
  }

  window.KO_DATA = {
    createApi(cfg) { return cfg && cfg.SUPABASE_URL && cfg.SUPABASE_KEY && window.supabase ? supaApi(cfg) : demoApi(); },
    normPhone, trErr,
  };
})();
