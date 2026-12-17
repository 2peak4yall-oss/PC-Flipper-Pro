/* PC FLIPPER PRO — lecture d'une annonce collée.
   Chaque info trouvée porte un statut :
   - "confirmé" : écrit tel quel dans l'annonce
   - "déduit"   : calculé à partir d'une info confirmée (ex. socket d'après le CPU)
   - "inconnu"  : rien dans le texte → à compléter à la main
   On ne devine jamais une pièce qui n'est pas écrite. */
(function (root) {
  'use strict';
  const HW = root.HW || (typeof require !== 'undefined' ? require('./hwdb.js') : null);

  const PART_KEYS = ['cpu', 'gpu', 'ram', 'mobo', 'storage', 'psu', 'cooling', 'case', 'fans', 'os'];
  const PART_LABEL = { cpu: 'Processeur', gpu: 'Carte graphique', ram: 'Mémoire RAM', mobo: 'Carte mère', storage: 'Stockage',
    psu: 'Alimentation', cooling: 'Refroidissement', case: 'Boîtier', fans: 'Ventilateurs', os: 'Système / licence' };

  const clean = t => String(t || '').replace(/\u00a0/g, ' ').replace(/[’]/g, "'");
  const low = t => clean(t).toLowerCase();

  function detectPlatform(url, text) {
    const s = (url || '') + ' ' + (text || '').slice(0, 300);
    if (/leboncoin\./i.test(s)) return 'Leboncoin';
    if (/2ememain\.be|2dehands\.be/i.test(s)) return '2ememain';
    if (/facebook\.com|fb\.com\/marketplace/i.test(s)) return 'Facebook Marketplace';
    if (/ebay\./i.test(s)) return 'eBay';
    if (/vinted\./i.test(s)) return 'Vinted';
    return url ? 'Autre' : '';
  }

  function parsePrice(t) {
    // "Prix : 450 €", "450€", "450 euros", "€ 450", "1 250 €"
    const res = [];
    const re = /(?:€\s?(\d{1,3}(?:[ .]\d{3})*|\d{2,5})(?:[.,]\d{1,2})?)|(?:(\d{1,3}(?:[ .]\d{3})+|\d{2,5})(?:[.,]\d{1,2})?\s?(?:€|eur\b|euros?\b))/gi;
    let m;
    while ((m = re.exec(t))) {
      const v = parseInt((m[1] || m[2]).replace(/[ .]/g, ''), 10);
      if (v >= 20 && v <= 20000) res.push({ v, i: m.index });
    }
    if (!res.length) return null;
    // priorité au montant précédé de "prix"
    const near = res.find(r => /prix|price|demande|vends? (?:à|pour)/i.test(t.slice(Math.max(0, r.i - 25), r.i)));
    return (near || res[0]).v;
  }

  function parseCpu(t) {
    const pats = [
      /\bcore\s*ultra\s*[579]\s*-?\s*\d{3}[a-z]{0,2}\b/i,
      /\bi[3579]\s*-?\s*\d{4,5}[a-z]{0,2}\b/i,
      /\bryzen\s*[3579]?\s*\d{4}(?:x3d|xt|x|g|ge|f)?\b/i,
      /\b\d{4}x3d\b/i,
      /\b(?:[1-9]\d{3})(?:x|g)\b(?=.{0,40}(?:ryzen|amd|processeur|cpu))/i,
    ];
    for (const p of pats) {
      const m = t.match(p);
      if (m) {
        const hit = HW.findCpu(m[0]);
        if (hit) return { raw: m[0], hit };
        return { raw: m[0], hit: null };
      }
    }
    if (/\b(?:intel|amd)\b/i.test(t) && /\b(?:processeur|cpu)\b/i.test(t)) return { raw: '', hit: null, vague: true };
    return null;
  }

  function parseGpu(t) {
    const pats = [
      /\brtx\s*\d{4}\s*(?:ti\s*super|ti|super)?\b/i,
      /\bgtx\s*\d{3,4}\s*(?:ti|super)?\b/i,
      /\brx\s*vega\s*(?:56|64)\b/i,
      /\brx\s*\d{3,4}\s*(?:xtx|xt|gre)?\b/i,
      /\barc\s*[ab]\d{3}\b/i,
    ];
    for (const p of pats) {
      const m = t.match(p);
      if (m) {
        const g = HW.findGpu(m[0]);
        let vram = null;
        const after = t.slice(m.index, m.index + m[0].length + 25);
        const vm = after.match(/(\d{1,2})\s?(?:go|gb)\b/i);
        if (vm) vram = parseInt(vm[1], 10);
        return { raw: m[0].replace(/\s+/g, ' ').trim(), gpu: g, vram };
      }
    }
    if (/sans (?:carte graphique|gpu)|pas de (?:carte graphique|gpu)/i.test(t)) return { none: true };
    return null;
  }

  function parseRam(t) {
    const out = {};
    const sticks = t.match(/\b(\d)\s?x\s?(\d{1,2})\s?(?:go|gb)\b/i);
    if (sticks) { out.sticks = +sticks[1]; out.size = +sticks[1] * +sticks[2]; out.per = +sticks[2]; }
    if (!out.size) {
      const m = t.match(/\b(\d{1,3})\s?(?:go|gb)\s?(?:de\s)?(?:ram|ddr\s?[345]|mémoire|memoire)/i) || t.match(/\b(?:ram|mémoire|memoire)\s*:?\s*(\d{1,3})\s?(?:go|gb)\b/i);
      if (m) out.size = +m[1];
    }
    const d = t.match(/\bddr\s?([345])\b/i);
    if (d) out.type = 'DDR' + d[1];
    const f = t.match(/\b(\d{4})\s?(?:mhz|mt\/s)\b/i);
    if (f) out.freq = +f[1];
    return Object.keys(out).length ? out : null;
  }

  function parseStorage(t) {
    const list = [];
    const re = /\b(\d+(?:[.,]\d)?)\s?(to|tb|go|gb)\b\s*(?:de\s)?(?:(ssd\s?nvme|nvme|m\.?2|ssd|hdd|disque dur|dd)\b)?/gi;
    let m;
    while ((m = re.exec(t))) {
      const kind = (m[3] || '').toLowerCase();
      const ctx = t.slice(Math.max(0, m.index - 14), m.index).toLowerCase();
      let type = /nvme|m\.?2/.test(kind) ? 'SSD NVMe' : /ssd/.test(kind) ? 'SSD' : /hdd|disque|dd/.test(kind) ? 'HDD' : '';
      if (!type) { if (/nvme|m\.?2/.test(ctx)) type = 'SSD NVMe'; else if (/ssd/.test(ctx)) type = 'SSD'; else if (/hdd|disque dur/.test(ctx)) type = 'HDD'; }
      if (!type) continue;
      let gb = parseFloat(m[1].replace(',', '.')) * (/t/i.test(m[2]) ? 1000 : 1);
      if (gb < 60) continue; // probablement de la RAM / VRAM
      list.push({ type, gb });
    }
    const seen = new Set();
    return list.filter(s => { const k = s.type + s.gb; if (seen.has(k)) return false; seen.add(k); return true; });
  }

  function parsePsu(t) {
    const out = {};
    const w = t.match(/\b(\d{3,4})\s?(?:w|watts?)\b/i);
    if (w && +w[1] >= 250 && +w[1] <= 2000) out.watts = +w[1];
    const c = t.match(/80\s?(?:\+|plus)\s?(bronze|silver|gold|platinum|titanium|white)?/i);
    if (c) out.cert = '80+ ' + (c[1] ? c[1][0].toUpperCase() + c[1].slice(1).toLowerCase() : '');
    const b = t.match(/\b(corsair|be quiet!?|seasonic|evga|cooler master|msi|asus|gigabyte|thermaltake|fsp|xfx|nzxt|deepcool|antec|enermax|fractal|lc-power|mars gaming|aerocool|cougar|super flower|chieftec)\b[^.\n]{0,30}?\b(\d{3,4})\s?w/i);
    if (b) out.brand = b[1];
    return Object.keys(out).length ? out : null;
  }

  function parseMobo(t) {
    const re = /\b([abhxz]\d{3}e?)\b/gi;
    let m;
    while ((m = re.exec(t))) {
      const cs = HW.chipset(m[1]);
      if (cs) {
        const ctx = t.slice(Math.max(0, m.index - 30), m.index + 40);
        const brand = (ctx.match(/\b(asus|msi|gigabyte|asrock|biostar|aorus|rog|tuf)\b/i) || [])[1] || '';
        const model = (ctx.match(new RegExp('(?:' + (brand || 'xx') + ')?\\s*(?:rog\\s*strix|tuf(?:\\s*gaming)?|prime|pro|tomahawk|mortar|aorus|gaming)?[^\\n,;]{0,4}' + m[1] + '[a-z0-9\\- ]{0,22}', 'i')) || [''])[0].trim();
        return { chipset: cs, brand, model };
      }
    }
    return null;
  }

  function parseCooling(t) {
    if (/\b(?:watercooling|water cooling|aio|refroidissement liquide|kit liquide)\b/i.test(t)) {
      const s = t.match(/\b(240|280|360|420)\s?mm\b/i);
      return { type: 'Watercooling AIO', size: s ? s[1] + ' mm' : '' };
    }
    const m = t.match(/\b(noctua\s*nh-?\w+|hyper\s*212\w*|be quiet!?\s*(?:dark|pure)\s*rock\s*\w*|ak\d{3}\w*|peerless assassin\s*\w*|ventirad[^.,\n]{0,25})/i);
    if (m) return { type: 'Ventirad', model: m[0].trim() };
    if (/ventirad d'origine|ventirad stock|refroidissement d'origine/i.test(t)) return { type: 'Ventirad d\'origine' };
    return null;
  }

  function parseCase(t) {
    const m = t.match(/\b(nzxt\s*h\d+\w*|lian li\s*[\w\- ]{2,14}|fractal\s*(?:design)?\s*\w+(?:\s\w+)?|corsair\s*\d{3,4}\w*|phanteks\s*\w+|be quiet!?\s*(?:pure base|silent base|shadow base)\s*\d*|cooler master\s*(?:masterbox|td\d+|nr\d+)\w*|deepcool\s*\w+|montech\s*\w+|aerocool\s*\w+|mars gaming\s*\w+|thermaltake\s*\w+|zalman\s*\w+|antec\s*\w+)/i);
    if (m && /bo[iî]tier|case|tour/i.test(t.slice(Math.max(0, m.index - 40), m.index + 60))) return { model: m[0].trim() };
    if (m) return { model: m[0].trim(), weak: true };
    return null;
  }

  function parseOs(t) {
    const w = t.match(/\bwindows\s?(10|11)\s?(pro|famille|home)?/i);
    if (!w) return null;
    const lic = /licence|license|activ[ée]/i.test(t);
    return { os: 'Windows ' + w[1] + (w[2] ? ' ' + w[2] : ''), licence: lic };
  }

  function parseFans(t) {
    const m = t.match(/\b(\d{1,2})\s?(?:ventilateurs?|ventilos?|fans?)\b/i);
    return m ? { count: +m[1], rgb: /rgb|argb/i.test(t) } : null;
  }

  function parseBrand(t) {
    const m = t.match(/\b(hp\s*omen|hp\s*victus|dell\s*xps|alienware\s*\w*|lenovo\s*legion\s*\w*|acer\s*(?:predator|nitro)\s*\w*|msi\s*(?:mag|mpg|aegis|codex|infinite|trident)\s*\w*|asus\s*rog\s*\w*|medion\s*\w*|ldlc\s*\w*|pc\s*specialist|cyberpower\w*|alternate\s*\w*)\b/i);
    return m ? m[0].trim() : '';
  }

  /* Défauts : on repère des mots-clés et on garde la phrase source pour que tu juges. */
  const DEFECTS = [
    { re: /ne (?:d[ée]marre|s'allume|boot)e? (?:pas|plus)|ne fonctionne (?:pas|plus)|\bhs\b|hors service|en panne/i, part: 'general', sev: 'élevé', label: 'PC annoncé non fonctionnel', why: 'La cause peut être l\'alimentation, la carte mère, la RAM ou le CPU. Coût de réparation impossible à connaître sans test.' },
    { re: /pour pi[eè]ces|à r[ée]parer|a reparer|en l'[ée]tat/i, part: 'general', sev: 'élevé', label: 'Vendu pour pièces / à réparer', why: 'Le vendeur ne garantit rien. Compter chaque pièce comme potentiellement défectueuse.' },
    { re: /artefacts?|artifacts?|lignes? (?:à l'|a l')?[ée]cran|pixels? (?:color|bizar)/i, part: 'gpu', sev: 'élevé', label: 'Artefacts à l\'écran', why: 'Symptôme typique d\'une carte graphique (VRAM ou puce) défaillante.' },
    { re: /[ée]cran noir|pas d'image|pas d'affichage/i, part: 'gpu', sev: 'élevé', label: 'Pas d\'image', why: 'Peut venir du GPU, de la RAM, de la carte mère ou du câble. À tester avec une autre carte graphique.' },
    { re: /[ée]cran bleu|bsod|plante|crash|red[ée]marre tout seul|freeze/i, part: 'ram', sev: 'moyen', label: 'Plantages / écrans bleus', why: 'Souvent la RAM, l\'alimentation ou des pilotes. Faire un MemTest et un test de charge avant achat.' },
    { re: /surchauffe|chauffe (?:beaucoup|trop)|temp[ée]ratures? (?:élev|haut)/i, part: 'cooling', sev: 'moyen', label: 'Surchauffe', why: 'Pâte thermique sèche, ventilateur HS ou pompe AIO faible. Réparation souvent peu chère.' },
    { re: /bruit|bruyant|grince|cliquet/i, part: 'fans', sev: 'faible', label: 'Bruit anormal', why: 'Ventilateur usé ou disque dur mécanique fatigué (un HDD qui claque est un signe grave).' },
    { re: /ventilateurs? (?:cass|hs|ne tourne)/i, part: 'fans', sev: 'faible', label: 'Ventilateur cassé', why: 'Pièce peu chère à remplacer.' },
    { re: /ray(?:é|ure)s?|fissur|vitre cass|verre cass|bosse|abîm|abim/i, part: 'case', sev: 'faible', label: 'Boîtier abîmé', why: 'Fait baisser le prix de revente du PC complet ; impact faible en vente en pièces.' },
    { re: /sans (?:ssd|disque|stockage)|pas de (?:ssd|disque|stockage)/i, part: 'storage', sev: 'moyen', label: 'Sans stockage', why: 'Il faudra acheter un SSD pour revendre le PC complet.' },
    { re: /sans (?:carte graphique|gpu)|pas de (?:carte graphique|gpu)/i, part: 'gpu', sev: 'moyen', label: 'Sans carte graphique', why: 'Vérifier si le CPU a une puce graphique intégrée (les modèles F n\'en ont pas).' },
    { re: /sans (?:windows|os)|pas de (?:windows|licence)/i, part: 'os', sev: 'faible', label: 'Sans Windows / licence', why: 'Un acheteur s\'attend souvent à un PC prêt à l\'emploi.' },
    { re: /mot de passe (?:bios|windows)|bios verrouill/i, part: 'mobo', sev: 'moyen', label: 'Mot de passe BIOS / Windows', why: 'Peut bloquer la remise en vente. Demander la suppression avant achat.' },
    { re: /alim(?:entation)? (?:faible|hs|morte|grill)|odeur de br[uû]l/i, part: 'psu', sev: 'élevé', label: 'Alimentation suspecte', why: 'Une alimentation défaillante peut avoir endommagé d\'autres pièces. Ne pas réutiliser.' },
  ];
  function parseDefects(t) {
    const out = [];
    DEFECTS.forEach(d => {
      const m = t.match(d.re);
      if (m) {
        const s = Math.max(0, t.lastIndexOf('.', m.index) + 1);
        let e = t.indexOf('.', m.index); if (e < 0) e = Math.min(t.length, m.index + 90);
        out.push({ part: d.part, sev: d.sev, label: d.label, why: d.why, quote: t.slice(s, e).trim().slice(0, 160), status: 'déduit' });
      }
    });
    return out;
  }

  function shortTitle(t) {
    let s = (t.split('\n').map(x => x.trim()).find(x => x.length > 4) || '').split(/[.!?](?:\s|$)/)[0].trim();
    if (s.length > 70) { s = s.slice(0, 70); s = s.slice(0, s.lastIndexOf(' ') > 40 ? s.lastIndexOf(' ') : 70) + '…'; }
    return s;
  }
  function emptyPart(key) { return { key, name: '', status: 'inconnu', specs: {}, comps: [], manual: {}, note: '' }; }

  /* Point d'entrée : renvoie { price, platform, brand, parts{}, defects[] } */
  function parseAd(text, url) {
    const t = clean(text);
    const parts = {};
    PART_KEYS.forEach(k => { parts[k] = emptyPart(k); });

    const cpu = parseCpu(t);
    if (cpu && cpu.hit) {
      const c = cpu.hit.cpu;
      Object.assign(parts.cpu, { name: (c.brand === 'Intel' && !/Ultra/.test(c.model) ? 'Intel Core ' : c.brand === 'AMD' ? 'AMD ' : 'Intel ') + c.model,
        ref: c.model, status: cpu.hit.variant ? 'déduit' : 'confirmé', db: { type: 'cpu', model: c.model },
        specs: { 'Cœurs / threads': c.cores + ' / ' + c.threads, 'Fréquence boost': c.boost + ' GHz', 'Socket': c.socket, 'Mémoire': c.mem, 'TDP': c.tdp + ' W', 'Sortie': String(c.year) },
        note: cpu.hit.variant ? `Annonce : « ${cpu.raw} ». Variante proche retenue (${c.model}) — vérifie le suffixe exact (F = sans puce graphique, K = débloqué).` : '' });
    } else if (cpu && cpu.raw) {
      Object.assign(parts.cpu, { name: cpu.raw, status: 'confirmé', note: 'Modèle écrit dans l\'annonce mais absent de la base : complète les caractéristiques.' });
    } else if (cpu && cpu.vague) {
      parts.cpu.note = 'L\'annonce cite la marque mais pas le modèle exact. Demande-le au vendeur.';
    }

    const gpu = parseGpu(t);
    if (gpu && gpu.none) { parts.gpu.status = 'confirmé'; parts.gpu.name = 'Aucune (annoncé sans carte graphique)'; parts.gpu.absent = true; }
    else if (gpu && gpu.gpu) {
      const g = gpu.gpu;
      let vram = gpu.vram && g.vram.includes(gpu.vram) ? gpu.vram : (g.vram.length === 1 ? g.vram[0] : null);
      Object.assign(parts.gpu, { name: g.brand + ' ' + g.model + (vram ? ' ' + vram + ' Go' : ''), ref: g.model, status: 'confirmé', db: { type: 'gpu', model: g.model },
        specs: { 'VRAM': vram ? vram + ' Go' : 'à préciser (' + g.vram.join(' ou ') + ' Go)', 'Architecture': g.arch, 'Consommation (TBP)': g.tdp + ' W', 'Sortie': String(g.year) },
        note: vram ? (g.vram.length > 1 && gpu.vram ? '' : g.vram.length > 1 ? 'Plusieurs versions VRAM existent : vérifie.' : '') : `Existe en ${g.vram.join(' et ')} Go : la valeur change beaucoup, demande la version.` });
      if (!vram) parts.gpu.status = 'confirmé';
    } else if (gpu && gpu.raw) {
      Object.assign(parts.gpu, { name: gpu.raw, status: 'confirmé', note: 'Modèle absent de la base : complète les caractéristiques.' });
    }

    let ram = parseRam(t);
    if (!ram || !ram.size) {
      // "16go" seul : capacité RAM probable (valeurs standard), sauf si c'est la VRAM de la carte graphique
      const re = /\b(8|12|16|24|32|48|64|96|128)\s?(?:go|gb)\b/gi; let m;
      while ((m = re.exec(t))) {
        const before = t.slice(Math.max(0, m.index - 14), m.index), after = t.slice(m.index + m[0].length, m.index + m[0].length + 8);
        const gm = before.match(/(?:rtx|gtx|rx|arc|vega)\s*[a-z]?\d{2,4}\s*(?:ti|super|xtx|xt|gre)?\s*$/i);
        const gg = gm && HW.findGpu(gm[0]);
        const isVram = gm && (!gg || gg.vram.includes(+m[1]));
        if (isVram || /vram\s*$/i.test(before) || /^\s*(?:de\s)?(?:vram|gddr)/i.test(after) || (+m[1] > 64 && /^\s*(?:de\s)?(?:ssd|hdd|nvme|m\.2)/i.test(after))) continue;
        ram = Object.assign(ram || {}, { size: +m[1], guessed: true }); break;
      }
    }
    if (ram) {
      let type = ram.type, st = 'confirmé', note = '';
      if (!type && parts.cpu.db) {
        const c = HW.CPUS.find(x => x.model === parts.cpu.db.model);
        if (c && c.mem !== 'DDR4/DDR5') { type = c.mem; note = 'Type de RAM déduit du processeur.'; }
        else if (c) note = 'Ce processeur accepte DDR4 ou DDR5 selon la carte mère : à vérifier.';
      }
      if (!ram.size || ram.guessed) st = 'déduit';
      if (ram.guessed) note = ('Capacité lue sans le mot « RAM » : vérifie. ' + note).trim();
      Object.assign(parts.ram, { name: [ram.size ? ram.size + ' Go' : '', type || '', ram.freq ? ram.freq + ' MHz' : ''].filter(Boolean).join(' '), status: st,
        specs: { 'Capacité': ram.size ? ram.size + ' Go' : '?', 'Type': type || '?', 'Fréquence': ram.freq ? ram.freq + ' MHz' : '?', 'Barrettes': ram.sticks ? ram.sticks + ' × ' + ram.per + ' Go' : '?' },
        note, typeDeduced: !ram.type && !!type });
    }

    const mobo = parseMobo(t);
    if (mobo) {
      const cs = mobo.chipset;
      Object.assign(parts.mobo, { name: (mobo.model && mobo.model.length > cs.name.length ? mobo.model : (mobo.brand ? mobo.brand + ' ' : '') + cs.name), ref: cs.name, status: 'confirmé', db: { type: 'chipset', model: cs.name },
        specs: { 'Chipset': cs.name, 'Socket': cs.socket, 'Mémoire': cs.mem, 'Marque': mobo.brand || '?' } });
    } else if (parts.cpu.db) {
      const c = HW.CPUS.find(x => x.model === parts.cpu.db.model);
      parts.mobo.specs = { 'Socket': c.socket };
      parts.mobo.status = 'inconnu';
      parts.mobo.note = `Modèle non indiqué. Socket déduit du processeur : ${c.socket}.`;
    }

    const st = parseStorage(t);
    if (st.length) {
      Object.assign(parts.storage, { name: st.map(s => (s.gb >= 1000 ? (s.gb / 1000) + ' To' : s.gb + ' Go') + ' ' + s.type).join(' + '), status: 'confirmé',
        specs: { 'Disques': st.map(s => s.type + ' ' + (s.gb >= 1000 ? s.gb / 1000 + ' To' : s.gb + ' Go')).join(', '), 'État': 'non mesuré' }, list: st, note: 'Santé des disques non mesurée : demande une capture CrystalDiskInfo.' });
    }

    const psu = parsePsu(t);
    if (psu) Object.assign(parts.psu, { name: [psu.brand, psu.watts ? psu.watts + ' W' : '', psu.cert].filter(Boolean).join(' '), status: 'confirmé',
      specs: { 'Puissance': psu.watts ? psu.watts + ' W' : '?', 'Certification': psu.cert || '?', 'Marque': psu.brand || '?' }, watts: psu.watts || null });

    const cool = parseCooling(t);
    if (cool) Object.assign(parts.cooling, { name: cool.model || (cool.type + (cool.size ? ' ' + cool.size : '')), status: 'confirmé', specs: { 'Type': cool.type, 'Taille': cool.size || '—' } });

    const cs = parseCase(t);
    if (cs) Object.assign(parts.case, { name: cs.model, status: cs.weak ? 'déduit' : 'confirmé', specs: { 'Modèle': cs.model } });

    const fans = parseFans(t);
    if (fans) Object.assign(parts.fans, { name: fans.count + ' ventilateurs' + (fans.rgb ? ' RGB' : ''), status: 'confirmé', specs: { 'Nombre': String(fans.count), 'RGB': fans.rgb ? 'oui' : 'non précisé' } });

    const os = parseOs(t);
    if (os) Object.assign(parts.os, { name: os.os + (os.licence ? ' (licence mentionnée)' : ''), status: 'confirmé', specs: { 'Système': os.os, 'Licence': os.licence ? 'mentionnée' : 'non précisé' }, note: os.licence ? 'Demande si la licence est liée à la carte mère ou à un compte Microsoft.' : '' });

    return {
      price: parsePrice(t),
      platform: detectPlatform(url, t),
      brand: parseBrand(t),
      parts,
      defects: parseDefects(t),
      title: shortTitle(t),
    };
  }

  const API = { parseAd, PART_KEYS, PART_LABEL, emptyPart, detectPlatform };
  root.Parser = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
