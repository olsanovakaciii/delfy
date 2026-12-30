// Studijní portál – slabá místa (#slabiny, #trenink), popisování obrázků (#popis) a plovoucí parťák Apollo.
// Slabá místa: P.slab['předmět|úkol'] = {s: 0–1 (víc = slabší), n: chyb, d: datum, m: [co nesedělo], ok: zlepšeno dne}; plní Pom.log() z lekcí, kvízů, třídění, písemných odpovědí a zkoušek.
// Popisování: schémata ze skript (skripta-<předmět>.json → P: {f, n, t, b: [[x, y, š, v v %, barva, popisek]]}) a vlastní obrázky (jen v tomhle zařízení, IndexedDB 'studium-obrazky').
window.Pom = (() => {
  let A; const $ = id => document.getElementById(id);
  const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const temat = n => n === 1 ? 'téma' : n < 5 ? 'témata' : 'témat';

  /* ---------- slabá místa ---------- */
  const SLAB = .3;
  function store() {
    const P = A.P; if (P.slab) return P.slab;
    P.slab = {}; // první spuštění: převezme, co už víme z opakování a písemných odpovědí
    Object.entries(P.rev || {}).forEach(([k, v]) => { const [s, id, i] = k.split('|'); if (v[0] === 0) put(s, id, 0, qText(s, id, i)); });
    Object.entries(P.pis || {}).forEach(([k, v]) => { const i = k.indexOf(':'); if (v.n && v.ok / v.n < .6) put(k.slice(0, i), k.slice(i + 1), 0, ''); });
    return P.slab;
  }
  const item = (sid, id) => { const s = A.subj(sid); return s && A.items(s)[id]; };
  const qText = (sid, id, i) => { const q = item(sid, id)?.q?.[i]; return q ? A.plain(Array.isArray(q) ? q[0] : q) : ''; };
  function put(sid, id, v, what) { // v: 1 správně, 0 špatně, 0.5 napůl
    const M = A.P.slab, k = sid + '|' + id, x = M[k] || { s: 0, n: 0, m: [] }; what = String(what || '').slice(0, 110);
    if (v === 1) { if (!M[k]) return; const b = x.s; x.s *= .72; if (what) x.m = x.m.filter(t => t !== what); if (b >= SLAB && x.s < SLAB) { if (x.n > 1) x.ok = A.T(); x.m = []; } }
    else { x.s += (1 - x.s) * (v ? .15 : .34); x.n++; x.d = A.T(); if (x.s >= SLAB) delete x.ok; if (what) x.m = [what, ...x.m.filter(t => t !== what)].slice(0, 4); }
    x.s = Math.round(x.s * 100) / 100; M[k] = x;
  }
  let ROW = 0;
  function log(sid, id, v, what) {
    if (!sid || !id) return; store();
    if (/^zp-/.test(id)) return;
    put(sid, id, v, what); ROW = v === 0 ? ROW + 1 : v === 1 ? 0 : ROW;
    if (ROW >= 2) { ROW = 0; nudge(); }
  }
  const list = only => Object.entries(store()).flatMap(([k, x]) => {
    const [sid, id] = k.split('|'); if (only && sid !== only) return []; const s = A.subj(sid), it = s && !A.passed(s) && A.items(s)[id];
    return it && x.s >= SLAB ? [{ s, it, x }] : [];
  }).sort((a, b) => b.x.s - a.x.s);
  function viewWeak(only) {
    const L = list(only), all = list(), su = [...new Map(all.map(o => [o.s.id, o.s])).values()], t = A.T();
    const better = Object.entries(store()).filter(([, x]) => x.ok).map(([k, x]) => ({ it: item(...k.split('|')), x })).filter(o => o.it).sort((a, b) => b.x.ok.localeCompare(a.x.ok)).slice(0, 5);
    const s0 = only && A.subj(only);
    A.app.innerHTML = `${A.crumbs([['Dnes', '#domu'], ...(s0 ? [[s0.short || s0.name, '#p/' + s0.id]] : []), ['Slabá místa']])}<h1>Slabá místa</h1>
     <p class="sub">Sbírá se to samo z lekcí, kvízů, popisování a cvičných zkoušek. Co se ti pak povede, odsud zmizí.</p>
     ${su.length > 1 || only ? `<div class="row" style="margin-bottom:14px"><a class="btn s ${only ? '' : 'p'}" href="#slabiny">Všechny předměty</a>${su.map(s => `<a class="btn s ${only === s.id ? 'p' : ''}" href="#slabiny/${s.id}">${A.esc(s.short || s.name)}</a>`).join('')}</div>` : ''}
     ${L.length ? `<div class="now"><div class="t"><b>${L.length} ${temat(L.length)} ${L.length > 4 || L.length === 1 ? 'chce' : 'chtějí'} ještě chvilku</b><span>Krátký trénink vybere otázky z těch nejslabších.</span></div><a class="btn p" href="#trenink${only ? '/' + only : ''}">Spustit trénink</a></div>
      <ul class="list card slb">${L.slice(0, MORE ? 99 : 6).map(({ s, it, x }) => `<li><div style="flex:1;min-width:0"><b>${A.esc(it.t)}</b> <span class="mute">${A.esc(s.short || s.name)}</span>
        <div class="mir" role="img" aria-label="${x.s >= .6 ? 'Potřebuje víc času' : 'Stačí zopakovat'}"><i style="width:${Math.round(x.s * 100)}%"></i></div><span class="mute">${x.s >= .6 ? 'Potřebuje víc času' : 'Stačí zopakovat'} · naposledy ${x.d === t ? 'dnes' : new Date(x.d + 'T12:00').toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })}</span>
        ${x.m.length ? `<details><summary>Co nesedělo</summary><ul>${x.m.map(m => `<li>${A.esc(m)}</li>`).join('')}</ul></details>` : ''}</div>
        <a class="btn s nf" href="#trenink/${s.id}/${encodeURIComponent(it.id)}" aria-label="Trénovat: ${A.esc(it.t)}">Trénovat</a></li>`).join('')}</ul>${L.length > 6 && !MORE ? `<button class="btn" id="slM" style="margin-top:12px">Ukázat všech ${L.length}</button>` : ''}`
      : `<div class="now"><div class="t"><b>Teď tu nic není</b><span>Až ti něco v učení nesedne, objeví se to tady i s krátkým tréninkem.</span></div><a class="btn p" href="${only ? '#p/' + only : '#domu'}">Zpátky k učení</a></div>`}
     ${better.length ? `<div class="card" style="margin-top:16px"><h2>Tohle už se zlepšilo</h2><ul class="list">${better.map(o => `<li><b style="font-weight:500">✓ ${A.esc(o.it.t)}</b></li>`).join('')}</ul></div>` : ''}`;
    if ($('slM')) $('slM').onclick = () => { MORE = 1; viewWeak(only); };
  }
  let MORE = 0;
  /* kroky krátkého tréninku: otázky zpaměti + ověření a popisování ze skript */
  function trainSteps(sid, id) {
    const pick = id ? [{ s: A.subj(sid), it: item(sid, id) }] : list(sid).slice(0, 5), per = id ? 5 : Math.max(2, Math.ceil(9 / Math.max(1, pick.length))), out = [];
    pick.filter(o => o.s && o.it).forEach(({ s, it }) => {
      const Q = shuf((it.q || []).map((q, i) => [q, i]).filter(([q]) => Array.isArray(q) && q[1])).slice(0, per > 3 ? 3 : 1).map(([, i]) => ({ t: 'q', s, it, i, top: 1 }));
      const E = window.Skr ? Skr.extra(s, it, per) : []; out.push(...E.slice(0, Math.max(1, per - Q.length)), ...Q);
    });
    return out;
  }

  /* ---------- popisování obrázků ---------- */
  const PIC = (s, p) => ({ src: `img/${s.id}/${p.f}.webp`, t: p.t, b: p.b });
  /* X = stav: o = pořadí popisků v nabídce, k = hotové, a = aktivní místo, e = chyby */
  function board(X) {
    const b = X.pic.b, own = X.pic.own; X.k = X.k || []; if (!X.o) X.o = shuf(b.map((_, i) => i)); if (X.a == null || X.k.includes(X.a)) X.a = b.findIndex((_, i) => !X.k.includes(i));
    const left = X.o.filter(i => !X.k.includes(i));
    return `<p class="fbl" role="status">${!left.length ? (X.e ? `Hotovo. Napoprvé ${b.length - new Set(X.bad).size} z ${b.length}.` : 'Hotovo, všechno napoprvé.') : X.msg || `Co patří na místo ${X.a + 1}?`}</p>
     <div class="popw" tabindex="0" role="region" aria-label="Obrázek k popsání"><div class="pop"><img src="${X.pic.src}" alt="${A.esc(X.pic.t)}">${b.map((q, i) => X.k.includes(i) ? (own ? `<span class="pdone" style="left:${q[0]}%;top:${q[1]}%;min-width:${q[2]}%;min-height:${q[3]}%">${A.esc(q[5])}</span>` : '') : `<button type="button" class="pin ${i === X.a ? 'on' : ''}" data-pin="${i}" aria-pressed="${i === X.a}" aria-label="Místo ${i + 1}" style="left:${q[0]}%;top:${q[1]}%;width:${q[2]}%;height:${q[3]}%;--b:${q[4]}">${i + 1}</button>`).join('')}</div></div>
     ${left.length ? `<div class="chips" role="group" aria-label="Popisky">${left.map(i => `<button type="button" class="btn ${X.wrong === i ? 'bad' : ''}" data-chip="${i}">${A.esc(b[i][5])}</button>`).join('')}</div>` : ''}`;
  }
  function bindBoard(X, re, onHit) {
    const w = A.app.querySelector('.popw'), on = A.app.querySelector('.pin.on');
    if (w && on && w.scrollWidth > w.clientWidth) w.scrollLeft = on.offsetLeft + on.offsetWidth / 2 - w.clientWidth / 2;
    A.app.querySelectorAll('[data-pin]').forEach(e => e.onclick = () => { X.a = +e.dataset.pin; X.msg = ''; X.wrong = null; re(); });
    A.app.querySelectorAll('[data-chip]').forEach(e => e.onclick = () => {
      const i = +e.dataset.chip, B = X.pic.b, ok = B[i][5] === B[X.a][5]; X.bad = X.bad || [];
      if (ok) { onHit?.(!X.bad.includes(X.a), B[X.a][5]); X.k.push(X.a); X.a = null; X.msg = X.k.length < B.length ? '✓ Ano. Co dál?' : ''; X.wrong = null; }
      else { X.e = (X.e || 0) + 1; X.bad.push(X.a); X.wrong = i; X.msg = 'Sem to nepatří. Zkus jiný popisek.'; }
      re(); (A.app.querySelector('[data-chip]') || $('lN') || $('ppN'))?.focus({ preventScroll: true });
    });
  }
  /* krok v lekci */
  const step = (s, n) => { const L = Skr.pics(s).filter(p => p.n === n); const p = L.sort((a, b) => b.b.length - a.b.length)[0]; return p ? { t: 'pop', pic: PIC(s, p), n } : null; };
  async function viewPic(sid, f) {
    if (sid === 'moje') return f === 'nove' ? editor() : f ? own(f) : picHub();
    const s = A.subj(sid); if (!s || !window.Skr || s.id !== 'uvp') return picHub();
    const h = location.hash; if (!Skr.ready(s)) { A.app.innerHTML = '<p class="mute">Načítám schémata…</p>'; try { await Skr.load(s.id); } catch (e) { return fail(); } if (location.hash !== h) return; }
    const L = Skr.pics(s), p = L.find(x => x.f === f);
    if (!p) return picList(s, L);
    const X = { pic: PIC(s, p) }, D = A.P.pop || (A.P.pop = {}), nx = L[(L.indexOf(p) + 1) % L.length];
    const draw = () => {
      A.app.innerHTML = `<div class="les skw">${A.crumbs([['1. ročník', '#rocnik'], [s.short || s.name, '#p/' + s.id], ['Popisování schémat', '#popis/' + s.id], ['Okruh ' + p.n]])}<h1>${A.esc(p.t)}</h1>${board(X)}
       ${X.k.length === p.b.length ? `<div class="row"><a class="btn p" id="ppN" href="#popis/${s.id}/${nx.f}">Další obrázek</a><button class="btn" id="ppA">Znovu</button><a class="btn" href="#skripta/${s.id}/${p.n}">Přečíst okruh ${p.n}</a></div>` : ''}</div>`;
      bindBoard(X, () => { draw(); if (X.k.length === p.b.length) { D[s.id + ':' + p.f] = [p.b.length - new Set(X.bad).size, p.b.length]; A.stamp(1); A.save(); } }, (ok, w) => log(s.id, Skr.iid(s, p.n), ok ? 1 : 0, 'Schéma: ' + w));
      if ($('ppA')) $('ppA').onclick = () => { delete X.o; X.k = []; X.a = null; X.bad = []; X.e = 0; X.msg = ''; draw(); };
    };
    draw();
  }
  const fail = () => { A.app.innerHTML = '<h1>Obrázky se nenačetly</h1><p>Zkontroluj připojení k internetu a zkus to znovu.</p><a class="btn" href="#domu">Domů</a>'; };
  function picList(s, L) {
    const D = A.P.pop || {}, G = {}; L.forEach(p => (G[p.n] = G[p.n] || []).push(p));
    A.app.innerHTML = `${A.crumbs([['1. ročník', '#rocnik'], [s.short || s.name, '#p/' + s.id], ['Popisování schémat']])}<h1>Popisování schémat</h1><p class="sub">Popisky ve schématu jsou zakryté. Vracíš je na správné místo.</p>
     <div class="row" style="margin-bottom:14px"><a class="btn p" href="#popis/${s.id}/${(shuf(L.filter(p => !D[s.id + ':' + p.f]))[0] || shuf([...L])[0]).f}">Vyber mi nějaké</a><span class="mute">Hotovo ${L.filter(p => D[s.id + ':' + p.f]).length} z ${L.length}</span></div>
     <div class="card">${Object.entries(G).sort((a, b) => a[0] - b[0]).map(([n, P]) => `<details class="pgr"><summary><b>${n}. ${A.esc(Skr.chapter(s, n)?.t || '')}</b> <span class="mute">${P.filter(p => D[s.id + ':' + p.f]).length}/${P.length}</span></summary><ul class="list">${P.map(p => { const d = D[s.id + ':' + p.f]; return `<li><a href="#popis/${s.id}/${p.f}">${A.esc(p.t)}</a>${d ? `<span class="mute">${d[0]}/${d[1]}</span>` : ''}</li>`; }).join('')}</ul></details>`).join('')}</div><p style="margin-top:16px"><a href="#popis/moje">Popisovat vlastní obrázky</a></p>`;
  }

  /* vlastní obrázky */
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('studium-obrazky', 1); r.onupgradeneeded = () => r.result.createObjectStore('o', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const dbDo = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('o', mode), r = f(t.objectStore('o')); t.oncomplete = () => { d.close(); ok(r?.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); };
  async function picHub() {
    const h = location.hash; let O = []; try { O = await dbDo('readonly', o => o.getAll()); } catch (e) {}
    if (location.hash !== h) return;
    const S = A.subjects().filter(s => window.Skr && s.id === 'uvp');
    A.app.innerHTML = `${A.crumbs([['1. ročník', '#rocnik'], ['Veřejné právo', '#p/uvp'], ['Popisování schémat', '#popis/uvp'], ['Moje obrázky']])}<h1>Popisování obrázků</h1><p class="sub">Doplňuješ popisky na správná místa ve schématu nebo v obrázku.</p>
     <div class="grid">${S.map(s => `<a class="card tab tile" style="--c:${A.col(s)}" href="#popis/${s.id}"><h2>${A.esc(s.name)}</h2><p class="mute" style="margin:0">Schémata ze skript po okruzích</p></a>`).join('')}</div>
     <div class="card" style="margin-top:16px"><h2>Moje obrázky</h2>${O.length ? `<ul class="list">${O.sort((a, b) => b.at - a.at).map(o => `<li><a href="#popis/moje/${o.id}"><b>${A.esc(o.t)}</b> <span class="mute">${o.b.length} ${o.b.length < 5 ? 'popisky' : 'popisků'}</span></a><button class="btn s" data-odel="${o.id}" aria-label="Smazat ${A.esc(o.t)}">Smazat</button></li>`).join('')}</ul>` : '<p class="mute" style="margin-top:0">Nahraj mapu, schéma z přednášky nebo fotku tabule a označ v ní, co se chceš naučit.</p>'}
     <a class="btn p" href="#popis/moje/nove">Přidat obrázek</a><p class="mute" style="margin-bottom:0">Tvoje obrázky zůstávají jen v tomhle zařízení. Na web se neposílají a do druhého zařízení se nepřenesou.</p></div>`;
    A.app.querySelectorAll('[data-odel]').forEach(b => b.onclick = async () => { if (!confirm('Smazat tenhle obrázek i s popisky?')) return; await dbDo('readwrite', o => o.delete(b.dataset.odel)); picHub(); });
  }
  async function own(id) {
    const h = location.hash; let o; try { o = await dbDo('readonly', s => s.get(id)); } catch (e) {} if (location.hash !== h) return; if (!o) { location.hash = '#popis'; return; }
    const X = { pic: { src: o.img, t: o.t, b: o.b, own: 1 } };
    const draw = () => {
      A.app.innerHTML = `<div class="les skw">${A.crumbs([['Popisování', '#popis'], [o.t]])}<h1>${A.esc(o.t)}</h1>${board(X)}${X.k.length === o.b.length ? '<div class="row"><button class="btn p" id="ppA">Znovu</button><a class="btn" id="ppN" href="#popis">Zpátky na obrázky</a></div>' : ''}</div>`;
      bindBoard(X, draw); if ($('ppA')) $('ppA').onclick = () => { delete X.o; X.k = []; X.a = null; X.bad = []; X.e = 0; X.msg = ''; draw(); };
    };
    draw();
  }
  function editor() {
    const E = { t: '', img: '', b: [], cur: null };
    const draw = () => {
      A.app.innerHTML = `<div class="les skw">${A.crumbs([['Popisování', '#popis'], ['Nový obrázek']])}<h1>Nový obrázek</h1>
       ${!E.img ? `<label class="btn p" style="position:relative">Vybrat obrázek<input type="file" accept="image/*" id="edF" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><p class="mute" id="edS" role="status">Může to být fotka, snímek obrazovky nebo mapa.</p>`
        : `<label class="fld"><span>Název</span><input class="f" id="edT" value="${A.esc(E.t)}" placeholder="Např. Mapa krajů" style="width:100%"></label>
       <p id="edS" role="status">${E.cur ? 'Napiš, co na tom místě je.' : E.b.length ? 'Označ další místo, nebo ulož.' : 'Přejeď po obrázku přes popisek, který se má zakrýt. Nebo na místo jen klepni.'}</p>
       ${E.cur ? `<form class="row" id="edL" style="margin-bottom:10px"><input class="f" id="edI" placeholder="Popisek" aria-label="Popisek" style="flex:1 1 180px" maxlength="60" autocomplete="off"><button class="btn p">Přidat</button><button type="button" class="btn" id="edX">Zrušit</button></form>` : ''}
       <div class="pop edit" id="edP"><img src="${E.img}" alt="Nahraný obrázek" draggable="false">${[...E.b, ...(E.cur ? [E.cur] : [])].map((q, i) => `<span class="pin ${q === E.cur ? 'on' : ''}" style="left:${q[0]}%;top:${q[1]}%;width:${q[2]}%;height:${q[3]}%;--b:#1f4e79">${i + 1}</span>`).join('')}</div>
       ${E.b.length ? `<ol class="edl">${E.b.map((q, i) => `<li>${A.esc(q[5])} <button type="button" class="alink" data-ed="${i}">smazat</button></li>`).join('')}</ol>` : ''}
       <div class="row" style="margin-top:14px"><button class="btn ${E.cur ? '' : 'p'}" id="edO" ${E.b.length < 2 ? 'disabled' : ''}>Uložit a zkusit</button><a class="btn" href="#popis">Zahodit</a>${E.b.length < 2 ? '<span class="mute">Potřebuješ aspoň dva popisky.</span>' : ''}</div>`}</div>`;
      if ($('edF')) $('edF').onchange = async e => {
        const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
        im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); E.img = c.toDataURL('image/jpeg', .85); E.t = f.name.replace(/\.[^.]+$/, '').slice(0, 60); URL.revokeObjectURL(u); draw(); };
        im.onerror = () => { URL.revokeObjectURL(u); $('edS').textContent = 'Tenhle soubor nejde otevřít jako obrázek. Zkus JPG nebo PNG.'; }; im.src = u;
      };
      if (!E.img) return;
      $('edT').oninput = () => { E.t = $('edT').value; };
      A.app.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { E.b.splice(+b.dataset.ed, 1); draw(); });
      if ($('edL')) { $('edI').focus({ preventScroll: true }); $('edL').onsubmit = e => { e.preventDefault(); const v = $('edI').value.trim(); if (!v) return; E.b.push([...E.cur.slice(0, 5), v]); E.cur = null; draw(); }; $('edX').onclick = () => { E.cur = null; draw(); }; }
      $('edO').onclick = async () => { const id = 'o' + Date.now().toString(36); try { await dbDo('readwrite', o => o.put({ id, t: E.t.trim() || 'Obrázek', img: E.img, b: E.b, at: Date.now() })); location.hash = '#popis/moje/' + id; } catch (e) { $('edS').textContent = 'Obrázek se nepodařilo uložit, v prohlížeči není místo.'; } };
      const p = $('edP'); let st = null, g = null; const pos = e => { const r = p.getBoundingClientRect(); return [Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)), Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100)), r]; };
      p.onpointerdown = e => { if (e.button) return; e.preventDefault(); st = pos(e); p.setPointerCapture(e.pointerId); g = document.createElement('span'); g.className = 'pin on'; g.style.setProperty('--b', '#1f4e79'); p.append(g); };
      p.onpointermove = e => { if (!st) return; const q = pos(e); Object.assign(g.style, { left: Math.min(st[0], q[0]) + '%', top: Math.min(st[1], q[1]) + '%', width: Math.abs(q[0] - st[0]) + '%', height: Math.abs(q[1] - st[1]) + '%' }); };
      p.onpointercancel = () => { st = null; g?.remove(); };
      p.onpointerup = e => {
        if (!st) return; const q = pos(e), r = q[2]; let x = Math.min(st[0], q[0]), y = Math.min(st[1], q[1]), w = Math.abs(q[0] - st[0]), h = Math.abs(q[1] - st[1]);
        if (w * r.width / 100 < 14 || h * r.height / 100 < 10) { w = 3000 / r.width; h = 3000 / r.height; x = Math.max(0, Math.min(100 - w, q[0] - w / 2)); y = Math.max(0, Math.min(100 - h, q[1] - h / 2)); }
        st = null; E.cur = [x, y, w, h].map(v => Math.round(v * 100) / 100).concat('#1f4e79'); draw();
      };
    };
    draw();
  }

  /* ---------- plovoucí parťák ---------- */
  let B = { open: 0 };
  const LS = { get: () => { try { return JSON.parse(localStorage.getItem('apollo-misto')) || {}; } catch (e) { return {}; } }, set: v => { try { localStorage.setItem('apollo-misto', JSON.stringify(v)); } catch (e) {} } };
  /* kde právě je: předmět, úkol, okruh */
  function here() {
    const [r, a, b] = decodeURIComponent(location.hash.slice(1)).split('/'), s = a && A.subj(a); if (!s) return {};
    const id = r === 'skripta' && +b ? Skr.iid(s, b) : /^(u|uc|trenink|fokus)$/.test(r) ? b : r === 'popis' ? Skr.iid(s, Skr.pics(s).find(p => p.f === b)?.n || '') : '';
    return { r, s, it: id && A.items(s)[id] };
  }
  function buddy() {
    let el = $('apoB'); const r = location.hash.slice(1).split('/')[0], S = A.set();
    const mob = innerWidth <= 820 && !['uc', 'h', 'skripta', 'opak', 'trenink', 'popis'].includes(r); // na mobilu jen při učení, jinak zakrývá tlačítka
    { const o = $('apoB'); if (o && o.dataset.pt !== Partak.id() + Partak.jm()) { o.remove(); B.h = ''; } el = $('apoB'); }
    if (mob || S.bud === false || r === 'vitej' || r === 'fokus' || !A.P.me) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'apoB'; el.dataset.pt = Partak.id() + Partak.jm(); const JM = A.esc(Partak.jm());
      el.innerHTML = `<div class="apP" id="apP" role="dialog" aria-label="${JM}, parťák na učení" hidden></div><div class="apS" id="apS" role="status"></div><button type="button" class="apI" id="apI" aria-expanded="false" aria-controls="apP" aria-label="${JM}: pomoc při učení">${Partak.svg()}</button>`;
      document.body.append(el); drag(el);
      if (!B.on) { B.on = 1;
      document.addEventListener('click', e => { if (!e.target.closest('#apoB') && $('apN') && Date.now() - B.nd > 400) say(''); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && B.open) { toggle(0); $('apI').focus(); } });
      setInterval(povzbud, 60000); Partak.onZmena(() => setTimeout(buddy)); }
    }
    if (B.h !== location.hash) { B.h = location.hash; toggle(0); say(''); }
  }
  function place(el, x, y) { const w = innerWidth, h = innerHeight; x = Math.min(w - 92, Math.max(8, x)); y = Math.min(h - 92, Math.max(8, y)); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.right = el.style.bottom = 'auto'; el.classList.toggle('lf', x < w / 2); el.classList.toggle('tp', y < h / 2); return [x / w, y / h]; }
  function drag(el) {
    const I = $('apI'), m = LS.get(); let st, mv; if (m.x != null) place(el, m.x * innerWidth, m.y * innerHeight);
    addEventListener('resize', () => { const m = LS.get(); if (m.x != null) place(el, m.x * innerWidth, m.y * innerHeight); });
    I.onpointerdown = e => { if (e.button) return; const r = I.getBoundingClientRect(); st = [e.clientX, e.clientY, r.left, r.top]; mv = 0; I.setPointerCapture(e.pointerId); };
    I.onpointermove = e => { if (!st) return; const dx = e.clientX - st[0], dy = e.clientY - st[1]; if (!mv && Math.hypot(dx, dy) < 8) return; mv = 1; B.p = place(el, st[2] + dx, st[3] + dy); };
    I.onpointerup = I.onpointercancel = () => { if (mv && B.p) LS.set({ x: B.p[0], y: B.p[1] }); st = null; };
    I.onclick = () => { if (mv) { mv = 0; return; } toggle(!B.open); };
  }
  /* občas něco řekne sám: nejdřív po 6 minutách, pak nejvýš jednou za 12; nikdy při psaní ani s otevřeným panelem */
  let T0 = Date.now() - 6 * 60e3;
  function povzbud() {
    if (Partak.ticho() || !$('apoB') || B.open || document.hidden || Date.now() - T0 < 12 * 60e3 || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.querySelector('dialog[open]')) return;
    T0 = Date.now(); say(A.esc(Partak.mot())); clearTimeout(B.nt); B.nt = setTimeout(() => say(''), 11000);
  }
  function pochval() { const o = $('apoB'); if (!o || B.open) return; o.classList.remove('skok'); void o.offsetWidth; o.classList.add('skok'); setTimeout(() => o.classList.remove('skok'), 1600); }
  const say = t => { const s = $('apS'); if (s) { s.innerHTML = t || ''; s.hidden = !t; } };
  function nudge() {
    if (!$('apoB') || B.nh === location.hash || B.open) return; B.nh = location.hash; B.nd = Date.now();
    say('Nevadí, zrovna tohle se plete. <button type="button" class="alink" id="apN">Vysvětlit jednodušeji</button>'); $('apN').onclick = () => { toggle(1); jednoduse(); }; clearTimeout(B.nt); B.nt = setTimeout(() => say(''), 7000);
  }
  function toggle(v) { B.open = v ? 1 : 0; const p = $('apP'); if (!p) return; p.hidden = !v; $('apI').setAttribute('aria-expanded', !!v); if (v) { say(''); menu(); } }
  const panel = (h, b, back = 1) => { $('apP').innerHTML = `<div class="aph"><b>${h}</b><button type="button" class="apx" id="apX" aria-label="Zavřít">×</button></div><div class="apb">${b}</div>${back ? '<button type="button" class="alink" id="apBk">← Zpátky</button>' : ''}`; $('apX').onclick = () => { toggle(0); $('apI').focus(); }; if ($('apBk')) $('apBk').onclick = menu; $('apP').scrollTop = 0; };
  function menu() {
    const { s, it } = here(), c = A.call();
    panel(A.esc(Partak.jm()), `<p>${it ? `Vidím, že jsi u tématu <b>${A.esc(it.t)}</b>.` : s ? `Vidím předmět <b>${A.esc(s.short || s.name)}</b>.` : `Ahoj${c ? ', ' + A.esc(c) : ''}.`} Ptej se na cokoliv.</p>
      <form id="apF" class="apf"><input class="f" id="apQ0" placeholder="Napiš, co tě zajímá" aria-label="Otázka" autocomplete="off"><button class="btn p">Zeptat</button></form>
      <div class="apg">${it ? '<button class="btn" data-ap="lid">Vysvětli jednoduše</button>' : '<button class="btn" data-ap="kde">Nevím, čím začít</button>'}<button class="btn" data-ap="zk">Vyzkoušej mě</button><button class="btn" data-ap="ti">Uč se se mnou</button><button class="btn" data-ap="de">Dýchej se mnou</button></div>
      <p class="apm"><button class="alink" data-ap="zaj">Řekni něco zajímavého</button><button class="alink" data-ap="ch">Změnit parťáka</button><button class="alink" data-ap="hid">Schovat</button></p>`, 0);
    const F = { lid: jednoduse, zk: zkus, kde, ti: () => { const h = here(); toggle(0); A.timerStart(10, h.it?.t || 'Učení s parťákem', 'work', h.it ? { s: h.s.id, id: h.it.id } : undefined); say('Jedeme, deset minut. Budu tu s tebou.'); setTimeout(() => say(''), 5000); }, de: () => { toggle(0); Partak.dech(); }, zaj: () => { toggle(0); say(A.esc(A.fact(here().s))); clearTimeout(B.nt); B.nt = setTimeout(() => say(''), 12000); }, ch: () => { toggle(0); Partak.vyber(); }, hid: () => { (A.P.set = A.P.set || {}).bud = false; A.save(); buddy(); A.toast('Schovávám se. Zpátky mě zapneš v Nastavení.'); } };
    $('apP').querySelectorAll('[data-ap]').forEach(b => b.onclick = F[b.dataset.ap]);
    $('apF').onsubmit = e => { e.preventDefault(); const q = $('apQ0').value.trim(); if (q) odpoved(q); };
  }
  /* odpověď na volnou otázku: běžné věty, jinak hledání v materiálech; vždycky jde otázku poslat Claudovi */
  const STOP = new Set('co je to jak kdo kdy kde proc ktery ktera ktere jaky jaka jake se si na do ze za od pro pri mi me ty ja vysvetli rekni znamena rozdil mezi jsou byl byla bylo ten ta ty tom toho nebo ale aby kdyz jako'.split(' '));
  async function hledej(q, s0) {
    const W = A.flat(q).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)).map(w => w.length > 5 ? w.slice(0, w.length - (w.length > 8 ? 3 : 2)) : w); if (!W.length) return [];
    const O = [], add = (s, h, b, u, k = 0) => { const a = A.flat(h), c = A.flat(b); let n = 0; W.forEach(w => { if (a.includes(w)) n += 3; else if (c.includes(w)) n += 1; }); if (W.every(w => a.includes(w) || c.includes(w))) n += 3; if (n >= Math.max(3, W.length)) O.push({ n: n + k + (s0 && s && s.id === s0.id ? 2 : 0) - b.length / 900, s, h, b, u }); };
    A.dict().forEach(x => add(A.subj(x.s), x.a, x.b, '', 1));
    for (const s of A.subjects().filter(x => x.built)) {
      Object.values(A.items(s)).forEach(i => { if (i.k === 'x') return; const u = `#u/${s.id}/${encodeURIComponent(i.id)}`; (i.q || []).forEach(z => Array.isArray(z) && z[1] && add(s, z[0], z[1], u)); (i.ex || []).forEach(x => add(s, i.t, A.plain(x), u, -1)); });
      if (window.Skr && Skr.has(s)) { try { await Skr.load(s.id); } catch (e) {} if (Skr.ready(s)) Skr.find(s, A.flat(q).length < 30 ? A.flat(q) : W[0]).slice(0, 4).forEach(x => add(s, x.t, x.l, `#skripta/${s.id}/${x.n}`)); }
    }
    const V = new Set(); return O.sort((a, b) => b.n - a.n).filter(x => { const k = x.b.slice(0, 60); if (V.has(k)) return false; V.add(k); return true; }).slice(0, 3);
  }
  const kontext = () => { const { s, it } = here(); return { kde: s ? (s.name + (it ? ', ' + it.t : '')) : '', ctx: it ? [...(it.ex || []).map(A.plain), ...(it.q || []).filter(Array.isArray).map(z => z[0] + ' ' + z[1])].join('\n').slice(0, 1200) : '' }; };
  async function odpoved(q) {
    const p = Partak.pokec(q); if (p) { panel(A.esc(Partak.jm()), `<p class="apu">${A.esc(q)}</p><p>${A.esc(p)}</p>${/nádech/.test(p) ? '<button class="btn p" id="apD">Dýchej se mnou</button>' : ''}`); if ($('apD')) $('apD').onclick = () => { toggle(0); Partak.dech(); }; return; }
    panel(A.esc(Partak.jm()), '<p>Hledám ve tvých materiálech…</p>'); const k = kontext(), R = await hledej(q, here().s); if (!B.open) return;
    panel(A.esc(Partak.jm()), `<p class="apu">${A.esc(q)}</p>${R.length ? `<p class="mute">Tohle je ve tvých materiálech:</p>${R.map(x => `<div class="apr"><b>${A.esc(x.h)}</b><br>${A.esc(x.b.length > 330 ? x.b.slice(0, 330) + '…' : x.b)}<br><small class="mute">${A.esc(x.s ? x.s.short || x.s.name : '')}</small>${x.u ? ` <a href="${x.u}">Otevřít</a>` : ''}</div>`).join('')}` : '<p>Tohle v materiálech nemám.</p>'}
      <p class="mute" style="margin-top:12px">Chceš to vysvětlit vlastními slovy nebo si o tom povídat?</p><a class="btn p" target="_blank" rel="noopener" href="${A.esc(Partak.claude(q, k.kde, k.ctx))}">Zeptat se Clauda</a>`);
  }
  async function jednoduse() {
    const { s, it } = here(); if (!it) return menu();
    let H = ''; const n = window.Skr && Skr.forItem(s, it);
    if (n) { try { await Skr.load(s.id); } catch (e) {} if (Skr.ready(s)) H = Skr.simple(s, n); }
    if (!H && it.ex?.length) H = `<ul>${it.ex.slice(0, 4).map(x => `<li>${x}</li>`).join('')}</ul>`;
    panel('Jednoduše', H ? `<div data-read>${H}${A.sayBtn()}</div>` : '<p>K tomuhle nemám kratší vysvětlení. Zkus „Co znamená…“ a napiš slovo, které se plete.</p>');
  }
  function zkus() {
    const { s, it } = here(), P = []; const add = (s, it) => (it.q || []).forEach((q, i) => Array.isArray(q) && q[1] && P.push({ s, it, i, q }));
    if (it) add(s, it); else { list(s?.id).slice(0, 5).forEach(o => add(o.s, o.it)); if (!P.length) (s ? [s] : A.subjects().filter(x => x.built && !A.passed(x))).forEach(x => Object.values(A.items(x)).forEach(i => i.k !== 'x' && add(x, i))); }
    const x = shuf(P.filter(p => p.q[0] !== B.q))[0] || P[0]; if (!x) return panel('Zkus mě', '<p>K tomuhle nemám otázky.</p>'); B.q = x.q[0];
    panel('Zkus mě', `${it ? '' : `<p class="mute">${A.esc(x.s.short || x.s.name)} · ${A.esc(x.it.t)}</p>`}<p><b>${A.esc(x.q[0])}</b></p><p class="mute">Řekni to nahlas nebo v duchu.</p><button class="btn p" id="apA">Ukázat odpověď</button>`);
    $('apA').onclick = () => { panel('Zkus mě', `<p><b>${A.esc(x.q[0])}</b></p><p data-read>${A.esc(x.q[1]).replace(/\n/g, '<br>')}</p><div class="row"><button class="btn" data-av="2">${A.g('Věděla', 'Věděl', 'Vím')}</button><button class="btn" data-av="1">Napůl</button><button class="btn" data-av="0">${A.g('Nevěděla', 'Nevěděl', 'Nevím')}</button></div>`);
      $('apP').querySelectorAll('[data-av]').forEach(b => b.onclick = () => { A.rate({ s: x.s.id, id: x.it.id, i: x.i }, +b.dataset.av); ROW = 0; A.save(); zkus(); }); };
  }
  function kde() {
    const n = A.next(), w = list()[0];
    panel('Čím začít', `${n ? `<p>Dnes je na řadě <b>${A.esc(n.it.t)}</b> (${A.esc(n.s.short || n.s.name)}).</p><a class="btn p" href="${A.learn(n)}">Jdeme na to</a>` : '<p>Na dnešek už v plánu nic není.</p>'}
     ${w ? `<p>Nebo krátce zopakuj, co se plete: <b>${A.esc(w.it.t)}</b>.</p><a class="btn" href="#trenink/${w.s.id}/${encodeURIComponent(w.it.id)}">Zopakovat</a>` : ''}<p class="mute">Když se nechce, stačí první krok. Pak můžeš přestat.</p>`);
  }
  function pojem() {
    panel('Co znamená…', '<input class="f" id="apQ" type="search" placeholder="Napiš pojem" aria-label="Pojem" style="width:100%" autocomplete="off"><div id="apR" role="status"></div>');
    const D = A.dict(), SK = A.subjects().filter(s => Skr.has(s)); $('apQ').focus({ preventScroll: true });
    $('apQ').oninput = () => { const q = A.flat($('apQ').value.trim()); if (q.length < 2) { $('apR').innerHTML = ''; return; }
      const L = D.filter(x => A.flat(x.a).includes(q)).sort((a, b) => (!A.flat(a.a).startsWith(q)) - (!A.flat(b.a).startsWith(q)) || a.a.length - b.a.length).slice(0, 4), sk = !L.length || L.length < 2 ? SK.flatMap(s => Skr.find(s, q).slice(0, 2).map(x => ({ ...x, sid: s.id }))) : [];
      $('apR').innerHTML = L.map(x => `<p><b>${A.esc(x.a)}</b><br>${A.esc(x.b)}</p>`).join('') + sk.map(x => `<p><a href="#skripta/${x.sid}/${x.n}">${A.esc(x.t)} (okruh ${x.n})</a><br>${A.esc(x.l)}</p>`).join('') || '<p>Tohle slovo tu nemám. Zkus kratší tvar.</p>'; };
    SK.forEach(s => Skr.load(s.id).catch(() => {}));
  }
  document.addEventListener('change', e => { if (e.target.dataset?.set === 'bud') setTimeout(buddy); });
  return { pochval, hledej, init: a => { A = a; }, log, list, viewWeak: a => { MORE = 0; viewWeak(a); }, trainSteps, viewPic, board, bindBoard, step, buddy };
})();
