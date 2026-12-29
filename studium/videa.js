/* Videa z NotebookLM přímo na stránce kroku „Video“. Soubory si majitelka jednou vybere ze svého počítače,
   uloží se jen do prohlížeče v zařízení (IndexedDB). Jinak se bere video nahrané v soukromém úložišti (jen pro přihlášené). */
window.Vid = (() => {
  let A, EL = null; // EL = { k, el, url } právě otevřené video, přežije překreslení stránky
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('studium-videa', 1); r.onupgradeneeded = () => r.result.createObjectStore('v', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const dbDo = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('v', mode), r = f(t.objectStore('v')); t.oncomplete = () => { d.close(); ok(r?.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error || r?.error); }; }); };
  const flat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const blocks = s => s.post || (s.chapters || []).filter(c => c.pdf);
  /* soubor → předmět a číslo videa: nejdřív podle názvu, jinak podle prvního čísla v názvu */
  function match(name, s) {
    const n = ' ' + flat(name.replace(/\.[^.]+$/, '')) + ' ';
    for (const x of [s, ...A.subjects().filter(y => y.id !== s.id)]) { const c = blocks(x).filter(c => n.includes(' ' + flat(c.t) + ' ')).sort((a, b) => b.t.length - a.t.length)[0]; if (c) return x.id + '|' + c.id; }
    const m = /\d+/.exec(name.replace(/\.[^.]+$/, '')), c = m && blocks(s).find(c => +c.n === +m[0]); return c ? s.id + '|' + c.id : null;
  }
  const pos = (k, v) => { try { const o = JSON.parse(localStorage.getItem('videa-kde') || '{}'); if (v === undefined) return o[k] || 0; if (v) o[k] = Math.round(v); else delete o[k]; localStorage.setItem('videa-kde', JSON.stringify(o)); } catch (e) { return 0; } };
  const drop = () => { if (!EL) return; EL.el.pause(); EL.el.removeAttribute('src'); URL.revokeObjectURL(EL.url); EL = null; };
  function park(hash) { if (!EL) return; if (!decodeURIComponent(hash).includes(EL.h)) return drop(); EL.on = !EL.el.paused; }
  function player(url, k, h, t) {
    drop(); const el = document.createElement('video'); el.controls = true; el.playsInline = true; el.preload = 'metadata'; el.className = 'vplay'; el.setAttribute('aria-label', t); el.src = url; EL = { k, h, el, url };
    el.onloadedmetadata = () => { const p = pos(k); if (p > 5 && p < el.duration - 5) el.currentTime = p; };
    let last = 0; el.ontimeupdate = () => { if (Math.abs(el.currentTime - last) > 4) { last = el.currentTime; pos(k, last); } };
    el.onended = () => { pos(k, 0); if (/^u\//.test(h)) A.toast('Video máš za sebou. Dole klikni na Hotovo, další.'); };
    el.onerror = () => { const b = el.parentNode; drop(); if (b) b.innerHTML = '<p class="hint">Video se nepodařilo načíst. Zkontroluj internet a otevři stránku znovu.</p>'; };
    return el;
  }
  /* video z úložiště na vlastní stránce #video/<soubor> */
  async function cloud(n, t) {
    const box = document.getElementById('vidB'), h = 'video/' + n, k = n.replace('.v.', '|').replace(/\.mp4$/, ''); if (EL && EL.h === h) { box.replaceChildren(EL.el); if (EL.on) EL.el.play().catch(() => {}); return; }
    if (!Cloud.user()) { box.innerHTML = A.login('Po přihlášení se ti tu video přehraje'); return; }
    const u = await Cloud.files.url(n).catch(() => null); if (!box.isConnected) return; if (u) box.replaceChildren(player(u, k, h, t)); else box.innerHTML = '<p class="hint">Video se nepodařilo načíst. Zkontroluj internet.</p>';
  }
  async function attach(s, it) {
    const box = document.getElementById('vidB'); if (!box) return; const k = s.id + '|' + it.id.slice(2), h = 'u/' + s.id + '/' + it.id;
    if (EL && EL.k === k) { box.replaceChildren(EL.el); if (EL.on) EL.el.play().catch(() => {}); return; }
    let r = null, err = 0; try { r = await dbDo('readonly', o => o.get(k)); } catch (e) { err = 1; }
    if (!box.isConnected) return;
    if (r) {
      const el = player(URL.createObjectURL(r.b), k, h, it.t);
      el.onerror = () => { drop(); box.innerHTML = '<p class="mute">Tohle video se nepodařilo přehrát. Vyber ho znovu.</p>' + pickHtml(s, it); bind(s, it, box); };
      box.replaceChildren(el); return;
    }
    const n = k.replace('|', '.v.') + '.mp4'; // nahrané na webu (soukromé úložiště)
    if (A.has(n)) { const u = await Cloud.files.url(n).catch(() => null); if (!box.isConnected) return; if (u) { box.replaceChildren(player(u, k, h, it.t)); return; } }
    box.innerHTML = (Cloud.user() ? '' : A.login('Po přihlášení se ti tu video přehraje')) + (err ? '' : `<details class="card vidp"><summary>Mám video v zařízení</summary>${pickHtml(s, it)}</details>`); if (!err) bind(s, it, box);
  }
  const pickHtml = (s, it) => `<div class="card vidp"><h2>Vložit video ze zařízení</h2><p style="margin-top:0">Stačí jednou. Otevři složku ${A.esc(it.p.replace(/^složka /, ''))} a označ všechna videa najednou.</p><label class="btn p"><input type="file" id="vidF" accept="video/*,.mp4" multiple hidden>Vybrat videa</label><p class="mute" role="status" id="vidS" style="margin-bottom:0">Uloží se jen v tomhle zařízení, na web se neposílají.</p></div>`;
  function bind(s, it, box) {
    const f = box.querySelector('#vidF'), st = box.querySelector('#vidS'); if (!f) return;
    f.onchange = async () => {
      const F = [...f.files], bad = []; let n = 0; if (!F.length) return; f.disabled = true; try { await navigator.storage?.persist?.(); } catch (e) {}
      for (const x of F) { const k = match(x.name, s); if (!k) { bad.push(x.name); continue; } st.textContent = `Ukládám ${n + bad.length + 1} z ${F.length}…`; try { await dbDo('readwrite', o => o.put({ id: k, b: x, n: x.name })); n++; } catch (e) { bad.push(x.name + (e?.name === 'QuotaExceededError' ? ' (není místo)' : '')); } }
      A.toast(n ? `Uloženo videí: ${n}.` : 'Žádné video se nepodařilo uložit.');
      if (box.isConnected) { await attach(s, it); if (bad.length) box.insertAdjacentHTML('beforeend', `<p class="mute">Tyhle soubory se nepodařilo zařadit: ${bad.map(A.esc).join(', ')}. Název má začínat číslem videa.</p>`); }
    };
  }
  return { init: a => { A = a; }, attach, cloud, park, match };
})();
