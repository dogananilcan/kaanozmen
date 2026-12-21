/* Kaan Özmen Sanat Merkezi — uygulama */
(function () {
'use strict';
const CFG = window.KO_CONFIG || {};
const api = window.KO_DATA.createApi(CFG);
const GAME = window.KO_GAME;

/* ================================================================ yardımcılar */
const $ = i => document.getElementById(i);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, (b || 1) - 1, c || 1); };
const today = () => ymd(new Date());
const thisM = () => today().slice(0, 7);
const GUN = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], GK = ['', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tl = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const money = n => tl.format(Math.round(+n || 0));
const wday = s => parse(s).getDay() || 7;
const mname = m => AY[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const mshort = m => AY[+m.slice(5, 7) - 1];
const trd = s => s ? parse(s).toLocaleDateString('tr-TR') : '—';
const trdl = s => parse(s).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
const cmp = (a, b) => String(a ?? '').localeCompare(String(b ?? ''), 'tr');
const addM = (m, k) => { const d = parse(m + '-01'); d.setMonth(d.getMonth() + k); return ymd(d).slice(0, 7); };
const addD = (s, k) => { const d = parse(s); d.setDate(d.getDate() + k); return ymd(d); };
const monthsBetween = (a, b) => { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1) + 1; };
const sum = a => a.reduce((x, p) => x + (+p.amount || 0), 0);
const appUrl = () => location.href.split('#')[0];
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const firstName = n => String(n || '').split(/\s+/)[0];

/* ================================================================ dersler */
const GRP = { m: ['Müzik', '#6a4bc4'], d: ['Dans', '#d63d8a'], s: ['Sanat', '#e07a10'], e: ['Eğitim', '#2a7bd4'] };
const COURSES = [['Bağlama', 'm'], ['Klasik gitar', 'm'], ['Elektro gitar', 'm'], ['Keman', 'm'], ['Piyano', 'm'], ['Klarnet', 'm'], ['Bateri', 'm'], ['Darbuka', 'm'], ['Darbuka grup', 'm'], ['Ses eğitimi', 'm'], ['Koro yetişkin', 'm'], ['Koro çocuk', 'm'],
  ['Dans', 'd'], ['Oryantal', 'd'], ['Bale', 'd'], ['Yaratıcı drama', 's'], ['Resim', 's'], ['Robotik', 'e'], ['İngilizce', 'e']];
const CG = Object.fromEntries(COURSES);
const ccol = c => GRP[CG[c]]?.[1] || '#8a8494';
const cdot = c => `<i class="dot" style="background:${ccol(c)}"></i>`;
const chip = c => `<span class="chip" style="--c:${ccol(c)}">${esc(c)}</span>`;
const ini = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toLocaleUpperCase('tr');
const av = (n, c) => `<span class="av" style="--c:${c || '#2b1a5a'}">${esc(ini(n))}</span>`;
const allCourses = () => [...new Set([...COURSES.map(c => c[0]), ...S.enrollments.map(e => e.course), ...S.slots.map(s => s.course), ...S.teachers.flatMap(t => t.courses || [])].filter(Boolean))];
function courseOptions(v) {
  const extra = allCourses().filter(c => !CG[c]);
  let h = '<option value="">Ders seçin…</option>';
  for (const [g, [lab]] of Object.entries(GRP)) h += `<optgroup label="${lab}">${COURSES.filter(c => c[1] === g).map(([c]) => `<option${c === v ? ' selected' : ''}>${esc(c)}</option>`).join('')}</optgroup>`;
  if (extra.length) h += `<optgroup label="Diğer">${extra.map(c => `<option${c === v ? ' selected' : ''}>${esc(c)}</option>`).join('')}</optgroup>`;
  h += '<option value="__yeni">+ Listede olmayan ders…</option>';
  return h;
}

/* ================================================================ simgeler */
const I = {
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  ppl: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 8M22 21c0-3-2-5-4-5.6"/>',
  tea: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
  note: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  menu: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z"/>',
  game: '<rect x="2" y="7" width="20" height="12" rx="4"/><path d="M7 11v4M5 13h4M15 12h.01M18 14h.01"/>',
  check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  mega: '<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM16 8a5 5 0 010 8M19 5a9 9 0 010 14"/>',
  chat: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  up: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', down: '<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>', warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  refresh: '<path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5"/>', out: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/>',
};
const svg = (k, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${I[k]}</svg>`;
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.5.3.1.2.1.8-.2 1.5z"/></svg>';
const STAFF_BG = (() => { let s = '<svg class="staffbg" viewBox="0 0 640 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">'; for (const y of [60, 80, 100, 120, 140]) s += `<line x1="0" x2="640" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>`; for (const [x, y, c] of [[250, 130, '#ff5a3c'], [310, 110, '#f5b700'], [370, 90, '#3ec28f'], [430, 120, '#d63d8a'], [490, 80, '#5aa9ff'], [550, 100, '#ff5a3c'], [605, 70, '#f5b700']]) s += `<ellipse cx="${x}" cy="${y}" rx="13" ry="9.5" transform="rotate(-20 ${x} ${y})" fill="${c}"/><rect x="${x + 10}" y="${y - 58}" width="3.5" height="58" fill="${c}"/>`; return s + '</svg>'; })();

/* ================================================================ durum */
const EMPTY = () => ({ settings: [], teachers: [], teacher_pay: [], private_notes: [], students: [], enrollments: [], slots: [], attendance: [], payments: [], expenses: [], profiles: [], announcements: [], feedback: [], quiz_scores: [] });
let S = EMPTY(), me = null, loadedAt = 0, attFrom = '';
const st = { tab: '', date: today(), wdate: today(), ymonth: thisM(), pmonth: thisM(), gmonth: thisM(), hmonth: thisM(), year: thisM().slice(0, 4), sv: 'kart', pv: 'hafta', yv: 'hafta', fv: 'odeme', q: '', sf: 'aktif', sc: '', stt: '', pc: '', pt: '', yc: '', yt: '', child: '', more: '', qoff: 0 };
let gameStop = null;
const role = () => me?.role;
const isAdmin = () => role() === 'admin', isTeacher = () => role() === 'teacher', isStudent = () => role() === 'student';
const myTid = () => me?.teacher_id || null;
const SET = () => S.settings[0] || { center_name: 'Kaan Özmen Sanat Merkezi', payment_day: 5, iban: '', whatsapp: '', address: '' };

/* ================================================================ erişim ve hesaplar */
const byId = (t, id) => S[t].find(x => x.id === id);
const stu = id => byId('students', id);
const tea = id => byId('teachers', id);
const sname = id => stu(id)?.name || '(silinmiş öğrenci)';
const tname = id => tea(id)?.name || 'Hoca atanmadı';
const tpay = id => S.teacher_pay.find(p => p.teacher_id === id) || { pay_type: 'ders', pay_rate: 0 };
const note = id => S.private_notes.find(n => n.id === id)?.note || '';
const enrOf = sid => S.enrollments.filter(e => e.student_id === sid);
const isOn = (e, m) => (e.start_date || today()).slice(0, 7) <= m && (!e.end_date || e.end_date.slice(0, 7) >= m);
const activeEnr = sid => enrOf(sid).filter(e => !e.end_date || e.end_date >= today());
const actives = () => S.students.filter(s => s.active !== false).sort((a, b) => cmp(a.name, b.name));
const slotStudents = sl => (sl.student_ids || []).filter(i => stu(i) && stu(i).active !== false);
const teachersSorted = () => S.teachers.slice().sort((a, b) => cmp(a.name, b.name));
const teachersFor = c => S.teachers.filter(t => t.active !== false && (t.courses || []).includes(c));
function dueFor(sid, m) { return enrOf(sid).filter(e => isOn(e, m)).reduce((a, e) => a + (+e.fee || 0), 0); }
function paidFor(sid, m) { return sum(S.payments.filter(p => p.student_id === sid && (!m || p.period === m))); }
function paidEnr(eid, m) { return sum(S.payments.filter(p => p.enrollment_id === eid && p.period === m)); }
function firstM(sid) { const ms = enrOf(sid).map(e => (e.start_date || today()).slice(0, 7)).sort(); return ms[0] || thisM(); }
function statement(sid) {
  const out = []; let bal = 0; const f = firstM(sid), n = Math.max(1, monthsBetween(f, thisM()));
  bal -= sum(S.payments.filter(p => p.student_id === sid && p.period < f));
  for (let k = 0; k < n; k++) { const m = addM(f, k), due = dueFor(sid, m), pd = paidFor(sid, m); bal += due - pd; out.push({ m, due, pd, bal }); }
  return out;
}
function debt(sid) { const s = statement(sid); return Math.max(0, s.length ? s[s.length - 1].bal : 0); }
const attKey = (sl, d, s) => sl + '|' + d + '|' + s;
let ATT = new Map();
function indexAtt() { ATT = new Map(S.attendance.map(a => [attKey(a.slot_id, a.date, a.student_id), a])); }
const attOf = (sl, d, s) => ATT.get(attKey(sl, d, s));
function attCount(sid, m, course) { const r = { geldi: 0, gelmedi: 0, izinli: 0 }; for (const a of S.attendance) if (a.student_id === sid && a.date.startsWith(m) && (!course || a.course === course) && r[a.status] != null) r[a.status]++; return r; }
const incomeM = m => sum(S.payments.filter(p => p.date.startsWith(m))) + sum(S.expenses.filter(x => x.kind === 'gelir' && x.date.startsWith(m)));
const expM = (m, k) => sum(S.expenses.filter(x => x.kind === k && x.date.startsWith(m)));
function teacherMonth(tid, m) {
  const done = new Map();
  for (const a of S.attendance) if (a.teacher_id === tid && a.date.startsWith(m) && a.status === 'geldi') { const k = a.slot_id + a.date; if (!done.has(k)) done.set(k, +(byId('slots', a.slot_id)?.duration) || 45); }
  const mins = [...done.values()].reduce((a, b) => a + b, 0), held = done.size;
  const collected = sum(S.payments.filter(p => p.teacher_id === tid && p.period === m));
  const p = tpay(tid), rate = +p.pay_rate || 0;
  const earn = p.pay_type === 'ders' ? held * rate : p.pay_type === 'yuzde' ? collected * rate / 100 : p.pay_type === 'sabit' ? rate : 0;
  const paid = sum(S.expenses.filter(x => x.kind === 'ic' && x.teacher_id === tid && (x.period ? x.period === m : x.date.startsWith(m))));
  const slots = S.slots.filter(l => l.teacher_id === tid);
  const studs = new Set([...slots.flatMap(slotStudents), ...S.enrollments.filter(e => e.teacher_id === tid && (!e.end_date || e.end_date >= today())).map(e => e.student_id)].filter(i => stu(i)?.active !== false));
  return { held, mins, collected, earn: Math.round(earn), paid, rest: Math.max(0, Math.round(earn) - paid), slots, studs, p };
}
const PAYT = { ders: 'Ders başı', yuzde: 'Tahsilat yüzdesi', sabit: 'Sabit aylık', yok: 'Ücret hesaplanmaz' };
function payDesc(p) { const r = +p.pay_rate || 0; return p.pay_type === 'ders' ? `Ders başı ${money(r)}` : p.pay_type === 'yuzde' ? `Tahsilatın %${r}'i` : p.pay_type === 'sabit' ? `Aylık ${money(r)}` : 'Hesaplanmıyor'; }
function accountOfStudent(sid) { return S.profiles.find(p => p.role === 'student' && (p.student_ids || []).includes(sid)); }
function accountOfTeacher(tid) { return S.profiles.find(p => ['teacher', 'admin'].includes(p.role) && p.teacher_id === tid); }
const myKids = () => (me?.student_ids || []).filter(id => stu(id));
function upcoming(sids, days = 14) {
  const out = [];
  for (let k = 0; k < days; k++) {
    const d = addD(today(), k), wd = wday(d);
    for (const l of S.slots) if (+l.day === wd) for (const sid of (l.student_ids || [])) if (sids.includes(sid) && stu(sid)?.active !== false) {
      const e = enrOf(sid).find(x => x.course === l.course);
      if (e && (e.start_date > d || (e.end_date && e.end_date < d))) continue;
      out.push({ d, l, sid });
    }
  }
  return out.sort((a, b) => cmp(a.d + a.l.time, b.d + b.l.time));
}

/* ================================================================ veri işlemleri */
function toast(t, ms = 2600) { const e = $('toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms); }
async function guard(fn, okMsg) { try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { toast(window.KO_DATA.trErr(e), 4200); console.error(e); return undefined; } }
function setRow(t, row) { if (!row) return; const k = t === 'teacher_pay' ? 'teacher_id' : 'id'; const i = S[t].findIndex(x => x[k] === row[k]); if (i >= 0) S[t][i] = row; else S[t].push(row); if (t === 'attendance') indexAtt(); }
function dropRow(t, id) { const k = t === 'teacher_pay' ? 'teacher_id' : 'id'; S[t] = S[t].filter(x => x[k] !== id); if (t === 'attendance') indexAtt(); }
async function loadData(quiet) {
  if (!quiet) $('view') && ($('view').innerHTML = '<div class="card empty" style="margin-top:20px">Kayıtlar yükleniyor…</div>');
  const from = addD(today(), -130);
  const d = await api.loadAll(from);
  S = { ...EMPTY(), ...d }; attFrom = from; indexAtt(); loadedAt = Date.now();
  const fresh = S.profiles.find(p => p.id === me.id); if (fresh) me = fresh;
}
async function ensureAtt(from) {
  if (!attFrom || from >= attFrom) return;
  const rows = await api.loadAttendance(from, addD(attFrom, -1));
  S.attendance = S.attendance.concat(rows); attFrom = from; indexAtt();
}
function wa(phone, text) { const d = api.normPhone(phone || ''); return d.length >= 10 ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ''; }
const waBtn = (phone, text, label) => { const u = wa(phone, text); return u ? `<a class="btn s wa" href="${esc(u)}" target="_blank" rel="noopener">${WA.replace('<svg', '<svg width="16" height="16"')} ${esc(label || 'WhatsApp')}</a>` : ''; };
const waIcon = (phone, text, title) => { const u = wa(phone, text); return u ? `<a class="waic" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(title || 'WhatsApp')}" aria-label="${esc(title || 'WhatsApp')}">${WA}</a>` : ''; };
function msgPay(s, m, rest, courses) {
  const set = SET(); const who = s.parent || s.name;
  return `Merhaba ${who}, ${set.center_name}'nden hatırlatma: ${s.parent ? s.name + ' için ' : ''}${mname(m)} dönemi ${courses ? courses + ' ' : ''}ödemesi ${money(rest)} olarak beklemektedir.${set.iban ? '\nIBAN: ' + set.iban : ''}\nÖdediyseniz bu mesajı dikkate almayınız. İyi günler dileriz 🎵`;
}
function msgLesson(s, l, d) { return `Merhaba ${s.parent || s.name}, ${s.parent ? s.name + ' için ' : ''}${trdl(d)} saat ${l.time} ${l.course} dersini hatırlatırız. Görüşmek üzere 🎵\n${SET().center_name}`; }
function msgAccount(name, phone, pw) { return `Merhaba ${name}, ${SET().center_name} uygulamasına giriş bilgileriniz:\n\nAdres: ${appUrl()}\nTelefon: ${phone}\nŞifre: ${pw}\n\nTelefonunuzun ana ekranına eklemek için adresi açıp “Ana Ekrana Ekle”ye dokunabilirsiniz. Şifrenizi Profil bölümünden değiştirebilirsiniz.`; }
function csv(name, rows) {
  const txt = '\ufeff' + rows.map(r => r.map(c => { c = String(c ?? ''); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';')).join('\r\n');
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Dosya indirildi (Excel ile açılır)'); }
  catch (_) { toast('Bu cihazda dosya indirilemedi'); }
}
function genPw() { const n = new Uint32Array(1); crypto.getRandomValues(n); return String(100000 + (n[0] % 900000)); }

/* ================================================================ BAŞLANGIÇ */
async function boot() {
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
  api.onAuth(() => { me = null; showLogin(); });
  try {
    const u = await api.session();
    if (!u) return showLogin();
    me = await api.me();
    if (!me) return showLogin();
    await start();
  } catch (e) { console.error(e); showLogin(window.KO_DATA.trErr(e)); }
}
async function start() {
  if (!['admin', 'teacher', 'student'].includes(me.role)) return showPending();
  shell();
  try { await loadData(); } catch (e) { $('view').innerHTML = `<div class="card empty" style="margin-top:20px">Kayıtlar alınamadı: ${esc(window.KO_DATA.trErr(e))}<div class="df" style="justify-content:center;margin-top:10px"><button class="btn p" data-act="reload">Tekrar dene</button></div></div>`; return; }
  if (!['admin', 'teacher', 'student'].includes(me.role)) return showPending();
  const h = location.hash.slice(1); if (h && TABS[me.role].some(t => t[0] === h)) st.tab = h;
  if (isStudent() && !st.child) st.child = myKids()[0] || '';
  render();
}

/* ---------------------------------------------------------------- giriş */
function showLogin(err) {
  document.body.innerHTML = `<div class="login">
  <div class="lhero">${STAFF_BG}<div style="position:relative"><div class="logo"><img src="icons/icon-192.png" alt=""></div><h1>Kaan Özmen<span>Sanat Merkezi</span></h1><p>Ders programınız, yoklamanız, ödemeleriniz ve duyurular tek yerde.</p></div></div>
  <div class="card lbox">
    <div class="seg" role="group" aria-label="Giriş türü" style="display:flex"><button style="flex:1" data-lt="giris" aria-pressed="true">Giriş yap</button><button style="flex:1" data-lt="kayit" aria-pressed="false">Kayıt ol</button></div>
    <form id="lf" data-mode="giris">
      <div id="reg-extra" hidden>
        <label class="f">Ad soyad<input name="name" autocomplete="name"></label>
        <div class="radio" role="radiogroup" aria-label="Kimsiniz"><label><input type="radio" name="role" value="student" checked> Öğrenci / veli</label><label><input type="radio" name="role" value="teacher"> Hoca</label></div>
      </div>
      <label class="f">Telefon numarası<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05xx xxx xx xx" required></label>
      <label class="f">Şifre<input name="pw" type="password" autocomplete="current-password" required minlength="6"></label>
      <p id="lerr" class="neg" style="margin:0;font-weight:600">${err ? esc(err) : ''}</p>
      <button class="btn p full" id="lbtn">Giriş yap</button>
      <p class="help" id="lhelp" style="margin:0">Şifrenizi unuttuysanız merkez yöneticisine yazın, yeni şifre versin.</p>
    </form>
    ${api.demo ? `<div class="demo-users"><p class="help" style="margin:8px 0 0">Deneme modu: bir rol seçip uygulamayı gezin (şifre 123456).</p>${api.demoUsers.map(([r, p]) => `<button class="btn" data-demo="${p}">${esc(r)} olarak dene</button>`).join('')}</div>` : ''}
  </div>
  </div><div id="toast" role="status"></div>`;
  const f = $('lf'), F = f.elements;
  document.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => {
    const reg = b.dataset.lt === 'kayit'; f.dataset.mode = b.dataset.lt;
    document.querySelectorAll('[data-lt]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('reg-extra').hidden = !reg; F['name'].required = reg; $('lbtn').textContent = reg ? 'Kayıt ol' : 'Giriş yap';
    F.pw.autocomplete = reg ? 'new-password' : 'current-password';
    $('lhelp').textContent = reg ? 'Kaydınızı yönetici onayladıktan sonra bilgileriniz görünür. İlk kaydolan kişi yönetici olur.' : 'Şifrenizi unuttuysanız merkez yöneticisine yazın, yeni şifre versin.';
  });
  document.querySelectorAll('[data-demo]').forEach(b => b.onclick = async () => { F.phone.value = b.dataset.demo; F.pw.value = '123456'; f.requestSubmit(); });
  f.onsubmit = async e => {
    e.preventDefault(); $('lerr').textContent = ''; $('lbtn').disabled = true;
    try {
      if (f.dataset.mode === 'kayit') {
        if (!F['name'].value.trim()) throw new Error('Ad soyad yazın');
        await api.signUp({ name: F['name'].value.trim(), phone: F.phone.value, password: F.pw.value, role: F.role.value });
      } else await api.signIn(F.phone.value, F.pw.value);
      me = await api.me();
      if (!me) throw new Error('Profil bulunamadı. Kurulum adımlarını kontrol edin.');
      document.body.innerHTML = ''; await start();
    } catch (er) { $('lerr').textContent = window.KO_DATA.trErr(er); $('lbtn').disabled = false; }
  };
}
function showPending() {
  const rej = me.role === 'rejected'; const q = GAME.quoteOfDay();
  document.body.innerHTML = `<div class="login"><div class="lhero">${STAFF_BG}<div style="position:relative"><div class="logo"><img src="icons/icon-192.png" alt=""></div><h1>Merhaba ${esc(firstName(me.name))}</h1><p>${rej ? 'Hesabınız onaylanmadı. Bir yanlışlık olduğunu düşünüyorsanız merkezle iletişime geçin.' : 'Kaydınız alındı. Yönetici hesabınızı onayladığında dersleriniz ve ödemeleriniz burada görünecek.'}</p></div></div>
  <div class="card lbox"><div class="quote" style="margin:0;box-shadow:none;border:0;padding:0"><span class="qm">“</span><div><p>${esc(q.t)}</p><small>${esc(q.a)}</small></div></div>
  <div class="df" style="margin-top:16px"><button class="btn" id="pout">Çıkış yap</button><button class="btn p" id="pref">Durumu yenile</button></div></div></div><div id="toast" role="status"></div>`;
  $('pref').onclick = async () => { me = await api.me(); if (['admin', 'teacher', 'student'].includes(me?.role)) { document.body.innerHTML = ''; start(); } else toast('Henüz onaylanmadı'); };
  $('pout').onclick = async () => { await api.signOut(); me = null; showLogin(); };
}

/* ---------------------------------------------------------------- iskelet */
const TABS = {
  admin: [['bugun', 'Bugün', 'cal'], ['ogrenci', 'Öğrenciler', 'ppl'], ['hoca', 'Hocalar', 'tea'], ['program', 'Program', 'note'], ['finans', 'Finans', 'card'], ['daha', 'Daha', 'menu']],
  teacher: [['bugun', 'Bugün', 'cal'], ['program', 'Programım', 'note'], ['ogrenci', 'Öğrencilerim', 'ppl'], ['oyun', 'Nota Avı', 'game'], ['daha', 'Daha', 'menu']],
  student: [['ana', 'Ana sayfa', 'home'], ['dersler', 'Derslerim', 'note'], ['odeme', 'Ödemeler', 'card'], ['oyun', 'Nota Avı', 'game'], ['daha', 'Daha', 'menu']],
};
const RLAB = { admin: 'Yönetici', teacher: 'Hoca', student: 'Öğrenci / veli', pending: 'Onay bekliyor', rejected: 'Reddedildi' };
function shell() {
  document.body.innerHTML = `${api.demo ? '<div class="demo-band">Deneme modu — örnek verilerle çalışıyor. Gerçek kullanım için kurulum kılavuzunu izleyin.</div>' : ''}
  <header class="top">${STAFF_BG}<div class="wrap"><div class="brand"><div class="logo"><img src="icons/icon-192.png" alt=""></div><div><h1>Kaan Özmen<span>Sanat Merkezi</span></h1></div></div>
  <div class="who"><span class="chipw" id="whochip"></span><button class="icob" data-act="reload" aria-label="Yenile" title="Yenile">${svg('refresh')}</button></div></div><div class="keys" aria-hidden="true"></div></header>
  <nav class="tabs" id="tabs" aria-label="Bölümler"></nav><main class="wrap" id="view"></main><dialog id="dlg"></dialog><div id="toast" role="status"></div>`;
  bindGlobal();
}
function badges() {
  if (!isAdmin()) return {};
  const pend = S.profiles.filter(p => p.role === 'pending').length, fb = S.feedback.filter(f => f.status === 'yeni').length;
  return { daha: pend + fb };
}
function render() {
  if (!me || !$('view')) return;
  if (gameStop) { gameStop(); gameStop = null; }
  const tabs = TABS[me.role];
  if (!tabs.some(t => t[0] === st.tab)) st.tab = tabs[0][0];
  const b = badges();
  $('tabs').innerHTML = tabs.map(([k, l, ic]) => `<button data-tab="${k}"${k === st.tab ? ' aria-current="page"' : ''}>${svg(ic)}${esc(l)}${b[k] ? `<span class="badge">${b[k]}</span>` : ''}</button>`).join('');
  $('whochip').textContent = firstName(me.name) + ' · ' + RLAB[me.role];
  const v = VIEWS[me.role + ':' + st.tab] || VIEWS[st.tab];
  $('view').innerHTML = v ? v() : '';
  if (POST[st.tab]) POST[st.tab]();
  if (history.replaceState) history.replaceState(null, '', '#' + st.tab);
}
function quoteCard() { const q = GAME.quoteOfDay(st.qoff); return `<div class="card quote"><span class="qm">“</span><div><p>${esc(q.t)}</p><small>${esc(q.a)}</small></div><button class="btn s" data-act="nextq" aria-label="Başka bir söz">↻</button></div>`; }
const kpis = arr => `<div class="kpis">${arr.map(([v, l, c, ic, h]) => `<div class="card kpi${h ? ' hl' : ''}" style="--c:${c}"><i>${svg(ic)}</i><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
const segBtns = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-seg="${key}" data-v="${v}" aria-pressed="${st[key] === v}">${esc(l)}</button>`).join('')}</div>`;
const selOpts = (arr, v) => arr.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}"${String(val) === String(v ?? '') ? ' selected' : ''}>${esc(lab)}</option>`; }).join('');

/* ================================================================ GÖRÜNÜMLER */
const VIEWS = {}, POST = {};

/* ---------- ortak: günün dersleri (yönetici + hoca) */
function dayLessons(onlyMine) {
  const d = st.date, wd = wday(d);
  let ls = S.slots.filter(l => +l.day === wd && slotStudents(l).length);
  if (onlyMine) ls = ls.filter(l => l.teacher_id === myTid());
  ls.sort((a, b) => cmp(a.time, b.time));
  if (!ls.length) return `<div class="card empty">${GUN[wd]} günü için ${onlyMine ? 'dersiniz' : 'ders'} yok.</div>`;
  return ls.map(l => {
    const ss = slotStudents(l).sort((a, b) => cmp(sname(a), sname(b)));
    return `<div class="card sl" style="--c:${ccol(l.course)}"><div class="h"><time>${esc(l.time)}</time><div><b>${esc(l.course)}</b><span>${esc(tname(l.teacher_id))}${l.room ? ' · ' + esc(l.room) : ''} · ${esc(l.duration || 45)} dk · ${ss.length} öğrenci</span></div>${ss.length > 1 ? `<button class="btn s" data-act="all-in" data-id="${esc(l.id)}">Hepsi geldi</button>` : ''}</div>
    ${ss.map(sid => { const a = attOf(l.id, d, sid), s = stu(sid); return `<div class="pr"><span class="nm">${esc(s.name)}${a?.status === 'izinli' ? `<small>İzinli${a.note ? ': ' + esc(a.note) : ''}</small>` : ''}</span><div class="att">${[['geldi', 'Geldi'], ['gelmedi', 'Gelmedi'], ['izinli', 'İzinli']].map(([v, t]) => `<button data-act="att" data-l="${esc(l.id)}" data-u="${esc(sid)}" data-v="${v}" aria-pressed="${a?.status === v}">${t}</button>`).join('')}</div>${d >= today() ? waIcon(s.phone, msgLesson(s, l, d), 'Ders hatırlatması gönder') : ''}</div>`; }).join('')}</div>`;
  }).join('');
}
const dayNav = () => `<div class="daynav"><button class="btn s" data-act="dshift" data-n="-1" aria-label="Önceki gün">‹</button><input type="date" id="dpick" value="${st.date}" aria-label="Tarih"><button class="btn s" data-act="dshift" data-n="1" aria-label="Sonraki gün">›</button></div>`;

/* ---------- YÖNETİCİ: Bugün */
VIEWS['admin:bugun'] = () => {
  const act = actives(), m = thisM();
  const borclu = act.filter(s => debt(s.id) > 0).length;
  const pend = S.profiles.filter(p => p.role === 'pending').length, fb = S.feedback.filter(f => f.status === 'yeni').length;
  const izin = S.attendance.filter(a => a.status === 'izinli' && a.date >= today() && a.date <= addD(today(), 7) && a.by_user && a.by_user !== me.id);
  const tCount = S.slots.filter(l => +l.day === wday(today()) && slotStudents(l).length).length;
  const empty = !S.students.length && !S.teachers.length;
  return `${quoteCard()}
  ${pend ? `<div class="alert"><span>${pend} kişi hesap onayı bekliyor.</span><button class="btn s" data-act="more" data-v="hesap">Onayla</button></div>` : ''}
  ${fb ? `<div class="alert info"><span>${fb} yeni geri bildirim var.</span><button class="btn s" data-act="more" data-v="gb">Oku</button></div>` : ''}
  ${izin.length ? `<div class="alert info"><span>Önümüzdeki günlerde ${izin.length} derse katılamayacağını bildiren var: ${izin.slice(0, 3).map(a => esc(sname(a.student_id)) + ' (' + esc(trd(a.date)) + ')').join(', ')}${izin.length > 3 ? '…' : ''}</span></div>` : ''}
  ${kpis([[tCount, 'Bugünkü ders', '#6a4bc4', 'note'], [act.length, 'Aktif öğrenci', '#2a7bd4', 'ppl'], [money(incomeM(m)), mshort(m) + ' geliri', '#1f9d63', 'up'], [money(expM(m, 'ic') + expM(m, 'dis')), mshort(m) + ' gideri', '#e07a10', 'down'], [borclu, 'Borçlu öğrenci', '#ff5a3c', 'warn', borclu > 0]])}
  ${empty ? `<div class="card pad" style="margin-top:14px"><h3>Başlarken</h3><ol style="margin:8px 0 0;padding-inline-start:20px;line-height:1.9"><li><b>Hocalar</b> bölümünden hocaları ve verdikleri dersleri ekleyin.</li><li><b>Öğrenciler</b> bölümünden öğrencileri, katıldıkları programı ve hocasını ekleyin.</li><li><b>Program</b> bölümünden haftalık ders saatlerini girin.</li><li>Öğrenci ve hocalara <b>giriş hesabı</b> açıp bilgilerini WhatsApp’tan gönderin.</li></ol><div class="df" style="justify-content:flex-start;margin-top:10px"><button class="btn p" data-act="new-teacher">+ Hoca ekle</button></div></div>` : ''}
  <div class="bar"><h2>Günün dersleri</h2>${dayNav()}</div><div class="slots">${dayLessons(false)}</div>`;
};

/* ---------- YÖNETİCİ: Öğrenciler */
function filteredStudents() {
  const q = st.q.trim().toLocaleLowerCase('tr'), f = st.sf, c = st.sc, t = st.stt;
  let list = S.students.slice().sort((a, b) => cmp(a.name, b.name));
  if (isTeacher()) list = list.filter(s => s.active !== false);
  else list = list.filter(s => f === 'hepsi' || (f === 'pasif' ? s.active === false : s.active !== false)).filter(s => f !== 'borclu' || debt(s.id) > 0);
  if (c) list = list.filter(s => activeEnr(s.id).some(e => e.course === c));
  if (t) list = list.filter(s => activeEnr(s.id).some(e => e.teacher_id === t) || S.slots.some(l => l.teacher_id === t && slotStudents(l).includes(s.id)));
  if (q) list = list.filter(s => [s.name, s.parent, s.phone].join(' ').toLocaleLowerCase('tr').includes(q));
  return list;
}
function studentList() {
  const list = filteredStudents();
  if (!list.length) return `<div class="card empty">${S.students.length ? 'Bu filtrede öğrenci yok.' : isTeacher() ? 'Size atanmış öğrenci yok. Yönetici öğrenci kaydederken sizi hoca olarak seçtiğinde burada görünür.' : 'Henüz öğrenci eklenmedi.'}</div>`;
  const cnt = `<p class="mut" style="font-size:14px;margin:0 0 8px">${list.length} öğrenci</p>`;
  if (st.sv === 'liste' && isAdmin()) return cnt + `<div class="card scroll"><table class="wide"><thead><tr><th>#</th><th>Ad soyad</th><th>Veli / telefon</th><th>Programlar (hoca)</th><th>Kayıt</th><th class="num">Aylık</th><th class="num">Borç</th></tr></thead><tbody>${list.map((s, i) => { const en = activeEnr(s.id), d = debt(s.id);
    return `<tr class="clk" data-act="sdetail" data-id="${esc(s.id)}"><td class="mut">${i + 1}</td><td><b>${esc(s.name)}</b>${s.active === false ? ' <span class="tag warn">Pasif</span>' : ''}</td><td>${esc(s.parent || '—')}<br><span class="mut">${esc(s.phone || '')}</span></td><td>${en.map(e => `${cdot(e.course)}${esc(e.course)} <span class="mut">(${esc(tname(e.teacher_id))})</span>`).join('<br>') || '<span class="mut">—</span>'}</td><td>${esc(trd(s.start_date))}</td><td class="num">${money(en.reduce((a, e) => a + (+e.fee || 0), 0))}</td><td class="num">${d > 0 ? `<span class="tag bad">${money(d)}</span>` : '<span class="tag ok">0</span>'}</td></tr>`; }).join('')}</tbody></table></div>`;
  return cnt + `<div class="grid">${list.map(s => { const en = activeEnr(s.id), ab = attCount(s.id, thisM()).gelmedi, d = isAdmin() ? debt(s.id) : 0, acc = isAdmin() && accountOfStudent(s.id);
    return `<button class="st${s.active === false ? ' off' : ''}" data-act="sdetail" data-id="${esc(s.id)}"><span class="sth">${av(s.name, en[0] ? ccol(en[0].course) : '#8a8494')}<span><b>${esc(s.name)}</b>${s.parent ? `<span class="mut" style="display:block;font-size:13px">Veli: ${esc(s.parent)}</span>` : ''}</span></span>
    <span class="chips">${en.map(e => `<span class="chip" style="--c:${ccol(e.course)}">${esc(e.course)} · ${esc(firstName(tname(e.teacher_id)))}</span>`).join('') || '<span class="mut" style="font-size:14px">Programa kayıtlı değil</span>'}</span>
    <span class="row">${isAdmin() ? (s.active === false ? '<span class="tag warn">Pasif</span>' : d > 0 ? `<span class="tag bad">Borç ${money(d)}</span>` : '<span class="tag ok">Ödemesi tam</span>') : ''}${ab ? `<span class="tag ${ab >= 3 ? 'bad' : 'warn'}">Bu ay ${ab} devamsızlık</span>` : ''}${acc ? '<span class="tag ok">Hesabı var</span>' : ''}</span></button>`; }).join('')}</div>`;
}
VIEWS['admin:ogrenci'] = () => `<div class="bar"><h2>Öğrenciler</h2><button class="btn" data-act="csv-students">Excel’e aktar</button><button class="btn p" data-act="new-student">+ Öğrenci</button></div>
  <div class="tools"><input id="q" type="search" placeholder="İsim, veli veya telefon ara" value="${esc(st.q)}" data-st="q" aria-label="Öğrenci ara">
  <select data-st="sc" aria-label="Program"><option value="">Tüm programlar</option>${selOpts(allCourses(), st.sc)}</select>
  <select data-st="stt" aria-label="Hoca"><option value="">Tüm hocalar</option>${selOpts(teachersSorted().map(t => [t.id, t.name]), st.stt)}</select>
  <select data-st="sf" aria-label="Durum">${selOpts([['aktif', 'Aktif'], ['borclu', 'Borçlular'], ['pasif', 'Pasif'], ['hepsi', 'Hepsi']], st.sf)}</select>
  ${segBtns('sv', [['kart', 'Kart'], ['liste', 'Kayıt listesi']])}</div><div id="slist">${studentList()}</div>`;
VIEWS['teacher:ogrenci'] = () => `<div class="bar"><h2>Öğrencilerim</h2></div><div class="tools"><input id="q" type="search" placeholder="İsim ara" value="${esc(st.q)}" data-st="q" aria-label="Öğrenci ara"></div><div id="slist">${studentList()}</div>`;

/* ---------- YÖNETİCİ: Hocalar */
VIEWS['admin:hoca'] = () => {
  const ts = teachersSorted(), m = thisM();
  return `<div class="bar"><h2>Hocalar</h2><button class="btn p" data-act="new-teacher">+ Hoca</button></div>
  ${ts.length ? `<div class="grid">${ts.map(t => { const x = teacherMonth(t.id, m), acc = accountOfTeacher(t.id);
    return `<button class="st${t.active === false ? ' off' : ''}" data-act="tdetail" data-id="${esc(t.id)}"><span class="sth">${av(t.name, (t.courses || [])[0] ? ccol(t.courses[0]) : '#2b1a5a')}<span><b>${esc(t.name)}</b><span class="mut" style="display:block;font-size:13px">${esc(payDesc(x.p))}</span></span></span>
    <span class="chips">${(t.courses || []).map(chip).join('') || '<span class="mut" style="font-size:14px">Ders seçilmemiş — düzenleyip ekleyin</span>'}</span>
    <span class="row">${x.studs.size} öğrenci · haftada ${x.slots.length} ders · bu ay ${x.held} ders işlendi</span>
    <span class="row">${x.earn ? `<span class="tag ${x.rest ? 'warn' : 'ok'}">Hakediş ${money(x.earn)}${x.rest ? ' · kalan ' + money(x.rest) : ' · ödendi'}</span>` : ''}${acc ? '<span class="tag ok">Hesabı var</span>' : ''}</span></button>`; }).join('')}</div>`
    : '<div class="card empty">Henüz hoca eklenmedi. Önce hocaları ve verdikleri dersleri ekleyin; öğrenci kaydederken hoca otomatik önerilir.</div>'}`;
};

/* ---------- Program (yönetici + hoca) */
function weekGrid(onlyMine) {
  const fc = st.pc, ft = onlyMine ? myTid() : st.pt, wdT = wday(today());
  const ls = S.slots.filter(l => (!fc || l.course === fc) && (!ft || l.teacher_id === ft));
  return `<div class="week">${[1, 2, 3, 4, 5, 6, 7].map(d => { const day = ls.filter(l => +l.day === d).sort((a, b) => cmp(a.time, b.time));
    return `<div class="card day${d === wdT ? ' now' : ''}"><h3>${GUN[d]}<span class="mut">${day.length || ''}</span></h3>${day.map(l => { const ss = slotStudents(l); return `<button class="slot" style="--c:${ccol(l.course)}" data-act="${isAdmin() ? 'edit-slot' : 'slotinfo'}" data-id="${esc(l.id)}"><b>${esc(l.time)} · ${esc(l.course)}</b>${onlyMine ? '' : esc(tname(l.teacher_id)) + '<br>'}${l.room ? esc(l.room) + ' · ' : ''}${ss.length === 1 ? esc(sname(ss[0])) : ss.length + ' öğrenci'}</button>`; }).join('') || '<span class="mut" style="font-size:14px">Boş</span>'}</div>`; }).join('')}</div>`;
}
function monday(s) { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() || 7) - 1)); return d; }
function sheetDates() {
  if (st.yv === 'hafta') { const m = monday(st.wdate); return Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(d.getDate() + i); return ymd(d); }); }
  const [y, mo] = st.ymonth.split('-').map(Number); const n = new Date(y, mo, 0).getDate(); return Array.from({ length: n }, (_, i) => st.ymonth + '-' + pad(i + 1));
}
function sheetData(dates, onlyMine) {
  const fc = st.yc, ft = onlyMine ? myTid() : st.yt; const rows = {}, used = new Set();
  for (const ds of dates) {
    const wd = wday(ds);
    for (const l of S.slots) {
      if (+l.day !== wd || (fc && l.course !== fc) || (ft && l.teacher_id !== ft)) continue;
      for (const sid of slotStudents(l)) {
        const e = enrOf(sid).find(x => x.course === l.course);
        if (e && (e.start_date > ds || (e.end_date && e.end_date < ds))) continue;
        const k = sid + '|' + l.course; (rows[k] ??= { sid, course: l.course, cells: {} }); (rows[k].cells[ds] ??= []).push(l.id); used.add(ds);
      }
    }
    for (const a of S.attendance) if (a.date === ds && !byId('slots', a.slot_id) && (!fc || a.course === fc) && (!ft || a.teacher_id === ft) && stu(a.student_id)) { const k = a.student_id + '|' + a.course; (rows[k] ??= { sid: a.student_id, course: a.course, cells: {} }); }
  }
  return { rows: Object.values(rows).sort((a, b) => cmp(a.course, b.course) || cmp(sname(a.sid), sname(b.sid))), used };
}
const SYM = { geldi: '✓', gelmedi: '✗', izinli: 'İ' };
const cel = (slId, ds, sid) => { const a = attOf(slId, ds, sid)?.status; return `<button class="cel ${a || ''}" data-act="cyc" data-l="${esc(slId)}" data-d="${ds}" data-u="${esc(sid)}" aria-label="${esc(sname(sid))} ${ds} ${a || 'işaretlenmedi'}">${SYM[a] || '·'}</button>`; };
function attSheet(onlyMine) {
  const wk = st.yv === 'hafta', dates = sheetDates();
  const { rows, used } = sheetData(dates, onlyMine); const cols = wk ? dates : dates.filter(d => used.has(d));
  let lab = '';
  if (wk) { const a = parse(dates[0]), b = parse(dates[6]); lab = a.getDate() + ' ' + AY[a.getMonth()].slice(0, 3) + ' – ' + b.getDate() + ' ' + AY[b.getMonth()].slice(0, 3) + ' ' + b.getFullYear(); }
  const nav = wk ? `<div class="daynav"><button class="btn s" data-act="wshift" data-n="-7" aria-label="Önceki hafta">‹</button><strong style="min-width:150px;text-align:center">${lab}</strong><button class="btn s" data-act="wshift" data-n="7" aria-label="Sonraki hafta">›</button></div>` : `<input type="month" data-st="ymonth" value="${st.ymonth}" aria-label="Ay" style="flex:0 1 190px">`;
  const filt = `${onlyMine ? '' : `<select data-st="yt" aria-label="Hoca"><option value="">Tüm hocalar</option>${selOpts(teachersSorted().map(t => [t.id, t.name]), st.yt)}</select>`}<select data-st="yc" aria-label="Program"><option value="">Tüm programlar</option>${selOpts(allCourses(), st.yc)}</select>`;
  const table = !rows.length ? '<div class="empty">Bu dönemde ders yok.</div>' : `<table class="sheet"><thead><tr><th>Öğrenci · program</th>${cols.map(d => `<th class="${d === today() ? 'today' : ''}">${wk ? GK[wday(d)] : parse(d).getDate()}<small>${wk ? parse(d).getDate() : GK[wday(d)]}</small></th>`).join('')}<th>✓</th><th>✗</th><th>İ</th><th>%</th></tr></thead><tbody>${rows.map(r => {
    const c = { geldi: 0, gelmedi: 0, izinli: 0 };
    for (const d of cols) { for (const l of r.cells[d] || []) { const s = attOf(l, d, r.sid)?.status; if (s) c[s]++; } for (const a of S.attendance) if (a.date === d && a.student_id === r.sid && a.course === r.course && !byId('slots', a.slot_id)) c[a.status]++; }
    const t = c.geldi + c.gelmedi + c.izinli, p = t ? Math.round(c.geldi / t * 100) : null;
    return `<tr class="${!wk && c.gelmedi >= 3 ? 'alertrow' : ''}"><td><b>${esc(sname(r.sid))}</b><br><span class="mut" style="font-size:13px">${cdot(r.course)}${esc(r.course)}</span></td>${cols.map(d => `<td>${(r.cells[d] || []).map(l => cel(l, d, r.sid)).join('')}</td>`).join('')}<td class="pos"><b>${c.geldi}</b></td><td class="${c.gelmedi ? 'neg' : ''}"><b>${c.gelmedi}</b></td><td>${c.izinli}</td><td>${p == null ? '—' : p}</td></tr>`; }).join('')}</tbody></table>`;
  return `<div class="tools">${segBtns('yv', [['hafta', 'Haftalık'], ['ay', 'Aylık']])}${nav}${filt}<button class="btn" data-act="csv-att"${onlyMine ? ' data-mine="1"' : ''}>Excel’e aktar</button></div>
  <div class="legend"><span><i class="cel geldi">✓</i>Geldi</span><span><i class="cel gelmedi">✗</i>Gelmedi</span><span><i class="cel izinli">İ</i>İzinli</span><span><i class="cel">·</i>İşaretlenmedi</span><span>Kutucuğa dokunarak değiştirin</span></div>
  <div class="card scroll">${table}</div>`;
}
VIEWS['admin:program'] = () => `<div class="bar"><h2>Program</h2>${segBtns('pv', [['hafta', 'Haftalık program'], ['yoklama', 'Yoklama çizelgesi']])}${st.pv === 'hafta' ? '<button class="btn p" data-act="new-slot">+ Ders saati</button>' : ''}</div>
  ${st.pv === 'hafta' ? `<div class="tools"><select data-st="pc" aria-label="Program"><option value="">Tüm programlar</option>${selOpts(allCourses(), st.pc)}</select><select data-st="pt" aria-label="Hoca"><option value="">Tüm hocalar</option>${selOpts(teachersSorted().map(t => [t.id, t.name]), st.pt)}</select></div>${weekGrid(false)}` : attSheet(false)}`;
