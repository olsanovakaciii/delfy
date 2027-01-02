// Studijní portál – logika. Stav P se ukládá do localStorage 'studium' a do Supabase (tabulka studium).
// Do P.sum se zapisuje souhrn (zkoušky, dnešní plán, plán na 3 týdny, série), který čte plánovač.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [a, b, c] = s.slice(0, 10).split('-').map(Number); return new Date(a, b - 1, c); };
const addD = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const T = () => ymd(new Date());
const uid = () => Math.random().toString(36).slice(2, 9);
const dny = n => n === 1 ? 'den' : n >= 2 && n <= 4 ? 'dny' : 'dní';
const ukol = n => n === 1 ? 'úkol' : n >= 2 && n <= 4 ? 'úkoly' : 'úkolů';
const fmtD = s => parse(s).toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
const hm = d => d.getHours() + ':' + pad(d.getMinutes());
const pick = a => a[Math.floor(Math.random() * a.length)];
const g = (f, m, n) => Prefs.g(f, m, n);
const say = l => Prefs.sayBtn(l);

/* ---------- stav ---------- */
const FRESH = () => ({ done: {}, exam: {}, own: [], cards: {}, checks: {}, open: {}, passed: {}, me: null, set: {}, stamps: {}, badges: {}, quotes: [], stat: {}, en: {}, low: {}, park: [], next: null, ms: {}, dayDone: {}, round: {}, rev: {}, les: {}, words: {}, ana: {} });
let P = FRESH();
try { const l = localStorage.getItem('studium'); if (l) P = Object.assign(P, JSON.parse(l)); } catch (e) {}
Prefs.use(() => P);
const SET = () => Object.assign({}, Prefs.DEF, P.set || {});
const ST = () => P.stat || (P.stat = {});
const inc = (k, n = 1) => { ST()[k] = (ST()[k] || 0) + n; };
/* ---------- počítadlo času učení ----------
   P.mn[datum] = naměřené sekundy, P.mn0[datum] = odhad v minutách podle hotových úkolů z doby před měřením, P.mnOd = odkdy se měří.
   Počítá se: běžící časovač (i se zhasnutou obrazovkou, nejvýš 3 min přes čas), hrající video nebo předčítání, jinak jen když je Studium vidět a v posledních 4 minutách se něco dělo. */
const ZK = ['2026-12-20', '2027-02-14'];
let UM = (() => { try { return JSON.parse(localStorage.getItem('studium-min')) || {}; } catch (e) { return {}; } })(), umL = Date.now(), umA = 0, umF = Date.now();
['pointerdown', 'keydown', 'scroll', 'input'].forEach(e => addEventListener(e, () => { umA = Date.now(); }, { passive: true, capture: true }));
const umUloz = () => { try { localStorage.setItem('studium-min', JSON.stringify(UM)); } catch (e) {} };
const umVidet = () => { if (document.hidden) return false; try { return parent === window || /^#studium/.test(parent.location.hash); } catch (e) { return true; } };
function umTik() {
  const now = Date.now(), od = umL; umL = now; let ms = 0;
  if (TM && TM.kind === 'pause' && !TM.paused) return;
  if (TM && !TM.paused && od < TM.end + 180e3) ms = Math.min(now, TM.end + 180e3) - od;
  else if (now - od < 90e3 && ([...document.querySelectorAll('video')].some(v => !v.paused && !v.ended) || umVidet() && (now - umA < 240e3 || window.speechSynthesis && speechSynthesis.speaking))) ms = now - od;
  if (ms > 0) { const d = T(); UM[d] = (UM[d] || 0) + ms / 1000; }
  const b = Object.values(UM).reduce((a, x) => a + x, 0);
  if (now - umF > 300e3 && b >= 60) save(); else if (ms > 0 && Math.floor(now / 10e3) !== Math.floor(od / 10e3)) umUloz();
  const el = $('umK'); if (el && Math.floor(now / 20e3) !== Math.floor(od / 20e3)) el.innerHTML = umCisla();
}
function umSlij() { umF = Date.now(); const M = P.mn || (P.mn = {}); umSeed(); for (const d in UM) M[d] = Math.round((M[d] || 0) + UM[d]); UM = {}; umUloz(); }
/* majitelka (2. 1. 2027): od 28. 12. do 1. 1. to bylo aspoň 3,5 hodiny, odhad z úkolů byl nízko → jednorázová oprava */
function umOprav() {
  if (P.nov || P.mnF || !P.mn0) return; const D = Object.keys(P.mn0).filter(d => d >= '2026-12-28' && d <= '2027-01-01'), n = D.reduce((a, d) => a + P.mn0[d], 0);
  if (!n) return; P.mnF = 1; if (n < 210) D.forEach(d => { P.mn0[d] = P.mn0[d] * 210 / n; });
}
function umSeed() { umSeed0(); umOprav(); if (!P.nov && !P.mnB) P.mnB = { rp: 190, mudn: 739 }; }
function umSeed0() {
  if (P.mnOd) return; P.mnOd = T(); P.mn0 = {}; const I = {};
  for (const k in P.done || {}) { const i = k.indexOf(':'), s = subj(k.slice(0, i)), d = String(P.done[k]).slice(0, 10); if (!s || !/^\d{4}-/.test(d)) continue; const it = (I[s.id] || (I[s.id] = items(s)))[k.slice(i + 1)]; if (it) P.mn0[d] = (P.mn0[d] || 0) + (it.min || 10); }
}
const umDen = d => ((P.mn || {})[d] || 0) / 60 + ((P.mn0 || {})[d] || 0) + (UM[d] || 0) / 60;
function umSum(a, b) { let n = 0; new Set([...Object.keys(P.mn || {}), ...Object.keys(P.mn0 || {}), ...Object.keys(UM)]).forEach(d => { if (d >= a && d <= b) n += umDen(d); }); return Math.round(n); }
/* P.mnB[předmět] = minuty z doby před měřením, zadává se ručně (Doplnit čas); počítá se jen do celého zkouškového */
const umB = () => Object.values(P.mnB || {}).reduce((a, m) => a + m, 0);
function umCisla() {
  const t = T(), po = addD(t, -((parse(t).getDay() + 6) % 7)), zk = t >= ZK[0] && t <= ZK[1];
  return [['Dnes', umSum(t, t)], ['Tento týden', umSum(po, t)], [zk ? 'Celé zkouškové' : 'Celkem', (zk ? umSum(...ZK) : umSum('0', '9')) + umB()]].map(([n, m]) => `<div><dt>${n}</dt><dd>${hodin(m)}</dd></div>`).join('');
}
function umKarta() { umSeed(); const od = Object.keys(P.mn0 || {}).length;
  return `<section class="card umc"><h2>${g('Kolik už ses učila', 'Kolik už ses učil', 'Čas učení')}</h2><dl id="umK">${umCisla()}</dl>${od ? `<p class="mute">Čas před ${parse(P.mnOd).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })} je odhad podle hotových úkolů, dál se měří sám.</p>` : ''}<button type="button" class="alink" id="umD">Doplnit čas</button></section>`; }
function umDoplnit() {
  const L = subjects().filter(s => s.built || (P.mnB || {})[s.id]), h = m => m ? String(Math.round(m / 6) / 10).replace('.', ',') : '', num = v => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0);
  modal(`<h2>Doplnit čas</h2><p>Napiš, kolik hodin to bylo <b>dřív, než se to začalo měřit</b>. Stačí od oka, třeba 6 nebo 2,5.</p>
   <form id="umF" class="umf">${L.map(s => `<label><span>${tagS(s)}</span><input class="f" inputmode="decimal" data-umb="${s.id}" value="${h((P.mnB || {})[s.id])}" placeholder="0" aria-label="${esc(nick(s))}, hodin"> h</label>`).join('')}
   <label class="umx"><span>Přidat k dnešku</span><input class="f" inputmode="numeric" id="umN" placeholder="0" aria-label="Přidat k dnešku, minut"> min</label>
   <div class="row"><button class="abtn">Uložit</button></div></form>`, () => {
    $('umF').onsubmit = e => { e.preventDefault(); const B = { ...(P.mnB || {}) };
      $('umF').querySelectorAll('[data-umb]').forEach(i => { const id = i.dataset.umb; if (i.value === i.defaultValue) return; const m = Math.round(num(i.value) * 60); if (m) B[id] = m; else delete B[id]; });
      P.mnB = B; const n = Math.round(num($('umN').value)); if (n) { P.mn = P.mn || {}; P.mn[T()] = (P.mn[T()] || 0) + n * 60; }
      save(); closeModal(); rerender(); toast('Připsáno.'); }; });
}
document.addEventListener('visibilitychange', () => { umTik(); if (document.hidden && Object.values(UM).reduce((a, x) => a + x, 0) >= 60) save(); });
function save() {
  umSlij();
  P.sum = summary();
  Cloud.save();
  try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {}
}

/* ---------- předměty ---------- */
const BUILT = [window.SUBJ_TP, window.SUBJ_UDS, window.SUBJ_UVP, window.SUBJ_OSP, window.SUBJ_LE, window.SUBJ_RP, window.SUBJ_MUDN].filter(Boolean);
const COL = { rp: 'var(--rp)', mudn: 'var(--mudn)', tp: 'var(--tp)', uvp: 'var(--uvp)', osp: 'var(--osp)', le: 'var(--le)', uds: 'var(--uds)' };
/* P.vyb = {id: 1} vybrané předměty (chybí = všechny), P.nov = účet založený přes uvítání (bez výchozích termínů), P.bez = {v, p} bez videí / bez papíru */
const vyber = () => P.vyb || (P.me || Object.keys(P.done || {}).length ? null : {});
function subjects() {
  const V = vyber(), B = P.bez || {}, L = BUILT.filter(s => !V || V[s.id]).map(s => ({ ...s, exam: P.exam[s.id] || (P.nov ? undefined : s.exam), kratce: s.kratce && !B.p, built: !!(s.chapters && s.chapters.length),
    ...(P.nov ? { room: '', od: undefined, vaha: undefined, wait: undefined, note: s.id === 'uds' ? s.note : undefined, links: (s.links || []).filter(l => !/claude\.ai/.test(l.u)) } : {}) }));
  /* nový člověk: termíny si zadává sám; když jsou zkoušky blízko u sebe, další předmět začne až po té předchozí */
  if (P.nov) { const t = T(), E = L.filter(s => s.exam && s.exam.slice(0, 10) >= t && !(P.passed || {})[s.id]).sort((a, b) => a.exam.localeCompare(b.exam));
    E.forEach((s, i) => { const p = E[i - 1]; if (p && between(t, p.exam) <= 10 && between(p.exam, s.exam) >= 5) s.od = addD(p.exam, 1); }); }
  /* majitelka (1. 1. 2027): do zkoušky z teorky jen teorka, dějiny až den po ní */
  else { const tp = L.find(s => s.id === 'tp'), mu = L.find(s => s.id === 'mudn'); if (tp && mu && tp.exam && mu.exam && !(P.passed || {}).tp && tp.exam.slice(0, 10) >= T() && between(tp.exam, mu.exam) > 1) mu.od = addD(tp.exam.slice(0, 10), 1); }
  return [...L,
          ...P.own.map(o => ({ ...o, chapters: [], built: false }))];
}
const subj = id => subjects().find(s => s.id === id);
const col = s => COL[s.id] || 'var(--own)';
/* štítek předmětu: barva + krátké jméno, aby bylo v plánu hned vidět, co kam patří */
const NICK = { tp: 'Teorka', uvp: 'Veřejko', osp: 'Soukromko', uds: 'Úvod', le: 'Legal English', rp: 'Říman', mudn: 'Dějiny' };
const nick = s => NICK[s.id] || s.short || s.name;
const tagS = s => `<span class="stg" style="--c:${col(s)}">${esc(nick(s))}</span>`;
const isOwn = s => P.own.some(o => o.id === s.id);
const passed = s => (P.passed || (P.passed = {}))[s.id];
const rank = s => passed(s) ? 2 : s.exam && between(T(), s.exam) < 0 ? 1 : 0;
const sorted = () => [...subjects()].sort((a, b) => rank(a) - rank(b) || (a.exam || '9').localeCompare(b.exam || '9'));
/* plán jen pro předměty s nahraným materiálem: u výtahů podle sylabu (ai) čekáme na podklady;
   příprava na další termín (P.round) dělá plán vždycky, protože si o něj řekla */
const round = s => (P.round || (P.round = {}))[s.id];
const planned = s => s.built && s.chapters.some(c => c.items.length) && (!s.ai || !!round(s));
function items(s) {
  const m = {};
  (s.chapters || []).forEach(c => c.items.forEach(i => m[i.id] = { ...i, ch: c }));
  const B = P.bez || {};
  if (B.p && s.id === 'uvp') Object.values(m).forEach(i => { if (/^u\d+$/.test(i.id)) i.min = 15 + (i.pis ? 7 : 0); }); // bez papíru je v lekci celý text
  Object.entries(s.extra || {}).forEach(([k, v]) => { if (B.v && v.k === 'v' || B.p && v.k === 'pp') return; m[k] = { id: k, ...v };
    if (B.p && v.k === 'v') m[k].steps = v.steps.filter(x => !/^Vezmi si papír/.test(x)).map(x => x.replace('Sleduj a listuj si u toho papírem, nic nezvýrazňuj', 'Sleduj v klidu, nic si nepiš'));
    if (B.p && v.k === 'kv') m[k].steps = v.steps.map(x => x.replace('najdi v papíru', 'najdi v lekci')); });
  (s.exams || []).forEach(x => m[x.id] = { id: x.id, k: 'x', min: x.min || s.examMin || 15, p: x.src, ...x });
  if (s.chapters?.length && round(s)) anaItems(s, m);
  return m;
}
function order(s) {
  const o = s.planOrder ? [...s.planOrder] : s.fixedPlan ? [...new Set(Object.values(s.fixedPlan).flat())] : (s.chapters || []).flatMap(c => c.items.map(i => i.id));
  const last = s.lastDay || ['rano'];
  return anaOrder(s, o.filter(id => !last.includes(id)));
}
const key = (s, id) => s.id + ':' + id;
const isDone = (s, id) => !!P.done[key(s, id)];
function nextIn(s, id) {
  const o = s.kroky ? order(s) : (s.chapters || []).flatMap(c => c.items.map(i => i.id)), i = o.indexOf(id);
  return [...o.slice(i + 1), ...o.slice(0, i)].find(x => !isDone(s, x));
}

/* ---------- příprava na další termín ----------
   Úkoly předmětu se vynulují a plán se rozpočítá od dneška do nového data. Předchozí stav se schová do prev (jde vrátit). */
const roundLoad = (s, v) => { const M = items(s), o = order(s).filter(id => M[id]), d = Math.max(1, between(T(), v)); return { d, n: Math.ceil(o.length / d), all: o.length, min: Math.round(o.reduce((a, id) => a + (M[id].min || 0), 0) / d) }; };
function startRound(s, v) {
  const pre = s.id + ':', cut = o => { const x = {}; Object.keys(o || {}).forEach(k => { if (k.startsWith(pre)) { x[k] = o[k]; delete o[k]; } }); return x; };
  const own = P.own.find(o => o.id === s.id), old = round(s);
  if (P.mil) delete P.mil[s.id];
  P.round[s.id] = { n: (old?.n || 1) + 1, from: T(), prev: { done: cut(P.done), ms: cut(P.ms), open: cut(P.open), les: cut(P.les), checks: P.checks[s.id] || null, cards: { ...(P.cards[s.id] || {}) }, passed: P.passed[s.id] || null, exam: own ? own.exam : P.exam[s.id] || null, ana: P.ana?.[s.id] || null, round: old ? { n: old.n, from: old.from } : null } };
  delete P.checks[s.id]; delete P.passed[s.id]; if (P.ana) delete P.ana[s.id]; ANA = null;
  Object.keys(P.cards[s.id] || {}).forEach(k => { P.cards[s.id][k] = Math.min(1, P.cards[s.id][k]); });
  if (P.next?.s === s.id) P.next = null;
  if (own) own.exam = v; else P.exam[s.id] = v;
  save();
}
function undoRound(s) {
  const r = round(s), b = r && r.prev, own = P.own.find(o => o.id === s.id); if (!b) return;
  ['done', 'ms', 'open', 'les'].forEach(k => Object.assign(P[k], b[k]));
  if (b.checks) P.checks[s.id] = b.checks; P.cards[s.id] = b.cards; if (b.passed) P.passed[s.id] = b.passed;
  if (own) own.exam = b.exam; else if (b.exam) P.exam[s.id] = b.exam; else delete P.exam[s.id];
  P.ana = P.ana || {}; if (b.ana) P.ana[s.id] = b.ana; else delete P.ana[s.id];
  if (b.round) P.round[s.id] = b.round; else delete P.round[s.id];
  save();
}
function askRound(s) {
  modal(`<h2>Příprava na další termín</h2><p class="mute">${s.built ? 'Napiš, kdy to píšeš. Úkoly začnou znovu od začátku a já je rozdělím do dnů, které zbývají.' : 'Napiš, kdy to píšeš. Podklady k tomuhle předmětu tu zatím nejsou, tak budu hlídat jen termín.'}</p>
    <form class="aform" id="rdF"><label class="fld"><span>Datum a čas</span><input class="f" type="datetime-local" id="rdD" min="${T()}T00:00" required></label>
    <p id="rdI" class="mute" role="status">Přesný termín ještě nevíš? Dej odhad, jde to kdykoliv změnit.</p><button class="abtn">${s.built ? 'Vytvořit nový plán' : 'Uložit termín'}</button></form>`, () => {
    $('rdD').oninput = () => {
      const v = $('rdD').value; if (!v || !s.built) return;
      if (between(T(), v) < 0) { $('rdI').textContent = 'Tohle datum už bylo. Vyber nějaké, které teprve přijde.'; return; }
      const L = roundLoad(s, v);
      $('rdI').innerHTML = `<b>${L.d} ${dny(L.d)} na přípravu</b> · asi ${L.n} ${ukol(L.n)} a ${L.min} minut denně.${L.min > 120 ? ' To je hodně nahuštěné. Jestli to jde, vyber pozdější termín.' : ''}`;
    };
    $('rdF').onsubmit = e => { e.preventDefault(); const v = $('rdD').value; if (!v) return; if (between(T(), v) < 0) { $('rdD').oninput(); $('rdI').textContent = 'Tohle datum už bylo. Vyber nějaké, které teprve přijde.'; return; }
      startRound(s, v); closeModal(); location.hash = '#rozbor/' + s.id;  };
  });
}

/* ---------- rozbor: co se nepovedlo a co příště jinak (#rozbor/<předmět>) ----------
   P.ana[předmět] = {why: [], ch: {kapitola: 0 neumím | 1 napůl | 2 umím}, next: '', at}. Podle něj order() mění pořadí plánu. */
const WHY = [
  ['latka', () => g('Nestihla', 'Nestihl', 'Nestihlo se') + g(' jsem', ' jsem', '') + ' projít všechno', 'Učení skončí o dva dny dřív, ať máš před zkouškou rezervu.'],
  ['jine', () => 'Ptali se na něco jiného, než co jsem se ' + g('učila', 'učil', 'učím'), 'Hned na začátku je zkouška nanečisto, ať vidíš, na co se ptají.'],
  ['vypadlo', () => 'Věděla jsem to, ale vypadlo mi to'.replace('Věděla jsem', g('Věděla jsem', 'Věděl jsem', 'Vím')), 'Každá kapitola se jednou vrátí zpaměti.'],
  ['cas', () => 'Nestačil čas při psaní', 'Před koncem jsou zkoušky nanečisto s časomírou.'],
  ['nervy', () => 'Nervy', 'Před koncem jsou zkoušky nanečisto, ať je to v den zkoušky známá situace.']];
const LEV = ['Neumím', 'Napůl', 'Umím'];
const ana = s => round(s) ? (P.ana || {})[s.id] : null;
/* návrh podle odpovědí v učení: průměrný stupeň otázek kapitoly; bez dat zůstává prázdno */
function guessCh(s) {
  const o = {};
  s.chapters.forEach(c => { const v = c.items.flatMap(it => qs(it).map((q, i) => P.rev?.[[s.id, it.id, i].join('|')]?.[0])).filter(x => x != null); if (v.length) { const m = v.reduce((a, b) => a + b, 0) / v.length; o[c.id] = m < .6 ? 0 : m < 1.6 ? 1 : 2; } });
  return o;
}
/* druhé kolo kapitoly: jen otázky, nejdřív ty, které šly nejhůř */
function backQ(s, c) {
  return c.items.flatMap(it => qs(it).map((q, i) => q[1] ? [it.id, i, P.rev?.[[s.id, it.id, i].join('|')]?.[0] ?? .5] : null)).filter(Boolean).sort((a, b) => a[2] - b[2]).slice(0, 8);
}
function anaItems(s, m) {
  s.chapters.forEach(c => { const n = c.items.reduce((a, it) => a + qs(it).filter(q => q[1]).length, 0); if (n) m['zp-' + c.id] = { id: 'zp-' + c.id, k: 'o', t: 'Zpaměti: ' + c.t, p: 'bez skript', min: Math.max(3, Math.min(8, n)), cid: c.id }; });
  const ex = s.exams?.length;
  [1, 2].forEach(n => { m['nan-' + n] = { id: 'nan-' + n, k: 'r', t: ex ? 'Zkouška nanečisto s časomírou ' + n : 'Kvíz nanečisto ' + n, p: 'bez skript', min: s.examMin || 20, task: 'Zavři skripta, dej telefon stranou a projdi to celé najednou jako u zkoušky.', steps: ['Zavři skripta a dej telefon stranou', 'Klikni na Spustit a projdi to celé', 'Vrať se sem a klikni na Hotovo'], go: '#h/' + s.id + (ex ? '/zk' : '/kviz') }; });
}
function anaOrder(s, o) {
  const A = ana(s); if (!A) return o;
  const M = items(s), W = A.why || [], lev = id => { const c = M[id]?.ch; return c ? A.ch?.[c.id] ?? 1 : null; }, back = c => M['zp-' + c.id] ? ['zp-' + c.id] : [];
  const by = n => o.filter(id => lev(id) === n), chs = n => s.chapters.filter(c => (A.ch?.[c.id] ?? 1) === n);
  const test = o.filter(id => M[id]?.k === 'x'), rest = o.filter(id => lev(id) === null && M[id]?.k !== 'x');
  const first = W.includes('jine') && test.length ? [test.shift()] : [];
  return [...first, ...by(0), ...by(1), ...chs(0).flatMap(back), ...(W.includes('vypadlo') ? chs(1).flatMap(back) : []),
    ...chs(2).flatMap(c => back(c).length ? back(c) : c.items.map(i => i.id).filter(id => o.includes(id))), ...rest, ...test, ...(W.includes('cas') || W.includes('nervy') ? ['nan-1', 'nan-2'] : [])];
}
let ANA = null;
function viewAna(s) {
  if (!round(s)) { location.replace('#p/' + s.id); return; }
  if (!ANA || ANA.id !== s.id) { const A = (P.ana || {})[s.id]; ANA = { id: s.id, i: 0, why: [...(A?.why || [])], ch: A?.ch ? { ...A.ch } : s.built ? guessCh(s) : {}, next: A?.next || '', pre: !A }; }
  const Z = ANA, steps = s.built ? ['why', 'ch', 'next', 'end'] : ['why', 'next', 'end'], st = steps[Z.i], n = steps.length - 1;
  const put = () => { P.ana = P.ana || {}; P.ana[s.id] = { why: Z.why, ch: Z.ch, next: Z.next, at: T() }; save(); };
  const go = d => { if ($('anT')) Z.next = $('anT').value.trim().slice(0, 300); Z.i += d; if (steps[Z.i] === 'end') put(); viewAna(s); scrollTo(0, 0); $('lH')?.focus({ preventScroll: true }); };
  const nav = t => `<div class="row"><button class="btn p" id="anN">${t}</button>${Z.i ? '<button class="btn" id="anB">Zpět</button>' : ''}</div>`;
  let b = '';
  if (st === 'why') b = `<h1 id="lH" tabindex="-1">Co se stalo?</h1><p class="mute">${s.built ? 'Nový plán je hotový. Tyhle otázky ho jen doladí.' : 'Termín je uložený.'} Vyber, co sedí, klidně víc věcí. Nebo nic a jdi dál.</p><div class="opts">${WHY.map(([k, t]) => `<button class="opt" data-w="${k}" aria-pressed="${Z.why.includes(k)}">${t()}</button>`).join('')}</div>${nav('Dál')}`;
  if (st === 'ch') b = `<h1 id="lH" tabindex="-1">Co umíš a co ne?</h1><p class="mute">${Z.pre && Object.keys(Z.ch).length ? 'Něco jsem předvyplnila podle tvých odpovědí. Oprav, co nesedí.' : 'Stačí odhad.'} Co nevíš, nech prázdné.</p><div class="ancs">${s.chapters.map(c => `<div class="anc" role="group" aria-label="${esc(c.t)}"><b>${esc(c.t)}</b><span>${LEV.map((l, j) => `<button data-c="${esc(c.id)}|${j}" class="l${j}" aria-pressed="${Z.ch[c.id] === j}">${l}</button>`).join('')}</span></div>`).join('')}</div>${nav('Dál')}`;
  if (st === 'next') b = `<h1 id="lH" tabindex="-1">Co příště jinak?</h1><p class="mute">Jedna věta pro sebe. Před zkouškou ti ji připomenu.</p><textarea id="anT" aria-label="Co příště jinak" placeholder="Např. začnu otázkou, kterou vím jistě">${esc(Z.next)}</textarea>${nav('Upravit plán')}`;
  if (st === 'end') {
    const p = plan(s), M = items(s), ds = Object.entries(p.days).filter(([d]) => d < s.exam.slice(0, 10)), min = ds.length ? Math.round(ds.reduce((a, [, ids]) => a + ids.reduce((x, id) => x + (M[id]?.min || 0), 0), 0) / ds.length) : 0;
    const cnt = j => Object.values(Z.ch).filter(x => x === j).length, L = [];
    if (s.built) { if (cnt(0)) L.push('Kapitoly, které neumíš, přijdou první a na konci ještě jednou zpaměti.'); if (cnt(2)) L.push('Kapitoly, které umíš, si jen zopakuješ otázkami.'); WHY.forEach(([k, , r]) => Z.why.includes(k) && L.push(r)); }
    b = `<h1 id="lH" tabindex="-1">${s.built ? 'Plán je upravený' : 'Uloženo'}</h1>${L.length ? `<ul class="ex">${L.map(x => `<li>${x}</li>`).join('')}</ul>` : s.built ? '<p>Pořadí zůstává, jak bylo.</p>' : ''}${min ? `<p><b>Vychází to asi na ${min} minut denně.</b></p>` : ''}${Z.next ? `<div class="cmp v"><span class="mute">Tvoje věta na příště</span><br>${esc(Z.next)}</div>` : ''}<div class="row"><a class="btn p" href="#p/${s.id}">Ukázat plán</a><button class="btn" id="anB">Zpět</button></div>`;
  }
  app.innerHTML = `<div class="les"><div class="lt"><span class="mute" style="flex:1">${esc(s.short || s.name)}${st === 'end' ? '' : ` · otázka ${Z.i + 1} z ${n}`}</span>${st === 'end' ? '' : `<a class="alink" href="#p/${s.id}">Přeskočit rozbor</a>`}</div><div class="card">${b}</div></div>`;
  if ($('anN')) $('anN').onclick = () => go(1);
  if ($('anB')) $('anB').onclick = () => go(-1);
  app.querySelectorAll('[data-w]').forEach(x => x.onclick = () => { const k = x.dataset.w, on = Z.why.includes(k); Z.why = on ? Z.why.filter(y => y !== k) : [...Z.why, k]; x.setAttribute('aria-pressed', !on); });
  app.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { const [c, j] = x.dataset.c.split('|'); if (Z.ch[c] === +j) delete Z.ch[c]; else Z.ch[c] = +j; x.parentNode.querySelectorAll('button').forEach((y, i) => y.setAttribute('aria-pressed', Z.ch[c] === i)); });
}

