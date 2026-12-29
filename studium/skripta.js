// Studijní portál – skripta: čtečka (#skripta/<předmět>[/<okruh>|/tahak]) a interaktivní kroky lekcí (#uc).
// Obsah je v data/skripta-<předmět>.json (načte se až při otevření), schémata v img/<předmět>/.
// Kapitola: n číslo okruhu, t název, d oddíl, S části s bloky B, kostka, otazka/odpoved/zazni, blank+an = prázdné a hotové schéma, U = roztřiď / seřaď.
window.Skr = (() => {
  let A; const D = {}, WAIT = {};
  const HAS = { uvp: 'u', tp: 'k' }, has = s => !!(s && HAS[s.id]), iid = (s, n) => HAS[s.id] + n; // předpona úkolu, ke kterému patří kapitola
  const load = id => D[id] ? Promise.resolve(D[id]) : WAIT[id] || (WAIT[id] = fetch('data/skripta-' + id + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => D[id] = d).finally(() => { delete WAIT[id]; }));
  const ch = (s, n) => D[s.id]?.C.find(c => c.n === +n);
  /* k úkolu <předpona><číslo okruhu> patří kapitola téhož čísla */
  const forItem = (s, it) => has(s) && new RegExp('^' + HAS[s.id] + '\\d+$').test(it?.id || '') && +it.id.slice(1) <= (s.id === 'uvp' ? 36 : 27) ? +it.id.slice(1) : 0;
  const $ = id => document.getElementById(id);
  const BOX = { pamatuj: 'Zapamatuj si', lidsky: 'Lidsky řečeno', priklad: 'Příklad', pramen: 'Co říká předpis', pozor: 'Pozor', overeno: 'Ověřeno' };
  /* nadpisy rámečků jsou ve skriptech verzálkami → běžné psaní, vlastní jména a zkratky zpátky velké */
  const VEL = /(?<!\p{L})(ústav[ay]|listin[ay](?! (a její))|andorry|babišova|václava|klause|montesquieu|mitterrand|chirac|rousseau|weberova|melčák|marshall|marbury|madison|velk[áé] (?=británie)|británie|švýcarská|české republiky|senát|parlament|spolkový sněm)(?!\p{L})/gu, ZKR = /(?<!\p{L})(čr|usa|eu|srn|ús)(?!\p{L})/gu, up = z => z.charAt(0).toUpperCase() + z.slice(1);
  const cap1 = t => /[a-zěščřžýáíéúů]/.test(t) ? t : t.toLowerCase().replace(ZKR, z => z.toUpperCase()).replace(VEL, z => /^(švýc|parl)/.test(z) ? z : up(z)).replace(/^„?\p{L}/u, z => z.toUpperCase()).replace(/pl\. ÚS/, 'Pl. ÚS').replace('let. kdo', 'let. Kdo').replace(/\((s|p)\)/g, (z, a) => '(' + a.toUpperCase() + ')');

  /* ---------- text ---------- */
  function paras(L) {
    let h = '', open = 0;
    L.forEach(t => {
      const b = t.startsWith('• ');
      if (b && !open) { h += '<ul>'; open = 1; } if (!b && open) { h += '</ul>'; open = 0; }
      h += b ? `<li>${t.slice(2)}</li>` : `<p${/^(<b>)?\d+\. /.test(t) ? ' class="num"' : ''}>${t}</p>`;
    });
    return h + (open ? '</ul>' : '');
  }
  const img = (s, f, c) => `<figure class="sch"><button type="button" data-zoom="img/${s.id}/${f}.webp" aria-label="Zvětšit schéma: ${A.esc(c || '')}"><img src="img/${s.id}/${f}.webp" alt="Schéma: ${A.esc(c || '')}" loading="lazy"></button>${c ? `<figcaption>${A.esc(c)}</figcaption>` : ''}</figure>`;
  const tab = (H, R) => `<div class="tabw" tabindex="0" role="region" aria-label="Tabulka"><table class="skt"><thead><tr>${H.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map((x, i) => `<td data-h="${A.esc(A.plain(H[i] || ''))}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const block = (s, b) => b.k === 'p' ? paras(b.t) : b.k === 'h' ? `<h3>${b.t}</h3>` : b.k === 'img' ? img(s, b.f, b.cap) : b.k === 'tab' ? tab(b.H, b.R)
    : `<div class="skb ${b.b}"><b class="skh">${BOX[b.b] || ''}${b.h ? (BOX[b.b] ? ': ' : '') + A.esc(cap1(b.h)) : ''}</b>${paras(b.P)}</div>`;
  const sec = (s, x) => `<div class="skr" data-read>${x.B.map(b => block(s, b)).join('')}</div>`;

  /* ---------- čtečka ---------- */
  const crumbs = (s, L) => A.crumbs([['Zimní semestr', '#zimni'], [s.short || s.name, '#p/' + s.id], ...L]);
  function view(s, a) {
    if (!s || !has(s)) { location.hash = '#domu'; return; }
    if (!D[s.id]) {
      A.app.innerHTML = `${crumbs(s, [['Skripta']])}<p class="mute">Otevírám skripta…</p>`;
      const h = location.hash;
      load(s.id).then(() => { if (location.hash === h) view(s, a); }).catch(() => { if (location.hash === h) { A.app.innerHTML = `${crumbs(s, [['Skripta']])}<h1>Skripta se nenačetla</h1><p>Zkontroluj připojení k internetu a zkus to znovu.</p><button class="btn p" id="skA">Zkusit znovu</button>`; $('skA').onclick = () => view(s, a); } });
      return;
    }
    if (a === 'tahak') return tahak(s);
    const c = ch(s, a);
    return c ? chapter(s, c) : toc(s);
  }
  const done = (s, c) => A.isDone(s, iid(s, c.n));
  function toc(s) {
    const C = D[s.id].C, G = {}; C.forEach(c => (G[c.d] = G[c.d] || []).push(c));
    const nx = C.find(c => !done(s, c));
    A.app.innerHTML = `${crumbs(s, [['Skripta']])}<h1>Skripta: ${A.esc(s.name)}</h1>
     <p class="sub">${C.length} okruhů, ${C.filter(c => done(s, c)).length} hotových. Každý můžeš jen přečíst, nebo se ho naučit krok za krokem.</p>
     ${nx ? `<div class="now"><div class="t"><b>${nx.n}. ${A.esc(nx.t)}</b><span>První okruh, který ještě nemáš hotový.</span></div><a class="btn p" href="#uc/${s.id}/${iid(s, nx.n)}">Učit se</a><a class="btn" href="#skripta/${s.id}/${nx.n}">Jen číst</a></div>` : ''}
     <div class="row" style="margin-bottom:14px"><a class="btn" href="#skripta/${s.id}/tahak">Tahák: dvojice, čísla, články</a><a class="btn" href="#h/${s.id}/zk">Cvičné zkoušky</a></div>
     <input class="f" id="skQ" type="search" placeholder="Hledat ve skriptech, třeba kontrasignace" aria-label="Hledat ve skriptech" style="width:100%">
     <div id="skR" role="status"></div>
     <div id="skL">${Object.entries(G).map(([d, L]) => `<div class="card" style="margin-top:14px"><h2>${A.esc(oddil(d))}</h2><ul class="list">${L.map(c => `<li class="${done(s, c) ? 'done' : ''}"><a href="#skripta/${s.id}/${c.n}" style="flex:1"><b>${c.n}. ${A.esc(c.t)}</b>${c.s ? `<br><span class="mute">${A.esc(c.s)}</span>` : ''}</a>${done(s, c) ? '<span class="tag done">✓</span>' : `<a class="btn s nf" href="#uc/${s.id}/${iid(s, c.n)}" aria-label="Učit se okruh ${c.n}">Učit se</a>`}</li>`).join('')}</ul></div>`).join('')}</div>`;
    const IX = C.map(c => ({ c, L: c.S.flatMap(x => [x.t, ...x.B.flatMap(b => b.k === 'p' ? b.t : b.k === 'box' ? [cap1(b.h || ''), ...b.P] : b.k === 'tab' ? b.R.map(r => r.filter(Boolean).join(' – ')) : [])]).map(A.plain) }));
    $('skQ').oninput = () => {
      const q = A.flat($('skQ').value.trim()), on = q.length > 2; $('skL').hidden = on;
      if (!on) { $('skR').innerHTML = ''; return; }
      const H = IX.map(x => ({ c: x.c, t: x.L.find(l => A.flat(l).includes(q)), m: A.flat(x.c.t).includes(q) })).filter(x => x.t || x.m).sort((a, b) => b.m - a.m);
      $('skR').innerHTML = H.length ? `<ul class="list card" style="margin-top:14px">${H.map(x => { let t = x.t || x.c.s || ''; const i = A.flat(t).indexOf(q), f = Math.max(0, i - 60); return `<li><a href="#skripta/${s.id}/${x.c.n}"><b>${x.c.n}. ${A.esc(x.c.t)}</b><br><span class="mute">${f ? '…' : ''}${i < 0 ? A.esc(t.slice(0, 140)) : A.esc(t.slice(f, i)) + '<mark>' + A.esc(t.slice(i, i + q.length)) + '</mark>' + A.esc(t.slice(i + q.length, i + 90))}${t.length > i + 90 ? '…' : ''}</span></a></li>`; }).join('')}</ul>` : '<p class="mute" style="margin-top:14px">Nic takového tu není. Zkus kratší slovo.</p>';
    };
  }
  const oddil = d => { const [a, b] = d.split('|'); return a + '. ' + b.charAt(0) + b.slice(1).toLowerCase(); };
  function chapter(s, c) {
    const C = D[s.id].C, i = C.indexOf(c), p = C[i - 1], n = C[i + 1], w = A.P.pis?.[s.id + ':' + iid(s, c.n)];
    A.app.innerHTML = `<div class="les skw">${crumbs(s, [['Skripta', '#skripta/' + s.id], ['Okruh ' + c.n]])}
     <h1>${c.n}. ${A.esc(c.t)}</h1>${c.s ? `<p class="sub">${A.esc(c.s)}</p>` : ''}
     <div class="row" style="margin-bottom:16px"><a class="btn p" href="#uc/${s.id}/${iid(s, c.n)}">Učit se krok za krokem</a>${done(s, c) ? '<span class="tag done">Hotovo ✓</span>' : ''}</div>
     <div class="skb kost" data-read><b class="skh">V kostce ${A.sayBtn()}</b>${paras(c.kostka)}</div>
     ${c.S.length > 2 ? `<details class="sko"><summary>Co tu najdeš</summary><ul>${c.S.map((x, j) => `<li><button type="button" class="alink" data-sc="${j}">${x.t}</button></li>`).join('')}</ul></details>` : ''}
     ${c.S.map((x, j) => `<section id="sk${j}"><h2>${x.t} ${A.sayBtn('Přečíst část')}</h2>${sec(s, x)}</section>`).join('')}
     <div class="card" style="margin-top:22px"><h2>Zkus si odpovědět</h2>${paras(c.otazka)}${w ? `<p class="mute">Naposledy zaznělo ${w.ok} z ${w.n} bodů.</p>` : ''}
      <details><summary>Ukázat vzorovou odpověď</summary><div class="skr" data-read>${paras(c.odpoved)}${A.sayBtn()}</div><p style="margin-bottom:4px"><b>Mělo by zaznít</b></p><ul>${c.zazni.map(z => `<li>${z}</li>`).join('')}</ul></details></div>
     <div class="row" style="margin-top:18px;justify-content:space-between">${p ? `<a class="btn" href="#skripta/${s.id}/${p.n}">← ${p.n}. ${A.esc(p.t)}</a>` : '<span></span>'}${n ? `<a class="btn" href="#skripta/${s.id}/${n.n}">${n.n}. ${A.esc(n.t)} →</a>` : ''}</div></div>`;
    A.app.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => $('sk' + b.dataset.sc).scrollIntoView({ block: 'start' }));
  }
  function tahak(s) {
    const X = D[s.id].T;
    A.app.innerHTML = `<div class="les skw">${crumbs(s, [['Skripta', '#skripta/' + s.id], ['Tahák']])}<h1>Tahák</h1>
     <p class="sub">Odpovědi jsou zakryté. Řekni si je a klepnutím se přesvědč.</p>
     <div class="row" style="margin-bottom:8px"><button class="btn" id="thA">Odkrýt všechno</button><a class="btn" href="#p/${s.id}">Zpět na předmět</a></div>
     ${X.map((t, ti) => { const kap = /kap/i.test(A.plain(t.H[t.H.length - 1])), m = t.H.length - (kap ? 1 : 0);
      return `<details class="card tah" ${ti ? '' : 'open'} style="margin-top:12px"><summary><b>${A.esc(t.t)}</b> <span class="mute">${t.R.length}</span></summary>
       <ul class="thl">${t.R.map(r => `<li><div class="thq">${r[0]}</div><button type="button" class="tha" aria-expanded="false"><span class="thx">Ukázat</span><span class="thv" hidden>${r.slice(1, m).map((v, i) => `<span>${m > 2 ? `<small>${A.esc(A.plain(t.H[i + 1]))}</small> ` : ''}${v}</span>`).join('')}</span></button>${kap && r[m] ? `<span class="thk">${r[m].split(/,\s*/).map(k => +k ? `<a href="#skripta/${s.id}/${+k}">okruh ${+k}</a>` : '').join(' ')}</span>` : ''}</li>`).join('')}</ul>${t.n ? `<div class="skb pamatuj">${paras([t.n])}</div>` : ''}</details>`; }).join('')}</div>`;
    const set = (b, v) => { b.setAttribute('aria-expanded', v); b.querySelector('.thx').hidden = v; b.querySelector('.thv').hidden = !v; };
    A.app.querySelectorAll('.tha').forEach(b => b.onclick = () => set(b, b.getAttribute('aria-expanded') !== 'true'));
    let all = false; $('thA').onclick = () => { all = !all; A.app.querySelectorAll('.tha').forEach(b => set(b, all)); $('thA').textContent = all ? 'Zakrýt všechno' : 'Odkrýt všechno'; };
  }

  /* ---------- lekce ---------- */
  const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  /* ověření po části: střídavě řádek tabulky a doplňovačka ze zvýrazněných pojmů */
  function check(c, x, odd) {
    const tabQ = () => {
      for (const b of x.B) if (b.k === 'tab' && b.R.length >= 3 && b.H[0] && !/^(práva|výhod|klad|silné|pro$|předn)/i.test(A.plain(b.H[0]))) {
        const j = 1, ok = b.R.filter(r => r[0] && r[j] && A.plain(r[j]).length < 110 && A.plain(r[0]).length > 1 && A.plain(r[0]).length < 45), v = [...new Set(ok.map(r => A.plain(r[j])))];
        if (v.length < 3) continue;
        const r = ok[(c.n * 7 + x.B.length) % ok.length], w = A.plain(r[j]);
        return { h: 'Co platí?', html: '<b>' + A.plain(r[0]) + '</b>' + (A.plain(b.H[j]) ? ' – ' + A.plain(b.H[j]).toLowerCase() + '?' : ''), w, wrong: shuf(v.filter(y => y !== w)).slice(0, 3) };
      }
    };
    /* doplňovačka: „Pojem: vysvětlení“ → poznej pojem mezi ostatními pojmy kapitoly; jinak zvýrazněná slova ve stejném tvaru */
    const clz = () => {
      const txt = y => y.B.flatMap(b => b.k === 'p' ? b.t : b.k === 'box' && b.b !== 'pozor' ? b.P : []).map(t => t.replace(/^(• |\d+\. )/, ''));
      const lab = t => { const m = t.match(/^<b>([^<]{3,45}?):?<\/b>(:?)/); return m && (/:<\/b>/.test(m[0]) || m[2]) ? m[1].trim() : ''; };
      const bol = t => [...t.matchAll(/<b>(.*?)<\/b>/g)].map(m => A.plain(m[1])).filter(w => w.length > 3 && w.length < 40 && !/[:,.;]$/.test(w));
      const others = [x, ...c.S.filter(y => y !== x)], LB = [...new Set(others.flatMap(txt).map(lab).filter(Boolean))], WD = [...new Set([...others.flatMap(txt), ...c.kostka].flatMap(bol))];
      const num = w => /\d/.test(w), cap = w => /^\p{Lu}/u.test(w), wc = w => w.split(' ').length;
      let best = null;
      txt(x).forEach(t => {
        const all = A.plain(t), n = all.length, fa = A.flat(all); if (n < 45 || n > 330) return;
        const free = w => !fa.includes(A.flat(w)) && !A.flat(w).split(/\W+/).some(z => z.length > 5 && fa.includes(z.slice(0, 6)));
        const l = lab(t), put = (w, wrong, sc, html, h) => { if (wrong.length === 3 && sc > 3.4 && (!best || sc > best.sc)) best = { w, wrong, sc, html, h }; };
        if (l) {
          const rest = t.replace(/^<b>[^<]*<\/b>:?\s*/, ''), W = LB.filter(w => w !== l && free(w) && num(w) === num(l)).sort((a, b) => (wc(a) !== wc(l)) - (wc(b) !== wc(l))).slice(0, 3);
          if (A.plain(rest).length > 35 && !A.flat(A.plain(rest)).includes(A.flat(l).slice(0, 6))) put(l, W, 5, rest.replace(/^./, z => z.toUpperCase()), 'O čem je řeč?');
        }
        bol(t).forEach(w => {
          if (all.split(w).length !== 2) return;
          const f = o => (num(o) === num(w)) * 3 + (o.slice(-1) === w.slice(-1)) * 2 + (wc(o) === wc(w)) * 2 + (cap(o) === cap(w)) - Math.abs(o.length - w.length) / 12;
          const W = WD.filter(o => o !== w && free(o) && num(o) === num(w) && cap(o) === cap(w) && (!num(w) || o.replace(/[\d\s]+/g, '').slice(0, 3) === w.replace(/[\d\s]+/g, '').slice(0, 3))).sort((a, b) => f(b) - f(a)).slice(0, 3);
          const m = [...t.matchAll(/<b>(.*?)<\/b>/g)].find(v => A.plain(v[1]) === w);
          if (W.length === 3 && m) put(w, W, W.reduce((a, o) => a + f(o), 0) / 3 - 3.6 + (num(w) ? .4 : 0), t.slice(0, m.index) + '<span class="blank" aria-label="vynechané slovo">&nbsp;</span>' + t.slice(m.index + m[0].length));
        });
      });
      return best;
    };
    return odd ? tabQ() || clz() : clz() || tabQ();
  }
  function steps(s, it, kr) { // kr = krátká verze po přečtení papíru: jen ověření, bez textu a kreslení
    const c = ch(s, forItem(s, it)); if (!c) return null;
    const L = [], q = (it.q || []).map((_, i) => i).filter(i => it.q[i][1]);
    if (q.length) L.push({ t: 'tip', i: q[0] });
    c.S.forEach((x, j) => { L.push({ t: 'sk', c, x, n: j + 1, all: c.S.length }); const k = check(c, x, j % 2); if (k) L.push({ t: 'dopln', c: k }); });
    const pp = window.Pom && Pom.step(s, c.n); if (pp) L.push(pp);
    if (c.U) { L.push({ t: 'trid', u: c.U }); if (c.U.so) L.push({ t: 'sera', u: c.U }); }
    if (c.blank) L.push({ t: 'nakr', c });
    q.slice(0, 3).forEach(i => L.push({ t: 'q', s, it, i }));
    L.push({ t: 'pis', c }, { t: 'kost', c });
    if (kr) { let n = 0; return L.filter(x => !['sk', 'nakr', 'pop'].includes(x.t) && (x.t !== 'pis' || it.pis) && (x.t !== 'dopln' || ++n <= 4)); }
    return L;
  }
  const words = t => new Set((A.flat(A.plain(t)).match(/[a-z0-9]{4,}/g) || []).map(x => x.slice(0, 5)));
  /* jeden krok lekce; H = hlavička kroku, nxt = tlačítko dál (id lN), draw = překreslení */
  function draw(Z, x, H, nxt) {
    const s = x.s || Z.s;
    if (x.t === 'sk') return H(`Část ${x.n} z ${x.all}`, x.x.t, `${A.sayBtn('Přečíst část').replace('class="say"', 'class="say" style="float:right"')}${sec(s, x.x)}${nxt('Mám to')}`);
    if (x.t === 'trid') {
      x.o = x.o || shuf(x.u.i); x.a = x.a || []; const i = x.a.length, cur = x.o[i], last = i && !x.go ? x.o[i - 1] : null, ok = x.a.filter((v, j) => v === x.o[j][1]).length;
      const col = x.u.c.map((n, k) => `<div class="tcol"><b>${A.esc(n)}</b>${x.a.map((v, j) => x.o[j][1] === k ? `<span class="${v === k ? '' : 'bad'}">${A.esc(x.o[j][0])}</span>` : '').join('')}</div>`).join('');
      const fb = last ? (x.a[i - 1] === last[1] ? '✓ Ano.' : `${A.esc(last[0])} patří jinam: ${A.esc(x.u.c[last[1]])}.`) : '';
      return H('Roztřiď', A.esc(x.u.q), `<p class="fbl" role="status">${fb || '&nbsp;'}</p>${cur ? `<div class="tnow"><span class="mute">${i + 1} z ${x.o.length}</span><b>${A.esc(cur[0])}</b></div><div class="tbt">${x.u.c.map((n, k) => `<button class="btn" data-tr="${k}">${A.esc(n)}</button>`).join('')}</div>` : `<p><b>Správně ${ok} z ${x.o.length}.</b></p>${nxt('Další')}`}<div class="tcs">${col}</div>`);
    }
    if (x.t === 'sera') {
      const R = x.u.so; x.o = x.o || (() => { let o; do o = shuf(R); while (o.every((v, i) => v === R[i])); return o; })(); x.n = x.n || 0;
      return H('Seřaď', A.esc(x.u.sq), `<p class="fbl" role="status">${x.n >= R.length ? 'Hotovo, máš to seřazené.' : x.bad ? 'Tohle ještě ne. Co je před tím?' : x.n ? '✓ Ano. Co je dál?' : 'Klepni na to, co je první.'}</p>
        <ol class="ser">${R.slice(0, x.n).map(v => `<li>${A.esc(v)}</li>`).join('')}</ol>${x.n >= R.length ? nxt('Další') : `<div class="opts">${x.o.filter(v => !R.slice(0, x.n).includes(v)).map(v => `<button class="opt ${x.bad === v ? 'bad' : ''}" data-se="${A.esc(v)}">${A.esc(v)}</button>`).join('')}</div>`}`);
    }
    if (x.t === 'pop') return H('Popiš schéma', A.esc(x.pic.t), `${Pom.board(x)}${x.k.length === x.pic.b.length ? nxt('Další') : ''}`);
    if (x.t === 'nakr') return H('Zpaměti', 'Nakresli si schéma', `${paras(x.c.nakresli)}<p class="mute">Stačí tužka a papír, na kráse nezáleží.</p>${img(s, x.v ? x.c.an : x.c.blank, x.v ? 'Hotové schéma k porovnání' : 'Prázdná předloha')}${x.v ? nxt(A.g('Porovnala jsem to', 'Porovnal jsem to', 'Porovnáno')) : `<div class="row"><button class="btn p" id="nkV">Ukázat hotové</button><button class="btn" id="lN">Přeskočit</button></div>`}`);
    if (x.t === 'pis') {
      const K = Z.k; if (!Z.txt && A.P.draft?.[K]) Z.txt = A.P.draft[K];
      if (!x.v) return H('Jako u zkoušky', 'Napiš odpověď', `${paras(x.c.otazka)}<textarea id="pisT" rows="9" aria-label="Tvoje odpověď" placeholder="Piš celé věty: co to je, znaky, rozdíl, příklad.">${A.esc(Z.txt)}</textarea><p class="mute">Rozepsaná odpověď se ukládá sama. Můžeš psát i na papír.</p><div class="row"><button class="btn p" id="pisV">Porovnat se vzorem</button></div>`);
      const m = words(Z.txt); x.m = x.m || x.c.zazni.map(z => { const w = [...words(z)]; return w.length && w.filter(y => m.has(y)).length / w.length >= .6 ? 1 : 0; });
      return H('Porovnej', 'Co ve tvé odpovědi zaznělo?', `${m.size ? '<p class="mute">Něco je už zaškrtnuté podle slov v tvé odpovědi. Oprav, co nesedí.</p>' : ''}<ul class="list zz">${x.c.zazni.map((z, i) => `<li><button class="chk ${x.m[i] ? 'on' : ''}" data-zz="${i}" aria-pressed="${!!x.m[i]}" aria-label="${A.esc(A.plain(z))}"></button><span>${z}</span></li>`).join('')}</ul>
        ${Z.txt.trim() ? `<details class="cmp"><summary>Tvoje odpověď</summary>${A.esc(Z.txt).replace(/\n/g, '<br>')}</details>` : ''}<div class="cmp v skr" data-read><span class="mute">Vzorová odpověď</span>${paras(x.c.odpoved)}${A.sayBtn()}</div><div class="row"><button class="btn p" id="pisU">Uložit a dál</button></div>`);
    }
    if (x.t === 'kost') return H('Poslední krok', 'V kostce', `<div class="skb kost" data-read>${paras(x.c.kostka)}${A.sayBtn()}</div><p class="mute">Zakryj si to a zkus body říct jednou nahlas.</p>${nxt('Hotovo')}`);
  }
  function bind(Z, x, re, go) {
    const q = v => A.app.querySelectorAll(v), S = x.s || Z.s, I = x.it || Z.it, log = (v, w) => { if (window.Pom && S && I) Pom.log(S.id, I.id, v, w); };
    if (x.t === 'pop') Pom.bindBoard(x, re, (ok, w) => log(ok ? 1 : 0, 'Schéma: ' + w));
    q('[data-tr]').forEach(b => b.onclick = () => { const o = x.o[x.a.length], v = +b.dataset.tr; x.a.push(v); log(v === o[1] ? 1 : 0, o[0] + ' → ' + x.u.c[o[1]]); re(); (A.app.querySelector('[data-tr]') || $('lN'))?.focus({ preventScroll: true }); });
    q('[data-se]').forEach(b => b.onclick = () => { if (b.dataset.se === x.u.so[x.n]) { x.n++; x.bad = ''; } else { if (!x.err) log(.5, 'Pořadí: ' + x.u.sq); x.err = 1; x.bad = b.dataset.se; } re(); (A.app.querySelector('[data-se]') || $('lN'))?.focus({ preventScroll: true }); });
    if ($('nkV')) $('nkV').onclick = () => { x.v = 1; re(); $('lN').focus({ preventScroll: true }); };
    if ($('pisT')) { let t; const keep = () => { const d = A.P.draft || (A.P.draft = {}); if (Z.txt.trim()) d[Z.k] = Z.txt.slice(0, 6000); else delete d[Z.k]; A.save(); };
      $('pisT').oninput = () => { Z.txt = $('pisT').value; clearTimeout(t); t = setTimeout(keep, 700); };
      $('pisV').onclick = () => { clearTimeout(t); Z.txt = $('pisT').value; keep(); x.v = 1; re(); scrollTo(0, 0); }; }
    q('[data-zz]').forEach(b => b.onclick = () => { const i = +b.dataset.zz; x.m[i] = x.m[i] ? 0 : 1; b.classList.toggle('on', !!x.m[i]); b.setAttribute('aria-pressed', !!x.m[i]); });
    if ($('pisU')) $('pisU').onclick = () => { const P = A.P, ok = x.m.filter(Boolean).length; (P.pis = P.pis || {})[Z.k] = { ok, n: x.m.length, d: A.T() }; if (P.draft) delete P.draft[Z.k];
      x.c.zazni.forEach((z, i) => { if (!x.m[i]) log(.5, 'V odpovědi chybělo: ' + A.plain(z)); }); if (ok / x.m.length >= .8) log(1, ''); Z.txt = ''; A.save(); go(); };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-zoom]'); if (!b) return;
    const d = document.createElement('dialog'); d.className = 'zoom'; d.innerHTML = `<button type="button" class="btn s">Zavřít</button><div><img src="${b.dataset.zoom}" alt="${A.esc(b.querySelector('img').alt)}"></div>`;
    document.body.append(d); d.onclick = () => d.close(); d.onclose = () => { d.remove(); b.focus({ preventScroll: true }); }; d.showModal();
  });
  /* pro slabá místa, popisování a Apolla (pomoc.js) */
  const pics = s => D[s.id]?.P || [];
  function extra(s, it, n) {
    const c = ch(s, forItem(s, it)); if (!c) return [];
    const L = shuf(c.S.map((x, j) => check(c, x, j % 2)).filter(Boolean)).slice(0, n).map(k => ({ t: 'dopln', c: k, s, it }));
    if (n > 2) { const p = Pom.step(s, c.n); if (c.U) L.unshift({ t: 'trid', u: c.U, s, it }); if (p) L.splice(1, 0, { ...p, s, it }); }
    return L;
  }
  const simple = (s, n) => { const c = ch(s, n), B = c.S.flatMap(x => x.B.filter(b => b.k === 'box' && ['lidsky', 'priklad'].includes(b.b))).sort((a, b) => (a.b !== 'lidsky') - (b.b !== 'lidsky')).slice(0, 2); return `<b>Hlavní body</b>${paras(c.kostka.slice(0, 3))}${B.map(b => block(s, b)).join('')}`; };
  const find = (s, q) => (s && D[s.id]?.C || []).flatMap(c => { const l = c.S.flatMap(x => x.B.flatMap(b => b.k === 'p' ? b.t : b.k === 'box' ? b.P : [])).map(A.plain).filter(t => A.flat(t).includes(q)).sort((a, b) => A.flat(a).indexOf(q) - A.flat(b).indexOf(q))[0]; return l ? [{ n: c.n, t: c.t, l: l.replace(/^• /, '').slice(0, 220) }] : []; });
  const html = (s, c) => `<div class="skb kost"><b class="skh">V kostce</b>${paras(c.kostka)}</div>` + c.S.map(x => `<h2>${x.t}</h2>${sec(s, x)}`).join('');
  return { html, data: id => D[id], iid, pics, extra, simple, find, chapter: ch, check, init: a => { A = a; }, has, load, ready: s => !!D[s.id], forItem, view, steps, draw, bind };
})();