VIEWS['teacher:program'] = () => `<div class="bar"><h2>Programım</h2>${segBtns('pv', [['hafta', 'Haftalık program'], ['yoklama', 'Yoklama çizelgesi']])}</div>${st.pv === 'hafta' ? weekGrid(true) : attSheet(true)}`;

/* ---------- YÖNETİCİ: Finans */
VIEWS['admin:finans'] = () => `<div class="bar"><h2>Finans</h2>${segBtns('fv', [['odeme', 'Öğrenci ödemeleri'], ['hak', 'Hoca hakedişleri'], ['gider', 'Gelir / gider'], ['tablo', 'Aylık tablo']])}</div>${({ odeme: finPay, hak: finHak, gider: finExp, tablo: finTable })[st.fv]()}`;
function finPay() {
  const m = st.pmonth;
  const rows = S.students.map(s => ({ s, due: dueFor(s.id, m), p: paidFor(s.id, m) })).filter(r => r.due > 0 || r.p > 0).sort((a, b) => (a.p >= a.due) - (b.p >= b.due) || cmp(a.s.name, b.s.name));
  const expected = rows.reduce((a, r) => a + r.due, 0), got = rows.reduce((a, r) => a + r.p, 0), pct = expected ? Math.min(100, Math.round(got / expected * 100)) : 0;
  const pays = S.payments.filter(p => p.period === m).sort((a, b) => cmp(b.date, a.date));
  const byT = {}; for (const p of pays) { const k = p.teacher_id || ''; byT[k] = (byT[k] || 0) + (+p.amount || 0); }
  return `<div class="tools"><input type="month" data-st="pmonth" value="${m}" aria-label="Dönem" style="flex:0 1 190px"><span style="flex:1"></span><button class="btn" data-act="csv-pay">Excel’e aktar</button><button class="btn p" data-act="new-pay">+ Ödeme al</button></div>
  <div class="sum"><div class="card"><b>${money(expected)}</b><span>Beklenen (${esc(mname(m))})</span></div><div class="card"><b class="pos">${money(got)}</b><span>Tahsil edilen</span></div><div class="card"><b style="color:var(--acc)">${money(Math.max(0, expected - got))}</b><span>Kalan</span></div></div>
  <div class="prog" title="%${pct}"><i style="width:${pct}%"></i></div>
  <div class="card">${rows.length ? rows.map(({ s, due, p }) => {
    const tag = p >= due ? '<span class="tag ok">Ödendi</span>' : p > 0 ? `<span class="tag warn">Kısmi · ${money(p)}</span>` : '<span class="tag bad">Ödenmedi</span>';
    const en = enrOf(s.id).filter(e => isOn(e, m));
    return `<div class="prow"><div class="n"><b>${esc(s.name)}</b><span>${en.map(e => `${esc(e.course)} (${esc(firstName(tname(e.teacher_id)))}) ${money(e.fee)}`).join(' · ')}</span></div>${tag}${p < due ? `${waIcon(s.phone, msgPay(s, m, due - p, en.map(e => e.course).join(', ')), 'Ödeme hatırlatması gönder')}<button class="btn s" data-act="new-pay" data-id="${esc(s.id)}" data-m="${m}">Ödeme al</button>` : ''}</div>`; }).join('') : `<div class="empty">${esc(mname(m))} için tahakkuk yok.</div>`}</div>
  <h3 class="sub">Hocaya göre tahsilat (${esc(mname(m))})</h3>
  <div class="card">${Object.keys(byT).length ? Object.entries(byT).sort((a, b) => b[1] - a[1]).map(([t, v]) => `<div class="prow"><div class="n"><b>${esc(t ? tname(t) : 'Hoca atanmamış')}</b></div><span class="amt">${money(v)}</span></div>`).join('') : '<div class="empty">Bu dönemde ödeme yok.</div>'}</div>
  <h3 class="sub">Bu döneme ait alınan ödemeler</h3>
  <div class="card">${pays.length ? pays.map(p => `<div class="prow"><div class="n"><b>${esc(p.student_name || sname(p.student_id))}</b><span>${esc(trd(p.date))} · ${esc(p.course || 'Genel')}${p.teacher_id ? ' · ' + esc(tname(p.teacher_id)) : ''} · ${esc(p.method || '')}${p.note ? ' · ' + esc(p.note) : ''}</span></div><span class="amt">${money(p.amount)}</span><button class="btn s d" data-act="del" data-t="payments" data-id="${esc(p.id)}">Sil</button></div>`).join('') : '<div class="empty">Henüz ödeme yok.</div>'}</div>`;
}
function finHak() {
  const m = st.hmonth, ts = teachersSorted().filter(t => t.active !== false || teacherMonth(t.id, m).earn);
  const rows = ts.map(t => ({ t, x: teacherMonth(t.id, m) }));
  const T = k => rows.reduce((a, r) => a + r.x[k], 0);
  return `<div class="tools"><input type="month" data-st="hmonth" value="${m}" aria-label="Ay" style="flex:0 1 190px"><span class="help" style="flex:1 1 240px">İşlenen ders: o ay en az bir öğrencinin “geldi” işaretlendiği ders saati. Tahsilat: hocanın öğrencilerinden o döneme ait alınan ödemeler.</span></div>
  <div class="sum"><div class="card"><b>${money(T('earn'))}</b><span>Toplam hakediş</span></div><div class="card"><b class="pos">${money(T('paid'))}</b><span>Ödenen</span></div><div class="card"><b style="color:var(--acc)">${money(T('rest'))}</b><span>Kalan</span></div></div>
  ${rows.length ? `<div class="card scroll"><table class="wide"><thead><tr><th>Hoca</th><th>Ücret şekli</th><th class="num">İşlenen ders</th><th class="num">Tahsilat</th><th class="num">Hakediş</th><th class="num">Ödenen</th><th class="num">Kalan</th><th></th></tr></thead><tbody>${rows.map(({ t, x }) => `<tr><td><b>${esc(t.name)}</b></td><td>${esc(payDesc(x.p))}</td><td class="num">${x.held} <span class="mut">(${Math.round(x.mins / 6) / 10} sa)</span></td><td class="num">${money(x.collected)}</td><td class="num"><b>${money(x.earn)}</b></td><td class="num">${money(x.paid)}</td><td class="num ${x.rest ? 'neg' : 'pos'}"><b>${money(x.rest)}</b></td><td>${x.rest ? `<button class="btn s p" data-act="pay-teacher" data-id="${esc(t.id)}" data-m="${m}" data-a="${x.rest}">Öde</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card empty">Henüz hoca yok.</div>'}`;
}
const KIND = { ic: 'Kurum içi gider', dis: 'Kurum dışı gider', gelir: 'Diğer gelir' };
const IC_CAT = ['Hoca ücreti / maaş', 'Personel SGK', 'Kira', 'Elektrik', 'Su', 'Doğalgaz', 'İnternet / telefon', 'Temizlik', 'Kırtasiye / malzeme', 'Enstrüman bakım / onarım', 'Demirbaş alımı', 'Mutfak / ikram'];
const DIS_CAT = ['Reklam / ilan', 'Sosyal medya', 'Muhasebe', 'Vergi / harç', 'Banka / POS komisyonu', 'Konser / etkinlik', 'Ulaşım', 'Baskı / afiş', 'Dış hizmet', 'Bağış / sponsorluk'];
const GEL_CAT = ['Konser / gösteri geliri', 'Salon kiralama', 'Enstrüman satışı', 'Kitap / materyal satışı', 'Diğer'];
function finExp() {
  const m = st.gmonth, pay = sum(S.payments.filter(p => p.date.startsWith(m)));
  const L = k => S.expenses.filter(x => x.kind === k && x.date.startsWith(m)).sort((a, b) => cmp(b.date, a.date));
  const ic = L('ic'), dis = L('dis'), gel = L('gelir'), inc = pay + sum(gel), out = sum(ic) + sum(dis), net = inc - out;
  const box = (k, arr, extra = '') => `<div><h3 class="sub" style="margin-top:4px">${esc(KIND[k])}<span class="mut" style="font-size:15px">${money(sum(arr) + (k === 'gelir' ? pay : 0))}</span></h3><div class="card">${extra}${arr.map(x => `<div class="prow"><div class="n"><b>${esc(x.category || '—')}${x.teacher_id ? ' · ' + esc(tname(x.teacher_id)) : ''}</b><span>${esc(trd(x.date))}${x.description ? ' · ' + esc(x.description) : ''}${x.method ? ' · ' + esc(x.method) : ''}</span></div><span class="amt">${money(x.amount)}</span><button class="btn s" data-act="edit-exp" data-id="${esc(x.id)}">Düzenle</button></div>`).join('') || (extra ? '' : '<div class="empty">Kayıt yok.</div>')}<div class="prow"><button class="btn s" data-act="new-exp" data-k="${k}">+ ${esc(KIND[k])} ekle</button></div></div></div>`;
  return `<div class="tools"><input type="month" data-st="gmonth" value="${m}" aria-label="Ay" style="flex:0 1 190px"><span style="flex:1"></span><button class="btn" data-act="csv-exp">Excel’e aktar</button><button class="btn p" data-act="new-exp">+ Kayıt</button></div>
  <div class="sum"><div class="card"><b class="pos">${money(inc)}</b><span>Toplam gelir</span></div><div class="card"><b>${money(sum(ic))}</b><span>Kurum içi gider</span></div><div class="card"><b>${money(sum(dis))}</b><span>Kurum dışı gider</span></div><div class="card"><b class="${net < 0 ? 'neg' : 'pos'}">${money(net)}</b><span>Net (${esc(mname(m))})</span></div></div>
  <div class="cols">${box('ic', ic)}${box('dis', dis)}${box('gelir', gel, `<div class="prow"><div class="n"><b>Öğrenci ödemeleri</b><span>Bu ay alınan tüm ödemeler</span></div><span class="amt">${money(pay)}</span></div>`)}</div>`;
}
function yearRows(y) {
  const last = y === thisM().slice(0, 4) ? +thisM().slice(5) : 12;
  const has = m => S.payments.some(p => p.date.startsWith(m)) || S.expenses.some(x => x.date.startsWith(m));
  let first = 1; while (first < last && !has(y + '-' + pad(first))) first++;
  return Array.from({ length: last - first + 1 }, (_, j) => { const m = y + '-' + pad(j + first); const ps = sum(S.payments.filter(p => p.date.startsWith(m))), og = sum(S.expenses.filter(x => x.kind === 'gelir' && x.date.startsWith(m))), ic = expM(m, 'ic'), dis = expM(m, 'dis'); return { m, ps, og, ic, dis, out: ic + dis, net: ps + og - ic - dis }; });
}
function finTable() {
  const years = [...new Set([thisM().slice(0, 4), ...S.payments.map(p => p.date.slice(0, 4)), ...S.expenses.map(x => x.date.slice(0, 4))])].sort().reverse();
  if (!years.includes(st.year)) st.year = years[0];
  const rows = yearRows(st.year), T = f => rows.reduce((a, r) => a + r[f], 0), mx = Math.max(1, ...rows.map(r => Math.abs(r.net)));
  const cat = k => { const o = {}; for (const x of S.expenses.filter(x => x.kind === k && x.date.startsWith(st.year))) o[x.category || 'Diğer'] = (o[x.category || 'Diğer'] || 0) + (+x.amount || 0); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const cbox = k => { const c = cat(k), tot = c.reduce((a, x) => a + x[1], 0) || 1; return `<div class="card pad"><h3 style="font-size:16px;margin-bottom:8px">${esc(KIND[k])}</h3>${c.map(([n, v]) => `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>${esc(n)}</span><b>${money(v)}</b></div><div class="prog" style="margin:4px 0 0;height:6px"><i style="width:${Math.round(v / tot * 100)}%;background:${k === 'ic' ? 'var(--vio)' : 'var(--acc)'}"></i></div></div>`).join('') || '<p class="mut">Kayıt yok.</p>'}</div>`; };
  return `<div class="tools"><select data-st="year" aria-label="Yıl" style="flex:0 1 140px">${selOpts(years, st.year)}</select><span class="help" style="flex:1 1 220px">Öğrenci gelirleri ödeme tarihine göre aylara yazılır.</span><button class="btn" data-act="csv-table">Excel’e aktar</button></div>
  <div class="card scroll"><table class="wide"><thead><tr><th>Ay</th><th class="num">Öğrenci geliri</th><th class="num">Diğer gelir</th><th class="num">Kurum içi gider</th><th class="num">Kurum dışı gider</th><th class="num">Toplam gider</th><th class="num">Net</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${AY[+r.m.slice(5) - 1]}</b></td><td class="num">${money(r.ps)}</td><td class="num">${money(r.og)}</td><td class="num">${money(r.ic)}</td><td class="num">${money(r.dis)}</td><td class="num">${money(r.out)}</td><td class="num"><span class="netbar"><i style="width:${Math.round(Math.abs(r.net) / mx * 60)}px;background:${r.net < 0 ? 'var(--bad)' : 'var(--ok)'}"></i><b class="${r.net < 0 ? 'neg' : 'pos'}">${money(r.net)}</b></span></td></tr>`).join('')}
  <tr class="ft"><td>Toplam</td><td class="num">${money(T('ps'))}</td><td class="num">${money(T('og'))}</td><td class="num">${money(T('ic'))}</td><td class="num">${money(T('dis'))}</td><td class="num">${money(T('out'))}</td><td class="num ${T('net') < 0 ? 'neg' : 'pos'}">${money(T('net'))}</td></tr></tbody></table></div>
  <h3 class="sub">Yıllık gider dağılımı</h3><div class="cols">${cbox('ic')}${cbox('dis')}</div>`;
}

/* ---------- HOCA: Bugün */
VIEWS['teacher:bugun'] = () => {
  const x = myTid() ? teacherMonth(myTid(), thisM()) : null;
  const izin = S.attendance.filter(a => a.status === 'izinli' && a.date >= today() && a.date <= addD(today(), 7) && a.teacher_id === myTid()).sort((a, b) => cmp(a.date, b.date));
  if (!myTid()) return `${quoteCard()}<div class="alert"><span>Hesabınız henüz bir hoca kaydıyla eşleştirilmedi. Yöneticiye bildirin.</span></div>`;
  return `${quoteCard()}
  ${izin.length ? `<div class="alert info"><span>Gelemeyeceğini bildirenler: ${izin.map(a => `<b>${esc(sname(a.student_id))}</b> ${esc(trd(a.date))} ${esc(a.course)}${a.note ? ' (' + esc(a.note) + ')' : ''}`).join(' · ')}</span></div>` : ''}
  ${kpis([[S.slots.filter(l => l.teacher_id === myTid() && +l.day === wday(today()) && slotStudents(l).length).length, 'Bugünkü dersim', '#6a4bc4', 'note'], [x.studs.size, 'Öğrencim', '#2a7bd4', 'ppl'], [x.held, mshort(thisM()) + ' işlenen ders', '#1f9d63', 'check']])}
  <div class="bar"><h2>Günün dersleri</h2>${dayNav()}</div><div class="slots">${dayLessons(true)}</div>`;
};

/* ---------- ÖĞRENCİ */
function kidSwitch() { const k = myKids(); return k.length > 1 ? `<div class="seg" role="group" style="margin-top:14px">${k.map(id => `<button data-act="child" data-id="${esc(id)}" aria-pressed="${st.child === id}">${esc(firstName(sname(id)))}</button>`).join('')}</div>` : ''; }
function nextList(items, max) {
  return items.slice(0, max).map(({ d, l, sid }) => {
    const a = attOf(l.id, d, sid), dd = parse(d);
    return `<div class="next" style="--c:${ccol(l.course)}"><div class="dt"><b>${dd.getDate()}</b><small>${GK[wday(d)]}</small></div><div class="inf"><b>${esc(l.time)} · ${esc(l.course)}</b><span>${esc(tname(l.teacher_id))}${l.room ? ' · ' + esc(l.room) : ''}${myKids().length > 1 ? ' · ' + esc(firstName(sname(sid))) : ''}${d === today() ? ' · <b class="neg">Bugün</b>' : ''}</span></div>
    ${a?.status === 'izinli' ? `<span class="tag warn">Gelemeyecek</span>${a.by_user === me.id || api.demo ? `<button class="btn s" data-act="izin-geri" data-l="${esc(l.id)}" data-d="${d}" data-u="${esc(sid)}">Geri al</button>` : ''}` : a ? `<span class="tag ${a.status === 'geldi' ? 'ok' : 'bad'}">${a.status === 'geldi' ? 'Geldi' : 'Gelmedi'}</span>` : `<button class="btn s" data-act="izin" data-l="${esc(l.id)}" data-d="${d}" data-u="${esc(sid)}">Gelemeyeceğim</button>`}</div>`;
  }).join('');
}
VIEWS['student:ana'] = () => {
  const sid = st.child, s = stu(sid);
  if (!s) return `${quoteCard()}<div class="alert"><span>Hesabınız henüz bir öğrenci kaydıyla eşleştirilmedi. Yönetici eşleştirdiğinde dersleriniz burada görünecek.</span></div>`;
  const up = upcoming([sid], 7), m = thisM(), due = dueFor(sid, m), paid = paidFor(sid, m), d = debt(sid), c = attCount(sid, m);
  const ann = S.announcements.slice().sort((a, b) => cmp(b.created_at, a.created_at))[0];
  const set = SET(), tot = c.geldi + c.gelmedi + c.izinli;
  return `<div class="bar" style="margin-bottom:0"><h2>Merhaba ${esc(firstName(me.name))} 👋</h2></div>${kidSwitch()}${quoteCard()}
  ${d > 0 ? `<div class="alert"><span>${esc(s.name)} için ödenmemiş tutar: <b>${money(d)}</b>${due - paid > 0 ? ` (${esc(mshort(m))}: ${money(due - paid)})` : ''}</span><button class="btn s" data-tab="odeme">Ayrıntı</button></div>` : due ? `<div class="alert okk"><span>${esc(mshort(m))} ödemesi tamam. Teşekkür ederiz! 🎉</span></div>` : ''}
  ${kpis([[up.length, 'Bu hafta ders', '#6a4bc4', 'note'], [tot ? '%' + Math.round(c.geldi / tot * 100) : '—', mshort(m) + ' katılım', '#1f9d63', 'check'], [activeEnr(sid).length, 'Program', '#d63d8a', 'cal']])}
  <h3 class="sub">Yaklaşan dersler</h3><div class="card">${up.length ? nextList(up, 5) : '<div class="empty">Bu hafta ders görünmüyor.</div>'}</div>
  ${ann ? `<h3 class="sub">Son duyuru<button class="btn s" data-act="more" data-v="duyuru">Tümü</button></h3><div class="card pad"><b>${esc(ann.title)}</b><p style="margin:6px 0 0;white-space:pre-wrap">${esc(ann.body)}</p><small class="mut">${esc(trd(String(ann.created_at).slice(0, 10)))}</small></div>` : ''}
  <div class="tiles"><button class="tile" data-tab="oyun" style="--c:#6a4bc4"><i>${svg('game')}</i><b>Nota Avı</b><span>Nota bilgini test et</span></button><button class="tile" data-act="more" data-v="gb" style="--c:#2a7bd4"><i>${svg('chat')}</i><b>Geri bildirim</b><span>Görüşünü yönetime ilet</span></button>${set.whatsapp ? `<a class="tile" href="${esc(wa(set.whatsapp, 'Merhaba, ' + s.name + ' hakkında bilgi almak istiyorum.'))}" target="_blank" rel="noopener" style="--c:#1fa855"><i>${WA.replace('<svg', '<svg style="fill:#fff;stroke:none"')}</i><b>Merkeze yaz</b><span>WhatsApp ile</span></a>` : ''}</div>`;
};
VIEWS['student:dersler'] = () => {
  const sid = st.child, s = stu(sid);
  if (!s) return '<div class="card empty" style="margin-top:16px">Henüz öğrenci kaydınız eşleştirilmedi.</div>';
  const sl = S.slots.filter(l => (l.student_ids || []).includes(sid)).sort((a, b) => a.day - b.day || cmp(a.time, b.time));
  const hist = S.attendance.filter(a => a.student_id === sid && a.date <= today()).sort((a, b) => cmp(b.date, a.date)).slice(0, 30);
  const c = attCount(sid, thisM());
  return `<div class="bar"><h2>Derslerim</h2></div>${kidSwitch()}
  <h3 class="sub">Önümüzdeki 2 hafta</h3><p class="help" style="margin:-4px 0 8px">Gelemeyecekseniz “Gelemeyeceğim”e dokunun; hocanıza bildirim gider.</p><div class="card">${nextList(upcoming([sid], 14), 30) || '<div class="empty">Ders yok.</div>'}</div>
  <h3 class="sub">Haftalık programım</h3><div class="card">${sl.map(l => `<div class="prow" style="--c:${ccol(l.course)}"><div class="n"><b>${cdot(l.course)}${GUN[l.day]} ${esc(l.time)} · ${esc(l.course)}</b><span>${esc(tname(l.teacher_id))} · ${esc(l.duration || 45)} dk${l.room ? ' · ' + esc(l.room) : ''}</span></div></div>`).join('') || '<div class="empty">Programda ders saati yok.</div>'}</div>
  <h3 class="sub">Katılım geçmişi <span class="mut" style="font-size:14px">${esc(mshort(thisM()))}: ${c.geldi} geldi · ${c.gelmedi} gelmedi · ${c.izinli} izinli</span></h3>
  <div class="card">${hist.map(a => `<div class="prow"><div class="n"><b>${esc(trdl(a.date))}</b><span>${esc(a.course)}${a.note ? ' · ' + esc(a.note) : ''}</span></div><span class="tag ${a.status === 'geldi' ? 'ok' : a.status === 'gelmedi' ? 'bad' : 'warn'}">${{ geldi: 'Geldi', gelmedi: 'Gelmedi', izinli: 'İzinli' }[a.status]}</span></div>`).join('') || '<div class="empty">Henüz kayıt yok.</div>'}</div>`;
};
VIEWS['student:odeme'] = () => {
  const sid = st.child, s = stu(sid), set = SET();
  if (!s) return '<div class="card empty" style="margin-top:16px">Henüz öğrenci kaydınız eşleştirilmedi.</div>';
  const en = activeEnr(sid), d = debt(sid), stmt = statement(sid).slice(-12).reverse();
  const pays = S.payments.filter(p => p.student_id === sid).sort((a, b) => cmp(b.date, a.date));
  return `<div class="bar"><h2>Ödemeler</h2></div>${kidSwitch()}
  ${kpis([[money(d), 'Güncel borç', d > 0 ? '#ff5a3c' : '#1f9d63', d > 0 ? 'warn' : 'check', d > 0], [money(en.reduce((a, e) => a + (+e.fee || 0), 0)), 'Aylık toplam', '#6a4bc4', 'money']])}
  ${set.iban ? `<div class="card pad" style="margin-top:14px"><b>Havale / EFT bilgisi</b><p class="copy" style="margin:8px 0">${esc(set.iban)}</p><div class="df" style="justify-content:flex-start"><button class="btn s" data-act="copy" data-v="${esc(set.iban)}">IBAN’ı kopyala</button>${set.whatsapp ? waBtn(set.whatsapp, `Merhaba, ${s.name} için ödeme yaptım.`, 'Ödeme yaptım bildir') : ''}</div><p class="help" style="margin:8px 0 0">Açıklamaya öğrencinin adını yazmayı unutmayın.</p></div>` : ''}
  <h3 class="sub">Programlar</h3><div class="card">${en.map(e => `<div class="prow"><div class="n"><b>${cdot(e.course)}${esc(e.course)}</b><span>${esc(tname(e.teacher_id))}</span></div><span class="amt">${money(e.fee)}/ay</span></div>`).join('') || '<div class="empty">Kayıtlı program yok.</div>'}</div>
  <h3 class="sub">Hesap dökümü</h3><div class="card scroll"><table><thead><tr><th>Ay</th><th class="num">Tahakkuk</th><th class="num">Ödenen</th><th class="num">Bakiye</th></tr></thead><tbody>${stmt.map(r => `<tr><td>${esc(mname(r.m))}</td><td class="num">${money(r.due)}</td><td class="num">${money(r.pd)}</td><td class="num ${r.bal > 0 ? 'neg' : 'pos'}"><b>${money(r.bal)}</b></td></tr>`).join('')}</tbody></table></div>
  <h3 class="sub">Yapılan ödemeler</h3><div class="card">${pays.map(p => `<div class="prow"><div class="n"><b>${esc(trd(p.date))} · ${esc(mname(p.period))}</b><span>${esc(p.course || 'Genel')} · ${esc(p.method || '')}</span></div><span class="amt">${money(p.amount)}</span></div>`).join('') || '<div class="empty">Henüz ödeme kaydı yok.</div>'}</div>`;
};

/* ---------- Nota Avı (herkes) */
VIEWS.oyun = () => '<div id="game"></div>';
POST.oyun = () => {
  const el = $('game'); if (!el) return;
  gameStop = GAME.render(el, {
    myBest: () => Math.max(0, ...S.quiz_scores.filter(q => q.user_id === me.id).map(q => q.score)),
    leaderboard: async () => { const best = {}; for (const q of S.quiz_scores) if (!best[q.user_id] || best[q.user_id].score < q.score) best[q.user_id] = q; return Object.values(best).sort((a, b) => b.score - a.score).slice(0, 10).map(q => ({ name: q.name, score: q.score })); },
    saveScore: async (score, mode) => { const nm = me.name.split(/\s+/); const name = nm[0] + (nm[1] ? ' ' + nm[1][0] + '.' : ''); const r = await guard(() => api.insert('quiz_scores', { user_id: me.id, name, mode, score })); if (r) setRow('quiz_scores', r); },
  });
};

/* ---------- Daha (herkes) */
const MORE = {
  admin: [['hesap', 'Hesaplar', 'Onay ve giriş bilgileri', 'key', '#ff5a3c'], ['duyuru', 'Duyurular', 'Herkese mesaj gönder', 'mega', '#d63d8a'], ['gb', 'Geri bildirimler', 'Öneri ve şikâyetler', 'chat', '#2a7bd4'], ['oyun', 'Nota Avı', 'Müzik bilgisi oyunu', 'game', '#6a4bc4'], ['ayar', 'Ayarlar', 'IBAN, ödeme günü…', 'gear', '#5b5866'], ['profil', 'Profilim', 'Şifre, bildirimler', 'user', '#1f9d63'], ['kur', 'Telefona kur', 'Ana ekrana ekleme', 'phone', '#e07a10']],
  teacher: [['hak', 'Hakedişim', 'Ders sayısı ve ödemeler', 'money', '#1f9d63'], ['duyuru', 'Duyurular', 'Merkezden haberler', 'mega', '#d63d8a'], ['gb', 'Geri bildirim', 'Yönetime yaz', 'chat', '#2a7bd4'], ['profil', 'Profilim', 'Şifre, bildirimler', 'user', '#6a4bc4'], ['kur', 'Telefona kur', 'Ana ekrana ekleme', 'phone', '#e07a10']],
  student: [['duyuru', 'Duyurular', 'Merkezden haberler', 'mega', '#d63d8a'], ['gb', 'Geri bildirim', 'Öneri, şikâyet, teşekkür', 'chat', '#2a7bd4'], ['profil', 'Profilim', 'Şifre, bildirimler', 'user', '#6a4bc4'], ['kur', 'Telefona kur', 'Ana ekrana ekleme', 'phone', '#e07a10'], ['merkez', 'Merkez bilgileri', 'İletişim', 'help', '#1f9d63']],
};
VIEWS.daha = () => {
  if (st.more && MOREV[st.more]) return `<button class="back" data-act="more" data-v="">‹ Geri</button>${MOREV[st.more]()}`;
  const b = { hesap: S.profiles.filter(p => p.role === 'pending').length, gb: isAdmin() ? S.feedback.filter(f => f.status === 'yeni').length : 0 };
  return `<div class="bar"><h2>Daha fazla</h2></div><div class="tiles">${MORE[me.role].map(([k, t, d, ic, c]) => `<button class="tile" data-act="more" data-v="${k}" style="--c:${c}"><i>${svg(ic)}</i><b>${esc(t)}</b><span>${esc(d)}</span>${b[k] ? `<span class="badge">${b[k]}</span>` : ''}</button>`).join('')}
  <button class="tile" data-act="logout" style="--c:#8a8494"><i>${svg('out')}</i><b>Çıkış yap</b><span>${esc(me.name)}</span></button></div>
  ${api.demo ? '<div class="df" style="justify-content:flex-start;margin-top:16px"><button class="btn s" data-act="demo-reset">Deneme verilerini sıfırla</button></div>' : ''}`;
};
POST.daha = () => { if (st.more === 'oyun') POST.oyun(); };
const MOREV = {
  oyun: () => VIEWS.oyun(),
  hesap: () => {
    const pend = S.profiles.filter(p => p.role === 'pending'), others = S.profiles.filter(p => p.role !== 'pending').sort((a, b) => cmp(a.role, b.role) || cmp(a.name, b.name));
    const link = p => p.role === 'student' ? (p.student_ids || []).map(sname).join(', ') || '<span class="neg">Eşleşmedi</span>' : ['teacher', 'admin'].includes(p.role) ? (p.teacher_id ? tname(p.teacher_id) : p.role === 'teacher' ? '<span class="neg">Eşleşmedi</span>' : '—') : '—';
    return `<div class="bar"><h2>Hesaplar</h2></div>
    <p class="help" style="margin-top:-6px">Öğrenci ve hocalar uygulamadan kendileri kaydolabilir; burada onaylarsınız. Ya da öğrenci/hoca kartındaki “Giriş hesabı aç” ile siz açıp bilgileri WhatsApp’tan gönderirsiniz.</p>
    <h3 class="sub">Onay bekleyenler</h3><div class="card">${pend.map(p => { const sug = suggest(p); return `<div class="prow"><div class="n"><b>${esc(p.name)}</b><span>${esc(p.phone)} · ${p.requested_role === 'teacher' ? 'Hoca olarak' : 'Öğrenci / veli olarak'} kaydoldu${sug ? ' · Öneri: <b>' + esc(sug.label) + '</b>' : ''}</span></div><button class="btn s d" data-act="reject" data-id="${esc(p.id)}">Reddet</button><button class="btn s p" data-act="approve" data-id="${esc(p.id)}">Onayla</button></div>`; }).join('') || '<div class="empty">Onay bekleyen yok.</div>'}</div>
    <h3 class="sub">Tüm hesaplar</h3><div class="card scroll"><table class="wide"><thead><tr><th>Ad</th><th>Telefon</th><th>Rol</th><th>Bağlı kayıt</th><th></th></tr></thead><tbody>${others.map(p => `<tr><td><b>${esc(p.name)}</b>${p.id === me.id ? ' <span class="tag ok">Siz</span>' : ''}</td><td>${esc(p.phone)}</td><td>${esc(RLAB[p.role])}</td><td>${link(p)}</td><td style="white-space:nowrap"><button class="btn s" data-act="approve" data-id="${esc(p.id)}">Düzenle</button> <button class="btn s" data-act="pwreset" data-id="${esc(p.id)}">Şifre</button></td></tr>`).join('')}</tbody></table></div>`;
  },
  duyuru: () => {
    const list = S.announcements.slice().sort((a, b) => cmp(b.created_at, a.created_at));
    const AUD = { herkes: 'Herkes', ogrenci: 'Öğrenciler', hoca: 'Hocalar' };
    return `<div class="bar"><h2>Duyurular</h2>${isAdmin() ? '<button class="btn p" data-act="new-ann">+ Duyuru</button>' : ''}</div>
    ${list.map(a => `<div class="card pad" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:17px">${esc(a.title)}</b><span class="mut" style="font-size:13px">${esc(trd(String(a.created_at).slice(0, 10)))}${isAdmin() ? ' · ' + AUD[a.audience] : ''}</span></div><p style="margin:6px 0 0;white-space:pre-wrap">${esc(a.body)}</p>${isAdmin() ? `<div class="df"><button class="btn s d" data-act="del" data-t="announcements" data-id="${esc(a.id)}">Sil</button></div>` : ''}</div>`).join('') || '<div class="card empty">Henüz duyuru yok.</div>'}`;
  },
  gb: () => {
    const K = { oneri: 'Öneri', sikayet: 'Şikâyet', tesekkur: 'Teşekkür', hata: 'Uygulama hatası', diger: 'Diğer' };
    const SS = { yeni: ['Yeni', 'bad'], okundu: ['Okundu', 'warn'], cozuldu: ['Çözüldü', 'ok'] };
    const list = S.feedback.slice().sort((a, b) => cmp(b.created_at, a.created_at));
    if (isAdmin()) return `<div class="bar"><h2>Geri bildirimler</h2></div>${list.map(f => `<div class="card pad" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(f.name || 'İsimsiz')} · ${esc(K[f.kind] || f.kind)}</b><span class="tag ${(SS[f.status] || SS.yeni)[1]}">${(SS[f.status] || SS.yeni)[0]}</span></div><p style="margin:6px 0;white-space:pre-wrap">${esc(f.message)}</p><small class="mut">${esc(trd(String(f.created_at).slice(0, 10)))}</small>${f.reply ? `<p class="alert okk" style="margin-top:8px">Yanıtınız: ${esc(f.reply)}</p>` : ''}<div class="df"><button class="btn s d" data-act="del" data-t="feedback" data-id="${esc(f.id)}">Sil</button><button class="btn s p" data-act="fb-reply" data-id="${esc(f.id)}">${f.reply ? 'Yanıtı düzenle' : 'Yanıtla'}</button></div></div>`).join('') || '<div class="card empty">Henüz geri bildirim yok.</div>'}`;
    return `<div class="bar"><h2>Geri bildirim</h2></div><div class="card pad"><form id="f" data-kind="fb" class="db" style="padding:0"><p style="margin:0">Görüşleriniz doğrudan merkez yönetimine iletilir.</p>
    <label>Konu<select name="kind">${selOpts(Object.entries(K), 'oneri')}</select></label><label>Mesajınız<textarea name="message" required maxlength="3000" placeholder="Yazın…"></textarea></label><div class="df"><button class="btn p">Gönder</button></div></form></div>
    <h3 class="sub">Gönderdikleriniz</h3>${list.map(f => `<div class="card pad" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(K[f.kind] || f.kind)}</b><span class="tag ${(SS[f.status] || SS.yeni)[1]}">${(SS[f.status] || SS.yeni)[0]}</span></div><p style="margin:6px 0;white-space:pre-wrap">${esc(f.message)}</p>${f.reply ? `<div class="alert okk" style="margin-top:6px"><span><b>Yönetim yanıtı:</b> ${esc(f.reply)}</span></div>` : ''}</div>`).join('') || '<p class="mut">Henüz göndermediniz.</p>'}`;
  },
  ayar: () => { const s = SET(); return `<div class="bar"><h2>Ayarlar</h2></div><div class="card pad"><form id="f" data-kind="settings" class="db" style="padding:0">
    <label>Merkez adı<input name="center_name" value="${esc(s.center_name)}" required></label>
    <div class="two"><label>Ödeme günü (her ayın)<input name="payment_day" type="number" min="1" max="28" value="${esc(s.payment_day)}"><span class="help">Bu gün ve 5, 10 gün sonra borçlulara bildirim gider.</span></label><label>Merkez WhatsApp numarası<input name="whatsapp" type="tel" value="${esc(s.whatsapp)}"></label></div>
    <label>IBAN (öğrencilere gösterilir)<input name="iban" value="${esc(s.iban)}" placeholder="TR.."></label><label>Adres<input name="address" value="${esc(s.address)}"></label>
    <div class="df"><button class="btn p">Kaydet</button></div></form></div>
    <h3 class="sub">Sistem durumu</h3><div class="card pad"><dl class="dl"><dt>Çalışma modu</dt><dd>${api.demo ? '<span class="tag warn">Deneme modu</span>' : '<span class="tag ok">Gerçek veritabanı</span>'}</dd><dt>Giriş ayarı</dt><dd>${CFG.HESAP_EPOSTASI ? '<span class="tag ok">Tamam</span>' : '<span class="tag bad">config.js’de HESAP_EPOSTASI boş</span>'}</dd><dt>Uygulama adresi</dt><dd class="copy">${esc(appUrl())}</dd></dl><div class="df" style="justify-content:flex-start;margin-top:10px"><button class="btn s" data-act="copy" data-v="${esc(appUrl())}">Adresi kopyala</button><button class="btn s" data-act="push-test">Test bildirimi gönder</button></div></div>`; },
  profil: () => `<div class="bar"><h2>Profilim</h2></div><div class="card pad"><form id="f" data-kind="profile" class="db" style="padding:0"><div class="two"><label>Ad soyad<input name="name" value="${esc(me.name)}" required></label><label>Telefon (giriş için kullanılan)<input value="${esc(me.phone)}" disabled></label></div><div class="df"><button class="btn p">Kaydet</button></div></form></div>
    <h3 class="sub">Şifre değiştir</h3><div class="card pad"><form id="f2" data-kind="password" class="db" style="padding:0"><div class="two"><label>Yeni şifre<input name="pw" type="password" minlength="6" required autocomplete="new-password"></label><label>Yeni şifre (tekrar)<input name="pw2" type="password" minlength="6" required autocomplete="new-password"></label></div><div class="df"><button class="btn p">Şifreyi değiştir</button></div></form></div>
    <h3 class="sub">Telefon bildirimleri</h3><div class="card pad">${pushBox()}</div>
    <div class="df" style="justify-content:flex-start;margin-top:16px"><button class="btn d" data-act="logout">Çıkış yap</button></div>`,
  kur: () => installGuide(),
  merkez: () => { const s = SET(); return `<div class="bar"><h2>${esc(s.center_name)}</h2></div><div class="card pad"><dl class="dl">${s.address ? `<dt>Adres</dt><dd>${esc(s.address)}</dd>` : ''}${s.whatsapp ? `<dt>WhatsApp</dt><dd>${esc(s.whatsapp)}</dd>` : ''}${s.iban ? `<dt>IBAN</dt><dd class="copy">${esc(s.iban)}</dd>` : ''}</dl>${s.whatsapp ? `<div class="df" style="justify-content:flex-start;margin-top:10px">${waBtn(s.whatsapp, 'Merhaba,', 'WhatsApp’tan yaz')}</div>` : ''}</div>`; },
  hak: () => {
    if (!myTid()) return '<div class="card empty">Hesabınız bir hoca kaydıyla eşleşmedi.</div>';
    const m = st.hmonth, x = teacherMonth(myTid(), m), pays = S.expenses.filter(e => e.teacher_id === myTid()).sort((a, b) => cmp(b.date, a.date)).slice(0, 12);
    return `<div class="bar"><h2>Hakedişim</h2><input type="month" data-st="hmonth" value="${m}" aria-label="Ay" style="width:auto"></div>
    ${kpis([[x.held, 'İşlenen ders', '#6a4bc4', 'note'], [Math.round(x.mins / 6) / 10 + ' sa', 'Toplam süre', '#2a7bd4', 'cal'], [money(x.earn), 'Hakediş', '#1f9d63', 'money'], [money(x.paid), 'Ödenen', '#e07a10', 'check']])}
    <p class="help">Ücret şekliniz: ${esc(payDesc(x.p))}. İşlenen ders, en az bir öğrencinin “geldi” işaretlendiği derslerden sayılır; yoklamayı almayı unutmayın.</p>
    <h3 class="sub">Size yapılan ödemeler</h3><div class="card">${pays.map(e => `<div class="prow"><div class="n"><b>${esc(trd(e.date))}</b><span>${e.period ? esc(mname(e.period)) + ' dönemi' : ''}${e.description ? ' · ' + esc(e.description) : ''}</span></div><span class="amt">${money(e.amount)}</span></div>`).join('') || '<div class="empty">Kayıt yok.</div>'}</div>`;
  },
};
function suggest(p) {
  const d = (p.phone || '').slice(-10);
  if (p.requested_role === 'teacher') { const t = S.teachers.find(t => d && (api.normPhone(t.phone) || '').endsWith(d)) || S.teachers.find(t => cmp(t.name, p.name) === 0); return t ? { label: t.name, teacher: t.id } : null; }
  const ss = S.students.filter(s => d && (api.normPhone(s.phone) || '').endsWith(d));
  const byName = S.students.find(s => cmp(s.name, p.name) === 0 || cmp(s.parent, p.name) === 0);
  const all = ss.length ? ss : byName ? [byName] : [];
  return all.length ? { label: all.map(s => s.name).join(', '), students: all.map(s => s.id) } : null;
}
function pushBox() {
  const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (api.demo) return '<p style="margin:0">Deneme modunda bildirim gönderilmez. Gerçek kurulumda ders ve ödeme hatırlatmaları telefonunuza bildirim olarak gelir.</p>';
  if (!ok) return isIOS() && !isStandalone() ? '<p style="margin:0">iPhone’da bildirim almak için önce uygulamayı <b>Ana Ekrana Ekleyin</b>, sonra ana ekrandaki simgeden açıp buraya gelin.</p><div class="df" style="justify-content:flex-start;margin-top:8px"><button class="btn s" data-act="more" data-v="kur">Nasıl eklenir?</button></div>' : '<p style="margin:0">Bu tarayıcı bildirimleri desteklemiyor. Chrome veya Safari’nin güncel sürümünü kullanın.</p>';
  const perm = Notification.permission;
  return `<p style="margin:0">${perm === 'granted' ? '✅ Bildirim izni verilmiş.' : perm === 'denied' ? '⛔ Bildirimler engellenmiş. Telefon ayarlarından bu uygulamaya bildirim izni verin.' : 'Ders günü, ödeme hatırlatması ve duyurular telefonunuza bildirim olarak gelsin.'}</p>
  <div class="df" style="justify-content:flex-start;margin-top:10px"><button class="btn p s" data-act="push-on">Bildirimleri aç</button>${perm === 'granted' ? '<button class="btn s" data-act="push-test">Test bildirimi</button>' : ''}</div>`;
}
function installGuide() {
  const ios = isIOS();
  return `<div class="bar"><h2>Uygulamayı telefona kur</h2></div>
  ${isStandalone() ? '<div class="alert okk"><span>Uygulama zaten ana ekranınızda. 🎉</span></div>' : ''}
  <p>App Store veya Play Store gerekmez. Bu sayfayı telefonunuzun ana ekranına eklediğinizde, kendi simgesiyle normal bir uygulama gibi açılır.</p>
  <div class="cols"><div class="card pad"${ios ? ' style="border-color:var(--acc)"' : ''}><h3>iPhone</h3><ol style="line-height:1.9;padding-inline-start:20px;margin:8px 0 0"><li>Bu adresi <b>Safari</b> ile açın.</li><li>Alttaki <b>Paylaş</b> düğmesine dokunun (yukarı oklu kare).</li><li><b>Ana Ekrana Ekle</b>’yi seçin.</li><li>Sağ üstte <b>Ekle</b>’ye dokunun.</li><li>Ana ekrandaki simgeden açıp <b>Profilim → Bildirimleri aç</b>’a dokunun.</li></ol></div>
  <div class="card pad"${!ios ? ' style="border-color:var(--acc)"' : ''}><h3>Android</h3><ol style="line-height:1.9;padding-inline-start:20px;margin:8px 0 0"><li>Bu adresi <b>Chrome</b> ile açın.</li><li>Sağ üstteki <b>⋮</b> menüsüne dokunun.</li><li><b>Uygulamayı yükle</b> veya <b>Ana ekrana ekle</b>’yi seçin.</li><li><b>Yükle / Ekle</b>’ye dokunun.</li><li>Uygulamayı açıp <b>Profilim → Bildirimleri aç</b>’a dokunun.</li></ol></div></div>
  <div class="card pad" style="margin-top:14px"><b>Uygulama adresi</b><p class="copy" style="margin:8px 0">${esc(appUrl())}</p><button class="btn s" data-act="copy" data-v="${esc(appUrl())}">Adresi kopyala</button></div>`;
}

/* ================================================================ PENCERELER */
let dlg;
function open(title, body) {
  dlg = $('dlg'); dlg.innerHTML = `<div class="dh"><h2>${esc(title)}</h2><button class="x" data-act="close" aria-label="Kapat">×</button></div><div class="db">${body}</div>`;
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('.db').scrollTop = 0;
  if (matchMedia('(pointer:fine)').matches) dlg.querySelector('.db input:not([type=hidden]):not([disabled]),.db select,.db textarea')?.focus();
}
const closeDlg = () => { if (dlg?.open) dlg.close(); };
const foot = (left, save = 'Kaydet') => `<div class="df">${left || ''}<button type="button" class="btn" data-act="close">Vazgeç</button><button class="btn p">${save}</button></div>`;

/* ders + hoca seçimi (hoca eşleştirme) */
function teacherOptions(course, v) {
  const fit = course ? teachersFor(course) : [], rest = teachersSorted().filter(t => !fit.includes(t) && t.active !== false);
  let h = '<option value="">— Hoca seçin —</option><option value="__none"' + (v === '__none' ? ' selected' : '') + '>Hoca henüz belli değil</option>';
  if (fit.length) h += `<optgroup label="${esc(course)} dersini verenler">${fit.map(t => `<option value="${esc(t.id)}"${t.id === v ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`;
  if (rest.length) h += `<optgroup label="${fit.length ? 'Diğer hocalar' : 'Hocalar'}">${rest.map(t => `<option value="${esc(t.id)}"${t.id === v ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`;
  return h;
}
function ctFields(course, tid) {
  return `<div class="two"><label>Ders / program<select name="course" data-ct="course" required>${courseOptions(course)}</select><input name="course_new" data-ct="new" placeholder="Yeni ders adı" hidden></label>
  <label>Hoca<select name="teacher_id" data-ct="teacher">${teacherOptions(course, tid)}</select><span class="help" data-ct="hint"></span></label></div>`;
}
function bindCT(root, onChange) {
  const cs = root.querySelector('[data-ct=course]'), ts = root.querySelector('[data-ct=teacher]'), nw = root.querySelector('[data-ct=new]'), hint = root.querySelector('[data-ct=hint]');
  if (!cs) return;
  const upd = (auto) => {
    nw.hidden = cs.value !== '__yeni'; nw.required = !nw.hidden;
    const c = cs.value === '__yeni' ? nw.value.trim() : cs.value, cur = ts.value;
    ts.innerHTML = teacherOptions(c, cur);
    const fit = c ? teachersFor(c) : [];
    if (auto && !cur && fit.length === 1) ts.value = fit[0].id;
    ts.required = !!c;
    hint.innerHTML = c && !fit.length ? 'Bu dersi veren hoca kayıtlı değil. Hocalar bölümünde hocaya bu dersi ekleyin ya da listeden seçin.' : c && fit.length > 1 ? `Bu dersi ${fit.length} hoca veriyor; öğrencinin hocasını seçin.` : '';
    onChange && onChange(c, ts.value);
  };
  cs.addEventListener('change', () => upd(true)); nw.addEventListener('input', () => upd(false)); ts.addEventListener('change', () => onChange && onChange(cs.value === '__yeni' ? nw.value.trim() : cs.value, ts.value));
  upd(false);
}
const ctValue = v => v.course === '__yeni' ? (v.course_new || '').trim() : v.course;
const tidValue = v => v.teacher_id && v.teacher_id !== '__none' ? v.teacher_id : null;

function studentForm(id) {
  const s = id ? stu(id) : { active: true, start_date: today() };
  open(id ? 'Öğrenciyi düzenle' : 'Yeni öğrenci kaydı', `<form id="f" data-kind="student" data-id="${esc(id || '')}" class="db" style="padding:0">
  <label>Ad soyad<input name="name" required value="${esc(s.name)}"></label>
  <div class="two"><label>Veli adı<input name="parent" value="${esc(s.parent)}"></label><label>Telefon (WhatsApp)<input name="phone" type="tel" value="${esc(s.phone)}" placeholder="05xx xxx xx xx"></label></div>
  <div class="two"><label>Doğum tarihi<input name="birth" type="date" value="${esc(s.birth)}"></label><label>Kayıt tarihi<input name="start_date" type="date" value="${esc(s.start_date)}"></label></div>
  ${id ? `<label>Durum<select name="active">${selOpts([['1', 'Aktif'], ['0', 'Pasif (ayrıldı / ara verdi)']], s.active === false ? '0' : '1')}</select><span class="help">Pasif yapınca programları bitirilir, yeni borç yazılmaz, geçmiş korunur.</span></label>`
    : `<fieldset><legend>Katılacağı program</legend>${ctFields('', '')}<label>Aylık ücret (₺)<input name="fee" type="number" min="0" step="50" inputmode="numeric"></label><span class="help">Başka programları kayıttan sonra öğrenci kartından ekleyebilirsiniz.</span></fieldset>`}
  <label>Özel not <span class="help">(sadece yönetici görür)</span><textarea name="note" rows="2">${esc(id ? note(id) : '')}</textarea></label>
  ${foot(id ? `<button type="button" class="btn d" data-act="ask-del-student" data-id="${esc(id)}">Sil</button>` : '')}</form>`);
  bindCT(dlg);
}
function enrollForm(id, sid) {
  const e = id ? byId('enrollments', id) : { student_id: sid, start_date: today() };
  open(id ? 'Program kaydını düzenle' : 'Programa kaydet', `<form id="f" data-kind="enroll" data-id="${esc(id || '')}" data-sid="${esc(e.student_id)}" class="db" style="padding:0">
  <p style="margin:0"><b>${esc(sname(e.student_id))}</b></p>${ctFields(e.course || '', e.teacher_id || '')}
  <div class="two"><label>Aylık ücret (₺)<input name="fee" type="number" min="0" step="50" inputmode="numeric" value="${esc(e.fee)}"></label><label>Başlangıç<input name="start_date" type="date" value="${esc(e.start_date)}"></label></div>
  ${id ? `<label>Bitiş <span class="help">(boşsa devam ediyor)</span><input name="end_date" type="date" value="${esc(e.end_date)}"></label>` : ''}
  ${!id ? '<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" name="addslot" checked style="width:20px;height:20px;min-height:0"> Kaydettikten sonra haftalık ders saatini ekle</label>' : ''}
  ${foot(id ? `<button type="button" class="btn d" data-act="del" data-t="enrollments" data-id="${esc(id)}" data-back="${esc(e.student_id)}">Kaydı sil</button>` : '')}</form>`);
  bindCT(dlg, (c) => { const fee = dlg.querySelector('[name=fee]'); if (!id && c && !fee.value) { const prev = S.enrollments.filter(x => x.course === c).map(x => +x.fee).filter(Boolean); if (prev.length) fee.value = prev.sort((a, b) => b - a)[0]; } });
}
function teacherForm(id) {
  const t = id ? tea(id) : { courses: [], active: true }, p = id ? tpay(id) : { pay_type: 'ders', pay_rate: 0 };
  open(id ? 'Hocayı düzenle' : 'Yeni hoca', `<form id="f" data-kind="teacher" data-id="${esc(id || '')}" class="db" style="padding:0">
  <div class="two"><label>Ad soyad<input name="name" required value="${esc(t.name)}"></label><label>Telefon (WhatsApp)<input name="phone" type="tel" value="${esc(t.phone)}"></label></div>
  <fieldset><legend>Verdiği dersler</legend><div class="checks">${allCourses().map(c => `<label><input type="checkbox" name="courses" value="${esc(c)}"${(t.courses || []).includes(c) ? ' checked' : ''}>${cdot(c)}${esc(c)}</label>`).join('')}</div><span class="help">Öğrenci kaydederken bu dersler için bu hoca otomatik önerilir.</span></fieldset>
  <fieldset><legend>Ücret (sadece siz ve hoca görür)</legend><div class="two"><label>Ücret şekli<select name="pay_type">${selOpts(Object.entries(PAYT), p.pay_type)}</select></label><label>Tutar / oran<input name="pay_rate" type="number" min="0" step="1" inputmode="numeric" value="${esc(p.pay_rate)}"><span class="help">Ders başı ₺, yüzde için %, sabit için aylık ₺</span></label></div></fieldset>
  ${id ? `<label>Durum<select name="active">${selOpts([['1', 'Aktif'], ['0', 'Pasif']], t.active === false ? '0' : '1')}</select></label>` : ''}
  <label>Özel not <span class="help">(sadece yönetici görür)</span><input name="note" value="${esc(id ? note(id) : '')}"></label>
  ${foot(id ? `<button type="button" class="btn d" data-act="del" data-t="teachers" data-id="${esc(id)}">Sil</button>` : '')}</form>`);
}
function studChecks(course, tid, sel) {
  const enrolled = actives().filter(s => activeEnr(s.id).some(e => e.course === course));
  const ids = [...new Set([...enrolled.map(s => s.id), ...sel.filter(i => stu(i))])];
  if (!ids.length) return `<p class="help" style="margin:0">${course ? 'Bu programa kayıtlı aktif öğrenci yok. Önce öğrencinin kartından programa kaydedin.' : 'Önce dersi seçin.'}</p>`;
  const mineFirst = i => activeEnr(i).some(e => e.course === course && e.teacher_id === tid) ? 0 : 1;
  return `<div class="checks">${ids.sort((a, b) => mineFirst(a) - mineFirst(b) || cmp(sname(a), sname(b))).map(i => `<label><input type="checkbox" name="student_ids" value="${esc(i)}"${sel.includes(i) ? ' checked' : ''}>${esc(sname(i))}${tid && !mineFirst(i) ? ' <span class="help">(öğrencisi)</span>' : ''}</label>`).join('')}</div>`;
}
function slotForm(id, pre = {}) {
  const l = id ? byId('slots', id) : { day: wday(today()), time: '16:00', duration: 45, student_ids: [], ...pre };
  open(id ? 'Ders saatini düzenle' : 'Yeni ders saati', `<form id="f" data-kind="slot" data-id="${esc(id || '')}" class="db" style="padding:0">
  ${ctFields(l.course || '', l.teacher_id || '')}
  <div class="two"><label>Gün<select name="day">${selOpts([1, 2, 3, 4, 5, 6, 7].map(d => [d, GUN[d]]), l.day)}</select></label><label>Saat<input name="time" type="time" required value="${esc(l.time)}"></label></div>
  <div class="two"><label>Süre (dk)<select name="duration">${selOpts([30, 40, 45, 50, 60, 75, 90, 120], l.duration)}</select></label><label>Derslik<input name="room" value="${esc(l.room)}" placeholder="ör. Salon 1"></label></div>
  <fieldset><legend>Öğrenciler</legend><div id="slot-studs"></div></fieldset>
  ${foot(id ? `<button type="button" class="btn d" data-act="del" data-t="slots" data-id="${esc(id)}">Sil</button>` : '')}</form>`);
  const box = $('slot-studs');
  bindCT(dlg, (c, t) => { const cur = [...dlg.querySelectorAll('[name=student_ids]:checked')].map(x => x.value); box.innerHTML = studChecks(c, t, cur.length || !box.innerHTML ? (cur.length ? cur : l.student_ids || []) : cur); });
}
function payForm(sid, m) {
  const act = actives(); if (!act.length) return open('Ödeme al', '<p>Önce bir öğrenci ekleyin.</p>');
  const per = m || (st.tab === 'finans' ? st.pmonth : thisM());
  open('Ödeme al', `<form id="f" data-kind="pay" class="db" style="padding:0">
  <label>Öğrenci<select name="student_id" id="pay-s" required>${selOpts([['', 'Seçin…'], ...act.map(x => [x.id, x.name])], sid || '')}</select></label>
  <div class="two"><label>Hangi ayın ödemesi<input name="period" id="pay-m" type="month" required value="${esc(per)}"></label><label>Ödeme tarihi<input name="date" type="date" required value="${today()}"></label></div>
  <fieldset><legend>Programlara göre tutar</legend><div id="pay-lines"></div></fieldset>
  <div class="two"><label>Yöntem<select name="method">${selOpts(['Nakit', 'Kredi kartı', 'Havale/EFT'], 'Nakit')}</select></label><label>Not<input name="note"></label></div>
  ${foot('', 'Ödemeyi kaydet')}</form>`);
  const lines = () => {
    const s = $('pay-s').value, mm = $('pay-m').value || per;
    if (!s) { $('pay-lines').innerHTML = '<p class="help" style="margin:0">Önce öğrenciyi seçin.</p>'; return; }
    const en = enrOf(s).filter(e => isOn(e, mm));
    $('pay-lines').innerHTML = (en.length ? en.map(e => { const rest = Math.max(0, (+e.fee || 0) - paidEnr(e.id, mm)); return `<label>${cdot(e.course)}${esc(e.course)} · ${esc(tname(e.teacher_id))} <span class="help">(aylık ${money(e.fee)}${rest < e.fee ? ', kalan ' + money(rest) : ''})</span><input name="amt_${esc(e.id)}" type="number" min="0" step="1" inputmode="numeric" value="${rest || ''}"></label>`; }).join('') : '') +
      `<label>Programdan bağımsız tutar <span class="help">(ör. kayıt ücreti, kitap)</span><input name="amt_genel" type="number" min="0" step="1" inputmode="numeric" value="${en.length ? '' : ''}"></label>`;
  };
  $('pay-s').addEventListener('change', lines); $('pay-m').addEventListener('change', lines); lines();
}
function expForm(id, kind, pre = {}) {
  const x = id ? byId('expenses', id) : { kind: kind || 'ic', date: st.tab === 'finans' && st.gmonth !== thisM() ? st.gmonth + '-01' : today(), ...pre };
  const cats = k => k === 'ic' ? IC_CAT : k === 'dis' ? DIS_CAT : GEL_CAT;
  open(id ? 'Kaydı düzenle' : 'Yeni gelir / gider', `<form id="f" data-kind="exp" data-id="${esc(id || '')}" class="db" style="padding:0">
  <label>Tür<select name="kind" id="exp-kind">${selOpts(Object.entries(KIND), x.kind)}</select></label>
  <div class="two"><label>Kalem<input name="category" list="catl" required value="${esc(x.category)}" placeholder="Listeden seçin veya yazın"></label><label>Tutar (₺)<input name="amount" type="number" min="1" step="1" inputmode="numeric" required value="${esc(x.amount)}"></label></div>
  <div class="two"><label>Tarih<input name="date" type="date" required value="${esc(x.date)}"></label><label>Yöntem<select name="method">${selOpts(['Nakit', 'Kredi kartı', 'Havale/EFT'], x.method || 'Nakit')}</select></label></div>
  <div class="two"><label>İlgili hoca <span class="help">(hakediş ödemesiyse)</span><select name="teacher_id"><option value="">—</option>${selOpts(teachersSorted().map(t => [t.id, t.name]), x.teacher_id)}</select></label><label>Hakediş dönemi<input name="period" type="month" value="${esc(x.period || '')}"></label></div>
  <label>Açıklama<input name="description" value="${esc(x.description)}" placeholder="ör. Aralık kirası"></label>
  ${foot(id ? `<button type="button" class="btn d" data-act="del" data-t="expenses" data-id="${esc(id)}">Sil</button>` : '')}</form><span id="catw"><datalist id="catl">${cats(x.kind).map(c => `<option value="${esc(c)}">`).join('')}</datalist></span>`);
  $('exp-kind').addEventListener('change', e => { $('catw').innerHTML = `<datalist id="catl">${cats(e.target.value).map(c => `<option value="${esc(c)}">`).join('')}</datalist>`; });
}
function studentDetail(id) {
  const s = stu(id); if (!s) return;
  const admin = isAdmin(), d = admin ? debt(id) : 0, c = attCount(id, thisM());
  const en = enrOf(id).filter(e => admin || e.teacher_id === myTid()).sort((a, b) => (!!a.end_date) - (!!b.end_date) || cmp(a.course, b.course));
  const sl = S.slots.filter(l => (l.student_ids || []).includes(id) && (admin || l.teacher_id === myTid())).sort((a, b) => a.day - b.day || cmp(a.time, b.time));
  const abs = S.attendance.filter(a => a.student_id === id && a.status !== 'geldi').sort((a, b) => cmp(b.date, a.date)).slice(0, 6);
  const acc = admin && accountOfStudent(id), m = thisM(), rest = dueFor(id, m) - paidFor(id, m);
  open(s.name, `<div class="two">${admin ? `<div class="card kpi"><b style="color:${d > 0 ? 'var(--acc)' : 'var(--ok)'}">${money(d)}</b><span>Güncel borç</span></div>` : ''}<div class="card kpi"><b>${c.gelmedi}</b><span>${esc(mshort(m))} devamsızlık</span></div></div>
  <dl class="dl"><dt>Veli</dt><dd>${esc(s.parent || '—')}</dd><dt>Telefon</dt><dd>${esc(s.phone || '—')}</dd>${s.birth ? `<dt>Doğum</dt><dd>${esc(trd(s.birth))}</dd>` : ''}<dt>Kayıt</dt><dd>${esc(trd(s.start_date))}</dd>${admin ? `<dt>Durum</dt><dd>${s.active === false ? 'Pasif' : 'Aktif'}</dd><dt>Giriş hesabı</dt><dd>${acc ? `<span class="tag ok">${esc(acc.name)}</span>` : '<span class="mut">Yok</span>'}</dd>${note(id) ? `<dt>Özel not</dt><dd>${esc(note(id))}</dd>` : ''}` : ''}</dl>
  <div class="df" style="justify-content:flex-start">${admin ? `<button class="btn p s" data-act="new-pay" data-id="${esc(id)}">Ödeme al</button><button class="btn s" data-act="edit-student" data-id="${esc(id)}">Bilgileri düzenle</button>${acc ? '' : `<button class="btn s v" data-act="new-account" data-r="student" data-id="${esc(id)}">Giriş hesabı aç</button>`}${rest > 0 ? waBtn(s.phone, msgPay(s, m, rest, activeEnr(id).map(e => e.course).join(', ')), 'Ödeme hatırlat') : ''}<button class="btn s" data-act="csv-stmt" data-id="${esc(id)}">Hesap dökümü</button>` : waBtn(s.phone, `Merhaba ${s.parent || s.name},`, 'WhatsApp')}</div>
  <h3>Katıldığı programlar ${admin ? `<button class="btn s" data-act="new-enroll" data-id="${esc(id)}">+ Program</button>` : ''}</h3><div>${en.map(e => `<div class="mini"><span>${cdot(e.course)}<b>${esc(e.course)}</b> · ${e.teacher_id ? esc(tname(e.teacher_id)) : '<span class="neg">Hoca atanmadı</span>'}${admin ? ' · ' + money(e.fee) + '/ay' : ''}${e.end_date ? ` <span class="tag warn">${esc(trd(e.end_date))} bitti</span>` : ''}</span>${admin ? `<button class="btn s" data-act="edit-enroll" data-id="${esc(e.id)}">Düzenle</button>` : ''}</div>`).join('') || '<p class="mut">Programa kayıtlı değil.</p>'}</div>
  <h3>Haftalık ders saatleri ${admin && en.length ? `<button class="btn s" data-act="new-slot" data-c="${esc(en[0].course)}" data-t="${esc(en[0].teacher_id || '')}" data-s="${esc(id)}">+ Ders saati</button>` : ''}</h3><div>${sl.map(l => `<div class="mini"><span>${GUN[l.day]} ${esc(l.time)} · ${esc(l.course)} · ${esc(tname(l.teacher_id))}${l.room ? ' · ' + esc(l.room) : ''}</span>${admin ? `<button class="btn s" data-act="edit-slot" data-id="${esc(l.id)}">Düzenle</button>` : ''}</div>`).join('') || '<p class="mut">Programda ders saati yok.</p>'}</div>
  ${admin ? `<h3>Hesap dökümü</h3><div class="scroll"><table><thead><tr><th>Ay</th><th class="num">Tahakkuk</th><th class="num">Ödenen</th><th class="num">Bakiye</th></tr></thead><tbody>${statement(id).slice(-12).reverse().map(r => `<tr><td>${esc(mname(r.m))}</td><td class="num">${money(r.due)}</td><td class="num">${money(r.pd)}</td><td class="num ${r.bal > 0 ? 'neg' : 'pos'}"><b>${money(r.bal)}</b></td></tr>`).join('')}</tbody></table></div>` : ''}
  <h3>Son devamsızlıklar</h3><div>${abs.map(a => `<div class="mini"><span>${esc(trdl(a.date))} · ${esc(a.course || '')}${a.note ? ' · ' + esc(a.note) : ''}</span><span class="tag ${a.status === 'gelmedi' ? 'bad' : 'warn'}">${a.status === 'gelmedi' ? 'Gelmedi' : 'İzinli'}</span></div>`).join('') || '<p class="mut">Devamsızlık yok.</p>'}</div>`);
}
function teacherDetail(id) {
  const t = tea(id); if (!t) return;
  const m = thisM(), x = teacherMonth(id, m), acc = accountOfTeacher(id);
  const byDay = [1, 2, 3, 4, 5, 6, 7].map(d => [d, x.slots.filter(l => +l.day === d).sort((a, b) => cmp(a.time, b.time))]).filter(r => r[1].length);
  const sts = [...x.studs].sort((a, b) => cmp(sname(a), sname(b)));
  open(t.name, `<div class="two"><div class="card kpi"><b>${x.studs.size}</b><span>Öğrenci</span></div><div class="card kpi"><b>${x.held}</b><span>${esc(mshort(m))} işlenen ders</span></div><div class="card kpi"><b>${money(x.collected)}</b><span>${esc(mshort(m))} tahsilat</span></div><div class="card kpi"><b style="color:${x.rest ? 'var(--acc)' : 'var(--ok)'}">${money(x.rest)}</b><span>Kalan hakediş</span></div></div>
  <dl class="dl"><dt>Telefon</dt><dd>${esc(t.phone || '—')}</dd><dt>Dersler</dt><dd>${(t.courses || []).map(chip).join(' ') || '—'}</dd><dt>Ücret</dt><dd>${esc(payDesc(x.p))} · bu ay hakediş ${money(x.earn)}, ödenen ${money(x.paid)}</dd><dt>Giriş hesabı</dt><dd>${acc ? `<span class="tag ok">${esc(acc.name)}</span>` : '<span class="mut">Yok</span>'}</dd>${note(id) ? `<dt>Özel not</dt><dd>${esc(note(id))}</dd>` : ''}</dl>
  <div class="df" style="justify-content:flex-start"><button class="btn s" data-act="edit-teacher" data-id="${esc(id)}">Düzenle</button><button class="btn s" data-act="new-slot" data-t="${esc(id)}" data-c="${esc((t.courses || [])[0] || '')}">+ Ders saati</button>${acc ? '' : `<button class="btn s v" data-act="new-account" data-r="teacher" data-id="${esc(id)}">Giriş hesabı aç</button>`}${x.rest ? `<button class="btn s p" data-act="pay-teacher" data-id="${esc(id)}" data-m="${m}" data-a="${x.rest}">Hakediş öde</button>` : ''}${waBtn(t.phone, `Merhaba ${firstName(t.name)} Hoca,`, 'WhatsApp')}</div>
  <h3>Haftalık program</h3>${byDay.map(([d, ls]) => `<div><b style="font-size:15px">${GUN[d]}</b>${ls.map(l => `<div class="mini"><span><b>${esc(l.time)}</b> · ${cdot(l.course)}${esc(l.course)} · ${esc(l.duration || 45)} dk${l.room ? ' · ' + esc(l.room) : ''}<br><span class="mut">${slotStudents(l).map(sname).map(esc).join(', ') || 'Öğrenci yok'}</span></span><button class="btn s" data-act="edit-slot" data-id="${esc(l.id)}">Düzenle</button></div>`).join('')}</div>`).join('') || '<p class="mut">Programda dersi yok.</p>'}
  <h3>Öğrencileri</h3><div>${sts.map(sid => { const cs = [...new Set(activeEnr(sid).filter(e => e.teacher_id === id).map(e => e.course).concat(x.slots.filter(l => slotStudents(l).includes(sid)).map(l => l.course)))]; return `<div class="mini"><span>${esc(sname(sid))}</span><span class="mut">${esc(cs.join(', '))}</span></div>`; }).join('') || '<p class="mut">Öğrencisi yok.</p>'}</div>`);
}
function slotInfo(id) {
  const l = byId('slots', id); if (!l) return;
  open(`${GUN[l.day]} ${l.time} · ${l.course}`, `<dl class="dl"><dt>Hoca</dt><dd>${esc(tname(l.teacher_id))}</dd><dt>Süre</dt><dd>${esc(l.duration)} dk</dd><dt>Derslik</dt><dd>${esc(l.room || '—')}</dd></dl><h3>Öğrenciler</h3>${slotStudents(l).map(sid => { const s = stu(sid); return `<div class="mini"><span>${esc(s.name)}${s.parent ? ' <span class="mut">(veli: ' + esc(s.parent) + ')</span>' : ''}</span>${waBtn(s.phone, `Merhaba ${s.parent || s.name},`, 'Yaz')}</div>`; }).join('') || '<p class="mut">Öğrenci yok.</p>'}`);
}
function accountForm(r, id) {
  const ent = r === 'student' ? stu(id) : tea(id);
  const name = r === 'student' ? (ent.parent || ent.name) : ent.name;
  open('Giriş hesabı aç', `<form id="f" data-kind="account" data-r="${r}" data-id="${esc(id)}" class="db" style="padding:0">
  <p style="margin:0">${r === 'student' ? `<b>${esc(ent.name)}</b> için bir giriş hesabı açılacak. Velisi giriş yapacaksa velinin adını ve telefonunu yazın.` : `<b>${esc(ent.name)}</b> için hoca hesabı açılacak.`}</p>
  <div class="two"><label>Hesap sahibinin adı<input name="name" required value="${esc(name)}"></label><label>Telefon (giriş için)<input name="phone" type="tel" required value="${esc(ent.phone)}"></label></div>
  <label>Geçici şifre<input name="password" required minlength="6" value="${genPw()}"><span class="help">Kişi girdikten sonra Profilim bölümünden değiştirebilir.</span></label>
  ${foot('', 'Hesabı aç')}</form>`);
}
function approveForm(pid) {
  const p = S.profiles.find(x => x.id === pid); if (!p) return;
  const sug = p.role === 'pending' ? suggest(p) : null;
  const r0 = p.role === 'pending' ? (p.requested_role === 'teacher' ? 'teacher' : 'student') : p.role;
  const sel = p.role === 'student' ? (p.student_ids || []) : (sug?.students || []);
  const tsel = p.teacher_id || sug?.teacher || '';
  open(p.role === 'pending' ? 'Hesabı onayla' : 'Hesabı düzenle', `<form id="f" data-kind="approve" data-id="${esc(pid)}" class="db" style="padding:0">
  <p style="margin:0"><b>${esc(p.name)}</b> · ${esc(p.phone)}</p>
  <label>Rol<select name="role" id="ap-role">${selOpts([['student', 'Öğrenci / veli'], ['teacher', 'Hoca'], ['admin', 'Yönetici'], ['rejected', 'Reddet / erişimi kapat']], r0)}</select></label>
  <fieldset id="ap-s"><legend>Hangi öğrenci(ler)? <span class="help">Veliyse birden fazla çocuk seçebilirsiniz</span></legend><input type="search" id="ap-q" placeholder="Ara" aria-label="Öğrenci ara"><div class="checks" id="ap-list">${actives().map(s => `<label data-n="${esc(s.name.toLocaleLowerCase('tr'))}"><input type="checkbox" name="student_ids" value="${esc(s.id)}"${sel.includes(s.id) ? ' checked' : ''}>${esc(s.name)}</label>`).join('') || '<p class="help">Önce öğrenciyi ekleyin.</p>'}</div></fieldset>
  <fieldset id="ap-t"><legend>Hangi hoca kaydı?</legend><select name="teacher_id">${'<option value="">— Seçin —</option>' + selOpts(teachersSorted().map(t => [t.id, t.name]), tsel)}${p.role === 'pending' ? '<option value="__new">+ Bu kişiyi yeni hoca olarak ekle</option>' : ''}</select></fieldset>
  ${foot('', p.role === 'pending' ? 'Onayla' : 'Kaydet')}</form>`);
  const upd = () => { const r = $('ap-role').value; $('ap-s').hidden = r !== 'student'; $('ap-t').hidden = !(r === 'teacher' || r === 'admin'); };
  $('ap-role').addEventListener('change', upd); upd();
  $('ap-q').addEventListener('input', e => { const q = e.target.value.toLocaleLowerCase('tr'); dlg.querySelectorAll('#ap-list label').forEach(l => l.hidden = q && !l.dataset.n.includes(q)); });
}

/* ================================================================ OLAYLAR */
function bindGlobal() {
  document.addEventListener('click', onClick);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('input', e => { const k = e.target.dataset?.st; if (k === 'q') { st.q = e.target.value; $('slist').innerHTML = studentList(); } });
  document.addEventListener('change', e => {
    const k = e.target.dataset?.st;
    if (k && k !== 'q') { st[k] = e.target.value; render(); return; }
    if (e.target.id === 'dpick' && e.target.value) { st.date = e.target.value; dayChanged(); }
  });
  $('dlg').addEventListener('close', () => render());
  document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && me && Date.now() - loadedAt > 60000 && !$('dlg')?.open) { try { await loadData(true); render(); } catch (_) {} } });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (me && h && h !== st.tab && TABS[me.role].some(t => t[0] === h)) { st.tab = h; st.more = ''; render(); } });
}
async function dayChanged() { if (st.date < attFrom) await guard(() => ensureAtt(addD(st.date, -7))); render(); }
async function setAtt(slId, ds, sid, v, noteTxt) {
  if (!v) { await api.removeAtt(slId, ds, sid); const a = attOf(slId, ds, sid); if (a) dropRow('attendance', a.id); return; }
  const r = await api.upsert('attendance', { slot_id: slId, student_id: sid, date: ds, status: v, note: noteTxt || '' }, 'slot_id,date,student_id');
  setRow('attendance', r);
}
async function onClick(e) {
  const tb = e.target.closest('[data-tab]'); if (tb) { st.tab = tb.dataset.tab; st.more = ''; closeDlg(); render(); scrollTo({ top: 0 }); return; }
  const sg = e.target.closest('[data-seg]'); if (sg) { st[sg.dataset.seg] = sg.dataset.v; render(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  switch (a) {
    case 'close': closeDlg(); break;
    case 'reload': await guard(async () => { await loadData(); render(); }, 'Güncellendi'); break;
    case 'nextq': st.qoff++; render(); break;
    case 'more': st.more = b.dataset.v; if (st.tab !== 'daha') st.tab = 'daha'; closeDlg(); render(); scrollTo({ top: 0 }); break;
    case 'child': st.child = id; render(); break;
    case 'dshift': st.date = addD(st.date, +b.dataset.n); dayChanged(); break;
    case 'wshift': st.wdate = addD(st.wdate, +b.dataset.n); if (sheetDates()[0] < attFrom) await guard(() => ensureAtt(sheetDates()[0])); render(); break;
    case 'logout': await api.signOut(); me = null; S = EMPTY(); st.tab = ''; st.more = ''; st.child = ''; history.replaceState(null, '', location.pathname); showLogin(); break;
    case 'demo-reset': api.reset(); me = null; st.tab = ''; st.more = ''; st.child = ''; history.replaceState(null, '', location.pathname); showLogin(); toast('Deneme verileri sıfırlandı'); break;
    case 'copy': try { await navigator.clipboard.writeText(b.dataset.v); toast('Kopyalandı'); } catch (_) { toast('Kopyalanamadı; elle seçip kopyalayın'); } break;
    case 'new-student': studentForm(); break;
    case 'edit-student': studentForm(id); break;
    case 'sdetail': studentDetail(id); break;
    case 'tdetail': teacherDetail(id); break;
    case 'slotinfo': slotInfo(id); break;
    case 'new-enroll': enrollForm(null, id); break;
    case 'edit-enroll': enrollForm(id); break;
    case 'new-teacher': teacherForm(); break;
    case 'edit-teacher': teacherForm(id); break;
    case 'new-slot': slotForm(null, { course: b.dataset.c || '', teacher_id: b.dataset.t || '', student_ids: b.dataset.s ? [b.dataset.s] : [] }); break;
    case 'edit-slot': slotForm(id); break;
    case 'new-pay': payForm(id, b.dataset.m); break;
    case 'new-exp': expForm(null, b.dataset.k); break;
    case 'edit-exp': expForm(id); break;
    case 'pay-teacher': expForm(null, 'ic', { category: 'Hoca ücreti / maaş', teacher_id: id, period: b.dataset.m, amount: b.dataset.a, description: tname(id) + ' ' + mname(b.dataset.m) + ' hakedişi' }); break;
    case 'new-account': accountForm(b.dataset.r, id); break;
    case 'approve': approveForm(id); break;
    case 'reject': if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Emin misiniz?'; break; } await guard(async () => { await api.rpc('set_profile', { p_id: id, p_role: 'rejected', p_student_ids: [], p_teacher_id: null }); Object.assign(S.profiles.find(p => p.id === id), { role: 'rejected' }); render(); }, 'Reddedildi'); break;
    case 'pwreset': { const p = S.profiles.find(x => x.id === id); const pw = genPw(); open('Şifre sıfırla', `<form id="f" data-kind="pwreset" data-id="${esc(id)}" class="db" style="padding:0"><p style="margin:0"><b>${esc(p.name)}</b> (${esc(p.phone)}) için yeni şifre:</p><label>Yeni şifre<input name="password" required minlength="6" value="${pw}"></label>${foot('', 'Şifreyi değiştir')}</form>`); break; }
    case 'new-ann': open('Yeni duyuru', `<form id="f" data-kind="ann" class="db" style="padding:0"><label>Başlık<input name="title" required maxlength="80"></label><label>Metin<textarea name="body" maxlength="1500"></textarea></label><label>Kime<select name="audience">${selOpts([['herkes', 'Herkes'], ['ogrenci', 'Öğrenci ve veliler'], ['hoca', 'Hocalar']], 'herkes')}</select></label><label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" name="push" checked style="width:20px;height:20px;min-height:0"> Telefonlarına bildirim de gönder</label>${foot('', 'Yayınla')}</form>`); break;
    case 'fb-reply': { const f = byId('feedback', id); open('Yanıtla', `<form id="f" data-kind="fbreply" data-id="${esc(id)}" class="db" style="padding:0"><p style="margin:0;white-space:pre-wrap" class="copy">${esc(f.message)}</p><label>Yanıtınız (gönderen görür)<textarea name="reply">${esc(f.reply)}</textarea></label><label>Durum<select name="status">${selOpts([['okundu', 'Okundu'], ['cozuldu', 'Çözüldü'], ['yeni', 'Yeni']], f.status === 'yeni' ? 'okundu' : f.status)}</select></label>${foot('', 'Kaydet')}</form>`); if (f.status === 'yeni') { api.update('feedback', id, { status: 'okundu' }).then(r => r && setRow('feedback', r)).catch(() => {}); } break; }
    case 'ask-del-student': { const s = stu(id); open('Öğrenci silinsin mi?', `<p><b>${esc(s.name)}</b>, program kayıtları ve yoklama geçmişiyle birlikte silinecek. Ödeme kayıtları raporlarda kalır.</p><p class="mut">Öğrenci sadece ayrıldıysa, silmek yerine durumunu <b>Pasif</b> yapın; geçmişi korunur.</p><div class="df"><button class="btn" data-act="edit-student" data-id="${esc(id)}">Vazgeç</button><button class="btn p" style="background:var(--bad);border-color:var(--bad)" data-act="del-student" data-id="${esc(id)}">Evet, sil</button></div>`); break; }
    case 'del-student': closeDlg(); await guard(async () => { for (const l of S.slots.filter(l => (l.student_ids || []).includes(id))) { const r = await api.update('slots', l.id, { student_ids: l.student_ids.filter(x => x !== id) }); setRow('slots', r); } await api.remove('students', id); dropRow('students', id); S.enrollments = S.enrollments.filter(e => e.student_id !== id); S.attendance = S.attendance.filter(x => x.student_id !== id); indexAtt(); render(); }, 'Öğrenci silindi'); break;
    case 'del': {
      if (!b.dataset.sure) { b.dataset.sure = 1; const t0 = b.textContent; b.textContent = 'Emin misiniz?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t0; } }, 3000); break; }
      const t = b.dataset.t; if (!['payments', 'feedback', 'announcements'].includes(t)) closeDlg();
      await guard(async () => { await api.remove(t, id); dropRow(t, id); if (t === 'teachers') { S.teacher_pay = S.teacher_pay.filter(p => p.teacher_id !== id); } render(); if (b.dataset.back) studentDetail(b.dataset.back); }, 'Silindi'); break;
    }
    case 'att': { const v = b.dataset.v, cur = attOf(b.dataset.l, st.date, b.dataset.u)?.status; await guard(() => setAtt(b.dataset.l, st.date, b.dataset.u, cur === v ? '' : v)); render(); break; }
    case 'all-in': { const l = byId('slots', id); await guard(async () => { for (const sid of slotStudents(l)) if (!attOf(id, st.date, sid)) await setAtt(id, st.date, sid, 'geldi'); }, 'Yoklama alındı'); render(); break; }
    case 'cyc': { const O = ['', 'geldi', 'gelmedi', 'izinli'], cur = attOf(b.dataset.l, b.dataset.d, b.dataset.u)?.status || ''; await guard(() => setAtt(b.dataset.l, b.dataset.d, b.dataset.u, O[(O.indexOf(cur) + 1) % 4])); render(); break; }
    case 'izin': { const l = byId('slots', b.dataset.l); open('Derse katılamayacağım', `<form id="f" data-kind="izin" data-l="${esc(b.dataset.l)}" data-d="${b.dataset.d}" data-u="${esc(b.dataset.u)}" class="db" style="padding:0"><p style="margin:0"><b>${esc(trdl(b.dataset.d))}</b> · ${esc(l.time)} ${esc(l.course)} (${esc(sname(b.dataset.u))})</p><label>Nedeni <span class="help">(isteğe bağlı, hocanız görür)</span><input name="note" maxlength="140" placeholder="ör. Hastayım, okul gezisi"></label>${foot('', 'Hocama bildir')}</form>`); break; }
    case 'izin-geri': await guard(async () => { await setAtt(b.dataset.l, b.dataset.d, b.dataset.u, ''); render(); }, 'Bildirim geri alındı'); break;
    case 'push-on': await guard(enablePush, 'Bildirimler açıldı 🔔'); render(); break;
    case 'push-test': await guard(async () => { const r = await api.fn('test'); toast(r?.demo ? 'Deneme modunda bildirim gönderilmez' : r?.vapid === false ? 'Sunucuda VAPID_PRIVATE_JWK ayarlı değil (kılavuz Adım 5)' : r?.sent ? 'Test bildirimi gönderildi' : 'Bu hesapta bildirimi açık cihaz yok', 4000); }); break;
    case 'csv-students': csv('ogrenci-kayit-listesi.csv', [['Sıra', 'Ad soyad', 'Veli', 'Telefon', 'Doğum tarihi', 'Kayıt tarihi', 'Programlar', 'Hocalar', 'Aylık toplam', 'Borç', 'Durum'], ...filteredStudents().map((s, i) => { const en = activeEnr(s.id); return [i + 1, s.name, s.parent, s.phone, s.birth ? trd(s.birth) : '', trd(s.start_date), en.map(e => e.course).join(', '), en.map(e => tname(e.teacher_id)).join(', '), en.reduce((a, e) => a + (+e.fee || 0), 0), debt(s.id), s.active === false ? 'Pasif' : 'Aktif']; })]); break;
    case 'csv-att': { const dates = sheetDates(), mine = !!b.dataset.mine, { rows, used } = sheetData(dates, mine), cols = st.yv === 'hafta' ? dates : dates.filter(d => used.has(d)), L = { geldi: '+', gelmedi: 'X', izinli: 'İ' };
      csv('yoklama-' + (st.yv === 'hafta' ? dates[0] : st.ymonth) + '.csv', [['Öğrenci', 'Program', ...cols.map(trd), 'Geldi', 'Gelmedi', 'İzinli'], ...rows.map(r => { const c = { geldi: 0, gelmedi: 0, izinli: 0 }; const cells = cols.map(d => (r.cells[d] || []).map(l => { const s = attOf(l, d, r.sid)?.status; if (s) c[s]++; return L[s] || ''; }).join(' ')); return [sname(r.sid), r.course, ...cells, c.geldi, c.gelmedi, c.izinli]; })]); break; }
    case 'csv-pay': { const m = st.pmonth; csv('odemeler-' + m + '.csv', [['Öğrenci', 'Programlar', 'Tahakkuk', 'Ödenen', 'Kalan'], ...S.students.map(s => ({ s, due: dueFor(s.id, m), p: paidFor(s.id, m) })).filter(r => r.due || r.p).map(r => [r.s.name, enrOf(r.s.id).filter(e => isOn(e, m)).map(e => e.course + ' (' + tname(e.teacher_id) + ')').join(', '), r.due, r.p, Math.max(0, r.due - r.p)]), [], ['Ödeme tarihi', 'Öğrenci', 'Program', 'Hoca', 'Tutar', 'Yöntem', 'Not'], ...S.payments.filter(p => p.period === m).map(p => [trd(p.date), p.student_name || sname(p.student_id), p.course, p.teacher_id ? tname(p.teacher_id) : '', p.amount, p.method, p.note])]); break; }
    case 'csv-exp': { const m = st.gmonth; csv('gelir-gider-' + m + '.csv', [['Tarih', 'Tür', 'Kalem', 'Hoca', 'Açıklama', 'Yöntem', 'Tutar'], ...S.payments.filter(p => p.date.startsWith(m)).map(p => [trd(p.date), 'Öğrenci ödemesi', p.student_name || sname(p.student_id), p.teacher_id ? tname(p.teacher_id) : '', (p.course || '') + ' ' + mname(p.period), p.method, p.amount]), ...S.expenses.filter(x => x.date.startsWith(m)).sort((a, b) => cmp(a.date, b.date)).map(x => [trd(x.date), KIND[x.kind], x.category, x.teacher_id ? tname(x.teacher_id) : '', x.description, x.method, x.kind === 'gelir' ? x.amount : -x.amount])]); break; }
    case 'csv-table': csv('aylik-gelir-gider-' + st.year + '.csv', [['Ay', 'Öğrenci geliri', 'Diğer gelir', 'Kurum içi gider', 'Kurum dışı gider', 'Toplam gider', 'Net'], ...yearRows(st.year).map(r => [AY[+r.m.slice(5) - 1], r.ps, r.og, r.ic, r.dis, r.out, r.net])]); break;
    case 'csv-stmt': csv('hesap-dokumu-' + sname(id).replace(/\s+/g, '-') + '.csv', [['Ay', 'Tahakkuk', 'Ödenen', 'Bakiye'], ...statement(id).map(r => [mname(r.m), r.due, r.pd, r.bal]), [], ['Ödeme tarihi', 'Dönem', 'Program', 'Tutar', 'Yöntem', 'Not'], ...S.payments.filter(p => p.student_id === id).sort((a, b) => cmp(a.date, b.date)).map(p => [trd(p.date), mname(p.period), p.course, p.amount, p.method, p.note])]); break;
  }
}
async function onSubmit(e) {
  const f = e.target; if (!['f', 'f2'].includes(f.id)) return; e.preventDefault();
  const fd = new FormData(f), v = Object.fromEntries(fd), kind = f.dataset.kind, id = f.dataset.id;
  const btn = f.querySelector('button.p'); if (btn) btn.disabled = true;
  const done = (msg) => { if (msg) toast(msg); };
  try {
    if (kind === 'student') {
      const o = { name: v.name.trim(), parent: v.parent.trim(), phone: v.phone.trim(), birth: v.birth || null, start_date: v.start_date || today() };
      if (id) o.active = v.active === '1';
      const was = id && stu(id)?.active !== false;
      const r = id ? await api.update('students', id, o) : await api.insert('students', { ...o, active: true }); setRow('students', r);
      const sid = r.id;
      if (id && was && o.active === false) for (const en of activeEnr(sid)) setRow('enrollments', await api.update('enrollments', en.id, { end_date: today() }));
      if ((v.note || '') !== note(sid)) setRow('private_notes', await api.upsert('private_notes', { id: sid, note: v.note || '' }));
      const course = !id && ctValue(v);
      if (course) setRow('enrollments', await api.insert('enrollments', { student_id: sid, course, teacher_id: tidValue(v), fee: +v.fee || 0, start_date: o.start_date }));
      done('Öğrenci kaydedildi'); render(); studentDetail(sid);
      if (course) toast('Kaydedildi. Haftalık ders saatini “+ Ders saati” ile ekleyin.', 4000);
    } else if (kind === 'enroll') {
      const sid = f.dataset.sid, course = ctValue(v);
      const o = { student_id: sid, course, teacher_id: tidValue(v), fee: +v.fee || 0, start_date: v.start_date || today() };
      if (id) o.end_date = v.end_date || null;
      setRow('enrollments', id ? await api.update('enrollments', id, o) : await api.insert('enrollments', o));
      done('Program kaydı kaydedildi'); render();
      if (!id && v.addslot) { const ex = S.slots.find(l => l.course === course && l.teacher_id === o.teacher_id && CG[course] && ['Darbuka grup', 'Koro yetişkin', 'Koro çocuk', 'Dans', 'Oryantal', 'Bale', 'Yaratıcı drama', 'Resim', 'Robotik', 'İngilizce'].includes(course));
        if (ex) { const r = await api.update('slots', ex.id, { student_ids: [...new Set([...(ex.student_ids || []), sid])] }); setRow('slots', r); toast(`${GUN[ex.day]} ${ex.time} ${course} grubuna eklendi`, 4000); studentDetail(sid); }
        else slotForm(null, { course, teacher_id: o.teacher_id || '', student_ids: [sid] });
      } else studentDetail(sid);
    } else if (kind === 'teacher') {
      const o = { name: v.name.trim(), phone: v.phone.trim(), courses: fd.getAll('courses') }; if (id) o.active = v.active === '1';
      const r = id ? await api.update('teachers', id, o) : await api.insert('teachers', { ...o, active: true }); setRow('teachers', r);
      setRow('teacher_pay', await api.upsert('teacher_pay', { teacher_id: r.id, pay_type: v.pay_type, pay_rate: +v.pay_rate || 0 }, 'teacher_id'));
      if ((v.note || '') !== note(r.id)) setRow('private_notes', await api.upsert('private_notes', { id: r.id, note: v.note || '' }));
      done('Hoca kaydedildi'); render(); teacherDetail(r.id);
    } else if (kind === 'slot') {
      const course = ctValue(v);
      const o = { course, teacher_id: tidValue(v), day: +v.day, time: v.time, duration: +v.duration, room: v.room.trim(), student_ids: fd.getAll('student_ids') };
      const clash = S.slots.find(l => l.id !== id && +l.day === o.day && l.time === o.time && ((o.room && l.room === o.room) || (o.teacher_id && l.teacher_id === o.teacher_id)));
      setRow('slots', id ? await api.update('slots', id, o) : await api.insert('slots', o));
      closeDlg(); toast(clash ? `Kaydedildi — dikkat: aynı saatte ${clash.course} dersiyle çakışıyor` : 'Ders saati kaydedildi', 4000);
    } else if (kind === 'pay') {
      const sid = v.student_id, rows = [];
      for (const [k, val] of Object.entries(v)) if (k.startsWith('amt_') && +val > 0) rows.push({ student_id: sid, enrollment_id: k === 'amt_genel' ? null : k.slice(4), amount: +val, period: v.period, date: v.date, method: v.method, note: v.note.trim() });
      if (!rows.length) throw new Error('En az bir tutar yazın');
      for (const r of rows) setRow('payments', await api.insert('payments', r));
      closeDlg(); toast(money(rows.reduce((a, r) => a + r.amount, 0)) + ' ödeme kaydedildi');
    } else if (kind === 'exp') {
      const o = { kind: v.kind, category: v.category.trim(), amount: +v.amount, date: v.date, method: v.method, description: v.description.trim(), teacher_id: v.teacher_id || null, period: v.period || null };
      setRow('expenses', id ? await api.update('expenses', id, o) : await api.insert('expenses', o)); closeDlg(); toast('Kaydedildi');
    } else if (kind === 'account') {
      const r = f.dataset.r, ent = r === 'student' ? stu(id) : tea(id), phone = api.normPhone(v.phone);
      if (phone.length < 10) throw new Error('Geçerli bir telefon yazın');
      const res = await api.fn('hesap', { email: api.emailFor(v.phone), phone, password: v.password, name: v.name.trim(), role: r, student_ids: r === 'student' ? [id] : [], teacher_id: r === 'teacher' ? id : null });
      await loadData(true);
      open('Hesap açıldı ✅', `<p style="margin:0"><b>${esc(v.name)}</b> artık giriş yapabilir.</p><dl class="dl"><dt>Adres</dt><dd class="copy">${esc(appUrl())}</dd><dt>Telefon</dt><dd>${esc(v.phone)}</dd><dt>Şifre</dt><dd class="copy">${esc(v.password)}</dd></dl><div class="df">${waBtn(v.phone, msgAccount(v.name, v.phone, v.password), 'Bilgileri WhatsApp’tan gönder')}<button class="btn" data-act="copy" data-v="${esc(msgAccount(v.name, v.phone, v.password))}">Mesajı kopyala</button></div>`);
      void res; void ent;
    } else if (kind === 'approve') {
      let role = v.role, tid = v.teacher_id || null, sids = fd.getAll('student_ids');
      const p = S.profiles.find(x => x.id === id);
      if (role === 'student' && !sids.length) throw new Error('En az bir öğrenci seçin');
      if (tid === '__new') { const t = await api.insert('teachers', { name: p.name, phone: p.phone, courses: [], active: true }); setRow('teachers', t); tid = t.id; }
      if (role === 'teacher' && !tid) throw new Error('Hoca kaydını seçin');
      await api.rpc('set_profile', { p_id: id, p_role: role, p_student_ids: role === 'student' ? sids : [], p_teacher_id: (role === 'teacher' || role === 'admin') ? tid : null });
      Object.assign(p, { role, student_ids: role === 'student' ? sids : [], teacher_id: (role === 'teacher' || role === 'admin') ? tid : null });
      if (id === me.id) me = { ...p };
      closeDlg(); toast(role === 'rejected' ? 'Erişim kapatıldı' : 'Hesap onaylandı');
      if (role !== 'rejected' && p.phone) setTimeout(() => open('Kişiye haber verin', `<p style="margin:0"><b>${esc(p.name)}</b> onaylandı. Uygulamayı yeniden açtığında bilgilerini görecek.</p><div class="df">${waBtn(p.phone, `Merhaba ${p.name}, ${SET().center_name} uygulamasındaki hesabınız onaylandı. ${appUrl()} adresinden giriş yapabilirsiniz.`, 'WhatsApp’tan haber ver')}</div>`), 50);
    } else if (kind === 'pwreset') {
      await api.fn('sifre', { user_id: id, password: v.password }); const p = S.profiles.find(x => x.id === id);
      open('Şifre değişti ✅', `<p style="margin:0">Yeni şifre: <b class="copy">${esc(v.password)}</b></p><div class="df">${waBtn(p.phone, `Merhaba ${p.name}, ${SET().center_name} uygulaması yeni şifreniz: ${v.password}\nAdres: ${appUrl()}`, 'WhatsApp’tan gönder')}</div>`);
    } else if (kind === 'ann') {
      const r = await api.insert('announcements', { title: v.title.trim(), body: v.body.trim(), audience: v.audience }); setRow('announcements', r); closeDlg(); toast('Duyuru yayınlandı');
      if (v.push) api.fn('duyuru', { title: r.title, body: r.body, audience: r.audience }).then(x => x?.sent && toast(x.sent + ' cihaza bildirim gitti')).catch(() => {});
    } else if (kind === 'fb') {
      const r = await api.insert('feedback', { user_id: me.id, name: me.name, role: me.role, kind: v.kind, message: v.message.trim(), status: 'yeni', reply: '' }); setRow('feedback', r); f.reset(); render(); toast('Mesajınız yönetime iletildi. Teşekkürler!');
    } else if (kind === 'fbreply') {
      setRow('feedback', await api.update('feedback', id, { reply: v.reply.trim(), status: v.status, replied_at: new Date().toISOString() })); closeDlg(); toast('Kaydedildi');
    } else if (kind === 'settings') {
      setRow('settings', await api.update('settings', 1, { center_name: v.center_name.trim(), payment_day: Math.min(28, Math.max(1, +v.payment_day || 5)), whatsapp: v.whatsapp.trim(), iban: v.iban.trim(), address: v.address.trim(), updated_at: new Date().toISOString() })); render(); toast('Ayarlar kaydedildi');
    } else if (kind === 'profile') {
      await api.rpc('update_my_profile', { p_name: v.name.trim(), p_phone: me.phone }); me.name = v.name.trim(); render(); toast('Kaydedildi');
    } else if (kind === 'password') {
      if (v.pw !== v.pw2) throw new Error('Şifreler aynı değil'); await api.changePassword(v.pw); f.reset(); toast('Şifreniz değiştirildi');
    } else if (kind === 'izin') {
      const { l, d, u } = f.dataset;
      await setAtt(l, d, u, 'izinli', v.note.trim()); closeDlg(); render();
      toast('Hocanıza bildirildi. Teşekkürler!');
      api.fn('izin', { slot_id: l, date: d, student_id: u }).catch(() => {});
    }
  } catch (er) { toast(window.KO_DATA.trErr(er), 4500); console.error(er); }
  finally { if (btn && btn.isConnected) btn.disabled = false; }
}

/* ================================================================ bildirim */
function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function enablePush() {
  if (api.demo) throw new Error('Deneme modunda bildirim yok');
  if (isIOS() && !isStandalone()) throw new Error('iPhone’da önce uygulamayı ana ekrana ekleyin, sonra oradan açın');
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('Bu tarayıcı bildirimleri desteklemiyor');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Bildirim izni verilmedi');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(CFG.VAPID_PUBLIC) });
  await api.savePush(sub);
}

window.KO_APP = { st, get S() { return S; }, get me() { return me; }, render };
boot();
})();