/* ---------- chytré opakování: otázka se vrací za 1, 3, 7, 16 a 35 dní, chyba ji vrátí na začátek ---------- */
const GAP = [1, 3, 7, 16, 35];
const qs = it => (it.q || []).map((q, i) => Array.isArray(q) ? q : [q, it.s?.[i]]);
function rate(s, id, i, v) { // v: 2 věděla, 1 napůl, 0 nevěděla
  const R = P.rev || (P.rev = {}), k = [s.id, id, i].join('|'), b = R[k] ? R[k][0] : 0, t = T();
  const nb = v === 2 ? Math.min(GAP.length - 1, b + 1) : v === 1 ? Math.min(b, 1) : 0;
  let due = addD(t, GAP[nb]); const ex = s.exam && s.exam.slice(0, 10), last = ex && addD(ex, -1);
  if (last && due > last && last > t) due = last;
  R[k] = [nb, due];
  const q = qs(items(s)[id])[i]; window.Pom && Pom.log(s.id, id, v === 2 ? 1 : v ? .5 : 0, q ? plain(q[0]) : '');
}
function dueList(only) {
  const t = T(), M = {}, out = [];
  Object.entries(P.rev || {}).forEach(([k, [, d]]) => {
    if (d > t) return; const [sid, id, i] = k.split('|'); if (only && sid !== only) return;
    if (!(sid in M)) { const s = subj(sid); M[sid] = s && rank(s) === 0 ? { s, it: items(s) } : null; }
    const m = M[sid], it = m && m.it[id], q = it && qs(it)[i]; if (q && q[1]) out.push({ s: m.s, it, i: +i, d });
  });
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

/* Plán: zbylé úkoly se rozpočítají rovnoměrně do dnů před zkouškou. Den zkoušky = ranní opakování.
   „Dnes mám málo sil“: dnes jen 2 úkoly, zbytek se rozloží do dalších dnů. */
const examOn = x => subjects().some(o => o.exam && !passed(o) && o.exam.slice(0, 10) === x);
function plan(s) {
  if (!s.exam || !planned(s)) return { days: {}, left: 0, all: 0 };
  const t = T();
  if (passed(s)) { const o = order(s); return { days: {}, left: o.filter(id => !isDone(s, id)).length, all: o.length, past: true }; }
  const ex = s.exam.slice(0, 10), d = between(t, ex), M = items(s);
  const ord = order(s).filter(id => M[id]);
  const doneToday = ord.filter(id => P.done[key(s, id)] === t);
  const rest = ord.filter(id => !isDone(s, id));
  const days = {};
  if (d < 0) return { days, left: rest.length, all: ord.length, past: true };
  if (d === 0) { days[t] = [...doneToday, ...(s.lastDay || ['rano']).filter(id => M[id])]; return { days, left: rest.length, all: ord.length }; }
  const D = ana(s)?.why?.includes('latka') && d > 6 ? d - 2 : d;
  /* dny, kdy se učí: bez volna a bez dne, kdy je zkouška z jiného předmětu; úkoly se rozloží rovnoměrně až do dne před zkouškou */
  let W = [...Array(D)].map((_, k) => addD(t, k)).filter(x => !(P.volno || {})[x] && !examOn(x) && (!s.od || x >= s.od || s.od >= ex));
  if (!W.length) W = [t];
  let i = 0; days[t] = [...doneToday];
  /* předměty s kroky (video, papír, lekce, kvíz): dny se plní podle minut, ne podle počtu */
  if (s.kroky) {
    const mi = id => M[id]?.min || 10; let left = rest.reduce((a, id) => a + mi(id), 0);
    W.forEach((x, k) => { const dt = x === t ? doneToday.reduce((a, id) => a + mi(id), 0) : 0, wt = y => s.vaha && y >= s.vaha[0] ? s.vaha[1] : 1, goal = (left + dt) * wt(x) / W.slice(k).reduce((a, y) => a + wt(y), 0) - dt, out = []; let m = 0;
      while (i < rest.length && (k === W.length - 1 || m + mi(rest[i]) / 2 <= goal) && !(x === t && P.low[t] && out.length >= 2 && W.length > 1)) { m += mi(rest[i]); out.push(rest[i++]); }
      left -= m; days[x] = [...(days[x] || []), ...out]; });
  } else W.forEach((x, k) => {
    let n = Math.ceil((rest.length - i + (x === t ? doneToday.length : 0)) / (W.length - k)) - (x === t ? doneToday.length : 0);
    if (x === t && P.low[t] && W.length > 1) n = Math.min(n, 2);
    n = Math.max(0, n); days[x] = [...(days[x] || []), ...rest.slice(i, i + n)]; i += n;
  });
  days[ex] = (s.lastDay || ['rano']).filter(id => M[id]);
  return { days, left: rest.length, all: ord.length };
}
/* ---------- časový plán ----------
   P.rz = {od: začátek dne, ob: pauza na oběd, d: {datum: jiný začátek}}, P.volno[datum] = volno. Úkoly ze všech předmětů jdou za sebou podle nejbližší zkoušky. */
const RZ = () => Object.assign({ od: '09:00', ob: 1, d: {} }, P.rz || {});
const toM = v => { const [a, b] = v.split(':').map(Number); return a * 60 + (b || 0); }, toH = m => Math.floor(m / 60) % 24 + ':' + pad(m % 60);
function planDays() { // {datum: [{s, id, it}]} ze všech předmětů, které mají plán
  const out = {};
  subjects().filter(s => planned(s) && !passed(s)).sort((a, b) => (a.exam || '9').localeCompare(b.exam || '9')).forEach(s => {
    const M = items(s); Object.entries(plan(s).days).forEach(([d, ids]) => ids.forEach(id => M[id] && (out[d] = out[d] || []).push({ s, id, it: M[id] })));
  });
  return out;
}
function daySched(d, L) { // rozvrh dne: úkoly s časy a pauzami
  const t = T(), R = RZ(), rows = [], ex = subjects().filter(s => s.exam && !passed(s) && s.exam.slice(0, 10) === d), now = new Date();
  let m = toM(R.d[d] || R.od), work = 0, lunch = !R.ob || m >= 12 * 60;
  if (d === t) { const n = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 5) * 5; if (n > m) { m = n; lunch = lunch || m >= 12.5 * 60; } }
  const exT = ex.length && ex[0].exam.length > 10 ? toM(ex[0].exam.slice(11, 16)) : null;
  if (exT != null) m = Math.min(m, Math.max(6 * 60, exT - 120));
  (L || []).forEach(x => {
    if (isDone(x.s, x.id)) { rows.push({ ...x, done: 1 }); return; }
    const n = x.it.min || 10;
    if (!lunch && m + n > 12 * 60 + 15) { rows.push({ pauza: 'Oběd', a: m, b: m + 60 }); m += 60; work = 0; lunch = 1; }
    else if (work && work + n > 60) { rows.push({ pauza: 'Pauza', a: m, b: m + 15 }); m += 15; work = 0; }
    rows.push({ ...x, a: m, b: m + n }); m += n; work += n;
  });
  const E = ex.map(s => ({ ex: s, a: s.exam.length > 10 ? toM(s.exam.slice(11, 16)) : 0 }));
  return { rows: [...rows, ...E], min: rows.reduce((a, x) => a + (x.it && !x.done ? x.b - x.a : 0), 0), from: rows.find(x => x.a != null)?.a, to: rows.filter(x => x.b != null).at(-1)?.b };
}
function todayList() {
  const t = T(), out = [];
  subjects().filter(planned).sort((a, b) => (a.exam || '').localeCompare(b.exam || '')).forEach(s => {
    const M = items(s); (plan(s).days[t] || []).forEach(id => M[id] && out.push({ s, it: M[id] }));
  });
  return out;
}
let HM = false, HA = {}; // HA = pomocníci pro hry; HA.app jde přesměrovat do záložky kapitoly
/* první nehotová část předmětu s nejbližší zkouškou (jen návrh, ne plán) */
function nextBit() {
  const s = sorted().find(x => x.exam && !passed(x) && x.built && between(T(), x.exam) >= 0); if (!s) return null;
  for (const c of s.chapters) for (const it of c.items) if (!isDone(s, it.id)) return { s, it };
  return null;
}
const leftToday = () => todayList().filter(x => !isDone(x.s, x.it.id));
function progress(s) {
  const o = (s.chapters || []).flatMap(c => c.items.map(i => i.id));
  return { d: o.filter(id => isDone(s, id)).length, n: o.length };
}
/* kolik je hotovo podle času (náročnější předmět = víc minut = větší váha): {pc, d, n, all, left} */
function stats(s) {
  if (!s.built) return null;
  const M = items(s), ids = [...new Set([...order(s), ...(s.exams || []).map(x => x.id)])].filter(id => M[id]);
  if (!ids.length) return null;
  const mi = id => M[id].min || 10, D = ids.filter(id => isDone(s, id)), all = ids.reduce((a, id) => a + mi(id), 0), ok = D.reduce((a, id) => a + mi(id), 0);
  return { pc: Math.round(ok / all * 100), d: D.length, n: ids.length, all, left: all - ok };
}
/* celé zkouškové: předměty, které jsou před tebou nebo splněné; splněný předmět = 100 % */
function total() {
  const L = subjects().map(s => ({ s, x: stats(s) })).filter(({ s, x }) => x && (passed(s) || s.exam && between(T(), s.exam) >= 0)).sort((a, b) => (a.s.exam || '9').localeCompare(b.s.exam || '9'));
  if (!L.length) return null;
  L.forEach(o => { o.ok = passed(o.s) ? o.x.all : o.x.all - o.x.left; });
  const all = L.reduce((a, o) => a + o.x.all, 0), ok = L.reduce((a, o) => a + o.ok, 0);
  return { L, all, left: all - ok, pc: Math.round(ok / all * 100) };
}
const celkem = () => { const C = total(); if (!C) return ''; const W = C.L.map(o => Math.round(o.x.all / C.all * 100));
  return `<section class="celk"><div class="rzh"><h2>Celé zkouškové: ${C.pc} %</h2><span class="mute">zbývá asi ${hodin(C.left)} učení</span></div>
   <div class="segb" role="img" aria-label="Hotovo ${C.pc} procent">${C.L.map(o => `<i style="flex:${o.x.all};--c:${col(o.s)}"><u style="width:${Math.round(o.ok / o.x.all * 100)}%"></u></i>`).join('')}</div>
   <p class="mute segl">${C.L.map((o, i) => `<span><i class="sdot" style="--c:${col(o.s)}"></i>${esc(nick(o.s))} ${W[i]} %</span>`).join('')}</p><p class="mute" style="margin:4px 0 0">Čím delší dílek, tím víc práce ten předmět dá.</p></section>`; };
/* graf jen pro dnešek: schody k cíli, každý schod = jeden úkol, výška = kolik minut už je za mnou */
function grafDne() {
  const L = todayList(); if (!L.length) return '';
  const H = L.filter(x => isDone(x.s, x.it.id)), W = L.filter(x => !isDone(x.s, x.it.id)), A = [...H, ...W], m = x => x.it.min || 10, all = A.reduce((a, x) => a + m(x), 0), ok = H.reduce((a, x) => a + m(x), 0), pc = Math.round(ok / all * 100);
  let c = 0; const S = A.map((x, i) => { c += m(x); return { x, d: i < H.length, n: i === H.length, v: 14 + 86 * c / all }; });
  const t = !H.length ? 'První schod je nejdůležitější.' : !W.length ? 'Jsi nahoře. Dnešek je hotový!' : pc < 50 ? 'Rozjeté to máš, jen tak dál.' : pc < 80 ? 'Víc než půlka je za tebou.' : 'Už jen kousek a jsi nahoře.';
  return `<section class="card gd" aria-label="Dnešní postup"><div class="rzh"><h2>Dnešek: ${pc} %</h2><span class="mute">${ok ? hodin(ok) + ' z ' + hodin(all) : 'celkem ' + hodin(all)}</span></div>
   <div class="gds" role="img" aria-label="Hotovo ${H.length} z ${L.length} úkolů, ${pc} procent">${H.length ? '' : '<span class="gdp" data-par="" style="height:0"></span>'}${S.map(o => `<i class="${o.d ? 'ok' : o.n ? 'nx' : ''}" style="flex:${Math.max(m(o.x), all / A.length / 2)};height:${o.v}%;--c:${col(o.x.s)}" title="${esc(o.x.it.t)} · ${m(o.x)} min">${o.d && o === S[H.length - 1] ? '<span class="gdp" data-par=""></span>' : ''}</i>`).join('')}</div>
   <p class="gdt"><b>${t}</b> <span class="mute">Hotovo ${H.length} z ${L.length}${W.length ? ', další: ' + esc(W[0].it.t) + ' (' + m(W[0]) + ' min)' : ''}</span></p></section>`;
}
function streak() {
  const d = P.stamps || {}; let n = 0, t = T();
  if (!d[t]) t = addD(t, -1);
  while (d[t]) { n++; t = addD(t, -1); }
  return n;
}
/* denní checklist školy pro plánovač: nejbližší zkouška první, opakování na konec; když je hotovo, co dál */
function dayList() {
  const t = T(), C = {}; daySched(t, planDays()[t]).rows.forEach(x => { if (x.it && !x.done) C[key(x.s, x.id)] = toH(x.a); });
  const L = todayList().map(({ s, it }) => ({ c: C[key(s, it.id)] || '', k: key(s, it.id), id: s.id, t: it.t, s: s.short || s.name, d: s.exam ? between(t, s.exam) : null, min: it.min || 10, done: isDone(s, it.id), h: '#studium' + learn({ s, it }).replace('#', '/') }));
  const n = Math.min(10, dueList().length);
  if (n || P.opk === t) L.push({ k: '', t: n ? 'Zopakovat ' + n + ' ' + otaz(n) : 'Opakování', s: 'Všechny předměty', d: null, min: Math.max(1, Math.ceil(n / 2)), done: !n, h: '#studium/opak' });
  const go = [];
  if (L.length && L.every(x => x.done)) subjects().filter(s => planned(s) && !passed(s)).sort((a, b) => (a.exam || '9').localeCompare(b.exam || '9')).forEach(s => {
    const D = plan(s).days, d = Object.keys(D).filter(x => x > t).sort().find(x => D[x].some(id => !isDone(s, id))), id = d && D[d].find(x => !isDone(s, x)), it = id && items(s)[id];
    if (it && go.length < 2) go.push({ id: s.id, t: it.t, s: s.short || s.name, min: it.min || 10, h: '#studium' + learn({ s, it }).replace('#', '/') });
  });
  return { d: t, L, go };
}
function summary() {
  const t = T(), exams = [], pl = {}, today = [];
  subjects().forEach(s => {
    if (s.exam && !passed(s)) { const x = stats(s); exams.push({ id: s.id, n: s.name, k: nick(s), d: s.exam, kind: s.kind || 'zkouška', room: s.room || '', pc: x ? x.pc : null, left: x ? x.left : null }); }
    if (!planned(s)) return;
    const M = items(s), p = plan(s);
    Object.entries(p.days).forEach(([d, ids]) => {
      if (between(t, d) > 21) return;
      const left = ids.filter(id => !isDone(s, id) || d === t);
      const x = pl[d] || (pl[d] = { n: 0, min: 0 });
      x.n += left.length; x.min += left.reduce((a, id) => a + (M[id]?.min || 0), 0);
    });
  });
  todayList().forEach(({ s, it }) => today.push({ id: s.id, t: it.t, s: s.short || s.name, min: it.min || 0, done: isDone(s, it.id), h: '#studium/u/' + s.id + '/' + encodeURIComponent(it.id) }));
  const nb = nextBit(), nx = nb && { id: nb.s.id, t: nb.it.t, s: nb.s.short || nb.s.name, min: nb.it.min || 10, h: '#studium/u/' + nb.s.id + '/' + encodeURIComponent(nb.it.id) };
  const rz = {}, PD = planDays(); Object.keys(PD).filter(d => d >= t && between(t, d) <= 21).forEach(d => { rz[d] = daySched(d, PD[d]).rows.filter(x => x.it && !x.done).map(x => [toH(x.a) + '–' + toH(x.b), x.it.t, nick(x.s), x.s.id]); });
  const C = total(); return { tot: C && { pc: C.pc, left: C.left }, sk: dayList(), exams, nx, plan: pl, today, streak: streak(), stamp: (P.stamps || {})[t] || 0, en: (P.en || {})[t] ?? null, low: !!(P.low || {})[t], at: Date.now(), rz };
}

