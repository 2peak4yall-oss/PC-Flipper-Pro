/* PC FLIPPER PRO — stockage local (ton navigateur).
   Données : localStorage. Photos : IndexedDB (plus de place).
   Rien n'est envoyé sur internet. Pense à exporter une sauvegarde de temps en temps. */
(function (root) {
  'use strict';
  const KEY = 'pcfp.v1.deals', SKEY = 'pcfp.v1.settings';
  let mem = { deals: null, settings: null };
  const safeGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.error(e); return false; } };

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function deals() { if (!mem.deals) mem.deals = safeGet(KEY) || []; return mem.deals; }
  function saveAll() { return safeSet(KEY, mem.deals || []); }
  function getDeal(id) { return deals().find(d => d.id === id) || null; }
  function upsert(d) { d.updated = new Date().toISOString(); const a = deals(); const i = a.findIndex(x => x.id === d.id); if (i < 0) a.unshift(d); else a[i] = d; return saveAll(); }
  function remove(id) { mem.deals = deals().filter(d => d.id !== id); saveAll(); }

  function settings() {
    if (!mem.settings) {
      const s = safeGet(SKEY) || {};
      mem.settings = Object.assign(JSON.parse(JSON.stringify(root.Calc.DEFAULTS)), { theme: 'auto' }, s);
      // ajoute les plateformes manquantes si la liste par défaut évolue
      root.Calc.DEFAULTS.platforms.forEach(p => { if (!mem.settings.platforms.find(x => x.id === p.id)) mem.settings.platforms.push(Object.assign({}, p)); });
    }
    return mem.settings;
  }
  function saveSettings() { return safeSet(SKEY, mem.settings); }

  // ---------- photos (IndexedDB)
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!('indexedDB' in root)) return rej(new Error('IndexedDB indisponible'));
      const r = indexedDB.open('pcfp', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function putPhoto(dataUrl) {
    const id = 'ph_' + uid();
    const d = await db();
    await new Promise((res, rej) => { const tx = d.transaction('photos', 'readwrite'); tx.objectStore('photos').put(dataUrl, id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    return id;
  }
  async function getPhoto(id) {
    const d = await db();
    return new Promise(res => { const r = d.transaction('photos').objectStore('photos').get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); });
  }
  async function delPhoto(id) {
    const d = await db();
    return new Promise(res => { const tx = d.transaction('photos', 'readwrite'); tx.objectStore('photos').delete(id); tx.oncomplete = res; tx.onerror = res; });
  }
  /* Réduit une photo (max 1600 px, JPEG 82 %) pour ne pas remplir le stockage */
  function compress(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = () => rej(fr.error);
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => rej(new Error('Image illisible'));
        img.onload = () => {
          const m = 1600, sc = Math.min(1, m / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  // ---------- sauvegarde complète
  async function exportAll() {
    const photos = {};
    for (const d of deals()) for (const id of d.photos || []) { const p = await getPhoto(id).catch(() => null); if (p) photos[id] = p; }
    return { app: 'PC FLIPPER PRO', version: 1, date: new Date().toISOString(), deals: deals(), settings: settings(), photos };
  }
  async function importAll(obj, mode) {
    if (!obj || obj.app !== 'PC FLIPPER PRO' || !Array.isArray(obj.deals)) throw new Error('Ce fichier n\'est pas une sauvegarde PC FLIPPER PRO.');
    for (const [id, p] of Object.entries(obj.photos || {})) {
      const d = await db();
      await new Promise(res => { const tx = d.transaction('photos', 'readwrite'); tx.objectStore('photos').put(p, id); tx.oncomplete = res; tx.onerror = res; });
    }
    if (mode === 'replace') mem.deals = obj.deals;
    else { const ids = new Set(deals().map(d => d.id)); obj.deals.forEach(d => { if (!ids.has(d.id)) deals().push(d); }); }
    if (obj.settings && mode === 'replace') mem.settings = Object.assign(settings(), obj.settings);
    saveAll(); saveSettings();
    return obj.deals.length;
  }
  async function wipe() {
    for (const d of deals()) for (const id of d.photos || []) await delPhoto(id).catch(() => {});
    mem.deals = []; saveAll();
  }
  function usage() { try { let n = 0; for (const k of [KEY, SKEY]) n += (localStorage.getItem(k) || '').length; return n * 2; } catch (e) { return 0; } }

  root.Store = { uid, deals, getDeal, upsert, remove, settings, saveSettings, putPhoto, getPhoto, delPhoto, compress, exportAll, importAll, wipe, usage };
})(window);
