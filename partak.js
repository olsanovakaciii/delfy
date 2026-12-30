// Studijní parťák: postavičky (vlastní kresby), výběr, hlášky, dech a „Jsem ztracená“. Načítá plánovač i studium.
// Uloženo v nastavení (Prefs): par = id postavičky, parJ = {id: vlastní jméno}, parT = true (mlčí), bud = false (schovaný).
window.Partak = (() => {
  const L = [
    ['apollo', 'Apollo', 'sluníčko s vavřínem'],
    ['sova', 'Glauka', 'moudrá sova bohyně Athény'],
    ['pegas', 'Pegas', 'okřídlený kůň'],
    ['delfin', 'Delfík', 'delfín z Delf'],
    ['cerb', 'Kerby', 'tříhlavé štěně Kerberos'],
    ['ohen', 'Hestie', 'plamínek domácího krbu']
  ];
  const oci = (x1, x2, y, r = 5) => `<g class="oci">${[x1, x2].map(x => `<g class="oko"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.22}" fill="#2a1a2e"/><circle cx="${x + r * .32}" cy="${y - r * .42}" r="${r * .36}" fill="#fff"/></g>`).join('')}</g>`;
  const pusa = (x, y, w = 8, c = '#2a1a2e') => `<path d="M${x - w} ${y}Q${x} ${y + w * 1.05} ${x + w} ${y}" fill="none" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/>`;
  const tvare = (x1, x2, y, c = '#f08fb4') => `<g fill="${c}" opacity=".6"><ellipse cx="${x1}" cy="${y}" rx="5" ry="3.600"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="3.600"/></g>`;
  const n1 = v => Math.round(v * 10) / 10;
  /* vavřín: dvě zelené větvičky s lístky a bobulkami */
  const vavrin = (cx, cy, r) => [-1, 1].map(s => {
    const P = a => { const q = (-90 + s * a) * Math.PI / 180; return [cx + Math.cos(q) * r, cy + Math.sin(q) * r]; }, A = P(8), B = P(88);
    return `<path d="M${n1(A[0])} ${n1(A[1])}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${n1(B[0])} ${n1(B[1])}" fill="none" stroke="#3d7a36" stroke-width="2"/>` + [14, 30, 46, 62, 78].map((a, i) => [-1, 1].map(o => { const [x, y] = P(a), t = -90 + s * a + (s > 0 ? -90 : 90) + o * 38; return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="6.800" ry="2.900" fill="${(i + (o > 0)) % 2 ? '#5fae4e' : '#3f8f3c'}" transform="rotate(${n1(t)} ${n1(x)} ${n1(y)}) translate(6 0)"/>`; }).join('')).join('') + [38, 70].map(a => { const [x, y] = P(a); return `<circle cx="${n1(x)}" cy="${n1(y)}" r="2" fill="#f2c14e"/>`; }).join('');
  }).join('');
  const K = {
    apollo: () => `<g class="tocka" fill="#f7b955">${[...Array(12)].map((_, i) => `<path d="M43 15Q50 -2 57 15Z" transform="rotate(${i * 30} 50 50)"/>`).join('')}</g><circle cx="50" cy="51" r="33" fill="#ffdc8c" stroke="#eda244" stroke-width="2"/>${vavrin(50, 51, 32)}${tvare(31, 69, 62)}${oci(39, 61, 53)}${pusa(50, 64)}`,
    sova: () => `<path class="kr1" d="M20 48Q8 66 20 84Q30 78 30 60Z" fill="#7a5a86"/><path class="kr2" d="M80 48Q92 66 80 84Q70 78 70 60Z" fill="#7a5a86"/><path d="M24 22L36 28Q50 21 64 28L76 22Q80 34 78 46Q84 90 50 94Q16 90 22 46Q20 34 24 22Z" fill="#9477a3"/><path d="M50 52Q72 54 69 76Q64 91 50 91Q36 91 31 76Q28 54 50 52Z" fill="#efe3f2"/><g fill="none" stroke="#c6adcf" stroke-width="2" stroke-linecap="round"><path d="M41 70q4 4 8 0M52 70q4 4 8 0M46 79q4 4 8 0"/></g><circle cx="37" cy="45" r="13.500" fill="#fff"/><circle cx="63" cy="45" r="13.500" fill="#fff"/>${oci(38, 62, 45, 6.4)}<path d="M50 50L45 56L50 63L55 56Z" fill="#f2b04e"/><g stroke="#f2b04e" stroke-width="3" stroke-linecap="round"><path d="M41 94v3M46 94v3M54 94v3M59 94v3"/></g>`,
    pegas: () => `<path class="kr1" d="M26 66Q2 60 5 34Q12 40 17 39Q12 32 15 25Q22 34 30 38Q36 52 32 64Z" fill="#cfe3f5" stroke="#9fc0de" stroke-width="1.500"/><path class="kr2" d="M74 66Q98 60 95 34Q88 40 83 39Q88 32 85 25Q78 34 70 38Q64 52 68 64Z" fill="#cfe3f5" stroke="#9fc0de" stroke-width="1.500"/><path d="M33 24L30 8L43 18ZM67 24L70 8L57 18Z" fill="#fff" stroke="#c9d3df" stroke-width="1.500"/><path d="M50 14Q74 14 73 42Q72 56 66 66Q68 92 50 93Q32 92 34 66Q28 56 27 42Q26 14 50 14Z" fill="#fff" stroke="#c9d3df" stroke-width="1.500"/><path d="M36 74Q50 66 64 74Q66 92 50 93Q34 92 36 74Z" fill="#f7dbe4"/><path d="M41 13Q50 2 61 12Q66 24 58 32Q54 24 50 34Q44 26 41 30Q34 22 41 13Z" fill="#7db6d8"/><circle cx="44" cy="79" r="1.800" fill="#a8788a"/><circle cx="56" cy="79" r="1.800" fill="#a8788a"/>${tvare(33, 67, 60)}${oci(39, 61, 48)}${pusa(50, 84, 5, '#8a5a6c')}`,
    delfin: () => `<path d="M8 84Q22 74 36 84T64 84T92 84V94Q78 100 64 94T36 94T8 94Z" fill="#bfe0f0"/><path d="M50 12Q56 2 66 5Q60 11 62 19Z" fill="#3f86b5"/><path d="M50 13Q80 13 80 46Q80 84 50 87Q20 84 20 46Q20 13 50 13Z" fill="#5fa6d3"/><path class="kr1" d="M22 58Q6 62 8 78Q20 76 28 68Z" fill="#3f86b5"/><path class="kr2" d="M78 58Q94 62 92 78Q80 76 72 68Z" fill="#3f86b5"/><path d="M50 50Q72 50 71 66Q66 85 50 86Q34 85 29 66Q28 50 50 50Z" fill="#e9f5fb"/><ellipse cx="50" cy="60" rx="17" ry="9" fill="#7dbbe0"/>${pusa(50, 59, 11, '#1d4f73')}${tvare(28, 72, 53)}${oci(36, 64, 41, 5.4)}`,
    cerb: () => `${[[17, 37, .66], [83, 37, .66]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-50 -50)"><path d="M26 34Q14 30 14 52Q20 62 30 54ZM74 34Q86 30 86 52Q80 62 70 54Z" fill="#4a3a52"/><ellipse cx="50" cy="52" rx="29" ry="27" fill="#6d5878"/><ellipse cx="50" cy="63" rx="14" ry="10" fill="#d9c8de"/><ellipse cx="50" cy="57" rx="5" ry="3.600" fill="#2a1a2e"/>${oci(39, 61, 47)}${pusa(50, 64, 6)}</g>`).join('')}<path d="M28 96Q26 68 50 66Q74 68 72 96Z" fill="#6d5878"/><path d="M27 36Q14 30 15 54Q21 65 31 56ZM73 36Q86 30 85 54Q79 65 69 56Z" fill="#4a3a52"/><ellipse cx="50" cy="52" rx="28" ry="26" fill="#7f688b"/><ellipse cx="50" cy="63" rx="14.500" ry="10.500" fill="#e6d8ea"/><ellipse cx="50" cy="57" rx="5" ry="3.600" fill="#2a1a2e"/>${tvare(30, 70, 60)}${oci(39, 61, 46, 5.2)}${pusa(50, 64, 6)}<path d="M47 68q3 8 6 0Z" fill="#f08fb4"/><path d="M32 80Q50 88 68 80" fill="none" stroke="#b3263a" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="87" r="4.500" fill="#f2c14e"/>`,
    ohen: () => `<path class="plam" d="M52 4Q50 20 64 30Q84 44 82 64Q78 92 50 94Q22 92 18 64Q17 50 28 38Q30 48 37 48Q32 22 52 4Z" fill="#f08a4b"/><path class="plam p2" d="M52 30Q52 42 62 50Q74 60 71 73Q66 89 50 89Q33 88 29 72Q28 60 38 54Q42 60 46 57Q42 42 52 30Z" fill="#ffd27a"/>${tvare(35, 65, 75, '#f2805a')}${oci(41, 60, 66, 4.8)}${pusa(50, 76, 6.5)}`
  };
  const set = () => window.Prefs ? Prefs.set() : {}, id = () => K[set().par] ? set().par : 'apollo';
  const svg = i => `<svg class="ptk pt-${i || id()}" viewBox="0 0 100 100" aria-hidden="true">${K[i || id()]()}</svg>`;
  const jm = i => { i = i || id(); return (set().parJ || {})[i] || L.find(x => x[0] === i)[1]; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const g = (f, m, n) => window.Prefs ? Prefs.g(f, m, n) : f;
  let LAST = ''; const pick = A => { let x; do x = A[Math.floor(Math.random() * A.length)]; while (x === LAST && A.length > 1); return LAST = x; };
  const klid = () => document.documentElement.classList.contains('nomo') || matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- co říká ---------- */
  const MOT = () => [
    'Nemusíš mít chuť. Stačí otevřít první stránku, chuť přijde cestou.',
    'Deset minut se počítá. Pět taky.',
    'Dneska nemusíš umět všechno. Jen o kousek víc než včera.',
    'Když se to plete, neznamená to, že na to nemáš. Mozek zrovna přerovnává šuplíky.',
    'Dát si pauzu není vzdát to.',
    'I Herkules měl dvanáct úkolů. A nedělal je všechny v jeden den.',
    'Napij se. Mozek je z velké části voda a ta tvoje asi čeká na doplnění.',
    'Kdyby to bylo lehké, neměli by právníci tak tlusté zákoníky.',
    'Protáhni ramena. Ano, teď. Já počkám.',
    'Tohle je ta část, na kterou si při zkoušce vzpomeneš.',
    'Nedokonale hotové je lepší než dokonale odložené.',
    g('Už jsi zvládla', 'Už jsi zvládl', 'Máš za sebou') + ' i horší dny než tenhle.',
    'Odyssea trvala deset let. Tobě stačí jedna kapitola.',
    'Přečti jednu větu nahlas. Jen jednu. Uvidíš, co to udělá.',
    'Fandím ti. Potichu, ať neruším.',
    'Jestli je toho moc, vyber nejmenší věc na stole a udělej jen ji.'
  ];
  const POCHVALA = () => ['Paráda!', 'To bylo ono.', 'Vidíš, že to jde.', 'Zase o kousek blíž.', g('Klobouk dolů, šla jsi do toho.', 'Klobouk dolů, šel jsi do toho.', 'Klobouk dolů.'), 'Tohle si zaslouží chvilku nicnedělání.'];

  /* ---------- styl ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style id="partakCss">
.ptk{display:block;width:100%;height:100%;overflow:visible}.ptk .oko{transform-origin:center;transform-box:fill-box}.ptk .oci{transition:transform .25s}
@media(prefers-reduced-motion:no-preference){html:not(.nomo) .ptk{animation:ptv 5s ease-in-out infinite}html:not(.nomo) .ptk .oko{animation:ptm 5.5s infinite}html:not(.nomo) .ptk .tocka{animation:ptt 40s linear infinite;transform-origin:50px 50px}html:not(.nomo) .ptk .kr1{animation:ptk 3.6s ease-in-out infinite;transform-origin:30px 60px}html:not(.nomo) .ptk .kr2{animation:ptk 3.6s ease-in-out infinite reverse;transform-origin:70px 60px}html:not(.nomo) .ptk .plam{animation:ptp 1.8s ease-in-out infinite;transform-origin:50px 94px}html:not(.nomo) .ptk .p2{animation-duration:1.3s}html:not(.nomo) .skok .ptk{animation:pts .7s ease-out 2}}
@keyframes ptv{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5%)}}@keyframes ptm{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}@keyframes ptt{to{transform:rotate(360deg)}}@keyframes ptk{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}@keyframes ptp{0%,100%{transform:scale(1,1)}50%{transform:scale(.97,1.04)}}@keyframes pts{0%,100%{transform:none}40%{transform:translateY(-16%) scale(1.04,.98)}75%{transform:scale(1.05,.94)}}
#ptD{border:0;border-radius:22px;padding:26px;width:min(94vw,520px);max-height:92dvh;overflow:auto;background:#fff;color:var(--ink,#1c2733);text-align:center;box-shadow:0 30px 80px rgb(15 20 50 / .35);font:inherit}#ptD::backdrop{background:rgb(20 28 50 / .55)}#ptD h2{margin:0 0 6px;font-size:26px}#ptD p{margin:0 0 12px;font-size:17px;line-height:1.5}
#ptD .r{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}#ptD .b{font:inherit;font-weight:600;font-size:16px;min-height:46px;padding:10px 20px;border-radius:12px;border:1px solid var(--line,#d6e0ea);background:#fff;color:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}#ptD .b.p{background:var(--k1,var(--acc,#1f4e79));border-color:transparent;color:#fff}#ptD .l{background:none;border:0;font:inherit;font-size:15px;text-decoration:underline;color:inherit;cursor:pointer;min-height:40px;padding:6px 10px}
.dech{width:240px;height:240px;margin:14px auto;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 35%,#e3f0fa,#b9d6ec);transform:scale(.62);transition:transform 4s ease-in-out}html[data-barva=ruzova] .dech{background:radial-gradient(circle at 40% 35%,#fdeaf1,#f5c3d6)}.dech.in{transform:scale(1)}.dech .ptk{width:66%;height:66%}.dech.stat{transform:none;transition:none}#ptT{font-size:24px!important;font-weight:700;min-height:36px}
.ptg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}.ptg button{font:inherit;color:inherit;background:none;border:2px solid var(--line,#d6e0ea);border-radius:16px;padding:10px 6px;cursor:pointer}.ptg button[aria-pressed=true]{border-color:var(--k1,var(--acc,#1f4e79));background:rgb(125 182 216 / .14)}.ptg svg{height:78px}.ptg b{display:block;margin-top:6px}.ptg small{font-size:13px;line-height:1.3;display:block}#ptD label{display:flex;gap:10px;align-items:center;justify-content:center;font-size:16px;min-height:44px}#ptD input[type=text]{font:inherit;font-size:16px;padding:9px 12px;border-radius:10px;border:1px solid var(--line,#d6e0ea);width:170px}
#ptF{position:fixed;right:22px;bottom:22px;width:108px;height:108px;z-index:30}#ptF>button{width:100%;height:100%;border:0;background:none;padding:0;cursor:grab;touch-action:none;filter:drop-shadow(0 8px 12px rgb(20 30 60 / .25))}#ptF .bub{position:absolute;right:0;bottom:118px;width:290px;background:#fff;color:var(--ink,#1c2733);border:1px solid var(--line,#d6e0ea);border-radius:18px;padding:14px 16px;box-shadow:0 14px 36px rgb(20 30 60 / .22);font-size:16px;line-height:1.45}#ptF .bub[hidden]{display:none}#ptF.lf .bub{right:auto;left:0}#ptF.tp .bub{bottom:auto;top:118px}#ptF p{margin:0}#ptF .r{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#ptF .r button{font:inherit;font-size:14px;font-weight:600;padding:7px 11px;border-radius:10px;border:1px solid var(--line,#d6e0ea);background:none;color:inherit;cursor:pointer}
@media(max-width:480px){#ptD{padding:20px 16px}.ptg svg{height:60px}.dech{width:200px;height:200px}}
</style>`);

  /* oči koukají za myší */
  let rf = 0; addEventListener('pointermove', e => { if (rf || e.pointerType === 'touch' || klid()) return; rf = requestAnimationFrame(() => { rf = 0; document.querySelectorAll('.ptk').forEach(s => { const r = s.getBoundingClientRect(); if (r.width < 48) return; const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 2.4; s.querySelectorAll('.oci').forEach(o => o.style.transform = `translate(${n1(dx / d * k)}px,${n1(dy / d * k)}px)`); }); }); }, { passive: true });

  /* ---------- okno ---------- */
  let IV = 0;
  function okno(h, bind) { let d = document.getElementById('ptD'); if (!d) { d = document.createElement('dialog'); d.id = 'ptD'; document.body.append(d); d.addEventListener('close', () => clearInterval(IV)); d.addEventListener('click', e => { if (e.target === d) d.close(); }); } clearInterval(IV); d.innerHTML = h; d.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => d.close())); if (!d.open) d.showModal(); bind && bind(d); return d; }
  const zavri = () => document.getElementById('ptD')?.close();

  /* dech: nádech 4 s, výdech 6 s, tři kola; pak pokračuje po() */
  function dech(po, uvod) {
    const st = klid();
    okno(`<h2>${uvod || 'Dýcháme spolu'}</h2><p>Nic se neděje. Teď jen tři pomalé nádechy.</p><div class="dech ${st ? 'stat' : ''}" id="ptK">${svg()}</div><p id="ptT" role="status">Připrav se…</p><button class="l" id="ptP" type="button">Přeskočit</button>`, d => {
      const K = d.querySelector('#ptK'), X = d.querySelector('#ptT'); let t = -1;
      const krok = () => { t++; const v = t % 10, k = Math.floor(t / 10); if (k >= 3) { clearInterval(IV); po ? po() : konec(); return; } if (v === 0) { X.textContent = 'Nádech nosem…'; K.style.transitionDuration = '4s'; K.classList.add('in'); } if (v === 4) { X.textContent = 'Pomalu ven…'; K.style.transitionDuration = '6s'; K.classList.remove('in'); } };
      setTimeout(() => { if (d.open && d.contains(K)) { krok(); IV = setInterval(krok, 1000); } }, 900);
      d.querySelector('#ptP').onclick = () => { clearInterval(IV); po ? po() : zavri(); };
    });
    const konec = () => okno(`<div style="width:120px;height:120px;margin:0 auto 10px" class="skok">${svg()}</div><h2>Hotovo</h2><p>${esc(pick(MOT()))}</p><div class="r"><button class="b p" data-z="1">Díky</button></div>`);
  }
  /* „Jsem ztracená“: dech → jedna malá věc a povzbuzení. o = {t, info, href, go(), dve(), pauza()} */
  function ztracena(o) {
    dech(() => okno(`<div style="width:110px;height:110px;margin:0 auto 10px">${svg()}</div><h2>Jedna malá věc</h2>${o && o.t ? `<p>Celý plán teď neřeš. Jen tohle:</p><p style="font-size:21px;font-weight:700;margin:0">${esc(o.t)}</p><p>${esc(o.info || '')}</p>` : '<p>Na dnešek nemáš nic, co by hořelo. Klidně si jen odpočiň.</p>'}<p style="font-style:italic">„${esc(pick(MOT()))}“</p>
      <div class="r">${o && o.t ? `<a class="b p" href="${esc(o.href)}" data-z="1">${g('Dobře, jdu na to', 'Dobře, jdu na to', 'Dobře, jdu na to')}</a>` : ''}${o && o.dve ? '<button class="b" id="ptDve" type="button">Jen 2 minuty</button>' : ''}${o && o.pauza ? '<button class="b" id="ptPa" type="button">Potřebuju pauzu</button>' : ''}<button class="l" data-z="1" type="button">Zavřít</button></div>`, d => {
      const a = d.querySelector('#ptDve'), b = d.querySelector('#ptPa'); if (a) a.onclick = () => { zavri(); o.dve(); }; if (b) b.onclick = () => { zavri(); o.pauza(); };
    }), 'To je v pořádku');
  }
  /* výběr parťáka */
  const HL = [];
  function vyber() {
    const S = set(), a = id();
    okno(`<h2>Tvůj parťák</h2><p>Učí se s tebou, chválí tě a dýchá, když je toho moc.</p><div class="ptg">${L.map(([i, , d]) => `<button type="button" data-pt="${i}" aria-pressed="${i === a}">${svg(i)}<b>${esc(jm(i))}</b><small>${d}</small></button>`).join('')}</div>
      <label>Jméno <input type="text" id="ptJ" maxlength="16" value="${esc(jm())}" autocomplete="off"></label>
      <label><input type="checkbox" id="ptB" ${S.bud !== false ? 'checked' : ''}> Ukazovat na obrazovce</label><label><input type="checkbox" id="ptM" ${S.parT ? '' : 'checked'}> Občas něco řekne sám</label>
      <div class="r"><button class="b p" data-z="1" type="button">Hotovo</button></div>`, d => {
      const uloz = p => { Prefs.update(p); obnov(); };
      d.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { uloz({ par: b.dataset.pt }); vyber(); });
      d.querySelector('#ptJ').onchange = e => { const v = e.target.value.trim(), J = { ...(set().parJ || {}) }; if (v) J[id()] = v; else delete J[id()]; uloz({ parJ: J }); vyber(); };
      d.querySelector('#ptB').onchange = e => uloz({ bud: e.target.checked }); d.querySelector('#ptM').onchange = e => uloz({ parT: !e.target.checked });
    });
  }
  /* všechna místa, kde je vidět obrázek nebo jméno */
  function fill(r = document) { const i = id(); r.querySelectorAll('[data-par]').forEach(e => { if (e.dataset.par !== i) { e.dataset.par = i; e.innerHTML = svg(); } }); r.querySelectorAll('[data-parj]').forEach(e => { const n = jm(); if (e.textContent !== n) e.textContent = n; }); }
  function obnov() { fill(); HL.forEach(f => f()); }
  addEventListener('storage', e => { if (e.key === 'studium') obnov(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-parv]')) vyber(); });

  /* volné povídání bez AI: rozumí běžným větám, jinak vrátí null */
  const nr = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function pokec(q) {
    const n = nr(q);
    if (/zabit se|zabiju se|ublizit si|ublizuj|nechci (uz )?zit|sebevra|skoncit se zivotem/.test(n)) return 'Mrzí mě, že je ti takhle zle. Na tohle nestačím, prosím ozvi se teď člověku. Linka první psychické pomoci: 116 123 (nonstop, zdarma). Když hrozí bezprostřední nebezpečí, volej 112 nebo 155. Máš u sebe někoho, komu můžeš zavolat?';
    if (/^(ahoj|cau|cus|cauko|hej|dobry den|zdar|hello|hi)\b[\s!.]*$/.test(n)) return pick(['Ahoj! Jsem tady.', 'Čau. Co dneska potřebuješ?', 'Ahoj. Jdeme na to, nebo si jen popovídáme?']);
    if (/jak se mas|jak je\b/.test(n)) return pick(['Dobře, mám na tebe čas. A ty?', 'Trochu mě svrbí paragrafy, jinak skvěle. Co ty?']);
    if (/nechce se|nemam chut|demotiv|nemam motivac|nebavi me|kaslu na to/.test(n)) return pick(MOT()) + ' Co kdybychom zkusili jen dvě minuty?';
    if (/unaven|spat|vycerp|boli me hlava|nemuzu uz/.test(n)) return 'Tak to teď není čas na paragrafy. Napij se, zavři oči na pár minut, a když je pozdě, běž spát. Naučené se ukládá ve spánku.';
    if (/boj[ií]m|strach|stres|panik|nezvladam|nestiham|breci|brecim|ztrac/.test(n)) return 'To je pochopitelné, je toho hodně. Zkus se mnou tři pomalé nádechy, tlačítko „Dýchej se mnou“ je hned tady dole. Pak vybereme jednu malou věc.';
    if (/dekuj|diky|dik\b/.test(n)) return pick(['Není zač. Od toho tu jsem.', 'Kdykoliv.']);
    if (/vtip|rozesmej|srand/.test(n)) return pick(['Proč šel zákon spát? Protože nabyl platnosti, ale účinnost má až ráno.', 'Potkají se dvě právní normy a jedna povídá: „Ty jsi nějaká obecná.“ A druhá: „No jo, ty jsi speciální, ty máš přednost.“', 'Víš, proč se detentor nikdy nehádá o věc? Ví, že není jeho.']);
    if (/miluj|mam te rad|jsi super|jsi nejlepsi/.test(n)) return 'To mě hřeje. Já fandím tobě.';
    if (/jsi hloup|jsi blb|jsi k nicemu|nic neumis/.test(n)) return 'Uznávám, nejsem všeználek. Umím hledat ve tvých materiálech a na zbytek je tu tlačítko „Zeptat se Clauda“.';
    if (/kdo jsi|jak se jmenujes|co umis/.test(n)) return `Jsem ${jm()}. Vysvětlím lekci jednodušeji, vyzkouším tě, najdu pojem ve tvých materiálech a dýchám s tebou, když je toho moc.`;
    return null;
  }
  /* odkaz na opravdovou AI s předvyplněnou otázkou (účet Claude má každý svůj) */
  const claude = (q, kde, ctx) => 'https://claude.ai/new?q=' + encodeURIComponent(`Studuju první ročník práv v Olomouci.${kde ? ' Učím se: ' + kde + '.' : ''} Odpověz česky, krátce a jednoduše. Paragrafy, data a jména si nevymýšlej, když si nejsi jistý, řekni to.${ctx ? '\n\nZ mých materiálů:\n' + ctx : ''}\n\nMoje otázka: ${q}`);

  /* plovoucí parťák v plánovači (jen Domů a jen na počítači; ve studiu má vlastní pomoc.js). Jde přetáhnout, místo si pamatuje. */
  let PT = 0;
  function plov(v) {
    let e = document.getElementById('ptF'); if (!v || set().bud === false || innerWidth < 1000 || !(window.Prefs && Prefs.me())) { e?.remove(); return; }
    if (e && e.dataset.i === id() + jm()) return; e?.remove(); e = document.createElement('div'); e.id = 'ptF'; e.dataset.i = id() + jm();
    e.innerHTML = `<div class="bub" role="status" hidden></div><button type="button" aria-label="${esc(jm())}, tvůj parťák">${svg()}</button>`; document.body.append(e);
    const B = e.querySelector('.bub'), b = e.querySelector('button'), rekni = (h, ms) => { B.innerHTML = h; B.hidden = false; clearTimeout(PT); if (ms) PT = setTimeout(() => { B.hidden = true; }, ms); };
    let m = {}; const klic = 'partak-domu'; try { m = JSON.parse(localStorage.getItem(klic)) || {}; } catch (x) {}
    const poloz = (x, y) => { x = Math.min(innerWidth - 120, Math.max(8, x)); y = Math.min(innerHeight - 120, Math.max(8, y)); e.style.cssText = `left:${x}px;top:${y}px;right:auto;bottom:auto`; e.classList.toggle('lf', x < innerWidth / 2); e.classList.toggle('tp', y < innerHeight / 2); return [x / innerWidth, y / innerHeight]; };
    if (m.x != null) poloz(m.x * innerWidth, m.y * innerHeight);
    let s, mv; b.onpointerdown = x => { const r = b.getBoundingClientRect(); s = [x.clientX, x.clientY, r.left, r.top]; mv = 0; b.setPointerCapture(x.pointerId); };
    b.onpointermove = x => { if (!s) return; const dx = x.clientX - s[0], dy = x.clientY - s[1]; if (!mv && Math.hypot(dx, dy) < 8) return; const p = poloz(s[2] + dx, s[3] + dy); mv = 1; m.x = p[0]; m.y = p[1]; };
    const ulozM = () => { try { localStorage.setItem(klic, JSON.stringify(m)); } catch (x) {} }; b.onpointerup = b.onpointercancel = () => { if (mv) ulozM(); s = null; };
    b.onclick = () => { if (mv) { mv = 0; return; } if (!B.hidden) { B.hidden = true; return; } rekni(`<p>${esc(pick(MOT()))}</p><div class="r"><button type="button" data-q="d">Dýchej se mnou</button><button type="button" data-q="a">Popovídat si</button><button type="button" data-q="v">Změnit</button></div>`); B.querySelectorAll('[data-q]').forEach(q => q.onclick = () => { B.hidden = true; ({ d: () => dech(), a: () => { location.hash = 'asistent'; }, v: vyber })[q.dataset.q](); }); };
    const dn = new Date().toDateString(); if (!set().parT && m.d !== dn) { m.d = dn; ulozM(); setTimeout(() => { if (e.isConnected && B.hidden) { e.classList.add('skok'); rekni(`<p>${esc((Prefs.call() ? 'Ahoj, ' + Prefs.call() + '. ' : 'Ahoj. ') + pick(MOT()))}</p>`, 12000); setTimeout(() => e.classList.remove('skok'), 1600); } }, 2500); }
  }
  document.addEventListener('DOMContentLoaded', () => fill());
  return { LIST: L, svg, id, jm, mot: () => pick(MOT()), pochvala: () => pick(POCHVALA()), dech, ztracena, vyber, fill, obnov, plov, pokec, claude, okno, zavri, klid, onZmena: f => HL.push(f), ticho: () => !!set().parT };
})();