/* ---------- zvuky: jemný tón a šum na soustředění (Web Audio, funguje offline) ---------- */
let AC = null;
const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
function chime(n = 1) {
  if (!SET().sound) return;
  try { const c = ac(); for (let k = 0; k < n; k++) { const o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime + k * .35; o.type = 'sine'; o.frequency.value = 660 + k * 220; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(.12, t0 + .03); v.gain.exponentialRampToValueAtTime(.0001, t0 + 1.1); o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 1.2); } } catch (e) {}
}
const vib = ms => { if (SET().vib) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const NOISES = { '': 'Ticho', brown: 'Hnědý šum', rain: 'Déšť', cafe: 'Kavárna' };
const NZ = { kind: '', nodes: [], iv: 0 };
function noise(kind) {
  NZ.nodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} }); NZ.nodes = []; clearInterval(NZ.iv); NZ.kind = kind || '';
  if (!kind) return;
  const c = ac(); c.resume && c.resume();
  const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'rain') { b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .16; }
    else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
  }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const gain = c.createGain(); gain.gain.value = (+SET().vol || .4) * (kind === 'rain' ? .7 : .9);
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'rain' ? 5000 : kind === 'cafe' ? 900 : 1200;
  src.connect(f).connect(gain).connect(c.destination); src.start(); NZ.nodes.push(src, gain);
  if (kind === 'rain') NZ.iv = setInterval(() => { if (Math.random() < .5) blip(2500 + Math.random() * 2500, .015, .05); }, 120);
  if (kind === 'cafe') {
    const m = c.createBufferSource(); m.buffer = buf; m.loop = true; m.playbackRate.value = .7;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 450; bp.Q.value = 1.2;
    const mg = c.createGain(); mg.gain.value = (+SET().vol || .4) * .5;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .25; lg.gain.value = (+SET().vol || .4) * .25; lfo.connect(lg).connect(mg.gain); lfo.start();
    m.connect(bp).connect(mg).connect(c.destination); m.start(); NZ.nodes.push(m, lfo, mg);
    NZ.iv = setInterval(() => { if (Math.random() < .12) blip(1800 + Math.random() * 1600, .03, .5); }, 700);
  }
}
function blip(fr, vol, dur) {
  try { const c = ac(), o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime; o.frequency.value = fr; v.gain.setValueAtTime(vol * (+SET().vol || .4) * 2, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + dur + .05); } catch (e) {}
}
const noiseSel = id => `<label class="mute">🎧 Zvuk <select class="f sm" id="${id}">${Object.entries(NOISES).map(([k, v]) => `<option value="${k}" ${NZ.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;

/* ---------- časovač: ubývající kruh, upozornění 2 minuty před koncem, pauzy, pojistka proti hyperfokusu ---------- */
let TM = null, SESS = null, casN = 0;
const PAUSE_IDEAS = ['Pusť si jednu oblíbenou písničku a klidně si zatancuj.', 'Protáhni se: ruce nahoru, ramena dolů, pár kroužků hlavou.', 'Podívej se chvíli z okna do dálky. Oči si odpočinou.', 'Napij se vody.', 'Zavři oči a minutu jen pomalu dýchej.', 'Projdi se po bytě, klidně jen tam a zpátky.', 'Otevři okno a nadýchej se čerstvého vzduchu.', 'Zalij kytku nebo uklid jednu malou věc ze stolu.'];
function timerStart(min, label, kind = 'work', ctx) {
  TM = { end: Date.now() + min * 60e3, total: min * 60e3, label, kind, paused: 0, warned: false, ctx };
  const now = Date.now();
  if (kind === 'pause') { if (SESS) { SESS.lastBreak = now + min * 60e3; SESS.bAsk = 0; if (min >= 10) { SESS.start = now + min * 60e3; SESS.hAsk = 0; } } inc('breaks'); save(); }
  else { if (!SESS) SESS = { start: now, lastBreak: now, act: now }; SESS.act = now; }
  timerDraw();
}
const tmLeft = () => TM ? Math.max(0, TM.paused || TM.end - Date.now()) : 0;
const mmss = ms => { const s = Math.ceil(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
function ring(size) {
  const f = TM ? tmLeft() / TM.total : 1, r = 44, C = 2 * Math.PI * r;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="ring" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="rb"/><circle cx="50" cy="50" r="${r}" class="rf ${TM && TM.kind === 'pause' ? 'pz' : ''}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 50 50)"/></svg>`;
}
/* časovač přímo v úkolu: vidět po celou dobu učení; po čase nevyskakuje okno, jen se v klidu počítá dál */
const CAS = (() => { try { const x = JSON.parse(localStorage.getItem('studium-cas')); return x && x.d === T() ? x : null; } catch (e) { return null; } })() || { d: T(), m: {} };
const casU = (s, it) => SET().cas === false ? '' : `<div class="cas" id="cas" style="--c:${col(s)}" data-s="${s.id}" data-i="${esc(it.id)}" data-m="${it.min || 10}"></div>`;
const casMuj = el => TM && TM.kind === 'les' && TM.ctx.s === el.dataset.s && TM.ctx.id === el.dataset.i;
function casZapis() { if (!TM || TM.kind !== 'les') return; if (CAS.d !== T()) { CAS.d = T(); CAS.m = {}; } CAS.m[TM.ctx.s + ':' + TM.ctx.id] = TM.total - (TM.paused || TM.end - Date.now()); try { localStorage.setItem('studium-cas', JSON.stringify(CAS)); } catch (e) {} }
function casStop() { casZapis(); TM = null; }
function casStart(el) {
  if (TM && TM.kind === 'les') casStop();
  const m = +el.dataset.m, k = el.dataset.s + ':' + el.dataset.i, b = CAS.d === T() && CAS.m[k] || 0, it = items(subj(el.dataset.s))[el.dataset.i];
  timerStart(m, it ? it.t : 'Učení', 'les', { s: el.dataset.s, id: el.dataset.i }); TM.end -= b; if (b >= TM.total - 120e3) TM.warned = true; if (b >= TM.total) TM.pres = true; timerDraw();
}
function casDraw() {
  const el = $('cas'); if (!el) return false;
  const my = casMuj(el), m = +el.dataset.m, b = CAS.d === T() && CAS.m[el.dataset.s + ':' + el.dataset.i] || 0;
  const z = my ? (TM.paused || TM.end - Date.now()) : m * 60e3 - b, run = my && !TM.paused, over = z <= 0, f = Math.max(0, Math.min(1, z / (m * 60e3))), C = 2 * Math.PI * 44;
  const st = (run ? 1 : 0) + '|' + (over ? 1 : 0) + '|' + (my || b > 0 ? 1 : 0);
  if (el.dataset.st !== st) { el.dataset.st = st;
    el.innerHTML = `<svg viewBox="0 0 100 100" class="ring" aria-hidden="true"><circle cx="50" cy="50" r="44" class="rb"/><circle cx="50" cy="50" r="44" class="rf" stroke-dasharray="${C}" transform="rotate(-90 50 50)"/></svg>
      <div role="timer"><b></b><small>${over ? 'Čas vypršel, v klidu to dokonči' : run ? 'zbývá z ' + m + ' min' : my || b > 0 ? 'pozastaveno, z ' + m + ' min' : 'čas na tenhle krok'}</small></div>
      <button type="button" class="btn s ${run ? '' : 'p'}" id="casB">${run ? 'Pozastavit' : my || b > 0 ? 'Pokračovat' : 'Spustit'}</button>`;
    $('casB').onclick = () => { if (casMuj(el)) { tmToggle(); casZapis(); } else casStart(el); }; }
  el.querySelector('b').textContent = (over ? '+' : '') + mmss(Math.abs(z)); el.querySelector('.rf').setAttribute('stroke-dashoffset', C * (1 - f)); el.classList.toggle('over', over);
  return !TM || my;
}
/* v lekci se rozběhne sám (v klidném režimu až tlačítkem) */
function casAuto() { const el = $('cas'); if (el && !TM && !SET().calm) { const [s, id] = [subj(el.dataset.s), el.dataset.i]; if (!isDone(s, id)) casStart(el); } casDraw(); }
function timerDraw() {
  const vU = casDraw();
  const el = $('timer'), big = $('bigT');
  if (big) big.innerHTML = TM ? `${ring(220)}<div class="bt"><b>${mmss(tmLeft())}</b><small>${esc(TM.label)}</small></div>` : `${ring(220)}<div class="bt"><b>–:–</b><small>vyber délku</small></div>`;
  if (big && $('fP')) $('fP').textContent = TM && !TM.paused ? '❚❚ Pozastavit' : '▶ Pokračovat';
  if (!TM || vU || document.documentElement.classList.contains('focusing')) { el.hidden = true; return; }
  const po = TM.kind === 'les' && !TM.paused && TM.end < Date.now() ? '+' + mmss(Date.now() - TM.end) : TM.paused < 0 ? '+' + mmss(-TM.paused) : mmss(tmLeft());
  el.hidden = false;
  el.innerHTML = `${ring(54)}<div><b>${po}</b><small>${esc(TM.label)}${tmLeft() <= 120e3 && TM.total > 240e3 ? ' · ještě chvilka' : ''}</small></div>
   <button id="tmP" aria-label="${TM.paused ? 'Pokračovat' : 'Pozastavit'}">${TM.paused ? '▶' : '❚❚'}</button><button id="tmK" aria-label="Napadlo mě – zapsat myšlenku">💭</button><button id="tmX" aria-label="Zavřít časovač">✕</button>`;
  $('tmP').onclick = tmToggle; $('tmK').onclick = park; $('tmX').onclick = () => { casZapis(); TM = null; timerDraw(); };
}
function tmToggle() { if (!TM) return; if (TM.paused) { TM.end = Date.now() + TM.paused; TM.paused = 0; } else TM.paused = TM.kind === 'les' ? TM.end - Date.now() || 1 : Math.max(1, TM.end - Date.now()); timerDraw(); }
setInterval(() => {
  umTik();
  if (TM && !TM.paused) {
    const l = tmLeft();
    if (SESS && TM.kind !== 'pause') SESS.act = Date.now();
    if (l <= 120e3 && !TM.warned && TM.total > 240e3) { TM.warned = true; chime(1); vib(150); toast(TM.kind === 'pause' ? 'Ještě 2 minuty pauzy.' : TM.kind === 'les' ? 'Ještě 2 minuty. Žádný spěch.' : 'Ještě 2 minuty. Pak bude pauza.'); }
    if (TM.kind === 'les') { if (l <= 0 && !TM.pres) { TM.pres = true; chime(1); vib(150); } if (++casN % 10 === 0) casZapis(); }
    else if (l <= 0) timerEnd();
    timerDraw();
  }
  sessCheck();
}, 1000);
function timerEnd() {
  const t = TM; TM = null; timerDraw(); chime(2); vib([200, 100, 200]);
  if (t.kind === 'pause') return modal(`<h2>Pauza skončila</h2><p>Jdeme na další kousek? Klidně pomalu.</p><div class="row"><button class="abtn" data-x="1">Jdu dál</button></div>`);
  if (t.kind === 'two') {
    inc('two'); stamp(1); save(); const nb = checkBadges();
    return modal(`<h2>Dvě minuty hotové 🎉</h2><p>Začít bylo to nejtěžší a to máš za sebou. Chceš pokračovat?</p>${badgeHtml(nb)}
      <div class="row"><button class="abtn" id="m10">Ještě 10 minut</button><button class="abtn ghost" data-x="1">Pro teď stačí – i tohle se počítá</button></div>`, () => { $('m10').onclick = () => { closeModal(); timerStart(10, t.label, 'work', t.ctx); }; });
  }
  modal(`<h2>Blok je hotový</h2><p>Teď je dobrá chvíle na pauzu.</p><p class="hint">Nápad na pauzu: ${esc(pick(PAUSE_IDEAS))}</p>
    <div class="row"><button class="abtn" id="mP">☕ Pauza 5 minut</button><button class="abtn ghost" data-x="1">Teď ne</button></div>`, () => { $('mP').onclick = () => { closeModal(); timerStart(5, 'Pauza', 'pause'); }; });
}
function sessCheck() {
  if (!SESS) return; const now = Date.now(), S = SET();
  if ((!TM || TM.paused) && now - SESS.act > 20 * 60e3) { SESS = null; return; }
  if (TM && TM.kind === 'pause') return;
  if ($('mdl').open) return;
  if (+S.hyper && !SESS.hAsk && now - SESS.start >= S.hyper * 60e3) {
    SESS.hAsk = now;
    return modal(`<h2>Malá pojistka 🛟</h2><p>Učíš se už ${S.hyper} minut v kuse. To je super soustředění. Tělo ale potřebuje taky něco:</p>
      <ul class="ex"><li>napít se,</li><li>najíst se,</li><li>protáhnout se a dojít si na záchod.</li></ul>
      <div class="row"><button class="abtn" id="mP">Pauza 10 minut</button><button class="abtn ghost" data-x="1">Vím, ještě chvíli</button></div>`, () => { $('mP').onclick = () => { closeModal(); timerStart(10, 'Pauza', 'pause'); }; });
  }
  if (+S.brk && !SESS.bAsk && now - SESS.lastBreak >= S.brk * 60e3) {
    SESS.bAsk = now;
    modal(`<h2>Čas na pauzu?</h2><p>Učíš se ${S.brk} minut bez přestávky. Krátká pauza pomůže, aby se ti to v hlavě usadilo.</p><p class="hint">Nápad: ${esc(pick(PAUSE_IDEAS))}</p>
      <div class="row"><button class="abtn" id="mP">☕ Pauza 5 minut</button><button class="abtn ghost" id="mL">Za 10 minut</button></div>`, () => {
      $('mP').onclick = () => { closeModal(); timerStart(5, 'Pauza', 'pause'); };
      $('mL').onclick = () => { closeModal(); if (SESS) { SESS.lastBreak = Date.now() - (S.brk - 10) * 60e3; SESS.bAsk = 0; } };
    });
  }
}

/* ---------- dialogy, toast, konfety ---------- */
function modal(html, bind) {
  const d = $('mdl'); d.innerHTML = html + '<form method="dialog" class="aclose"><button class="alink" aria-label="Zavřít">Zavřít</button></form>';
  d.querySelectorAll('[data-x]').forEach(b => b.onclick = closeModal);
  if (!d.open) d.showModal(); bind && bind(d);
}
const closeModal = () => { const d = $('mdl'); if (d.open) d.close(); };
let tT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), Math.max(3800, msg.length * 60)); }
function confetti() {
  const S = SET(); if (S.calm || !S.motion) return;
  const c = $('confetti'), cols = ['#a3165f', '#2f5f98', '#f2c14e', '#2f7d5b', '#7a3e9d', '#e4572e'];
  for (let i = 0; i < 70; i++) { const e = document.createElement('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = cols[i % cols.length]; e.style.animationDelay = Math.random() * .8 + 's'; c.append(e); }
  setTimeout(() => c.replaceChildren(), 3500);
}

/* ---------- odměny: pochvala, razítka dnů, série, odznaky, sbírka hlášek ---------- */
const PRAISE = ['Hotovo. Jedeš podle plánu.', 'Další část za tebou. Super.', 'Tohle už máš v hlavě.', 'Krok za krokem. Přesně tak.', 'Výborně. Dej si chvilku, pak dál.', 'Dobrá práce. Plán drží.', 'Odškrtnuto. Každý kousek se počítá.'];
const FACTS = {
  rp: ['Zákon dvanácti desek se římské děti učily zpaměti. Cicero vzpomíná, že ho ve škole odříkával jako básničku.', 'Justiniánova komise sestavila Digesta za pouhé tři roky (530–533). Prošla přitom asi 2000 knih.', 'Gaiovy Instituce se ztratily a znovu je našel až roku 1816 Niebuhr ve Veroně, schované pod jiným textem (palimpsest).', 'Slovo kandidát je z latinského candidus = zářivě bílý. Uchazeči o úřad nosili vybělenou tógu.', 'Ulpián je nejcitovanější autor Digest: tvoří asi třetinu celého textu.', 'Caracalla dal roku 212 občanství skoro všem svobodným lidem v říši.', 'Zákon dvanácti desek vznikl v letech 451 až 450 př. n. l.'],
  mudn: ['Masaryk byl prezidentem zvolen čtyřikrát: 1918, 1920, 1927 a 1934. Ústava pro něj udělala výjimku.', 'Recepční norma byla první zákon republiky, a přesto má číslo 11. Číslo 1 dostala publikační norma.', 'Vlajka s modrým klínem je až z roku 1920.', 'O jednu pomlčku v názvu státu se v roce 1990 hádal parlament celé týdny. Proto „pomlčková válka“.', 'Hácha byl před prezidentstvím uznávaný soudce: první prezident Nejvyššího správního soudu.', 'Ústavní listina první republiky byla schválená 29. února 1920, takže výročí má jen jednou za čtyři roky.', 'Atentát na Heydricha provedli Slovák Jozef Gabčík a Čech Jan Kubiš.'],
  tp: ['Hans Kelsen, autor ryzí nauky právní, se narodil roku 1881 v Praze.', 'Slovo norma pochází z latiny: norma byla tesařská úhelnice, nástroj na pravý úhel.', 'Montesquieu vydal Ducha zákonů roku 1748 anonymně v Ženevě.', 'H. L. A. Hart v knize Pojem práva (1961) rozlišil primární a sekundární pravidla. Mezi sekundární patří pravidlo uznání.', 'Kelsen se podílel na rakouské ústavě z roku 1920 a pak byl soudcem tamního ústavního soudu.', 'Radbruchova formule z roku 1946: zákon, který je nesnesitelně nespravedlivý, musí spravedlnosti ustoupit.'],
  uvp: ['Ústava ČR byla přijata 16. prosince 1992 a účinná je od 1. ledna 1993.', 'Ústavní soud sídlí v Brně, v budově bývalého Moravského zemského sněmu.', 'Nejvyšší správní soud předpokládala Ústava od roku 1993, fungovat ale začal až v roce 2003.', 'Listina základních práv a svobod vyšla jako ústavní zákon č. 23/1991 Sb. a později se stala součástí ústavního pořádku ČR.', 'Ústava ČR má jen 113 článků.', 'Do Senátu se poprvé volilo až v listopadu 1996, tři roky po vzniku republiky.', 'První přímá volba prezidenta byla v lednu 2013.'],
  osp: ['Občanský zákoník č. 89/2012 Sb. platí od 1. ledna 2014 a má 3081 paragrafů.', 'Podle § 494 NOZ živé zvíře není věc. Předpisy o věcech se na něj použijí jen přiměřeně.', 'Obecný zákoník občanský (ABGB) z roku 1811 platil v českých zemích až do roku 1950.', '§ 3 NOZ začíná větou: „Soukromé právo chrání důstojnost a svobodu člověka i jeho přirozené právo brát se o vlastní štěstí…“', 'Rakouský ABGB z roku 1811 platí v Rakousku dodnes, jen mnohokrát změněný.', 'Že je stavba součástí pozemku, platí u nás znovu až od roku 2014.']
};
let LASTF = '';
const fact = s => { const L = FACTS[s?.id] || FACTS.tp; let f; do f = pick(L); while (f === LASTF && L.length > 1); return LASTF = f; };
const CHARS = [
  { e: '🚓', n: 'Jake Peralta', f: 'Brooklyn 99', q: 'Cool cool cool cool cool. No doubt no doubt.', cz: 'Zkouška? Cool cool cool, no doubt. Ty to dáš.' },
  { e: '💅', n: 'Elle Woods', f: 'Pravá blondýnka', q: "What, like it's hard?", cz: 'Co, to je snad těžký? Přesně tak to dneska zvládneš i ty.' },
  { e: '🎓', n: 'Elle Woods', f: 'Pravá blondýnka', q: 'You must always have faith in yourself.', cz: 'Věř si. Plán máš, kroky máš, zvládneš to.' },
  { e: '💼', n: 'Harvey Specter', f: 'Kravaťáci (Suits)', q: "I don't get lucky. I make my own luck.", cz: 'Štěstí nečekej, udělej si ho. Jedna část a jsi zase o kus blíž.' },
  { e: '📇', n: 'Donna Paulsen', f: 'Kravaťáci (Suits)', q: "I'm Donna. I know everything.", cz: 'Po téhle hře to o sobě budeš moct říct taky.' },
  { e: '🎖️', n: 'Kapitán Raymond Holt', f: 'Brooklyn 99', q: 'Hot damn!', cz: 'Kapitán Holt by tvé tempo ocenil. Velmi formálně, ale ocenil.' },
  { e: '🥛', n: 'Terry Jeffords', f: 'Brooklyn 99', q: 'Terry loves yogurt.', cz: 'Terry miluje jogurt, ty splněné úkoly. Každý máme svoje.' },
  { e: '📚', n: 'Amy Santiago', f: 'Brooklyn 99', q: "Why is everyone laughing? I can be a badass.", cz: 'Amy by si na zkoušku udělala šanon. Ty máš plán po dnech. Badass.' },
  { e: '🏍️', n: 'Rosa Diaz', f: 'Brooklyn 99', q: "Plans are plans. I'm a badass, not an anarchist.", cz: 'Plán je plán. Dneska ho splníš.' },
  { e: '🎯', n: 'Seeley Booth', f: 'Sběratelé kostí (Bones)', q: "Brains and beauty. You're the whole package, Temperance.", cz: 'Mozek i krása. Přesně jako ty 😉' },
  { e: '🦴', n: 'Dr. Temperance Brennan', f: 'Sběratelé kostí (Bones)', q: "I don't know what that means.", cz: 'Neznámý pojem? Brennan by ho prozkoumala do poslední kůstky. Ty taky.' },
  { e: '🫖', n: 'Patrick Jane', f: 'Mentalista', q: "There's no such thing as psychics.", cz: 'Žádné jasnovidectví, jen pozornost a opakování. Přesně jako u zkoušky.' },
  { e: '🔍', n: 'Sherlock Holmes', f: 'A. C. Doyle, Znamení čtyř', q: 'When you have eliminated the impossible, whatever remains, however improbable, must be the truth.', cz: 'U testových otázek to platí taky: vyřaď nemožné, zbude správná odpověď.' },
  { e: '🎩', n: 'Sherlock Holmes doktoru Watsonovi', f: 'A. C. Doyle, Skandál v Čechách', q: 'You see, but you do not observe.', cz: 'Nečti jen očima, všímej si. Čísla předpisů a data jsou stopy.' },
  { e: '⚖️', n: 'Ruth Bader Ginsburg', f: 'soudkyně Nejvyššího soudu USA', q: 'Real change, enduring change, happens one step at a time.', cz: 'Skutečná změna přichází krok za krokem. Stejně jako učení.' },
  { e: '🐦', n: 'Atticus Finch', f: 'Harper Lee, Jako zabít ptáčka', q: 'You never really understand a person until you consider things from his point of view.', cz: 'Dobrý právník se umí podívat na věc očima druhé strany.' },
  { e: '🧠', n: 'Myšlenky zločince: citát na úvod', f: 'Seneca, Listy Luciliovi', q: 'Non quia difficilia sunt non audemus, sed quia non audemus, difficilia sunt.', cz: 'Neodvažujeme se ne proto, že je to těžké. Je to těžké, protože se neodvažujeme.' },
  { e: '🧠', n: 'Myšlenky zločince: citát na úvod', f: 'Ulpianus, D 1.1.10.1', q: 'Honeste vivere, alterum non laedere, suum cuique tribuere.', cz: 'Žít čestně, nikomu neškodit, každému dát, co mu patří. Tři pravidla práva podle Ulpiána.' },
  { e: '🧠', n: 'Myšlenky zločince: citát na úvod', f: 'Friedrich Nietzsche, Mimo dobro a zlo', q: 'He who fights with monsters should look to it that he himself does not become a monster.', cz: 'Kdo bojuje s příšerami (a s paragrafy), ať si dá pauzu dřív, než se z něj stane příšera.' }
];
if (!P.quotes || !P.quotes.length) P.quotes = [0, 1, 3];
function unlock() {
  const locked = CHARS.map((c, i) => i).filter(i => !P.quotes.includes(i));
  if (!locked.length) return null; const i = pick(locked); P.quotes.push(i); return i;
}
function quoteCard(i, extra) {
  const c = CHARS[i]; if (!c) return '';
  return `<div class="card quote" data-read><div class="qe" aria-hidden="true">${c.e}</div><div><p class="qq2">„${esc(c.q)}“</p><p class="mute" style="margin:2px 0 8px">— ${esc(c.n)}, ${esc(c.f)}</p><p style="margin:0">${esc(c.cz)}</p>${extra || ''}</div>${say('Přečíst hlášku')}</div>`;
}
const BADGES = [
  ['prvni', '🌱', 'První krok', 'První splněný úkol nebo dohraná hra', () => (ST().tasks || 0) + (ST().games || 0) + (ST().two || 0) >= 1],
  ['two', '⏱️', 'Jen 2 minuty', 'Začít bylo to nejtěžší', () => ST().two >= 1],
  ['kap', '📗', 'Celá kapitola', 'Dokončená celá kapitola', () => ST().chap >= 1],
  ['den', '🏅', 'Splněný den', 'Celý denní plán hotový', () => ST().days >= 1],
  ['s3', '🔥', '3 dny v řadě', 'Tři studijní dny za sebou', () => streak() >= 3],
  ['s7', '🌟', 'Celý týden', 'Sedm studijních dní za sebou', () => streak() >= 7],
  ['hry10', '🎮', 'Hráč/ka', '10 dohraných her', () => ST().games >= 10],
  ['bez', '🎯', 'Bez chyby', 'Kvíz nebo spojovačka bez chyby', () => ST().perfect >= 1],
  ['k50', '🗂️', '50 kartiček', 'Padesát kartiček na „umím“', () => ST().cards >= 50],
  ['fokus', '🧘', 'Fokus', 'První blok ve fokus režimu', () => ST().focus >= 1],
  ['pauzy', '☕', 'Pauzy beru vážně', 'Pět dodržených pauz', () => ST().breaks >= 5],
  ['malo', '🔋', 'I s málo silami', 'Něco hotového i v den s málo energie', () => ST().lowDone >= 1],
  ['video', '🎬', 'Kino', 'Dokoukaná kapitola jako video', () => ST().video >= 1],
  ['sbirka', '💬', 'Sbírka hlášek', 'Odemčeno 10 hlášek postav', () => P.quotes.length >= 10],
  ['splneno', '🏆', 'Předmět splněn', 'První splněný předmět', () => Object.keys(P.passed || {}).length >= 1]
];
const bName = b => b[0] === 'hry10' ? g('Hráčka', 'Hráč', 'Hráč/ka') : b[2];
function checkBadges() {
  const nb = []; P.badges = P.badges || {};
  BADGES.forEach(b => { if (!P.badges[b[0]] && b[4]()) { P.badges[b[0]] = T(); nb.push(b); } });
  if (nb.length) save();
  return nb;
}
const badgeHtml = nb => nb.length ? `<div class="badges">${nb.map(b => `<span class="badge on"><b>${b[1]}</b>Nový odznak: ${esc(bName(b))}</span>`).join('')}</div>` : '';
function stamp(lv) { const t = T(); P.stamps = P.stamps || {}; P.stamps[t] = Math.max(P.stamps[t] || 0, lv); }
const reward = () => { const r = SET().rew || []; return r.length ? `<p class="hint">🎁 Odměna z tvého menu: <b>${esc(pick(r))}</b></p>` : ''; };
/* oslavy: 1 úkol = „Splněno!“ a zajímavost, 2 kapitola nebo celý den, 3 čtvrtina předmětu, 4 celý předmět. OSL = poslední oslava pro plánovač (Domů) */
let OSL = null;
const vedela = () => g('Věděla jsi?', 'Věděl jsi?', 'Zajímavost:');
function celebrate(emoji, title, text, s, qi, nb, lvl = 2) {
  const f = s ? fact(s) : ''; OSL = { l: lvl, e: emoji, t: title, x: text, f: f && vedela() + ' ' + f }; if (QUIET) return;
  for (let i = 0; i < lvl; i++) setTimeout(confetti, i * 600); chime(lvl > 2 ? 3 : 2);
  const J = SET().jokes;
  modal(`<div class="celp"><div class="cel l${lvl}" aria-hidden="true">${emoji}</div><div class="skok pk l${lvl}">${Partak.svg()}</div></div><h2 style="text-align:center${lvl > 2 ? ';font-size:30px' : ''}">${esc(title)}</h2><p style="text-align:center">${esc(text)}</p>${badgeHtml(nb || [])}
    ${f ? `<p class="hint" data-read><b>${vedela()}</b> ${esc(f)}${say()}</p>` : ''}
    ${J && qi != null ? quoteCard(qi, '<p class="tag" style="margin-top:8px">Nová hláška ve sbírce</p>') : ''}${reward()}
    <div class="row" style="justify-content:center"><button class="abtn" data-x="1">Jupí, jedu dál</button></div>`);
}
function splneno(title, text) { // malá oslava za jeden úkol
  let e = $('spl'); if (!e) { e = document.createElement('div'); e.id = 'spl'; e.setAttribute('role', 'status'); document.body.append(e); e.onclick = () => e.classList.remove('show'); }
  e.innerHTML = `<div class="skok pk">${Partak.svg()}</div><div><b>${esc(title)}</b><span>${esc(text)}</span></div>`; e.classList.add('show'); clearTimeout(splneno.t); splneno.t = setTimeout(() => e.classList.remove('show'), 7000);
}
function onTaskDone(s, id) {
  if (TM && TM.kind === 'les' && TM.ctx.s === s.id && TM.ctx.id === id) { casStop(); timerDraw(); }
  inc('tasks'); if (P.low[T()]) inc('lowDone'); stamp(1);
  const k = key(s, id), now = stats(s)?.pc || 0, was = P.done[k]; delete P.done[k]; const pre = stats(s)?.pc || 0; P.done[k] = was;
  const MS = P.mil || (P.mil = {}), q = [25, 50, 75, 100].filter(m => pre < m && now >= m && !(MS[s.id] >= m)).pop(), nm = nick(s);
  let big = null, lvl = 2;
  const c = capL(s).find(c => capK(s, c).includes(id)), cp = c && capP(s, c);
  if (cp && cp.m > 1 && cp.d === cp.m) { inc('chap'); big = ['📗', 'Kapitola ' + c.n + ' je hotová!', c.t]; }
  const L = todayList();
  if (L.length && L.every(x => isDone(x.s, x.it.id)) && !P.dayDone[T()]) {
    P.dayDone[T()] = 1; inc('days'); stamp(2);
    big = ['🏅', 'Dnešní plán je splněný!', 'Dostáváš razítko dne.' + (streak() > 1 ? ' Studijní dny v řadě: ' + streak() + ' 🔥' : '')];
  }
  if (q) { MS[s.id] = q; lvl = q === 100 ? 4 : 3;
    big = q === 100 ? ['🏆', nm + ': všechno hotové!', g('Prošla jsi', 'Prošel jsi', 'Máš za sebou') + ' úplně celý předmět. Teď už jen v klidu opakovat.'] : q === 50 ? ['🎉', nm + ': polovina za tebou!', 'Odsud už to jde z kopce.'] : q === 25 ? ['🌱', nm + ': první čtvrtina za tebou!', 'Rozjeté to máš. Přesně takhle dál.'] : ['🚀', nm + ': tři čtvrtiny za tebou!', 'Zbývá poslední čtvrtina. Cíl už je vidět.']; }
  const qi = big || ST().tasks % 3 === 0 ? unlock() : null;
  save(); const nb = checkBadges();
  if (big) celebrate(big[0], big[1], big[2], s, qi, nb, lvl);
  else { chime(1); const f = vedela() + ' ' + fact(s); OSL = { l: 1, t: 'Splněno! ' + Partak.pochvala(), f }; if (!QUIET) Pom.pochval(); if (!QUIET) splneno(OSL.t, [f, nb.length ? 'Nový odznak: ' + bName(nb[0]) + ' ' + nb[0][1] : '', qi != null && SET().jokes ? 'Nová hláška: ' + CHARS[qi].n : ''].filter(Boolean).join(' · ')); }
}
/* konec hry – volá hry.js; vrací kartičku s hláškou a novými odznaky */
function gameEnd(kind, info, toastOnly) {
  if (kind === 'video') inc('video'); else inc('games');
  if ((kind === 'kviz' && info.ok === info.n) || (kind === 'spoj' && info.err === 0)) inc('perfect');
  stamp(1); const qi = unlock(); save(); const nb = checkBadges(); chime(1);
  if (toastOnly) { toast(pick(PRAISE) + (nb.length ? ' Nový odznak: ' + bName(nb[0]) + ' ' + nb[0][1] : '')); if (kind === 'video') confetti(); return ''; }
  if (info && (info.rec || (kind === 'spoj' && info.err === 0) || (kind === 'kviz' && info.ok === info.n))) confetti();
  const J = SET().jokes, show = qi != null ? qi : pick(P.quotes);
  return `<div style="margin:16px 0">${badgeHtml(nb)}${J ? quoteCard(show, qi != null ? '<p class="tag" style="margin-top:8px">Nová hláška ve sbírce</p>' : '') : ''}</div>`;
}

/* ---------- parkoviště myšlenek ---------- */
function park() {
  modal(`<h2>💭 Napadlo mě…</h2><p class="mute">Zapiš to a pusť z hlavy. Uloží se do Poznámek v plánovači (kategorie Nápady), vrátíš se k tomu později.</p>
    <form class="aform" id="pkF"><input id="pkI" placeholder="Např. napsat Báře kvůli skriptům" required aria-label="Myšlenka"><button class="abtn">Odložit na později</button></form>`, () => {
    $('pkI').focus();
    $('pkF').onsubmit = e => { e.preventDefault(); P.park = P.park || []; P.park.push({ id: 'pk' + uid(), t: $('pkI').value.trim(), at: Date.now() }); P.park = P.park.slice(-50); save(); closeModal(); toast('Odloženo. Teď zpátky k úkolu.'); const pl = $('fPark'); if (pl) pl.innerHTML = parkList(); };
  });
}
const parkList = () => { const L = (P.park || []).filter(p => SESS && p.at >= SESS.start - 6e4); return L.length ? '<p class="mute">Odložené myšlenky:</p><ul class="ex">' + L.map(p => `<li>${esc(p.t)}</li>`).join('') + '</ul>' : ''; };

/* ---------- směrování ---------- */
const app = $('app');
const TABS = { domu: 'domu', rocnik: 'rocnik', zimni: 'rocnik', p: 'rocnik', u: 'rocnik', uc: 'rocnik', rozbor: 'rocnik', predmety: 'rocnik', kap: 'rocnik', soubory: 'knihovna', knihovna: 'knihovna', kniha: 'knihovna', video: 'knihovna', opak: 'domu', slovnik: 'slovnik', skripta: 'rocnik', slabiny: 'domu', plan: 'plan', videa: 'plan', trenink: 'domu', popis: 'rocnik', hry: 'hry', h: 'rocnik', k: 'rocnik', odmeny: 'odmeny', nastaveni: 'nastaveni' };
/* teorka přešla 28. 12. 2026 na nové lekce: hotové staré úkoly se jednou převedou */
function moveTp() {
  if (!P.kr1) { Object.entries(P.po || {}).forEach(([k, o]) => { const [s, c] = k.split('|'); [['v', 'v-'], ['p', 'p-'], ['k', 'q-']].forEach(([a, b]) => { if (o[a] && !P.done[s + ':' + b + c]) P.done[s + ':' + b + c] = T(); }); }); P.kr1 = 1; }
  if (P.tpk) return; const M = { t1a: 1, t1c: 2, t1d: 3, t1e: 4, t1f: 5, t2a: 6, t2b: 8, t3b: 9, t3c: 10, t4a: 13, t5b: 18, t6b: 21, t7a: 22, t8a: 23, t10a: 24, t9a: 25 }; let n = 0;
  Object.entries(M).forEach(([o, k]) => { const v = P.done['tp:' + o]; if (v && !P.done['tp:k' + k]) { P.done['tp:k' + k] = v; n++; } });
  if (n || Object.keys(P.done).length) P.tpk = 1;
}
function render() {
  moveTp(); window.Vid && Vid.park(location.hash);
  const h = decodeURIComponent(location.hash.slice(1)) || 'domu';
  const [r, a, b] = h.split('/');
  if (!P.me && r !== 'vitej') { location.replace('#vitej'); return; }
  document.querySelectorAll('.tabs a').forEach(x => x.classList.toggle('on', x.dataset.r === TABS[r]));
  document.documentElement.classList.toggle('focusing', r === 'fokus');
  $('lostB').textContent = g('Jsem ztracená', 'Jsem ztracený', 'Nevím kudy kam');
  if (TM && TM.kind === 'les' && !(['h', 'skripta', 'video', 'kniha', 'slovnik', 'popis', 'fokus'].includes(r) || ['u', 'uc'].includes(r) && TM.ctx.s === a && TM.ctx.id === b)) casStop();
  window.Hry && Hry.stop(); HA.app = app;
  if (r === 'h' && window.Hry && Hry.route(a, b, h.split('/')[3])) {}
  else if (r === 'vitej') viewWelcome(+a || 1);
  else if (r === 'p' && subj(a)) viewSubj(subj(a));
  else if (r === 'u' && subj(a)) viewItem(subj(a), b);
  else if (r === 'uc' && subj(a)) viewLesson(subj(a), b);
  else if (r === 'opak') viewRepeat(a);
  else if (r === 'slovnik') { DI.z = a && subj(a) ? a : ''; if (a && DI.h !== h) { DI.s = a; DI.l = b || ''; DI.q = ''; } DI.h = h; viewDict(); }
  else if (r === 'plan') viewPlan(subj(a));
  else if (r === 'videa') viewVyr();
  else if (r === 'slabiny') Pom.viewWeak(a);
  else if (r === 'trenink') viewTrain(a, b);
  else if (r === 'popis') Pom.viewPic(a, b);
  else if (r === 'skripta' && window.Skr) Skr.view(subj(a), b);
  else if (r === 'rozbor' && subj(a)) viewAna(subj(a));
  else if (r === 'kap' && subj(a) && capL(subj(a)).some(c => c.id === b)) viewCap(subj(a), b, h.split('/')[3]);
  else if (r === 'rocnik' || r === 'zimni') viewSemester();
  else if (r === 'predmety') viewPick();
  else if (r === 'soubory' || r === 'knihovna') viewLib();
  else if (r === 'kniha' && a) viewBook(a);
  else if (r === 'video' && a) viewVideo(a);
  else if (r === 'hry' || r === 'karticky') viewGames();
  else if (r === 'k' && subj(a)) viewCards(subj(a));
  else if (r === 'odmeny') viewRewards();
  else if (r === 'nastaveni') viewSettings();
  else if (r === 'fokus') viewFocus(subj(a), b);
  else viewHome();
  { const o = document.querySelector('.tabs a.on'), n = o && o.parentNode; if (o) n.scrollLeft = o.offsetLeft - n.offsetLeft - (n.clientWidth - o.offsetWidth) / 2; }
  timerDraw(); Pom.buddy();
}
function route() { LES = null; ANA = null; render(); scrollTo(0, 0); }
/* překreslení na místě – po odškrtnutí stránka nikam neskáče */
function rerender() {
  const y = scrollY, a = document.activeElement, sel = a && (a.dataset.done ? `[data-done="${CSS.escape(a.dataset.done)}"]` : a.dataset.chk ? `[data-chk="${CSS.escape(a.dataset.chk)}"]` : a.dataset.ms ? `[data-ms="${CSS.escape(a.dataset.ms)}"]` : '');
  render(); scrollTo(0, y);
  if (sel) { const el = app.querySelector(sel); el && el.focus({ preventScroll: true }); }
}
addEventListener('hashchange', route);
/* plánovač odškrtává školní checklist přímo */
let QUIET = false;
window.StudyApi = { hledej: q => Pom.hledej(q), toggle(k) { OSL = null; const i = k.indexOf(':'), s = subj(k.slice(0, i)), id = k.slice(i + 1); if (!s) return; if (P.done[k]) delete P.done[k]; else { P.done[k] = T(); QUIET = true; try { onTaskDone(s, id); } finally { QUIET = false; } } save(); if (!LES && !ANA) rerender(); return OSL; } };

/* ---------- společné kousky ---------- */
function countdown(s) {
  if (passed(s)) return '<span class="tag done">Splněno ✓</span>';
  if (!s.exam) return '<span class="mute">Termín zatím není</span>';
  const n = between(T(), s.exam);
  if (n < 0) return '<span class="mute">Proběhlo – otevři a označ, jak to dopadlo</span>';
  if (SET().calm) return n === 0 ? '<b>Dnes</b>' : '';
  return n === 0 ? '<b>Dnes!</b>' : `<b>za ${n} ${dny(n)}</b>`;
}
function subjCard(s) {
  const x = stats(s), ok = passed(s);
  return `<a class="card tab tile ${ok ? 'passed' : ''}" style="--c:${col(s)}" href="#p/${s.id}">
    <h2 style="margin-top:0">${esc(s.name)}</h2>
    <p style="margin:0 0 10px"><span class="mute">${esc(s.kind || 'zkouška')}${s.exam ? ' ' + fmtD(s.exam) + ' · ' : ''}</span>${s.exam || ok ? ' ' + countdown(s) : ''}</p>
    ${x ? `<div class="bar" style="--c:${col(s)}"><i style="width:${ok ? 100 : x.pc}%"></i></div><p class="mute" style="margin:6px 0 0">${ok ? 'Předmět máš za sebou.' : `Hotovo ${x.pc} % · zbývá asi ${hodin(x.left)}`}</p>` : `<p class="mute" style="margin:0">${s.wait ? esc(s.wait) : s.built ? 'Slovíčka, kartičky a spojovačky' : 'Zatím jen termín'}</p>`}
  </a>`;
}
function itemRow(s, it) {
  const d = isDone(s, it.id);
  return `<li class="${d ? 'done' : ''}"><button class="chk ${d ? 'on' : ''}" data-done="${s.id}|${esc(it.id)}" aria-pressed="${d}" aria-label="${d ? 'Hotovo – zrušit' : 'Označit jako hotové'}: ${esc(it.t)}"></button>
   <a href="#u/${s.id}/${encodeURIComponent(it.id)}"><b>${esc(it.t)}</b><br><span class="mute">${esc(s.short || s.name)}${it.p ? ' · ' + esc(it.p) : ''} · ${it.min || 0} min</span></a></li>`;
}
const crumbs = L => `<nav class="crumbs" aria-label="Kde jsem">${L.map(([t, h], i) => (i ? '<span aria-hidden="true">›</span>' : '') + (h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('')}</nav>`;
const BAT = n => '▮'.repeat(n) + '▯'.repeat(5 - n);

/* ---------- uvítání a profil ---------- */
function viewWelcome(step) {
  const m = P.me || {}, S = SET();
  if (step === 1) {
    app.innerHTML = `<div class="welcome card"><span class="tag">Krok 1 z 5</span><h1>Ahoj! Vítej v Delfách.</h1>
      <p>Tady se učíš, procvičuješ a sbíráš razítka. Nejdřív se představ – podle toho ti budu psát.</p>
      ${Cloud.user && Cloud.user() ? '' : '<p class="hint">Už máš účet z jiného zařízení? <button type="button" class="alink" id="wHave">Přihlas se</button> a všechno se načte.</p>'}
      <form class="aform" id="wF">
        <label class="fld"><span>Jméno</span><input class="f" id="wN" value="${esc(m.name || '')}" placeholder="Třeba Eva" required autocomplete="given-name"></label>
        <label class="fld"><span>Jak ti mám říkat? <small class="mute">(oslovení, např. Evo)</small></span><input class="f" id="wC" value="${esc(m.call || '')}" placeholder="Evo"></label>
        <fieldset class="fld"><legend>Jak o tobě mám psát?</legend><div class="seg3">
          ${[['f', 'Žena', 'zvládla jsi'], ['m', 'Muž', 'zvládl jsi'], ['n', 'Nechci uvádět', 'máš hotovo']].map(([v, t, ex]) => `<label class="opt2"><input type="radio" name="wG" value="${v}" ${(m.g || 'f') === v ? 'checked' : ''}><b>${t}</b><small>„${ex}“</small></label>`).join('')}
        </div></fieldset>
        <button class="abtn">Pokračovat</button></form></div>`;
    if ($('wHave')) $('wHave').onclick = () => Cloud.show();
    $('wF').onsubmit = e => { e.preventDefault(); if (!P.me && !Object.keys(P.done).length) { P.nov = 1; P.vyb = {}; } P.me = { name: $('wN').value.trim(), call: $('wC').value.trim(), g: (document.querySelector('[name=wG]:checked') || {}).value || 'f' }; save(); location.hash = '#vitej/2'; };
    return;
  }
  if (step === 2 || step === 3) {
    const s2 = step === 2;
    app.innerHTML = `<div class="welcome card"><span class="tag">Krok ${step} z 5</span><h1>${s2 ? 'Co tě čeká?' : 'Z čeho se budeš učit?'}</h1>
      <form id="wP">${s2 ? '<p>Zaškrtni předměty a doplň svůj termín. Když ho ještě nevíš, nech ho prázdný.</p>' + pickSubj() : '<p>Podle toho se sestaví plán. Kdykoli to jde změnit.</p>' + pickBez()}
      <div class="row" style="margin-top:18px"><a class="btn" href="#vitej/${step - 1}">← Zpět</a><button class="btn p">Pokračovat</button></div></form></div>`;
    bindPick();
    $('wP').onsubmit = e => { e.preventDefault(); s2 ? saveSubj() : saveBez(); save(); location.hash = '#vitej/' + (step + 1); };
    return;
  }
  if (step === 4) {
    app.innerHTML = `<div class="welcome card"><span class="tag">Krok 4 z 5</span><h1>Jak se ti nejlíp čte?</h1>
      <p>Zapni, co ti sedí. Všechno jde kdykoli změnit v Nastavení, i do detailu.</p>
      <div class="tgl-list">${tgl('dys', 'Písmo pro dyslexii', 'Písmo Lexend, větší mezery a řádkování, krémové pozadí', S.font === Prefs.DYS.font)}
      ${tgl('fsBig', 'Větší písmo', 'O čtvrtinu větší text', +S.fs >= 1.2)}
      ${tgl('calm', 'Klidný režim', 'Bez konfet, animací a odpočtů, tlumené barvy', S.calm)}
      ${tgl('hc', 'Vysoký kontrast', 'Černá na bílé, výrazné okraje', S.hc)}
      ${tgl('cb', 'Jiné barvy pro správně a špatně', 'Správně/špatně modře a oranžově, vždy i se značkou ✓ ✗', S.cb)}</div>
      <h2 style="margin-top:18px">Barevná paleta</h2>${themePick(S)}
      <div class="row" style="margin-top:18px"><a class="btn" href="#vitej/3">← Zpět</a><a class="btn p" href="#vitej/5">Pokračovat</a></div></div>`;
    bindSettings();
    return;
  }
  const user = Cloud.user && Cloud.user();
  app.innerHTML = `<div class="welcome card"><span class="tag">Krok 5 z 5</span><h1>Účet</h1>
    <p>S účtem máš plánovač i studium stejné v mobilu i v počítači. Bez účtu se všechno ukládá jen v tomhle prohlížeči.</p>
    ${user ? `<p class="hint">Jsi ${g('přihlášená', 'přihlášený', 'přihlášen/a')} jako <b>${esc(user.email)}</b>. Data se synchronizují.</p>` : `<div class="row"><button class="abtn" id="wAcc">Vytvořit účet nebo se přihlásit</button></div>`}
    <div class="row" style="margin-top:18px"><a class="btn" href="#vitej/4">← Zpět</a><a class="btn p" href="#domu">${user ? 'Hotovo, jdeme na to' : 'Teď ne, pokračovat'}</a><a class="btn" target="_top" href="../#navod">Krátký návod</a></div></div>`;
  if ($('wAcc')) $('wAcc').onclick = () => Cloud.show();
}

/* ---------- výběr předmětů a způsob učení (uvítání + #predmety) ---------- */
const pickSubj = () => { const V = vyber(); return `<ul class="list pks">${BUILT.map(s => { const on = !V || V[s.id], ex = P.exam[s.id] || (P.nov ? '' : s.exam) || '';
  return `<li><label class="pkl"><input type="checkbox" data-pk="${s.id}" ${on ? 'checked' : ''}> <b>${esc(s.name)}</b></label>${s.id === 'le' ? '<span class="mute">jen slovíčka</span>' : `<label class="pkd mute" ${on ? '' : 'hidden'}>Termín <input class="f" type="datetime-local" data-pkd="${s.id}" value="${esc(ex.slice(0, 16))}"></label>`}</li>`; }).join('')}</ul><p class="mute">Jiný předmět přidáš potom v části 1. ročník → Zimní semestr.</p>`; };
const pickBez = () => { const B = P.bez || {}; return `<div class="tgl-list">${[['v', 'Učím se s videi', 'V plánu bude ke každé kapitole krok Video'], ['p', 'Učím se s vytištěným materiálem', 'V plánu bude krok Papír se stranami, které si projdeš']].map(([k, t, d]) => `<label class="tgl"><input type="checkbox" data-bez="${k}" ${B[k] ? '' : 'checked'}><span class="sw" aria-hidden="true"></span><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div><p class="mute">Když vypneš obojí, učíš se bez materiálu: jen lekce a kvízy tady na webu. Všechna videa a materiály najdeš ve <a href="#knihovna">Studijní knihovně</a>.</p>`; };
const bindPick = () => app.querySelectorAll('[data-pk]').forEach(c => c.onchange = () => { const d = c.closest('li').querySelector('.pkd'); if (d) d.hidden = !c.checked; });
function saveSubj() {
  P.vyb = {}; app.querySelectorAll('[data-pk]').forEach(c => { if (c.checked) P.vyb[c.dataset.pk] = 1; });
  app.querySelectorAll('[data-pkd]').forEach(i => { const id = i.dataset.pkd, d = BUILT.find(s => s.id === id).exam; if (i.value && (P.nov || i.value !== (d || '').slice(0, 16))) P.exam[id] = i.value; else delete P.exam[id]; });
}
const saveBez = () => { P.bez = {}; app.querySelectorAll('[data-bez]').forEach(c => { if (!c.checked) P.bez[c.dataset.bez] = 1; }); };
function viewPick() {
  app.innerHTML = `${crumbs([['1. ročník', '#rocnik'], ['Předměty a způsob učení']])}<h1>Předměty a způsob učení</h1><p class="sub">Co odškrtneš, zmizí z plánu. Hotové úkoly zůstanou uložené.</p>
   <form id="pkF"><div class="grid"><section class="card"><h2>Předměty</h2>${pickSubj()}</section><section class="card"><h2>Z čeho se učím</h2>${pickBez()}</section></div><button class="btn p" style="margin-top:16px">Uložit</button></form>`;
  bindPick(); $('pkF').onsubmit = e => { e.preventDefault(); saveSubj(); saveBez(); save(); location.hash = '#zimni'; toast('Uloženo. Plán je přepočítaný.'); };
}
/* ---------- videa a hlavní materiály (úložiště v Supabase, názvy v data/soubory.js) ---------- */
let FL = null; // jména nahraných souborů; null = nepřihlášeno nebo ještě nenačteno
async function loadFiles() { const L = await Cloud.files.list(), was = String(FL); FL = L; if (String(L) !== was && !LES && !ANA && !app.contains(document.activeElement?.closest?.('input,textarea'))) { if (/^#(soubory|knih|p\/|u\/|video)/.test(location.hash)) rerender(); } }
const fileT = n => { const [id, k, c] = n.split('.'), s = BUILT.find(x => x.id === id); if (k === 'm') return (window.SOUB.mat[id] || [])[c - 1]?.t || 'Materiál ' + c;
  const ch = s && postL(s).find(x => x.id === c), v = (window.SOUB.vid[id] || {})[c]; return ch ? `Video ${ch.n}: ${ch.t}` : 'Video ' + c.toUpperCase() + (v ? ': ' + v : ''); };
const fileL = s => { const o = postL(s).map(c => c.id), w = n => { const [, k, c] = n.split('.'); return (k === 'm' ? 0 : 1e3) + (o.includes(c) ? o.indexOf(c) : +c || 200 + c.charCodeAt(0)); }; return (FL || []).filter(n => n.startsWith(s.id + '.')).sort((a, b) => w(a) - w(b)); };
const vidL = L => L.map(n => { const t = fileT(n); return `<li><a href="#video/${n}" style="flex:1;min-width:0"><b>${esc(t)}</b></a><a class="btn s" style="flex:none" href="#video/${n}" aria-label="Pustit: ${esc(t)}">Pustit</a><button type="button" class="btn s" data-fd="${n}" aria-label="Stáhnout: ${esc(t)}">Stáhnout</button></li>`; }).join('');
document.addEventListener('click', async e => { const b = e.target.closest('[data-fo],[data-fd]'); if (!b) return; const o = b.dataset.fo, n = o || b.dataset.fd, w = o ? window.open('', '_blank') : null;
  const u = await Cloud.files.url(n, o ? '' : fileT(n).replace(/[:/]/g, ' –') + n.slice(n.lastIndexOf('.'))); if (!u) { w && w.close(); toast('Nepodařilo se to otevřít. Zkontroluj internet a přihlášení.'); return; }
  if (w) w.location = u; else { const a = document.createElement('a'); a.href = u; document.body.append(a); a.click(); a.remove(); } });
const loginCard = t => `<div class="now"><div class="t"><b>${t}</b><span>Stačí se přihlásit nebo si založit účet.</span></div><button type="button" class="btn p" data-log="1">Přihlásit se</button></div>`;
document.addEventListener('click', e => { if (e.target.closest('[data-log]')) Cloud.show(); });
/* studijní knihovna: polička s obálkami hlavních materiálů, pod ní videa */
const kniha = n => { const [id, , c] = n.split('.'); return (window.SOUB.mat[id] || [])[c - 1]; };
const obal = (n, x) => `<span class="ob"><img src="img/knihy/${n}.webp" alt="Titulní strana: ${esc(x.t)}" width="420" height="594" loading="lazy"></span>`;
function viewLib() {
  const U = Cloud.user(), S = sorted(), B = S.flatMap(s => (window.SOUB.mat[s.id] || []).map((x, i) => ({ s, x, n: `${s.id}.m.${i + 1}` }))), V = S.map(s => [s, fileL(s).filter(n => /mp4$/.test(n))]).filter(x => x[1].length);
  app.innerHTML = `${crumbs([['Dnes', '#domu'], ['Studijní knihovna']])}<h1>Studijní knihovna</h1><p class="sub">Hlavní materiály, ze kterých se učíš. Klikni na knížku.</p>
   ${U ? '' : loginCard('Po přihlášení si materiály otevřeš a videa pustíš')}
   ${B.length ? `<ul class="polic">${B.map(({ s, x, n }) => `<li><a href="#kniha/${n}">${obal(n, x)}${tagS(s)}<b>${esc(x.t)}</b></a></li>`).join('')}</ul>` : '<p class="mute">Nejdřív si vyber předměty.</p>'}
   ${V.length ? `<h2 style="margin-top:26px">Videa</h2>${V.map(([s, L]) => `<details class="card" style="margin-top:12px"><summary>${tagS(s)} <b>${L.length} ${L.length === 1 ? 'video' : L.length < 5 ? 'videa' : 'videí'}</b></summary><ul class="list">${vidL(L)}</ul></details>`).join('')}` : ''}
   ${Cloud.files.owner() ? `<details class="card" style="margin-top:22px" ${(FL || []).length ? '' : 'open'}><summary><b>Nahrát na web</b> <span class="mute">vidíš jen ty</span></summary><p>Vyber soubory ze složky <b>K nahrání na web</b> na ploše. Můžeš označit všechny naráz (Cmd + A).</p><div class="vidp"><label class="btn p"><input type="file" id="upF" accept="video/mp4,application/pdf,.mp4,.pdf" multiple hidden>Vybrat soubory</label></div><p role="status" id="upS" class="mute" style="margin-bottom:0">Ostatní si můžou soubory jen pouštět a stahovat.</p></details>` : ''}`;
  if ($('upF')) $('upF').onchange = e => upload([...e.target.files]);
}
function viewBook(n) {
  const x = kniha(n), s = subj(n.split('.')[0]); if (!x || !s) { location.hash = '#knihovna'; return; }
  const f = n + '.pdf', V = fileL(s).filter(y => /mp4$/.test(y));
  app.innerHTML = `${crumbs([['Studijní knihovna', '#knihovna'], [x.t]])}
   <div class="kn"><div class="kno">${obal(n, x)}</div><div>${tagS(s)}<h1 style="margin-top:8px">${esc(x.t)}</h1><p class="sub">${esc(s.name)} · ${x.str} stran</p><p>${esc(x.info)}</p>
    ${!Cloud.user() ? loginCard('Po přihlášení si knížku otevřeš') : (FL || []).includes(f) ? `<div class="row"><button type="button" class="btn p" data-fo="${f}">Otevřít</button><button type="button" class="btn" data-fd="${f}">Stáhnout</button><a class="btn" href="#p/${s.id}">Předmět</a></div>` : `<p class="hint">${FL ? 'Soubor tu ještě není nahraný.' : 'Načítám…'}</p>`}
    <h2 style="margin-top:22px">Co v ní je</h2><ol class="knob">${x.ob.map(o => `<li>${esc(o)}</li>`).join('')}</ol></div></div>
   ${window.SOUB.mat[s.id].length > 1 ? `<div class="row" style="margin-top:18px"><span class="mute">Další materiál k předmětu:</span>${window.SOUB.mat[s.id].map((y, i) => `${s.id}.m.${i + 1}` === n ? '' : `<a class="btn s" href="#kniha/${s.id}.m.${i + 1}">${esc(y.t)}</a>`).join('')}</div>` : ''}
   ${V.length ? `<div class="card" style="margin-top:18px"><h2>Videa k tomu</h2><ul class="list">${vidL(V)}</ul></div>` : ''}`;
}
/* „Teorka video 1 - …“, „Dějiny video A - …“, „Říman materiál 2 - …“, „ÚSTNÍ 02 – …“ nebo přesný název kapitoly → jméno v úložišti */
function fileKey(name) {
  const n = flat(name.replace(/\.[^.]+$/, '')).replace(/[^a-z0-9]+/g, ' ').trim(), pdf = /\.pdf$/i.test(name), I = { teorka: 'tp', verejko: 'uvp', soukromko: 'osp', riman: 'rp', dejiny: 'mudn', uvod: 'uds' };
  const m = /^(teorka|verejko|soukromko|riman|dejiny|uvod) (video|material) (\d+|[a-z])\b/.exec(n), u = /^ustni 0*(\d+)\b/.exec(n);
  const v = (id, c) => { const h = postL(BUILT.find(s => s.id === id)); if (!h.length) return `${id}.v.${c}.mp4`; const x = h.find(y => +y.n === +c); return x ? `${id}.v.${x.id}.mp4` : null; };
  if (m) return pdf ? (m[2] === 'material' ? `${I[m[1]]}.m.${m[3]}.pdf` : null) : m[2] === 'video' ? v(I[m[1]], m[3]) : null;
  if (pdf) return null; if (u) return v('osp', u[1]);
  const k = Vid.match(name, { id: '-', chapters: [] }); return k ? k.replace('|', '.v.') + '.mp4' : null;
}
async function upload(F) {
  const bad = []; let ok = 0; const st = t => { if ($('upS')) $('upS').textContent = t; }; if ($('upF')) $('upF').disabled = true;
  const leave = e => { e.preventDefault(); }; addEventListener('beforeunload', leave);
  for (const [i, f] of F.entries()) { const k = fileKey(f.name); st(`Nahrávám ${i + 1} z ${F.length}: ${f.name}. Nech stránku otevřenou.`);
    if (!k) { bad.push(f.name + ' (nepoznám, kam patří)'); continue; } if (f.size > 50 * 1048576) { bad.push(f.name + ' (moc velké, nad 50 MB)'); continue; }
    let er = 'x'; for (let z = 0; z < 2 && er; z++) { try { er = await Cloud.files.put(k, f); } catch (e) { er = 'síť'; } } er ? bad.push(f.name + ' (' + er + ')') : ok++; }
  removeEventListener('beforeunload', leave); FL = await Cloud.files.list() || FL; if (/^#(soubory|knihovna)/.test(location.hash)) rerender();
  const dt = $('upS')?.closest('details'); if (dt) dt.open = true;
  st(`Hotovo, nahráno ${ok} z ${F.length}.` + (bad.length ? ' Nepovedlo se: ' + bad.join(', ') : ''));
}
function viewVideo(n) {
  const s = subj(n.split('.')[0]); app.innerHTML = `${crumbs([['Studijní knihovna', '#knihovna'], [fileT(n)]])}<h1>${esc(fileT(n))}</h1>${s ? `<p class="sub">${esc(s.name)}</p>` : ''}<div id="vidB"></div><a class="btn" href="#knihovna">Další videa</a>`;
  Vid.cloud(n, fileT(n));
}

/* ---------- domů ---------- */
/* úzký řádek zkoušky: jméno, lišta, procenta, dny; méně než týden = i hodiny */
const zbyvaH = e => { const h = Math.floor((new Date(e.length > 10 ? e : e + 'T09:00') - Date.now()) / 36e5); return h > 0 && h < 168 ? h : 0; };
const radek = x => { const q = stats(x), n = between(T(), x.exam), h = zbyvaH(x.exam); return `<a class="cd" href="#p/${x.id}" title="${esc(x.kind || 'zkouška')} ${fmtD(x.exam)}"><b>${esc(nick(x))}</b>${q ? `<span class="bar"><i style="width:${q.pc}%"></i></span><span class="pc">${q.pc} %</span>` : '<span></span><span></span>'}<strong>${n ? n + ' ' + dny(n) : 'dnes'}${h ? `<small>${h} h</small>` : ''}</strong></a>`; };
function viewHome() {
  const t = T(), hr = new Date().getHours(), c = Prefs.call(), S = SET();
  const L = todayList(), left = leftToday(), en = P.en[t];
  const hi = (hr < 10 ? 'Dobré ráno' : hr < 18 ? 'Ahoj' : 'Dobrý večer') + (c ? ', ' + esc(c) : '') + '.';
  // H: předvídatelný den – pořadí a časy
  let clock = new Date(), k = 0;
  const day = L.map(x => { if (isDone(x.s, x.it.id)) return { x, at: null }; const at = new Date(clock); clock = new Date(clock.getTime() + (x.it.min || 10) * 60e3); if (++k % 2 === 0) clock = new Date(clock.getTime() + 5 * 60e3); return { x, at }; });
  const soon = subjects().filter(s => s.exam && !passed(s) && between(t, s.exam) >= 0 && between(t, s.exam) <= 7);
  // E: vyber si ze dvou / C: jen 2 minuty
  const jeden = (x, l) => `<div class="now one"><span class="tag">${l}</span><b class="big1">${esc(x.it.t)}</b><p>${esc(x.s.short || x.s.name)} · ${x.it.min || 10} min${x.it.p ? ' · ' + esc(x.it.p) : ''}</p><div class="row"><a class="btn p" href="${learn(x)}">Jdu na to</a></div></div>`;
  const dalsi = sorted().filter(x => x.exam && !passed(x) && x.built && between(t, x.exam) >= 0).map(prvni).find(Boolean) || nextBit();
  const now = left.length ? jeden(left[0], 'Teď jen tohle')
    : `<div class="now one"><span class="tag">${L.length ? 'Na dnešek hotovo' : 'Dnes volno'}</span><b class="big1">${L.length ? 'Dnešní plán máš splněný.' : 'Dnes nemáš nic v plánu.'}</b><p>${dalsi ? 'Můžeš si přidat další část, nebo odpočívat. Obojí je v pořádku.' : planWaitTxt()}</p>${dalsi ? `<div class="row"><a class="btn" href="${learn(dalsi)}">Přidat další část: ${esc(dalsi.it.t)}</a></div>` : ''}</div>`;
  const dueN = dueList().length;
  const days14 = [...Array(14)].map((_, i) => addD(t, i - 13));
  const EX = sorted().filter(x => x.exam && !passed(x) && between(t, x.exam) >= 0);
  app.innerHTML = `<div class="band dnes"><h1>${hi} Co dneska?</h1>
  <p>${new Date().toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' })}. Jeden krok po druhém.</p>
  <div class="dn2">${now}<div class="cds">${EX.map(radek).join('')}</div></div></div>
  ${grafDne()}
  ${umKarta()}
  ${celkem()}
  ${P.next ? `<div class="card nextc" data-read><span class="tag">Příště začni tady</span><p class="big2">${esc(P.next.t)}</p><p class="mute" style="margin:0 0 10px">Zapsáno ${new Date(P.next.at).toLocaleDateString('cs-CZ')}${P.next.s && subj(P.next.s) ? ' · ' + esc(subj(P.next.s).short || subj(P.next.s).name) : ''}</p>
    <div class="row">${P.next.s && P.next.id ? `<a class="btn p s" href="#u/${P.next.s}/${encodeURIComponent(P.next.id)}">Pokračovat →</a>` : ''}<button class="btn s" id="nxDel">Hotovo, smazat</button>${say()}</div></div>` : ''}
  ${soon.filter(s => ana(s)?.next && between(t, s.exam) <= 2).map(s => `<div class="card" style="margin-bottom:12px"><span class="mute">Tvoje věta k předmětu ${esc(s.short || s.name)}</span><br><b>${esc(ana(s).next)}</b></div>`).join('')}
  ${dueN ? `<a class="card revc" href="#opak"><b>🔁 Zopakuj si ${Math.min(10, dueN)} ${otaz(Math.min(10, dueN))}</b><span class="mute">ať to nezapomeneš · asi ${Math.ceil(Math.min(10, dueN) / 2)} min</span></a>` : ''}
  ${Pom.list().length ? `<a class="card revc" style="margin-top:12px" href="#slabiny"><b>Slabá místa: ${Pom.list().length}</b><span class="mute">krátký trénink toho, co se plete</span></a>` : ''}
  <details class="viac" id="hMore" ${HM ? 'open' : ''}><summary>Ukázat víc: energie, fokus, razítka</summary>
  ${en == null ? `<div class="card en"><h2>Kolik máš dnes energie?</h2><p class="mute" style="margin-top:0">Podle toho ti upravím plán. Žádná odpověď není špatně.</p>
    <div class="bats">${[1, 2, 3, 4, 5].map(n => `<button class="bat" data-en="${n}" aria-label="Energie ${n} z 5"><span>${BAT(n)}</span><small>${['skoro nic', 'málo', 'tak akorát', 'dobře', 'hodně'][n - 1]}</small></button>`).join('')}</div></div>`
    : `<p class="mute enl">Energie dnes: <span class="batx">${BAT(en)}</span> ${P.low[t] ? '· plán je zmenšený na 2 malé věci' : ''} <button class="alink" data-en="0">změnit</button></p>`}
  <div class="row quick">
   <a class="btn" href="#fokus">🎯 Fokus režim</a>
   <button class="btn" id="two2">⏱ Začnu jen na 2 minuty</button>
   <button class="btn ${P.low[t] ? 'p' : ''}" id="lowB" aria-pressed="${!!P.low[t]}">🔋 ${P.low[t] ? 'Málo sil – zapnuto' : 'Dnes mám málo sil'}</button>
  </div>
  <div class="grid" style="margin-top:16px">
   <div class="card"><h2>Co tě dnes čeká</h2>
    ${L.length ? `<ol class="day">${day.map(({ x, at }) => `<li class="${at ? '' : 'done'}"><time>${at ? hm(at) : '✓'}</time><span><b>${esc(x.it.t)}</b><br><span class="mute">${esc(x.s.short)} · ${x.it.min || 0} min</span></span></li>`).join('')}</ol><p class="mute">Časy jsou orientační, počítám od teď a s pauzou po každých dvou úkolech.</p>` : '<p class="mute" style="margin:0">Žádné úkoly. Den je volný.</p>'}
    ${soon.length ? `<p style="margin:12px 0 0"><b>Tento týden:</b> ${soon.map(s => `${esc(s.short || s.name)} – ${fmtD(s.exam)}${s.exam.length > 10 ? ' ' + s.exam.slice(11, 16) : ''}`).join(', ')}</p>` : ''}
   </div>
   <a class="card tile" href="#odmeny"><h2>Razítka a série</h2>
    <div class="stamps">${days14.map(d => `<span class="st ${P.stamps[d] === 2 ? 'g' : P.stamps[d] ? 'on' : ''} ${d === t ? 'today' : ''}" title="${fmtD(d)}">${P.stamps[d] === 2 ? '🏅' : P.stamps[d] ? '✓' : ''}</span>`).join('')}</div>
    <p style="margin:10px 0 0">${streak() ? `Studijní dny v řadě: <b>${streak()}</b> 🔥` : 'Dnes můžeš začít novou sérii.'} · Odznaky: <b>${Object.keys(P.badges || {}).length}</b> z ${BADGES.length} · Hlášky: <b>${P.quotes.length}</b> z ${CHARS.length}</p></a>
  </div>
  </details>`;
  window.Partak && Partak.fill(app); $('umD').onclick = umDoplnit;
  $('hMore').ontoggle = e => { HM = e.target.open; };
  if ($('nxDel')) $('nxDel').onclick = () => { P.next = null; save(); rerender(); };
  app.querySelectorAll('[data-en]').forEach(b => b.onclick = () => {
    const n = +b.dataset.en; if (!n) { delete P.en[t]; rerender(); return; }
    P.en[t] = n; if (n <= 2) P.low[t] = 1; else delete P.low[t]; save(); rerender();
    toast(n <= 2 ? 'Rozumím. Dnes jen dvě malé věci, zbytek se rozloží do dalších dnů. I to se počítá.' : n >= 4 ? 'Super! Ale nepřeháněj to, pauzy platí i dnes.' : 'Dobře. Jedeme v klidu podle plánu.');
  });
  $('lowB').onclick = () => { if (P.low[t]) delete P.low[t]; else P.low[t] = 1; save(); rerender(); toast(P.low[t] ? 'Dnes jen 2 malé věci. Zbytek se bez výčitek přesune.' : 'Plán je zase normální.'); };
  $('two2').onclick = () => { const x = left[0]; timerStart(2, x ? x.it.t : 'Jen 2 minuty', 'two', x && { s: x.s.id, id: x.it.id }); if (x) location.hash = '#u/' + x.s.id + '/' + encodeURIComponent(x.it.id); };
}
function planWaitTxt() {
  const w = subjects().filter(s => s.ai && !planned(s) && s.exam && !passed(s) && between(T(), s.exam) >= 0);
  return w.length ? 'Plán učení začne, až nahraješ materiály k předmětům (' + w.map(s => s.short || s.name).join(', ') + '). Zatím si můžeš hrát a procvičovat.' : 'Odpočiň si, nebo si zahraj.';
}

/* ---------- 1. ročník a semestry ---------- */
function viewSemester() {
  app.innerHTML = `<div class="band"><h1>1. ročník</h1><p>Zimní semestr 2026/27. Klikni na předmět.</p></div>
  ${celkem()}
  <div class="grid">${sorted().map(subjCard).join('')}</div>
  <div class="row" style="margin-top:16px"><a class="btn" href="#predmety">Vybrat předměty a způsob učení</a></div>
  <details class="viac"><summary>Přidat vlastní předmět</summary><form class="card" id="ownF">
    <p class="mute" style="margin-top:0">Pro předměty bez připraveného materiálu – hlídá jen termín.</p>
    <div class="aform"><input class="f" id="oN" placeholder="Název (např. Ústavní právo)" required aria-label="Název předmětu">
    <select class="f" id="oK" aria-label="Druh"><option>zkouška</option><option>zápočet</option><option>test</option></select>
    <input class="f" id="oD" type="datetime-local" required aria-label="Datum a čas">
    <button class="abtn">Přidat</button></div></form></details>
  <p class="mute" style="margin-top:16px">Letní semestr se otevře po zkouškovém.</p>`;
  $('ownF').onsubmit = e => { e.preventDefault(); P.own.push({ id: 'o' + uid(), name: $('oN').value.trim(), short: $('oN').value.trim(), kind: $('oK').value, exam: $('oD').value }); save(); rerender(); };
}

const CES = ['#2f8fd8', '#5fa832', '#e0812a', '#25a489', '#d23b52', '#8a4bd0', '#d8a013', '#d6489a', '#2c5fc4'];
function cesta(s) {
  const L = [...capL(s).map(c => ({ id: c.id, n: c.n, t: c.t, ...capP(s, c) })), { n: '🏆', t: s.kind === 'zápočet' ? 'Zápočet' : 'Zkouška', end: 1 }];
  return `<div class="cesta">${L.map((x, i) => `<div class="ces ${i % 2 ? 'r' : ''}" style="--c:${x.end ? '#7a1a43' : CES[i % CES.length]}">${x.end ? '' : `<svg viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true"><path d="${i % 2 ? 'M10 0L0 10' : 'M0 0L10 10'}" stroke="var(--c)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`}${x.end ? `<button type="button" disabled aria-label="${esc(x.t)}">${x.n}</button>` : `<a class="cb ${x.m && x.d === x.m ? 'ok' : ''}" href="#kap/${s.id}/${esc(x.id)}" aria-label="${esc(x.t)}">${x.m && x.d === x.m ? '✓' : esc(x.n)}</a>`}<p><span>${esc(x.t)}</span><small>${x.end ? (s.exam ? fmtD(s.exam) : '') : x.d + ' z ' + x.m + ' hotovo'}</small></p></div>`).join('')}</div>`;
}
/* studijní plán po dnech s časy: #plan (všechny předměty), #plan/<předmět> */
let PLN = 7;
const dayName = d => d === T() ? 'Dnes' : d === addD(T(), 1) ? 'Zítra' : parse(d).toLocaleDateString('cs-CZ', { weekday: 'long' }).replace(/^./, c => c.toUpperCase());
const hodin = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
function schedRows(d, L, only, f) {
  return daySched(d, L).rows.filter(x => !f || f(x)).filter(x => !only || !x.pauza && (x.ex || x.s).id === only.id).map(x =>
    x.ex ? `<li class="rzx" style="--c:${col(x.ex)}"><time>${x.a ? toH(x.a) : ''}</time><span><b>${esc(cap(x.ex.kind || 'zkouška'))}: ${esc(x.ex.name)}</b>${x.ex.room ? `<br><span class="mute">${esc(x.ex.room)}</span>` : ''}</span></li>`
    : x.pauza ? `<li class="rzp"><time>${toH(x.a)}</time><span class="mute">${x.pauza} do ${toH(x.b)}</span></li>`
    : `<li class="${x.done ? 'done' : ''} rzc" style="--c:${col(x.s)}"><time>${x.done ? '' : `${toH(x.a)}<small>–${toH(x.b)}</small>`}</time><a href="${learn(x)}">${only ? '' : tagS(x.s)}<b>${esc(x.it.t)}</b><br><span class="mute">${x.it.min || 10} min</span></a><button class="chk ${x.done ? 'on' : ''}" data-done="${x.s.id}|${esc(x.id)}" aria-pressed="${!!x.done}" aria-label="Hotovo: ${esc(x.it.t)}"></button></li>`).join('');
}
const cap = v => v.charAt(0).toUpperCase() + v.slice(1);
/* den rozdělený na bloky: dopoledne, odpoledne, večer; hotové zvlášť dole */
const BLOKY = [['Dopoledne', 'dop', 0, 720], ['Odpoledne', 'odp', 720, 1020], ['Večer', 'vec', 1020, 1e5]];
function bloky(d, L, only) {
  const kdy = x => x.done ? -1 : x.pauza === 'Oběd' ? 719 : x.a ?? 0, R = daySched(d, L).rows.filter(x => !only || !x.pauza && (x.ex || x.s).id === only.id), F = x => !only || (x.ex || x.s)?.id === only.id;
  const H = BLOKY.map(([n, k, a, b]) => { const f = x => kdy(x) >= a && kdy(x) < b, U = R.filter(f).filter(x => x.it && F(x)), h = R.some(x => f(x) && !x.pauza) ? schedRows(d, L, only, f) : ''; if (!h) return '';
    const m = U.reduce((s, x) => s + (x.it.min || 10), 0); return `<div class="blk ${k}"><div class="rzh"><h3>${n}</h3><span>${U.length ? `${U.length} ${ukol(U.length)} · ${hodin(m)}` : ''}</span></div><ol class="rz">${h}</ol></div>`; }).join('');
  const D = R.filter(x => x.done).length;
  return H + (D ? `<details class="viac"><summary>Hotovo: ${D}</summary><ol class="rz">${schedRows(d, L, only, x => x.done)}</ol></details>` : '');
}
let PLO = null; // rozbalené dny v plánu
function viewPlan(only) {
  if (!PLO) PLO = new Set([T()]);
  const t = T(), PD = planDays(), R = RZ(), ES = subjects().filter(s => s.exam && !passed(s) && s.exam.slice(0, 10) >= t && (!only || s.id === only.id)).sort((a, b) => a.exam.localeCompare(b.exam));
  const last = ES.length ? ES.at(-1).exam.slice(0, 10) : t, D = []; for (let d = t; d <= last; d = addD(d, 1)) D.push(d);
  const S = subjects().filter(s => planned(s) && !passed(s) && s.exam && s.exam.slice(0, 10) >= t), no = ES.filter(s => !planned(s) && s.id !== 'uds');
  const card = d => {
    const L = PD[d] || [], mine = only ? L.filter(x => x.s.id === only.id) : L, ds = daySched(d, L), off = (P.volno || {})[d], rows = bloky(d, L, only), SB = [...new Set(mine.map(x => x.s.id))].map(subj), EX = ES.filter(s => s.exam.slice(0, 10) === d), todo = mine.filter(x => !isDone(x.s, x.id)), min = todo.reduce((a, x) => a + (x.it.min || 10), 0);
    return `<details class="card rzd ${d === t ? 'dnesek' : ''}" data-pld="${d}" ${PLO.has(d) ? 'open' : ''}><summary><span><b>${dayName(d)}</b> ${parse(d).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })}</span><span class="tecky">${SB.map(s => `<i class="sdot" style="--c:${col(s)}"></i>${esc(nick(s))}`).join(' ')}</span><span class="mute">${EX.length ? '<strong>' + EX.map(s => esc(cap(s.kind || 'zkouška') + ': ' + nick(s))).join(', ') + '</strong>' : off ? 'volno' : todo.length ? `${todo.length} ${ukol(todo.length)} · ${hodin(min)}` : mine.length ? 'hotovo' : 'nic v plánu'}</span></summary>
     ${rows || `<p class="mute">${off ? 'Volno. Úkoly jsou rozdělené do ostatních dnů.' : mine.length ? 'Hotovo.' : 'Nic v plánu.'}</p>`}
     ${d === t && ds.to > 22 * 60 ? '<p class="hint">Do desíti večer se to nevejde. Udělej první úkol a zbytek se zítra sám rozdělí.</p>' : ''}
     <div class="rzf">${todo.length ? `<label class="mute">Začít v <input type="time" class="f" data-rzd="${d}" value="${R.d[d] || R.od}" aria-label="Začátek učení, ${dayName(d)}"></label>` : ''}<button type="button" class="alink" data-volno="${d}">${off ? 'Zrušit volno' : 'Mám volno'}</button></div></details>`;
  };
  app.innerHTML = `<div class="band ${only ? 'sub1' : ''}" ${only ? `style="--c:${col(only)}"` : ''}>${crumbs(only ? [['1. ročník', '#rocnik'], [only.short || only.name, '#p/' + only.id], ['Plán']] : [['Dnes', '#domu'], ['Studijní plán']])}<h1>Studijní plán${only ? ': ' + esc(only.short || only.name) : ''}</h1>
   <p>${only ? `${cap(only.kind || 'zkouška')}: ${countdown(only).replace(/<[^>]+>/g, '')}. Časy počítají i s ostatními předměty.` : 'Co kdy dělat, den po dni až do poslední zkoušky.'} Co nestihneš, přesune se samo.</p></div>
   <div class="row" style="margin-bottom:12px"><a class="btn s ${only ? '' : 'p'}" href="#plan">Všechny předměty</a>${S.map(s => `<a class="btn s ${only?.id === s.id ? 'p' : ''}" href="#plan/${s.id}"><i class="sdot" style="--c:${col(s)}"></i>${esc(nick(s))}</a>`).join('')}</div>
   ${only || P.nov || (P.bez || {}).v ? '' : `<p style="margin:0 0 12px"><a href="#videa">Plán výroby videí a materiálů</a></p>`}
   <div class="rzs"><label>Obvykle začínám v <input type="time" class="f" id="rzO" value="${R.od}"></label><label><input type="checkbox" id="rzB" ${R.ob ? 'checked' : ''}> Hodina na oběd</label></div>
   ${no.length ? `<p class="hint">${no.map(s => esc(s.name) + ': ' + (s.note ? esc(s.note) : 'vidíš jen termín. K rozpisu úkolů mi chybí materiály.')).join('<br>')}</p>` : ''}
   ${D.slice(0, PLN).map(card).join('')}
   ${D.length > PLN ? `<button class="btn" id="rzM">Ukázat celý plán do ${fmtD(last)}</button>` : ''}`;
  app.querySelectorAll('[data-pld]').forEach(e => e.ontoggle = () => { if (e.open) PLO.add(e.dataset.pld); else PLO.delete(e.dataset.pld); });
  const set = f => { P.rz = Object.assign({}, RZ()); P.rz.d = { ...P.rz.d }; f(P.rz); save(); rerender(); };
  $('rzO').onchange = e => { if (e.target.value) set(r => { r.od = e.target.value; }); }; $('rzB').onchange = e => set(r => { r.ob = e.target.checked ? 1 : 0; });
  app.querySelectorAll('[data-rzd]').forEach(e => e.onchange = () => set(r => { if (e.value) r.d[e.dataset.rzd] = e.value; else delete r.d[e.dataset.rzd]; Object.keys(r.d).forEach(k => { if (k < t) delete r.d[k]; }); }));
  app.querySelectorAll('[data-volno]').forEach(e => e.onclick = () => { const v = P.volno || (P.volno = {}), k = e.dataset.volno; if (v[k]) delete v[k]; else v[k] = 1; Object.keys(v).forEach(x => { if (x < t) delete v[x]; }); save(); rerender(); toast(v[k] ? 'Máš volno. Úkoly jsou v ostatních dnech.' : 'Den je zpátky v plánu.'); });
  if ($('rzM')) $('rzM').onclick = () => { PLN = 99; rerender(); };
}
/* postup po kapitolách pro učení s vytištěným materiálem: video → papír → lekce → kvíz */
const postL = s => s.post || (s.chapters || []).filter(c => c.pdf);
/* kapitoly předmětu (bloky podle papíru, když je předmět má) a jejich kroky */
const capL = s => s.post || s.chapters || [];
const capK = (s, c, M = items(s)) => ['v-' + c.id, 'p-' + c.id, ...c.items.map(x => x.id), 'q-' + c.id].filter(id => M[id]);
const capP = (s, c) => { const K = capK(s, c); return { d: K.filter(id => isDone(s, id)).length, m: K.length }; };
function kroky(s, c) {
  const M = items(s), K = capK(s, c, M), u = K.filter(id => !isDone(s, id)), left = u.reduce((n, id) => n + (M[id].min || 10), 0);
  return `<p class="mute" style="margin-top:0">${!K.length ? 'Tady nejsou žádné povinné kroky.' : u.length ? `Zbývá asi ${hodin(left)}. Dělej to odshora dolů.` : 'Celá kapitola hotová.'}</p>
   <ul class="list">${K.map((id, i) => { const it = M[id], d = isDone(s, id), now = id === u[0]; return `<li class="${d ? 'done' : ''}"><button type="button" class="chk ${d ? 'on' : ''}" data-done="${s.id}|${esc(id)}" aria-pressed="${!!d}" aria-label="Hotovo: ${esc(it.t)}"></button><div style="flex:1;min-width:0"><b>${i + 1}. ${{ v: '', pp: '', kv: '' }[it.k] ?? 'Lekce: '}${esc(it.t.replace(/^\d+\. /, ''))}</b><br><span class="mute">${it.min || 10} min</span></div><a class="btn ${now ? 'p' : ''} s" href="${learn({ s, it })}" aria-label="${now ? 'Začít tady' : 'Otevřít'}: ${esc(it.t)}">${now ? 'Začít tady' : 'Otevřít'}</a></li>`; }).join('')}</ul>`;
}
/* zadání videí do NotebookLM */
const zadani = s => { const L = postL(s).filter(y => y.vid || y.mam); return !L.length || P.nov || (P.bez || {}).v ? '' : `<details class="viac"><summary>Zadání videí do NotebookLM</summary><div class="card" id="poV">
   <p class="mute" style="margin-top:0">V NotebookLM nech u každého videa zaškrtnuté jen uvedené zdroje.</p>
   <ul class="list">${L.map(y => `<li><div><b>${esc(y.n)}. ${esc(y.t)}</b><br>${y.mam ? `<span class="mute">Už máš: ${esc(y.mam)}</span>` : `<span class="mute">Zaškrtni: ${esc(y.vs)}${y.fo ? '<br>Kde to je: ' + esc(y.fo) : ''}</span><div class="row" style="margin-top:8px"><button type="button" class="btn s" data-vz="${y.id}">Zkopírovat zadání</button></div>`}</div></li>`).join('')}</ul></div></details>`; };
/* první nehotová část předmětu: nejdřív z dnešního plánu */
function prvni(s) {
  const M = items(s), id = (plan(s).days[T()] || []).find(x => M[x] && !isDone(s, x)) || order(s).find(x => M[x] && !isDone(s, x));
  return id && { s, it: M[id] };
}
/* tlačítka v hlavičce předmětu: všechno, co předmět umí, na jedno kliknutí */
function funkce(s) {
  const A = new Set(Hry.acts(s).map(x => x[0])), h = k => `#h/${s.id}/${k}`, n = prvni(s), up = planned(s) && !passed(s) && s.exam && between(T(), s.exam) >= 0;
  const sk = window.Skr && Skr.has(s), zap = s.kind === 'zápočet', du = dueList(s.id).length, sl = Pom.list(s.id).length, a = (k, t) => A.has(k) && [t, h(k)];
  const G = [
    ['Učení', [n && ['Učit se teď', learn(n), 'p'], up && ['Plán po dnech', '#plan/' + s.id], (window.SOUB.mat[s.id] || []).length && ['Materiály a videa', `#kniha/${s.id}.m.1`], sk && ['Skripta', '#skripta/' + s.id], sk && ['Tahák', `#skripta/${s.id}/tahak`], a('poslech', 'Audio'), a('osa', 'Velká časová osa'), a('mapy', 'Mapy'), a('lide', 'Prezidenti'), a('cisla', 'Čísla a ústavy'), a('citace', 'Citace'), a('pribehy', 'Příběhy'), A.has('karticky') && ['Pojmy', '#slovnik/' + s.id], s.id === 'rp' && ['Latina', '#slovnik/rp/la']]],
    ['Procvičování', [A.has('karticky') && ['Kartičky', '#k/' + s.id], A.has('popis') && ['Popisování schémat', '#popis/' + s.id], a('pomucky', 'Crazy pomůcky'), a('pripady', 'Příklady ze života'), du && [`Opakovat (${du})`, '#opak/' + s.id], sl && [`Slabá místa (${sl})`, '#slabiny/' + s.id]]],
    ['Zkoušení', [a('test', 'Rychlý test ABCD'), a('kviz', 'Kvíz'), a('ustni', 'Ústní zkoušení'), a('zk', zap ? 'Cvičné zápočty' : 'Cvičné zkoušky'), A.size && ['Hry a opakování', '#h/' + s.id]]]
  ];
  return `<div class="fce">${G.map(([t, L]) => [t, L.filter(Boolean)]).filter(x => x[1].length).map(([t, L]) => `<div class="fg"><span>${t}</span><div class="row">${L.map(([t, u, p]) => `<a class="btn ${p || ''}" href="${u}">${esc(t)}</a>`).join('')}</div></div>`).join('')}</div>`;
}
const pruh = (pc, L) => `<div class="bar"><i style="width:${pc}%"></i></div><div class="meta">${L.filter(Boolean).map(x => `<span>${x}</span>`).join('')}</div>`;
/* stránka kapitoly se záložkami: #kap/<předmět>/<kapitola>[/<záložka>] */
function viewCap(s, id, tab) {
  const L = capL(s), c = L.find(x => x.id === id), i = L.indexOf(c), p = capP(s, c), M = items(s), base = `#kap/${s.id}/${c.id}`;
  const src = (s.chapters || []).filter(x => x.id === c.id || x.items.length && x.items.every(y => c.items.some(z => z.id === y.id))), cards = src.flatMap(x => (x.cards || []).map((y, k) => ({ k: x.id + '.' + k, f: y[0], b: y[1], g: x.t })));
  const ex = c.items.map(x => M[x.id]).filter(x => x && x.ex && x.ex.length), kr = !!(M['v-' + c.id] || M['p-' + c.id] || M['q-' + c.id]), pics = (c.pics || []).map(x => [...(s.people || []), ...(s.maps || [])].find(y => y.id === x)).filter(Boolean);
  const TB = [kr && ['postup', 'Postup'], (ex.length || !kr) && ['vyklad', 'Výklad'], c.items.some(x => (M[x.id]?.q || []).length) && ['kviz', 'Kvíz'], cards.length && ['karty', 'Kartičky'], src.flatMap(x => [...(x.cards || []), ...(x.match || [])]).length >= 6 && src.some(x => x.id === c.id) && ['test', 'Test ABCD'], c.match && c.match.length >= 3 && ['spoj', 'Spojovačka'], c.time && ['osa', 'Časová osa'], pics.length && ['obr', 'Obrázky'], ex.length && src.some(x => x.id === c.id) && ['video', 'Jako video']].filter(Boolean);
  const cur = TB.find(x => x[0] === tab) ? tab : TB[0][0];
  app.innerHTML = `<div class="band sub1" style="--c:${col(s)}">${crumbs([['1. ročník', '#rocnik'], [s.short || s.name, '#p/' + s.id], ['Kapitola ' + c.n]])}
    <h1>${esc(c.t)}</h1>${pruh(p.m ? Math.round(p.d / p.m * 100) : 0, [`Hotovo ${p.d} z ${p.m} částí`, c.p && !/^\d/.test(c.p) ? esc(c.p) : ''])}</div>
   <nav class="ktab" aria-label="Kapitola">${TB.map(([k, t]) => `<a href="${base}/${k}" ${k === cur ? 'class="on" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
   <div id="pane" class="pane"></div>
   <div class="row knav">${i ? `<a class="btn" href="#kap/${s.id}/${L[i - 1].id}">← ${esc(L[i - 1].n)}. ${esc(L[i - 1].t)}</a>` : ''}${L[i + 1] ? `<a class="btn" href="#kap/${s.id}/${L[i + 1].id}" style="margin-left:auto">${esc(L[i + 1].n)}. ${esc(L[i + 1].t)} →</a>` : ''}</div>`;
  const B = $('pane'), hra = f => { HA.app = B; f(); };
  if (cur === 'postup') B.innerHTML = `<div class="card">${kroky(s, c)}</div>`;
  else if (cur === 'kviz') hra(() => Hry.route(s.id, 'kviz', c.id));
  else if (cur === 'test') hra(() => Hry.route(s.id, 'test', c.id));
  else if (cur === 'spoj') hra(() => Hry.route(s.id, 'spoj', c.id));
  else if (cur === 'video') hra(() => Hry.route(s.id, 'video', c.id));
  else if (cur === 'karty') viewCards(s, { el: B, D: cards });
  else if (cur === 'osa') { const O = { ...s, bigTime: c.time }; B.innerHTML = `<div class="row" style="margin-bottom:16px">${c.time.length > 3 ? '<button class="btn p" id="osR">Hra: seřaď události</button>' : ''}</div>${Hry.osaHtml(s, c.time)}`; if ($('osR')) $('osR').onclick = () => hra(() => Hry.osa(O, 'rad')); }
  else if (cur === 'obr') B.innerHTML = `<div class="grid">${pics.map(x => (s.people || []).includes(x) ? Hry.instax(x) : `<figure class="card slide" style="margin:0"><a href="${x.img}" target="_blank" rel="noopener"><img src="${x.img}" alt="${esc(x.t)}" loading="lazy"></a><figcaption><b>${esc(x.t)}</b><br><span class="mute">${esc(x.s)}</span> ${esc(x.d || '')}</figcaption></figure>`).join('')}</div>`;
  else B.innerHTML = `${s.id === 'mudn' && (window.MUDN_PRIBEHY || {})[c.id] ? `<a class="card tile" style="margin-bottom:16px" href="#h/mudn/pribehy/${c.id}"><h2 style="margin-top:0">Příběh: ${esc(MUDN_PRIBEHY[c.id].t)}</h2><p class="mute" style="margin:0">Celá kapitola jako příběh, i k poslechu. Začni tady, pak dej kvíz.</p></a>` : ''}${s.id === 'rp' && (window.RP_AUDIO || {})[c.id] ? `<a class="card tile" style="margin-bottom:16px" href="#h/rp/poslech/${c.id}"><h2 style="margin-top:0">Poslechnout kapitolu</h2><p class="mute" style="margin:0">Namluvený výklad, třeba k vaření.</p></a>` : ''}
    ${(ex.length ? c.items.map(x => M[x.id]).filter(Boolean) : c.items.map(x => M[x.id]).filter(Boolean)).map(x => { const d = isDone(s, x.id); return `<section class="vykl" data-read><h2>${d ? '✓ ' : ''}${esc(x.t)}</h2><p class="mute">${x.p ? esc(x.p) + ' · ' : ''}${x.min || 10} min</p>${x.ex && x.ex.length ? `<ul class="ex">${x.ex.map(y => `<li>${y}</li>`).join('')}</ul>` : ''}<div class="row"><a class="btn p" href="${learn({ s, it: x })}">${d ? 'Projít znovu' : 'Učit se tuhle část'}</a>${x.ex && x.ex.length ? say('Přečíst nahlas') : ''}${d ? '' : `<button type="button" class="btn" data-done="${s.id}|${esc(x.id)}">Už to umím, odškrtnout</button>`}</div></section>`; }).join('') || (cards.length ? '<p class="mute">Tahle kapitola má slovíčka v Kartičkách a Spojovačce.</p>' : '<p class="mute">Tady zatím nic není.</p>')}`;
  const on = app.querySelector('.ktab .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 40;
}
/* plán výroby videí a studijních materiálů přes všechny předměty (VYROBA v data-doplnky.js, hotové v P.vy) */
function viewVyr() {
  const t = T(), V = P.vy = P.vy || {}, W = window.VYROBA.map(([d, n, L]) => ({ d, n, R: L.flatMap(([id, x]) => { const s = subj(id), m = /^v:(\d+)-(\d+)$/.exec(x); if (!s) return [];
    return m ? postL(s).slice(m[1] - 1, m[2]).map(c => ({ k: id + '|' + c.id, s, c, t: `Video ${c.n}: ${c.t}` })) : [{ k: id + '|' + x, s, t: x }]; }) }));
  const all = W.flatMap(w => w.R), dn = all.filter(r => V[r.k]).length;
  app.innerHTML = `${crumbs([['Studijní plán', '#plan'], ['Výroba']])}<h1>Videa a materiály</h1>
   <p class="sub">Co kdy připravit, aby bylo z čeho se učit. Hotovo ${dn} z ${all.length}. Co nestihneš, udělej příští večer.</p>
   ${W.map(w => { const L = w.R, z = L.filter(r => !V[r.k]).length; if (w.d < t && !z) return '';
    return `<section class="card rzd"><div class="rzh"><h2>${dayName(w.d)} <span class="mute">${parse(w.d).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })}</span></h2>${w.d < t ? '<span class="mute">zbylo z dřívějška</span>' : ''}</div>${w.n ? `<p class="mute">${esc(w.n)}</p>` : ''}
     ${L.length ? `<ol class="rz">${L.map(r => `<li class="rzc ${V[r.k] ? 'done' : ''}" style="--c:${col(r.s)}"><div style="flex:1;min-width:0">${tagS(r.s)}<b>${esc(r.t)}</b>${r.c ? `<br><span class="mute">Zaškrtni: ${esc(r.c.vs)}</span><div class="row" style="margin-top:6px"><button type="button" class="btn s" data-vz="${r.s.id}|${r.c.id}">Zkopírovat zadání</button></div>` : ''}</div><button type="button" class="chk ${V[r.k] ? 'on' : ''}" data-vy="${esc(r.k)}" aria-pressed="${!!V[r.k]}" aria-label="Hotovo: ${esc(r.t)}"></button></li>`).join('')}</ol>` : ''}</section>`; }).join('')}
   <p class="hint">Legal English zatím nemá termín, proto tu není. Zadání videí k teorce najdeš na stránce Teorie práva v kartě Můj postup.</p>`;
  app.querySelectorAll('[data-vy]').forEach(b => b.onclick = () => { const k = b.dataset.vy; if (V[k]) delete V[k]; else V[k] = 1; save(); rerender(); });
  app.querySelectorAll('[data-vz]').forEach(b => b.onclick = () => { const [i, c] = b.dataset.vz.split('|'); copyVz(postL(subj(i)).find(x => x.id === c).vid); });
}
async function copyVz(t) { try { await navigator.clipboard.writeText(t); toast('Zkopírováno. Vlož to do NotebookLM.'); } catch (e) { prompt('Zkopíruj si zadání:', t); } }
/* z dnešního plánu ukázat jen tři nejbližší úkoly, zbytek sbalit */
const kratce = h => { const R = h.split(/(?=<li )/).filter(Boolean), z = R.filter(x => !/^<li class="done/.test(x)), a = z.slice(0, 3), b = [...z.slice(3), ...R.filter(x => !z.includes(x))];
  return `${a.length ? `<ol class="rz">${a.join('')}</ol>` : '<p class="mute">Dnes už máš hotovo.</p>'}${b.length ? `<details class="viac"><summary>Ukázat celý den (ještě ${b.length})</summary><ol class="rz">${b.join('')}</ol></details>` : ''}`; };
function viewSubj(s) {
  const t = T(), x = stats(s), ok = passed(s), rk = rank(s), n = s.exam ? between(t, s.exam) : null, C = capL(s), M = items(s);
  const exs = (s.exams || []).map(e => itemRow(s, M[e.id])).join(''), dn = todayList().filter(y => y.s.id === s.id), PD = planDays();
  const checks = (s.checks || []).map((c, i) => { const on = P.checks[s.id]?.[i]; return `<li class="${on ? 'done' : ''}"><button class="chk ${on ? 'on' : ''}" data-chk="${s.id}|${i}" aria-pressed="${!!on}" aria-label="Umím: ${esc(c)}"></button><b style="font-weight:400">${esc(c)}</b></li>`; }).join('');
  const next = Object.keys(PD).sort().find(d => d > t && PD[d].some(y => y.s.id === s.id && !isDone(s, y.id))), today = planned(s) && !ok && n >= 0 ? (dn.length ? [t] : next ? [next] : []) : [];
  const vk = P.vk === 'cesta';
  const vysl = `<div class="card" style="margin-bottom:16px"><h2>${rk === 1 ? 'Jak to dopadlo?' : 'Termín a výsledek'}</h2>
    ${ok ? `<p><span class="tag done">Splněno ✓</span> <span class="mute">${fmtD(ok)}</span></p><button type="button" class="alink" id="undo">${g('Klikla jsem omylem', 'Klikl jsem omylem', 'Omylem')} – vrátit</button>` : `<div class="volba"><button type="button" class="abtn" id="pass">✓ Předmět splněn</button><button type="button" class="abtn ghost" id="again">Příprava na další termín</button></div>
    ${round(s) ? `<p class="mute">Nová příprava běží od ${fmtD(round(s).from)}.${round(s).prev ? ' <button type="button" class="alink" id="rdU">Vrátit zpátky</button>' : ''}</p>${ana(s)?.next ? `<div class="cmp v"><span class="mute">Co příště jinak</span><br>${esc(ana(s).next)}</div>` : ''}<p><a href="#rozbor/${s.id}">${ana(s) ? 'Upravit rozbor' : 'Rozbor: co příště jinak'}</a></p>` : ''}`}
    <details ${ok ? 'hidden' : s.exam ? '' : 'open'}><summary class="mute">Změnit datum</summary><form class="aform" id="exF" style="margin-top:10px"><input class="f" type="datetime-local" id="exD" value="${esc((s.exam || '').slice(0, 16))}" aria-label="Datum a čas zkoušky">
    <div class="row"><button class="abtn">Uložit termín</button>${!isOwn(s) && !P.nov && P.exam[s.id] ? '<button type="button" class="abtn ghost" id="exR">Původní</button>' : ''}${isOwn(s) ? '<button type="button" class="abtn ghost" id="ownDel">Smazat předmět</button>' : ''}</div></form></details></div>`;
  app.innerHTML = `<div class="band sub1" style="--c:${col(s)}">${crumbs([['1. ročník', '#rocnik'], [s.short || s.name]])}
   <h1>${esc(s.name)}</h1>
   <p>${ok ? 'Splněno, gratuluju.' : s.exam ? `${esc(cap(s.kind || 'zkouška'))}: ${fmtD(s.exam)}${s.exam.length > 10 ? ' v ' + s.exam.slice(11, 16) : ''}${s.room ? ', ' + esc(s.room) : ''}. ${n > 0 ? `Zbývá ${n} ${dny(n)}.` : n === 0 ? 'Je to dnes, hodně štěstí.' : 'Termín už proběhl.'}` : 'Termín zatím není.'}</p>
   ${s.pass ? `<p class="bmut">${esc(s.pass)}</p>` : ''}
   ${x ? pruh(ok ? 100 : x.pc, [`Hotovo ${ok ? 100 : x.pc} % · ${x.d} z ${x.n} částí`, `Celkem asi ${hodin(x.all)}${ok ? '' : ', zbývá ' + hodin(x.left)}`, dn.length ? `Dnes ${dn.filter(y => isDone(s, y.it.id)).length} z ${dn.length}` : '']) : ''}
   ${s.built ? funkce(s) : ''}</div>
  ${s.ai && round(s) ? `<p class="hint">Plán je zatím z výtahu podle sylabu.</p>` : s.note && s.id !== 'osp' ? `<p class="hint">${esc(s.note)}</p>` : s.ai ? `<p class="hint">Tohle je zatím jen výtah k tématům podle sylabu ze STAGu. Můžeš si procházet témata a hrát.</p>` : ''}
  ${rk === 1 || !s.built ? vysl : ''}
  ${today.map(d => `<section class="sek"><h2 class="sec">${d === t ? 'Dnešní plán' : `Dnes nic. Další učení: ${dayName(d).toLowerCase()} ${parse(d).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })}`}</h2>${kratce(schedRows(d, PD[d], s))}</section>`).join('')}
  ${C.length ? `<section class="sek"><div class="rzh"><h2 class="sec">Kapitoly</h2><div class="row vk" role="group" aria-label="Zobrazení kapitol"><button type="button" class="btn s ${vk ? '' : 'p'}" data-vk="seznam" aria-pressed="${!vk}">Seznam</button><button type="button" class="btn s ${vk ? 'p' : ''}" data-vk="cesta" aria-pressed="${vk}">Moje cesta</button></div></div>
   ${vk ? cesta(s) : `<div class="kapl">${C.map(c => { const p = capP(s, c), hot = p.m && p.d === p.m; return `<a class="kap ${hot ? 'done' : ''}" style="--c:${col(s)}" href="#kap/${s.id}/${c.id}"><i>${esc(c.n)}</i><span><b>${esc(c.t)}</b>${c.p && !/^\d/.test(c.p) ? `<small>${esc(c.p)}</small>` : ''}</span><em>${hot ? '✓ hotovo' : p.m ? p.d + ' z ' + p.m : ''}</em></a>`; }).join('')}</div>`}</section>` : ''}
  ${exs ? `<details class="viac"><summary>Cvičné ${s.kind === 'zápočet' ? 'zápočty' : 'zkoušky'} k odškrtnutí</summary><div class="card"><ul class="list">${exs}</ul></div></details>` : ''}
  ${checks ? `<details class="viac"><summary>Než půjdeš ${s.kind === 'zápočet' ? 'na zápočet' : 'na zkoušku'}</summary><div class="card"><ul class="list">${checks}</ul></div></details>` : ''}
  ${zadani(s)}
  ${rk === 1 || !s.built ? '' : `<details class="viac"><summary>Termín a výsledek</summary>${vysl}</details>`}`;
  if ($('poV')) $('poV').querySelectorAll('[data-vz]').forEach(b => b.onclick = () => copyVz(postL(s).find(y => y.id === b.dataset.vz).vid));
  app.querySelectorAll('[data-vk]').forEach(b => b.onclick = () => { P.vk = b.dataset.vk; save(); rerender(); });
  if ($('pass')) $('pass').onclick = () => { P.passed[s.id] = T(); save(); const nb = checkBadges(); celebrate('🏆', s.name + ': splněno!', 'Gratuluju! Tohle je velká věc.', s, unlock(), nb, 4); save(); rerender(); };
  if ($('again')) $('again').onclick = () => askRound(s);
  if ($('rdU')) $('rdU').onclick = () => { if (confirm('Vrátit předmět do stavu před novou přípravou? Úkoly odškrtnuté od té doby se ztratí.')) { undoRound(s); rerender(); toast('Vráceno.'); } };
  if ($('undo')) $('undo').onclick = () => { delete P.passed[s.id]; save(); rerender(); };
  $('exF').onsubmit = e => { e.preventDefault(); const v = $('exD').value; if (!v) return; delete P.passed[s.id]; if (isOwn(s)) P.own.find(o => o.id === s.id).exam = v; else P.exam[s.id] = v; save(); rerender(); toast('Termín uložen.'); };
  if ($('exR')) $('exR').onclick = () => { delete P.exam[s.id]; save(); rerender(); };
  if ($('ownDel')) $('ownDel').onclick = () => { if (confirm('Smazat předmět ' + s.name + '?')) { P.own = P.own.filter(o => o.id !== s.id); save(); location.hash = '#zimni'; } };
}

/* ---------- úkol: mikrokroky, předčítání, fokus, „příště začni tady“ ---------- */
function steps(s, it) {
  if (it.steps) return it.steps;
  const L = [it.p ? 'Připrav si materiál: ' + it.p : 'Připrav si materiál a vodu', 'Spusť časovač na ' + (it.min || 10) + ' minut'];
  if (it.task) L.push('Přečti si zadání (klidně nahlas 🔊)');
  if (it.ex?.length) L.push('Projdi body „Co si zapamatovat“ (' + it.ex.length + ')');
  if (it.q?.length) L.push('Odpověz na ' + it.q.length + ' ' + (it.q.length < 5 ? 'otázky' : 'otázek') + ' – nejdřív ' + g('sama', 'sám', 'bez nápovědy') + ', pak si odpověď ukaž');
  L.push('Klikni na Hotovo 🎉');
  return L;
}
function viewItem(s, id) {
  const it = items(s)[id];
  if (!it) { location.hash = '#p/' + s.id; return; }
  const d = isDone(s, id), K = key(s, id), MS = P.ms[K] || {}, stp = steps(s, it), msd = stp.filter((x, i) => MS[i]).length, les = hasLes(it);
  const qa = (it.q || []).map((q, i) => {
    const pair = Array.isArray(q) ? q : [q, it.s?.[i]];
    const o = P.open[K + i];
    return `<div class="q" data-read><b>${i + 1}.</b> ${esc(pair[0]).replace(/\n/g, '<br>')}${say('Přečíst otázku')}
      ${pair[1] ? (o ? `<div class="a" data-read>${esc(pair[1]).replace(/\n/g, '<br>')}${say('Přečíst odpověď')}</div>` : `<div class="row" style="margin-top:8px"><button class="btn s" data-open="${esc(K + i)}">Ukázat odpověď</button></div>`) : ''}</div>`;
  }).join('');
  const nt = P.next && P.next.s === s.id && P.next.id === id ? P.next.t : '';
  app.innerHTML = `<div class="item" style="--c:${col(s)}">${crumbs([['1. ročník', '#rocnik'], [s.short || s.name, '#p/' + s.id], [it.t]])}
  <span class="tag c" style="--c:${col(s)}">${esc({ b: 'čtení + kvíz', z: 'zkus ' + g('sama', 'sám', 'to'), x: 'cvičná zkouška', r: 'opakování', v: 'video', pp: 'papír a zvýrazňovač', kv: 'procvičení' }[it.k] || 'úkol')}</span>
  <h1 style="margin-top:8px">${esc(it.t)}</h1>
  <p class="sub">${it.ch ? 'Kapitola ' + esc(it.ch.n) + ' · ' : ''}${it.k === 'v' ? esc(s.name) : esc(it.p || '')} · ${it.min || 0} min</p>
  ${les ? `<div class="now"><div class="t"><b>${P.les[K] ? 'Pokračuj, kde ' + g('jsi přestala', 'jsi přestal', 'to minule skončilo') : 'Projdi si to krok za krokem'}</b><span>${window.Skr && Skr.forItem(s, it) ? 'Přečteš část ze skript, hned si ji ověříš, roztřídíš pojmy a na konci napíšeš odpověď jako u zkoušky.' : 'Tipneš si, přečteš kousek, hned si ho ověříš. Na konci to umíš říct vlastními slovy.'}</span></div><a class="btn p" href="#uc/${s.id}/${encodeURIComponent(id)}">${P.les[K] ? 'Pokračovat' : 'Učit se'}</a></div>` : ''}
  ${it.go ? `<div class="now"><div class="t"><b>Připravená?</b><span>Až skončíš, vrať se sem a klikni na Hotovo.</span></div><a class="btn p" href="${it.go}">Spustit</a></div>`.replace('Připravená', g('Připravená', 'Připravený', 'Jdeme na to')) : ''}
  ${P.words?.[K] ? `<div class="card" style="margin-bottom:14px" data-read><h2>Tvými slovy ${say()}</h2><p style="margin:0">${esc(P.words[K])}</p></div>` : ''}
  ${it.k === 'v' ? '<div id="vidB"></div>' : ''}
  ${d ? '' : casU(s, it)}
  <div class="row">${SET().cas === false ? `<button class="btn" id="go">▶ Časovač ${it.min || 10} min</button>` : ''}<a class="btn" href="#fokus/${s.id}/${encodeURIComponent(id)}">🎯 Fokus</a><button class="btn" id="two">⏱ Jen 2 minuty</button>
   <button class="btn" data-done="${s.id}|${esc(id)}" aria-pressed="${d}">${d ? '✓ Hotovo (zrušit)' : 'Hotovo'}</button></div>
  <details class="card ms" ${msd < stp.length && !d && !les ? 'open' : ''}><summary><b>Mikrokroky</b> <span class="mute">${msd} z ${stp.length}</span></summary>
   <ul class="list">${stp.map((x, i) => `<li class="${MS[i] ? 'done' : ''}"><button class="chk ${MS[i] ? 'on' : ''}" data-ms="${esc(K)}|${i}" aria-pressed="${!!MS[i]}" aria-label="Krok ${i + 1}: ${esc(x)}"></button><b style="font-weight:400">${esc(x)}</b></li>`).join('')}</ul></details>
  ${window.Skr && Skr.forItem(s, it) ? `<p><a href="#skripta/${s.id}/${Skr.forItem(s, it)}">Jen si přečíst tenhle okruh ve skriptech</a></p>` : ''}
  ${it.task ? `<div class="task" data-read>${esc(it.task)}${say('Přečíst zadání')}</div>` : ''}
  ${it.src && it.k === 'x' ? `<p class="mute">${esc(it.src)}</p>` : ''}
  ${it.lat ? `<div class="lat" data-read>${esc(it.lat)}${say()}</div>` : ''}${it.cz ? `<p data-read>${esc(it.cz)}${say()}</p>` : ''}
  ${it.ex?.length ? `<div class="card" style="margin:16px 0" data-read><h2>Co si zapamatovat ${say('Přečíst body')}</h2><ul class="ex">${it.ex.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
  ${qa ? `<div class="card" style="margin:16px 0"><h2>${it.k === 'x' ? 'Otázky' : 'Kvíz'}</h2><p class="mute" style="margin-top:0">Nejdřív odpověz nahlas nebo na papír, pak si odpověď zkontroluj.</p>${qa}</div>` : ''}
  <form class="card nextf" id="nxF"><label class="fld"><span>📌 Příště začni tady <small class="mute">– jedna věta, kde budeš pokračovat</small></span>
   <input class="f" id="nxI" value="${esc(nt)}" placeholder="Např. od otázky 3, str. 41"></label><button class="btn s">Uložit</button></form>
  <div class="row" style="margin-top:16px"><button class="btn p" data-done="${s.id}|${esc(id)}" data-next="1">${d ? 'Další úkol →' : 'Hotovo, další →'}</button></div></div>`;
  if (it.k === 'v' && window.Vid) Vid.attach(s, it);
  casDraw(); if ($('go')) $('go').onclick = () => timerStart(it.min || 10, it.t, 'work', { s: s.id, id });
  $('two').onclick = () => timerStart(2, it.t, 'two', { s: s.id, id });
  $('nxF').onsubmit = e => { e.preventDefault(); const v = $('nxI').value.trim(); P.next = v ? { t: v, s: s.id, id, at: Date.now() } : null; save(); toast(v ? 'Uloženo. Příště to uvidíš hned na začátku.' : 'Smazáno.'); };
}

/* ---------- učení krok za krokem (#uc) a opakování (#opak) ----------
   Na obrazovce je vždy jen jeden krok: tip → čtení → doplňovačka z přečteného → otázky zpaměti → vlastními slovy. */
let LES = null;
const otaz = n => n === 1 ? 'otázku' : n < 5 ? 'otázky' : 'otázek';
const hasLes = it => !!(it && it.k !== 'x' && (it.k === 'o' || it.ex?.length || qs(it).some(q => q[1])));
const learn = x => (hasLes(x.it) ? '#uc/' : '#u/') + x.s.id + '/' + encodeURIComponent(x.it.id);
const plain = h => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const flat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const bolds = h => [...String(h).matchAll(/<b>(.*?)<\/b>/g)].map(m => plain(m[1])).filter(x => x.length > 2 && x.length < 46);
/* doplňovačka: z věty se schová zvýrazněný pojem, špatné možnosti jsou pojmy stejného druhu z téhož předmětu */
function cloze(s, it, h) {
  const all = plain(h), num = x => /\d/.test(x), cap = x => /^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/.test(x);
  for (const w of bolds(h)) {
    if (all.split(w).length !== 2) continue;
    const pool = c => c.items.flatMap(i => (i.ex || []).flatMap(bolds));
    const near = it.ch ? pool(it.ch) : [], far = s.chapters.flatMap(pool), fa = flat(all), fw = flat(w);
    const ok = [...new Set([...near, ...far])].filter(x => !fa.includes(flat(x)) && !flat(x).includes(fw) && num(x) === num(w));
    const sh = x => x.replace(/\d+/g, n => n.length > 3 ? '9999' : '9').replace(/\p{L}+/gu, 'a'), S = sh(w);
    ok.sort((a, b) => (num(w) ? (sh(a) !== S) - (sh(b) !== S) : 0) || (cap(a) !== cap(w)) - (cap(b) !== cap(w)) || Math.abs(a.length - w.length) - Math.abs(b.length - w.length));
    if (ok.length < 3) continue;
    const i = [...h.matchAll(/<b>(.*?)<\/b>/g)].find(m => plain(m[1]) === w);
    return { w, html: h.slice(0, i.index) + '<span class="blank" aria-label="vynechané slovo">&nbsp;</span>' + h.slice(i.index + i[0].length), wrong: ok.slice(0, 7).sort(() => Math.random() - .5).slice(0, 3) };
  }
  return null;
}
let FULL = ''; // úkol, u kterého si řekla o celou lekci i s textem
function lesSteps(s, it, full) {
  if (it.k === 'o') { const M = items(s), c = s.chapters.find(x => x.id === it.cid); return backQ(s, c).map(([id, i]) => ({ t: 'q', s, it: M[id], i })); }
  const sk = window.Skr && Skr.forItem(s, it) && Skr.steps(s, it, s.kratce && !full); if (sk) return sk;
  const Q = qs(it).map((q, i) => ({ t: 'q', s, it, i })).filter(x => qs(it)[x.i][1]), ex = it.ex || [], L = [], wait = [];
  if (Q.length && ex.length) L.push({ t: 'tip', i: Q[0].i });
  if (it.task || it.lat) L.push({ t: 'task' });
  for (let i = 0; i < ex.length; i += 2) {
    L.push({ t: 'cti', ex: ex.slice(i, i + 2), n: i / 2 + 1, all: Math.ceil(ex.length / 2) });
    ex.slice(i, i + 2).forEach(h => { const c = cloze(s, it, h); if (c) wait.push({ t: 'dopln', c }); });
    if (wait.length) L.push(wait.shift());
  }
  if (wait.length) L.push(wait.shift());
  L.push(...Q);
  if (ex.length) L.push({ t: 'slova' });
  return L;
}
function viewLesson(s, id) {
  const it = items(s)[id];
  if (!hasLes(it)) { location.replace('#u/' + s.id + '/' + encodeURIComponent(id || '')); return; }
  if (!LES && window.Skr && Skr.forItem(s, it) && !Skr.ready(s) && !Skr.off) {
    const h = location.hash; app.innerHTML = '<p class="mute">Připravuju lekci…</p>';
    Skr.load(s.id).catch(() => { Skr.off = 1; }).then(() => { if (location.hash === h) viewLesson(s, id); if (Skr.off) setTimeout(() => { Skr.off = 0; }, 1000); });
    return;
  }
  if (!LES) { const k = key(s, id), L = lesSteps(s, it, FULL === k); LES = { k, s, it, L, i: Math.min(P.les?.[k] || 0, L.length - 1), ok: 0, n: 0, txt: '', shown: 0 }; }
  drawLes();
}
/* krátký trénink slabých míst: jedno téma, nebo výběr z nejslabších */
function viewTrain(sid, id) {
  if (LES) return drawLes();
  const s = subj(sid), sks = (s ? [s] : subjects()).filter(x => window.Skr && Skr.has(x) && !Skr.ready(x));
  const go = () => { const L = Pom.trainSteps(s && s.id, id); if (!L.length) { location.replace('#slabiny'); return; } LES = { rep: 1, tr: 1, s: L[0].s, it: L[0].it, L, i: 0, ok: 0, n: 0, txt: '', shown: 0, sid: s && s.id }; drawLes(); };
  if (!sks.length) return go();
  const h = location.hash; app.innerHTML = '<p class="mute">Připravuju trénink…</p>';
  Promise.all(sks.map(x => Skr.load(x.id).catch(() => {}))).then(() => { if (location.hash === h) go(); });
}
function viewRepeat(sid) {
  if (!LES) {
    const L = dueList(sid).slice(0, 10).map(x => ({ t: 'q', s: x.s, it: x.it, i: x.i, top: 1 }));
    if (!L.length) { app.innerHTML = `${crumbs([['Dnes', '#domu'], ['Opakování']])}<h1>Opakování</h1><div class="now"><div class="t"><b>Teď není co opakovat</b><span>Otázky, na které odpovíš při učení, se sem samy vrátí ve správný den.</span></div><a class="btn p" href="#domu">Domů</a></div>`; return; }
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    LES = { rep: 1, L, i: 0, ok: 0, n: 0, txt: '', shown: 0, sid };
  }
  drawLes();
}
/* ve vzorové odpovědi zvýrazní slova, která v odpovědi zazněla (bez ohledu na koncovky a háčky) */
function marked(a, mine) {
  const W = new Set((flat(mine).match(/[a-z0-9]{4,}/g) || []).map(x => x.slice(0, 5))); let n = 0;
  const h = esc(a).replace(/[\p{L}\d]{4,}/gu, w => W.has(flat(w).slice(0, 5)) ? (n++, '<mark>' + w + '</mark>') : w).replace(/\n/g, '<br>');
  return { h, n };
}
const nl = t => esc(t).replace(/\n/g, '<br>');
function drawLes() {
  const Z = LES, x = Z.L[Z.i];
  if (!x) return endLes();
  const out = Z.rep ? '#' + (Z.sid ? 'p/' + Z.sid : 'domu') : '#u/' + Z.s.id + '/' + encodeURIComponent(Z.it.id), it = x.it || Z.it, s = x.s || Z.s;
  const H = (tag, h, b) => `<span class="tag c" style="--c:${col(s)}">${tag}</span><h1 tabindex="-1" id="lH">${h}</h1>${b}`;
  const nxt = t => `<div class="row"><button class="btn p" id="lN">${t}</button></div>`;
  let b = '';
  if (x.t === 'tip') b = H('Nejdřív tip', nl(qs(it)[x.i][0]), `<p class="mute">Ještě to vědět nemáš. Zkus hádat, díky tomu si odpověď líp zapamatuješ.</p><textarea id="lT" aria-label="Tvůj tip" placeholder="Tipuju, že…"></textarea>${nxt('Mám tip')}`);
  if (x.t === 'task') b = H(it.lat ? 'Pramen' : 'Čtení', it.lat ? 'Přečti si text' : 'Otevři si materiál', `${it.task ? `<p data-read>${esc(it.task)}${say('Přečíst zadání')}</p>` : ''}${it.p ? `<p class="mute">Kde to je: ${esc(it.p)}</p>` : ''}${it.lat ? `<div class="lat" data-read>${esc(it.lat)}${say()}</div>` : ''}${it.cz ? `<p data-read>${esc(it.cz)}${say()}</p>` : ''}${it.ex?.length && !it.lat ? '<p class="mute">Nemáš ho u sebe? Nevadí, hlavní body ti hned ukážu.</p>' : ''}${nxt('Hotovo, dál')}`);
  if (x.t === 'cti') b = H(`Kousek ${x.n} z ${x.all}`, 'Zapamatuj si', `<div data-read><ul class="ex">${x.ex.map(e => `<li>${e}</li>`).join('')}</ul>${say('Přečíst nahlas')}</div>${nxt('Mám to')}`);
  if (x.t === 'dopln') {
    x.o = x.o || [x.c.w, ...x.c.wrong].sort(() => Math.random() - .5);
    b = H('Zkus si to', x.c.h || 'Co tu chybí?', `<p class="qq" style="font-size:18px;line-height:1.6">${x.c.html}</p><div class="opts">${x.o.map((o, j) => `<button class="opt ${x.a == null ? '' : o === x.c.w ? 'ok' : j === x.a ? 'bad' : ''}" data-lo="${j}" ${x.a == null ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>
      <div role="status">${x.a == null ? '' : `<p><b>${x.o[x.a] === x.c.w ? '✓ Přesně tak.' : 'Správně je: ' + esc(x.c.w) + '.'}</b></p>${nxt('Další')}`}</div>`);
  }
  if (x.t === 'q') {
    const [q, a] = qs(it)[x.i];
    if (!Z.shown) b = H(x.again ? 'Ještě jednou' : x.top ? esc(s.short || s.name) + ' · ' + esc(it.t) : 'Zpaměti', nl(q), `<p class="mute">Odpověz bez koukání. Napiš to, nebo řekni nahlas. Stačí hesla.</p><textarea id="lT" aria-label="Tvoje odpověď" placeholder="Moje odpověď…">${esc(Z.txt)}</textarea>
      ${Z.hint ? `<p class="mute">Začíná to takhle: <b>${esc(a.split(/\s+/).slice(0, 4).join(' '))}…</b></p>` : ''}<div class="row"><button class="btn p" id="lS">Zkontrolovat</button>${Z.hint || a.split(/\s+/).length < 9 ? '' : '<button class="btn" id="lH2">Napověz mi</button>'}</div>`);
    else { const m = marked(a, Z.txt); b = H('Porovnej', nl(q), `${Z.txt.trim() ? `<div class="cmp"><span class="mute">Tvoje odpověď</span><br>${nl(Z.txt)}</div>` : ''}<div class="cmp v" data-read><span class="mute">Správná odpověď</span><br>${m.h}${say('Přečíst odpověď')}</div>${m.n ? '<p class="mute">Zvýrazněné je to, co zaznělo i u tebe.</p>' : ''}
      <p style="margin-bottom:8px"><b>Jak ti to šlo?</b></p><div class="vote"><button class="btn" data-lv="0">${g('Nevěděla', 'Nevěděl', 'Nevím')}</button><button class="btn" data-lv="1">Napůl</button><button class="btn" data-lv="2">${g('Věděla', 'Věděl', 'Vím')}</button></div>`); }
  }
  if (x.t === 'slova') b = H('Poslední krok', 'Řekni to vlastními slovy', `<p>Vysvětli to jednou nebo dvěma větami tak, aby to pochopil i někdo, kdo práva nestuduje.</p><textarea id="lT" aria-label="Vlastními slovy" placeholder="Jde o to, že…">${esc(Z.txt || P.words?.[Z.k] || '')}</textarea><div class="row"><button class="btn p" id="lW">Uložit a dokončit</button><button class="btn" id="lN">${g('Řekla jsem', 'Řekl jsem', 'Řečeno')}${g(' to', ' to', '')} nahlas</button></div>`);
  if (window.Skr) b = b || Skr.draw(Z, x, H, nxt);
  app.innerHTML = `<div class="les ${['sk', 'nakr', 'pop'].includes(x.t) ? 'skw' : ''}"><div class="lt"><div class="bar" style="--c:${col(s)}" role="progressbar" aria-label="Postup" aria-valuemin="0" aria-valuemax="${Z.L.length}" aria-valuenow="${Z.i}"><i style="width:${Math.round(Z.i / Z.L.length * 100)}%"></i></div><a class="alink" href="${out}">Skončit</a></div>${Z.rep ? '' : casU(Z.s, Z.it)}<div class="card">${b}</div>
    <p class="mute" style="text-align:center">${Z.rep ? '' : 'Můžeš kdykoliv skončit, pokračovat budeš tady.'}</p></div>`;
  const go = () => { Z.i++; Z.txt = ''; Z.shown = 0; Z.hint = 0; if (!Z.rep) { P.les = P.les || {}; P.les[Z.k] = Z.i; save(); } drawLes(); scrollTo(0, 0); $('lH')?.focus({ preventScroll: true }); };
  const T_ = $('lT'); if (T_) T_.oninput = () => { Z.txt = T_.value; };
  if (s.kratce && Z.i === 0 && FULL !== Z.k && Skr.forItem(s, it)) { app.querySelector('.les').insertAdjacentHTML('beforeend', `<p class="mute" style="margin-top:22px">Krátká verze po přečtení papíru. <button type="button" class="alink" id="lFull">Chci celou lekci i s textem</button></p>`);
    $('lFull').onclick = () => { FULL = Z.k; LES = null; viewLesson(s, it.id); }; }
  if ($('lN')) $('lN').onclick = go;
  if (!Z.rep) { if (!Z.casOk) { Z.casOk = 1; casAuto(); } else casDraw(); }
  if (window.Skr) Skr.bind(Z, x, drawLes, go);
  if ($('lW')) $('lW').onclick = () => { const v = T_.value.trim().slice(0, 600); P.words = P.words || {}; if (v) P.words[Z.k] = v; go(); };
  if ($('lS')) $('lS').onclick = () => { Z.txt = T_.value; Z.shown = 1; drawLes(); $('lH').focus({ preventScroll: true }); };
  if ($('lH2')) $('lH2').onclick = () => { Z.txt = T_.value; Z.hint = 1; drawLes(); $('lT').focus(); };
  app.querySelectorAll('[data-lo]').forEach(o => o.onclick = () => { if (x.a != null) return; x.a = +o.dataset.lo; const S = x.s || Z.s, I = x.it || Z.it; if (S && I) Pom.log(S.id, I.id, x.o[x.a] === x.c.w ? 1 : 0, (x.c.h && x.c.h !== 'Co platí?' ? '' : plain(x.c.html).replace(/\s+/g, ' ').slice(0, 60) + ' … ') + x.c.w); save(); drawLes(); $('lN').focus(); });
  app.querySelectorAll('[data-lv]').forEach(o => o.onclick = () => {
    const v = +o.dataset.lv;
    if (!x.again) { rate(s, it.id, x.i, v); Z.n++; if (v === 2) Z.ok++; }
    // co nešlo, vrátí se ještě jednou na konci (před „vlastními slovy“)
    if (v < 2 && !x.again) { const at = Z.L.findIndex(y => y.t === 'slova' || y.t === 'pis'); Z.L.splice(at < 0 ? Z.L.length : at, 0, { ...x, again: 1 }); }
    save(); go();
  });
}
function endLes() {
  const Z = LES, back = Z.n - Z.ok;
  const res = Z.n ? `<b>${g('Věděla jsi', 'Věděl jsi', 'Správně')} ${Z.ok} z ${Z.n}</b>` : '<b>Hotovo</b>';
  const txt = back ? `Zbytek ti zítra vrátím k zopakování, ať to sedne.` : 'Za pár dní se tě na to zeptám znovu, ať to nezapomeneš.';
  if (Z.tr) {
    stamp(1); save(); const w = Pom.list(Z.sid).length;
    app.innerHTML = `<div class="les"><h1>Trénink hotový</h1><div class="now"><div class="t"><b>Dobrá práce</b><span>${w ? 'Co se povedlo, ze seznamu ubývá. Zbytek počká na příště.' : 'Seznam slabých míst je prázdný.'}</span></div></div><div class="row"><a class="btn p" href="#slabiny${Z.sid ? '/' + Z.sid : ''}">Zpátky na seznam</a><a class="btn" href="#domu">Pro teď stačí</a></div></div>`;
    return;
  }
  if (Z.rep) {
    P.opk = T(); stamp(1); save(); const more = dueList(Z.sid).length;
    app.innerHTML = `<div class="les"><h1>Zopakováno</h1><div class="now"><div class="t">${res}<span>${txt}</span></div></div><div class="row">${more ? '<button class="btn p" id="lM">Ještě pár otázek</button>' : ''}<a class="btn ${more ? '' : 'p'}" href="#domu">Domů</a></div></div>`;
    if ($('lM')) $('lM').onclick = () => { LES = null; viewRepeat(Z.sid); };
    return;
  }
  delete P.les[Z.k]; const s = subj(Z.s.id), was = isDone(s, Z.it.id);
  if (!Z.end) { Z.end = 1; if (!was) { P.done[Z.k] = T(); save(); onTaskDone(s, Z.it.id); } save(); }
  const n = leftToday()[0], id = n ? null : nextIn(s, Z.it.id), nx = n || (id ? { s, it: items(s)[id] } : null);
  app.innerHTML = `<div class="les"><h1>${esc(Z.it.t)}: hotovo</h1><div class="now"><div class="t">${res}<span>${txt}</span></div></div>
    <div class="row">${nx ? `<a class="btn p" href="${learn(nx)}">Další: ${esc(nx.it.t)}</a>` : ''}<a class="btn" href="#domu">Pro teď stačí</a></div></div>`;
}

/* ---------- fokus režim ---------- */
const BUDDY = ['Jsem tady s tebou. Jedeme.', 'Svítím ti na papír. Pokračuj.', 'Jeden krok po druhém.', 'Nemusí to být dokonalé. Stačí pokračovat.', 'Klidně se napij. Počkám.', 'Když se ztratíš, vrať se na poslední větu, které rozumíš.', 'Zkus si říct nahlas, co jsi teď četla.'.replace('jsi teď četla', g('jsi teď četla', 'jsi teď četl', 'bylo v textu'))];
function viewFocus(s, id) {
  const it = s && items(s)[id], S = SET();
  const tl = it ? it.t : (P.focusT || '');
  app.innerHTML = `<div class="focus">
   <div class="row" style="justify-content:space-between"><span class="tag">🎯 Fokus režim</span><button class="btn s" id="fX">Odejít z fokusu</button></div>
   ${it ? `<h1 data-read>${esc(it.t)}${say()}</h1><p class="sub">${esc(s.short || s.name)}${it.p ? ' · ' + esc(it.p) : ''}</p>${it.task ? `<div class="task" data-read>${esc(it.task)}${say('Přečíst zadání')}</div>` : ''}`
     : `<h1>Na čem teď pracuješ?</h1><input class="f wide" id="fT" value="${esc(tl)}" placeholder="Např. čtení skript str. 20–30" aria-label="Na čem pracuješ">`}
   <div class="fgrid">
    <div class="bigt" id="bigT"></div>
    <div>
     ${TM ? `<div class="row"><button class="btn p" id="fP"></button><button class="btn" id="fS">Ukončit blok</button></div>`
       : `<p class="mute" style="margin:0 0 8px">Jak dlouhý blok?</p><div class="row">${[2, 10, 15, 25, 40].map(m => `<button class="btn ${m === (it?.min || 25) ? 'p' : ''}" data-fm="${m}">${m === 2 ? 'Jen 2 min' : m + ' min'}</button>`).join('')}</div>`}
     <div class="row" style="margin-top:14px">${noiseSel('fN')}<label class="mute">hlasitost <input type="range" id="fV" min="0.05" max="1" step="0.05" value="${S.vol}"></label></div>
     <div class="row" style="margin-top:14px"><button class="btn" id="fK">💭 Napadlo mě…</button>${it ? `<button class="btn p" data-done="${s.id}|${esc(id)}" data-next="1">${isDone(s, id) ? '✓ Hotovo' : 'Hotovo'}</button>` : ''}</div>
     <div id="fPark">${parkList()}</div>
    </div>
   </div>
   ${S.buddy ? `<div class="buddy" aria-live="polite"><span class="br apob">${Partak.svg()}</span>
     <div><b>${esc(Partak.jm())}</b><p id="bTx">${TM ? pick(BUDDY) : 'Vyber si délku bloku a já budu svítit, dokud neskončíš.'}</p></div></div>` : ''}
  </div>`;
  timerDraw();
  inc('focusVisit', 0);
  $('fX').onclick = () => modal(`<h2>Odcházíš z fokusu</h2><form class="aform" id="lvF"><label class="fld"><span>📌 Kde budeš příště pokračovat? <small class="mute">(nepovinné)</small></span><input class="f" id="lvI" placeholder="Např. str. 34, otázka 2"></label>
     <div class="row"><button class="abtn">Uložit a odejít</button><button type="button" class="abtn ghost" id="lvN">Jen odejít</button></div></form>`, () => {
    const go = () => { closeModal(); location.hash = it ? '#u/' + s.id + '/' + encodeURIComponent(id) : '#domu'; };
    $('lvF').onsubmit = e => { e.preventDefault(); const v = $('lvI').value.trim(); if (v) { P.next = { t: v, s: it ? s.id : null, id: it ? id : null, at: Date.now() }; save(); } go(); };
    $('lvN').onclick = go;
  });
  app.querySelectorAll('[data-fm]').forEach(b => b.onclick = () => {
    const m = +b.dataset.fm, lab = it ? it.t : ($('fT').value.trim() || 'Fokus');
    if (!it) P.focusT = $('fT').value.trim();
    timerStart(m, lab, m === 2 ? 'two' : 'work', it && { s: s.id, id }); inc('focus'); save(); checkBadges().forEach(b => toast('Nový odznak: ' + bName(b) + ' ' + b[1]));
    if (S.noise && !NZ.kind) noise(S.noise);
    rerender();
  });
  if ($('fP')) $('fP').onclick = tmToggle;
  if ($('fS')) $('fS').onclick = () => { TM = null; rerender(); };
  $('fN').onchange = e => noise(e.target.value);
  $('fV').oninput = e => { P.set.vol = +e.target.value; save(); if (NZ.kind) noise(NZ.kind); };
  $('fK').onclick = park;
}
setInterval(() => { const b = $('bTx'); if (b) b.textContent = pick(BUDDY); }, 10 * 60e3);

/* ---------- hry ---------- */
let QI = 0;
/* ---------- slovníček: kartičky všech předmětů, latina a právnická angličtina na jednom místě ---------- */
let DI = { q: '', s: '', l: '' };
const LANG = { cs: 'čeština', la: 'latina', en: 'angličtina' };
function dict() {
  const O = [];
  subjects().forEach(s => (s.chapters || []).forEach(c => (c.cards || []).forEach(x => O.push({ a: x[0], b: plain(x[1]), s: s.id, l: s.id === 'le' ? 'en' : 'cs' }))));
  (window.RP_LAT || []).forEach(x => O.push({ a: x[1], b: plain(x[2]), s: 'rp', l: 'la' }));
  (window.LE_LAT || []).forEach(x => O.push({ a: x[0], b: x[1], s: 'le', l: 'la' }));
  const seen = new Set();
  return O.filter(x => { const k = flat(x.a) + '|' + x.s; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => x.a.localeCompare(y.a, 'cs'));
}
function viewDict() {
  const D = dict(), ids = [...new Set(D.map(x => x.s))].map(subj).filter(Boolean);
  const seg = (k, L) => `<div class="row dseg" role="group">${L.map(([v, t]) => `<button class="btn s ${DI[k] === v ? 'p' : ''}" data-di="${k}|${v}" aria-pressed="${DI[k] === v}">${esc(t)}</button>`).join('')}</div>`;
  app.innerHTML = `${crumbs(DI.z ? [['1. ročník', '#rocnik'], [subj(DI.z).short || subj(DI.z).name, '#p/' + DI.z], ['Slovníček']] : [['Dnes', '#domu'], ['Slovníček']])}<h1>Slovníček</h1><p class="sub">Pojmy ze všech předmětů na jednom místě.</p>
   <input class="f" id="dQ" type="search" value="${esc(DI.q)}" placeholder="Hledat pojem nebo význam" aria-label="Hledat" style="width:100%;margin-bottom:12px">
   ${seg('s', [['', 'Všechny předměty'], ...ids.map(s => [s.id, s.short || s.name])])}${seg('l', [['', 'Všechny jazyky'], ...Object.entries(LANG)])}
   <p class="mute" id="dN" role="status"></p><dl class="dict card" id="dL"></dl><div class="row"><button class="btn" id="dM" hidden>Ukázat další</button></div>`;
  let max = 60;
  const list = () => {
    const q = flat(DI.q.trim()), L = D.filter(x => (!DI.s || x.s === DI.s) && (!DI.l || x.l === DI.l) && (!q || flat(x.a).includes(q) || flat(x.b).includes(q)));
    if (q) L.sort((x, y) => !flat(x.a).startsWith(q) - !flat(y.a).startsWith(q));
    $('dN').textContent = L.length ? 'Pojmů: ' + L.length : 'Nic jsem nenašla. Zkus kratší slovo nebo jiný filtr.';
    $('dL').hidden = !L.length; $('dM').hidden = L.length <= max;
    $('dL').innerHTML = L.slice(0, max).map(x => `<div><dt lang="${x.l}">${esc(x.a)}</dt><dd>${esc(x.b)}<small class="mute">${esc(subj(x.s)?.short || '')}${x.l === 'cs' ? '' : ' · ' + LANG[x.l]}</small></dd></div>`).join('');
  };
  $('dQ').oninput = e => { DI.q = e.target.value; max = 60; list(); };
  $('dM').onclick = () => { max += 100; list(); };
  app.querySelectorAll('[data-di]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.di.split('|'); DI[k] = v; viewDict(); });
  list();
}

function viewGames() {
  const S = subjects().filter(s => s.built), J = SET().jokes, Q = P.quotes;
  QI = Math.min(QI, Q.length - 1);
  app.innerHTML = `${crumbs([['Dnes', '#domu'], ['Hry a opakování']])}<h1>Hry a opakování</h1><p class="sub">Opakování, které baví. Stačí pár minut, třeba v pauze.</p>
  <div class="grid">${S.map(s => { const A = window.Hry ? Hry.acts(s) : [];
    return `<a class="card tab tile" style="--c:${col(s)}" href="#h/${s.id}"><h2>${esc(s.name)}</h2><p class="mute" style="margin:0">${A.map(a => a[1].replace(/^[^\wÁ-ž]+ ?/, '')).join(' · ')}</p></a>`; }).join('')}</div>
  ${J ? `<details class="viac"><summary>Hláška na povzbuzení</summary><div id="qSlot">${quoteCard(Q[QI])}</div><div class="row" style="margin:10px 0 24px"><button class="btn" id="qP">← Předchozí</button><button class="btn p" id="qN">Další hláška →</button><span class="mute">Sbírka: ${Q.length} z ${CHARS.length} · další se odemykají za úkoly a hry</span></div></details>` : ''}`;
  if (J) { const mv = d => { QI = (QI + d + Q.length) % Q.length; $('qSlot').innerHTML = quoteCard(Q[QI]); }; $('qP').onclick = () => mv(-1); $('qN').onclick = () => mv(1); }
}

/* ---------- odměny ---------- */
function viewRewards() {
  const t = T(), S = SET();
  const days = [...Array(35)].map((_, i) => addD(t, i - 34));
  app.innerHTML = `${crumbs([['Dnes', '#domu'], ['Odměny']])}<h1>Odměny</h1><p class="sub">Razítko dostaneš za každý den, kdy uděláš aspoň jednu věc. 🏅 = celý denní plán.</p>
  <div class="grid">
   <div class="card"><h2>Razítka dnů</h2><div class="stamps big">${days.map(d => `<span class="st ${P.stamps[d] === 2 ? 'g' : P.stamps[d] ? 'on' : ''} ${d === t ? 'today' : ''}" title="${fmtD(d)}">${P.stamps[d] === 2 ? '🏅' : P.stamps[d] ? '✓' : parse(d).getDate()}</span>`).join('')}</div>
    <p style="margin:12px 0 0">Studijní dny v řadě: <b>${streak()}</b> 🔥 · Celkem razítek: <b>${Object.keys(P.stamps).length}</b></p></div>
   <div class="card"><h2>Moje menu odměn</h2><p class="mute" style="margin-top:0">Po splněném dni nebo kapitole ti jednu nabídnu.</p>
    <ul class="list">${(S.rew || []).map((r, i) => `<li><span style="flex:1">${esc(r)}</span><button class="alink" data-rdel="${i}" aria-label="Smazat ${esc(r)}">✕</button></li>`).join('')}</ul>
    <form class="row" id="rwF" style="margin-top:8px"><input class="f" id="rwI" placeholder="Např. vana s knížkou" aria-label="Nová odměna" style="flex:1"><button class="btn s">Přidat</button></form></div>
  </div>
  <h2 class="sec">Odznaky</h2>
  <div class="badges grid3">${BADGES.map(b => { const on = P.badges[b[0]]; return `<div class="badge ${on ? 'on' : ''}"><b aria-hidden="true">${on ? b[1] : '🔒'}</b><span><strong>${esc(bName(b))}</strong><br><small>${esc(b[3])}${on ? ' · ' + fmtD(on) : ''}</small></span></div>`; }).join('')}</div>
  <h2 class="sec">Sbírka hlášek (${P.quotes.length} z ${CHARS.length})</h2>
  ${S.jokes ? `<div class="grid">${CHARS.map((c, i) => P.quotes.includes(i) ? quoteCard(i) : `<div class="card quote off"><div class="qe">🔒</div><div><p class="mute" style="margin:0">Zatím zamčeno. Odemkne se za splněný úkol nebo dohranou hru.</p></div></div>`).join('')}</div>` : '<p class="mute">Hlášky máš vypnuté v Nastavení.</p>'}`;
  app.querySelectorAll('[data-rdel]').forEach(b => b.onclick = () => { const r = [...SET().rew]; r.splice(+b.dataset.rdel, 1); P.set.rew = r; save(); rerender(); });
  $('rwF').onsubmit = e => { e.preventDefault(); const v = $('rwI').value.trim(); if (!v) return; P.set.rew = [...(SET().rew || []), v]; save(); rerender(); };
}

/* ---------- nastavení ---------- */
const THEMES = { papir: ['Papír', '#f8f2e7', '#a3165f'], salvej: ['Šalvěj', '#eef2ea', '#3d6b4f'], levandule: ['Levandule', '#f2effa', '#6a4fb0'], more: ['Moře', '#eaf2f6', '#1f5f8b'], noc: ['Noc (tmavý)', '#1d1a22', '#f08cc0'] };
const BGS = { '': 'Podle palety', krem: 'Krémová', broskev: 'Broskvová', modra: 'Světle modrá', zelena: 'Světle zelená', seda: 'Šedá' };
const tgl = (k, t, d, on) => `<label class="tgl"><input type="checkbox" data-set="${k}" ${on ? 'checked' : ''}><span class="sw" aria-hidden="true"></span><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`;
const themePick = S => `<div class="themes">${Object.entries(THEMES).map(([k, [n, bg, a]]) => `<label class="th"><input type="radio" name="theme" data-set="theme" value="${k}" ${S.theme === k ? 'checked' : ''}><span style="background:${bg};color:${a}"><i style="background:${a}"></i>${n}</span></label>`).join('')}</div>`;
const rng = (k, t, min, max, st, v, fmt) => `<label class="rng"><span>${t} <output id="o_${k}">${fmt(v)}</output></span><input type="range" data-set="${k}" min="${min}" max="${max}" step="${st}" value="${v}" data-fmt="${k}"></label>`;
const FMT = { fs: v => Math.round(v * 100) + ' %', lh: v => +v ? String(v).replace('.', ',') : 'výchozí', ls: v => +v ? String(v).replace('.', ',') + ' em' : 'výchozí', ws: v => +v ? String(v).replace('.', ',') + ' em' : 'výchozí', mw: v => +v ? v + ' znaků' : 'bez omezení', vol: v => Math.round(v * 100) + ' %', rate: v => String(v).replace('.', ',') + '×' };
function viewSettings() {
  const S = SET(), m = P.me || {}, user = Cloud.user && Cloud.user();
  const voices = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^cs/i.test(v.lang));
  const dys = S.font === Prefs.DYS.font && +S.ls > 0;
  app.innerHTML = `${crumbs([['Dnes', '#domu'], ['Nastavení']])}<h1>Nastavení</h1><p class="sub">Všechno se ukládá hned. S účtem se nastavení přenáší i do mobilu.</p>
  <div class="grid set">
   <section class="card"><h2>Profil</h2>
    <label class="fld"><span>Jméno</span><input class="f" data-me="name" value="${esc(m.name || '')}"></label>
    <label class="fld"><span>Jak ti mám říkat? <small class="mute">(oslovení)</small></span><input class="f" data-me="call" value="${esc(m.call || '')}"></label>
    <fieldset class="fld"><legend>Jak o tobě mám psát?</legend><div class="seg3">${[['f', 'Žena'], ['m', 'Muž'], ['n', 'Nechci uvádět']].map(([v, t]) => `<label class="opt2"><input type="radio" name="sg" data-me="g" value="${v}" ${(m.g || 'f') === v ? 'checked' : ''}><b>${t}</b></label>`).join('')}</div></fieldset>
    <p><a href="#predmety">Předměty a způsob učení</a></p>
    <h3>Účet</h3><p class="mute" style="margin-top:0">${user ? g('Přihlášená', 'Přihlášený', 'Přihlášení') + ': ' + esc(user.email) : 'Nejsi ' + g('přihlášená', 'přihlášený', 'přihlášen/a') + ' – data jsou jen v tomhle prohlížeči.'}</p>
    <button class="abtn" id="sAcc">${user ? 'Účet a synchronizace' : 'Vytvořit účet / přihlásit se'}</button>
   </section>
   <section class="card"><h2>Barvy</h2><p class="mute" style="margin-top:0">Barevná paleta</p>${themePick(S)}
    <div class="tgl-list" style="margin-top:12px">${tgl('hc', 'Vysoký kontrast', 'Černá na bílé, silné okraje. Pomáhá i při horším zraku.', S.hc)}
    ${tgl('cb', 'Jiné barvy pro správně a špatně', 'Správně/špatně modře a oranžově místo zelené a červené, vždy i se značkou ✓ ✗', S.cb)}</div>
   </section>
   <section class="card"><h2>Čtení a písmo</h2>
    <div class="tgl-list">${tgl('dys', 'Písmo pro dyslexii', 'Jedním klepnutím: písmo Lexend (navržené pro snazší čtení), větší mezery a řádkování, kratší řádky, krémové pozadí', dys)}</div>
    <details class="adv" ${S.font || +S.fs !== 1 || +S.lh || S.bg ? 'open' : ''}><summary>Pokročilé nastavení</summary>
     <label class="fld"><span>Písmo</span><select class="f" data-set="font">${Object.entries(Prefs.FONTS).map(([k, v]) => `<option value="${k}" ${S.font === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     ${rng('fs', 'Velikost písma', 0.9, 1.5, 0.05, S.fs, FMT.fs)}
     ${rng('lh', 'Řádkování', 0, 2.4, 0.1, S.lh, FMT.lh)}
     ${rng('ls', 'Mezery mezi písmeny', 0, 0.15, 0.01, S.ls, FMT.ls)}
     ${rng('ws', 'Mezery mezi slovy', 0, 0.4, 0.02, S.ws, FMT.ws)}
     ${rng('mw', 'Délka řádku', 0, 90, 5, S.mw, FMT.mw)}
     ${tgl('bold', 'Silnější písmo', '', S.bold)}
     <label class="fld"><span>Barva pozadí</span><select class="f" data-set="bg">${Object.entries(BGS).map(([k, v]) => `<option value="${k}" ${S.bg === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     <p class="sample" data-read>Ukázka: Právní norma je obecně závazné pravidlo chování, které stanoví nebo uznává stát a jehož dodržování je vynutitelné státní mocí.${say()}</p>
     <button class="btn s" id="sRst">Vrátit čtení na výchozí</button>
    </details>
   </section>
   <section class="card"><h2>Předčítání</h2><p class="mute" style="margin-top:0">Tlačítko 🔊 je u úkolů, otázek, odpovědí, kartiček i hlášek.</p>
    ${rng('rate', 'Rychlost čtení', 0.6, 1.8, 0.1, S.rate, FMT.rate)}
    <label class="fld"><span>Hlas</span><select class="f" data-set="voice"><option value="">Automaticky (čeština)</option>${voices.map(v => `<option ${S.voice === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
    <button class="btn s say-test" id="sSay">🔊 Vyzkoušet</button>
   </section>
   <section class="card"><h2>Soustředění a smysly</h2><div class="tgl-list">
    ${tgl('calm', 'Klidný režim', 'Bez konfet, animací a odpočtů dní, tlumené barvy', S.calm)}
    ${tgl('motion', 'Pohyb a animace', 'Vypni, pokud tě pohyb na obrazovce ruší', S.motion)}
    ${tgl('sound', 'Zvuky', 'Jemný tón na konci bloku a 2 minuty před koncem', S.sound)}
    ${tgl('vib', 'Vibrace', 'Na mobilu při konci bloku', S.vib)}
    ${tgl('jokes', 'Hlášky postav a vtipy', 'Když vypneš, texty budou jen věcné a jednoznačné', S.jokes)}
    ${tgl('bud', 'Parťák na obrazovce', 'Vysvětluje, zkouší, chválí a poradí, čím začít', S.bud !== false)}
    <button type="button" class="btn" data-parv="1" style="margin:4px 0 12px">Vybrat parťáka</button>
    ${tgl('cas', 'Časovač v úkolu', 'Nahoře vidíš, kolik času na krok zbývá', S.cas !== false)}
    ${tgl('buddy', 'Parťák ve fokusu', 'Tichá postavička, jako by se někdo učil s tebou', S.buddy)}</div>
    <label class="fld"><span>Zvuk na soustředění ve fokusu</span><select class="f" data-set="noise">${Object.entries(NOISES).map(([k, v]) => `<option value="${k}" ${S.noise === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    ${rng('vol', 'Hlasitost', 0.05, 1, 0.05, S.vol, FMT.vol)}
    <button class="btn s" id="sNz">${NZ.kind ? '■ Zastavit zvuk' : '▶ Vyzkoušet zvuk'}</button>
   </section>
   <section class="card"><h2>Pauzy</h2>
    <label class="fld"><span>Připomenout pauzu po</span><select class="f" data-set="brk">${[0, 15, 20, 25, 30, 45, 60].map(v => `<option value="${v}" ${+S.brk === v ? 'selected' : ''}>${v ? v + ' minutách' : 'nepřipomínat'}</option>`).join('')}</select></label>
    <label class="fld"><span>Pojistka proti hyperfokusu (napít, najíst, protáhnout)</span><select class="f" data-set="hyper">${[0, 60, 90, 120, 150].map(v => `<option value="${v}" ${+S.hyper === v ? 'selected' : ''}>${v ? 'po ' + v + ' minutách' : 'vypnuto'}</option>`).join('')}</select></label>
   </section>
   <section class="card"><h2>Data zkoušek</h2><p class="mute" style="margin-top:0">Nastavíš je na stránce předmětu.</p><div class="row">${subjects().map(s => `<a class="btn s" href="#p/${s.id}">${esc(s.short || s.name)}</a>`).join('')}</div>
    <h3>Začít znovu</h3><p class="mute" style="margin-top:0">Smaže odškrtnutí, razítka a výsledky. Profil a nastavení zůstanou.</p><button class="btn s" id="sReset">Smazat můj postup</button></section>
  </div>`;
  bindSettings();
  app.querySelectorAll('[data-me]').forEach(el => el.onchange = () => { P.me = Object.assign({}, P.me, { [el.dataset.me]: el.value.trim() }); save(); toast('Uloženo.'); if (el.dataset.me === 'g') rerender(); });
  $('sAcc').onclick = () => Cloud.show();
  $('sRst').onclick = () => { ['font', 'fs', 'lh', 'ls', 'ws', 'mw', 'bold', 'bg'].forEach(k => delete P.set[k]); save(); Prefs.apply(SET()); rerender(); };
  $('sSay').onclick = e => Prefs.say('Ahoj' + (Prefs.call() ? ', ' + Prefs.call() : '') + '. Takhle ti budu předčítat.', e.currentTarget);
  $('sNz').onclick = () => { noise(NZ.kind ? '' : (SET().noise || 'brown')); rerender(); };
  $('sReset').onclick = () => { if (!confirm('Opravdu smazat postup? Profil a nastavení zůstanou.')) return; const k = FRESH(); ['done', 'cards', 'checks', 'open', 'stamps', 'badges', 'stat', 'ms', 'dayDone', 'en', 'low'].forEach(x => P[x] = k[x]); P.quotes = [0, 1, 3]; save(); rerender(); toast('Postup smazán.'); };
}
function bindSettings() {
  app.querySelectorAll('[data-set]').forEach(el => {
    const k = el.dataset.set;
    const ev = el.type === 'range' ? 'input' : 'change';
    el.addEventListener(ev, () => {
      P.set = P.set || {};
      const v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
      if (k === 'dys') { if (v) Object.assign(P.set, Prefs.DYS); else ['font', 'ls', 'ws', 'lh', 'mw', 'bg'].forEach(x => delete P.set[x]); }
      else if (k === 'fsBig') P.set.fs = v ? 1.25 : 1;
      else P.set[k] = ['brk', 'hyper'].includes(k) ? +v : v;
      if (k === 'hc' && v) P.set.theme = P.set.theme || 'papir';
      Prefs.apply(SET());
      if (el.type === 'range') { const o = $('o_' + k); if (o) o.textContent = FMT[k](v); clearTimeout(bindSettings.t); bindSettings.t = setTimeout(save, 400); if (k === 'vol' && NZ.kind) noise(NZ.kind); return; }
      save();
      if (['dys', 'font', 'bg', 'calm', 'jokes', 'noise'].includes(k)) rerender();
    });
  });
}

/* ---------- kartičky ---------- */
function deck(s) {
  const out = [];
  (s.chapters || []).forEach(c => (c.cards || []).forEach((x, i) => out.push({ k: c.id + '.' + i, f: x[0], b: x[1], g: c.t })));
  if (s.id === 'rp' && window.RP_LAT) window.RP_LAT.forEach((x, i) => out.push({ k: 'lat' + i, f: x[1], b: x[2], g: 'Latina · ' + x[0] }));
  return out;
}
let CARD = null;
function viewCards(s, K) {
  const el = K ? K.el : app, D = K ? K.D : deck(s), again = () => viewCards(s, K), L = P.cards[s.id] || (P.cards[s.id] = {});
  const todo = D.filter(x => (L[x.k] || 0) < 2).sort((a, b) => (L[a.k] || 0) - (L[b.k] || 0));
  if (!CARD || CARD.s !== s.id || !todo.find(x => x.k === CARD.k)) CARD = todo[0] ? { s: s.id, k: todo[0].k, back: false } : null;
  const c = CARD && D.find(x => x.k === CARD.k);
  el.innerHTML = `${K ? '' : crumbs([['1. ročník', '#rocnik'], [s.short || s.name, '#p/' + s.id], ['Kartičky']]) + '<h1>Kartičky</h1>'}
  <p class="sub">Zbývá ${todo.length} z ${D.length}. Kartička je „umím“, když ji dvakrát za sebou dáš.</p>
  ${c ? `<div class="fc" style="--c:${col(s)}"><p class="mute" style="text-align:center">${esc(c.g)}</p>
    <button class="card ${CARD.back ? 'back' : ''}" id="flip">${CARD.back ? c.b : esc(c.f)}<span class="hint">${CARD.back ? 'odpověď' : 'klepni pro otočení'}</span></button>
    <div class="row" style="justify-content:center;margin-top:12px">${Prefs.sayBtn('Přečíst kartičku').replace('class="say"', `class="say" data-text="${esc((CARD.back ? c.b : c.f).replace(/<[^>]+>/g, ''))}"`)}
    ${CARD.back ? `<button class="btn" data-cv="0">Ještě ne</button><button class="btn p" data-cv="1">Umím</button>` : ''}</div></div>`
    : `<div class="now"><div class="t"><b>Všechno umíš 🎉</b><span>Kartičky z tohohle předmětu máš hotové.</span></div><button class="btn" id="reset">Začít znovu</button></div>`}`;
  if ($('flip')) $('flip').onclick = () => { CARD.back = !CARD.back; again(); };
  if ($('reset')) $('reset').onclick = () => { D.forEach(x => delete L[x.k]); save(); again(); };
  el.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => {
    const ok = b.dataset.cv === '1';
    L[c.k] = ok ? (L[c.k] || 0) + 1 : 0;
    if (ok && L[c.k] === 2) inc('cards');
    const rest = todo.filter(x => x.k !== c.k || !ok || L[c.k] < 2);
    const others = rest.filter(x => x.k !== c.k);
    CARD = others.length ? { s: s.id, k: others[Math.floor(Math.random() * Math.min(5, others.length))].k, back: false } : rest.length ? { s: s.id, k: rest[0].k, back: false } : null;
    if (!CARD) gameEnd('karticky', {}, true);
    save(); again();
  });
}

/* ---------- kliky ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.done) {
    const [sid, id] = D.done.split('|'), s = subj(sid), k = key(s, id);
    if (D.next) {
      const was = !!P.done[k]; if (!was) P.done[k] = T(); save(); if (!was) onTaskDone(s, id);
      const n = leftToday()[0], nx = n ? null : nextIn(s, id);
      location.hash = n ? learn(n) : nx ? learn({ s, it: items(s)[nx] }) : '#p/' + s.id;
      return;
    }
    if (P.done[k]) delete P.done[k]; else { P.done[k] = T(); onTaskDone(s, id); }
    save(); rerender();
  } else if (D.chk) {
    const [sid, i] = D.chk.split('|'); const m = P.checks[sid] || (P.checks[sid] = {}); m[i] = !m[i]; save(); rerender();
  } else if (D.ms) {
    const [k, i] = D.ms.split('|'); const m = P.ms[k] || (P.ms[k] = {}); m[i] = !m[i]; save(); rerender();
  } else if (D.open) { P.open[D.open] = 1; rerender(); }
});

/* Jsem ztracená */
$('lostB').onclick = () => { const n = leftToday()[0]; Partak.ztracena({ t: n && n.it.t, info: n && `${n.s.short || n.s.name} · ${n.it.min || 10} min`, href: n && learn(n),
  dve: n && (() => { timerStart(2, n.it.t, 'two', { s: n.s.id, id: n.it.id }); location.hash = '#u/' + n.s.id + '/' + encodeURIComponent(n.it.id); }), pauza: () => timerStart(5, 'Pauza', 'pause') }); };

/* účet */
Cloud.init({ table: 'studium', get: () => P, status: t => { if (/^Nepřihlášeno/.test(t) && FL) { FL = null; rerender(); } $('accL').textContent = /Synchronizováno/.test(t) ? 'Synchronizováno' : 'Účet'; $('accB').title = t; },
  empty: FRESH, onLogin: () => loadFiles(),
  set: (R, cizi) => { const me = cizi ? null : P.me, st = cizi ? null : P.set; P = Object.assign(FRESH(), R); if (!P.me && me) P.me = me; if ((!P.set || !Object.keys(P.set).length) && st) P.set = st; if (!P.quotes || !P.quotes.length) P.quotes = [0, 1, 3]; try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {} Prefs.apply(SET()); rerender(); } });
$('accB').onclick = () => Cloud.show();

window.Pom && Pom.init({ fact, app, esc, plain, flat, crumbs, col, subj, subjects, items, passed, sayBtn: say, g, set: SET, save, T, stamp, toast, timerStart, learn, dict, next: () => leftToday()[0], call: () => Prefs.call(), rate: (x, v) => { const s = subj(x.s); if (s) rate(s, x.id, x.i, v); }, get P() { return P; } });
window.Skr && Skr.init({ app, esc, plain, flat, bolds, crumbs, sayBtn: say, g, save, T, isDone, get P() { return P; } });
window.Vid && Vid.init({ esc, subjects, toast, has: n => (FL || []).includes(n), login: loginCard });
window.Hry && Hry.init(HA = { app, esc, subj, subjects, items, col, save, timerStart, end: gameEnd, sayBtn: say, g, set: SET, rate: (x, v) => { const s = subj(x.s); if (s) rate(s, x.id, x.i, v); }, setRate: r => { P.set.rate = r; save(); }, get P() { return P; } });
/* plánovač ve stejném okně mění nastavení a profil → převzít, ať je další uložení nepřepíše */
addEventListener('storage', e => {
  if (e.key !== 'studium' || !e.newValue) return;
  let n; try { n = JSON.parse(e.newValue); } catch (x) { return; }
  if ((n.ts || 0) > (P.ts || 0)) P = Object.assign(FRESH(), n); else { P.set = n.set || {}; if (n.me) P.me = n.me; }
  Prefs.apply(SET()); if (!app.contains(document.activeElement)) rerender();
});
Prefs.apply(SET());
P.sum = summary(); try { localStorage.setItem('studium', JSON.stringify(P)); } catch (e) {}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (/nastaveni/.test(location.hash)) rerender(); };
route();
}
