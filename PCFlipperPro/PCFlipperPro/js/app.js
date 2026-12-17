/* PC FLIPPER PRO — interface */
(function () {
  'use strict';
  const { PART_KEYS, PART_LABEL } = Parser;
  const fmt = Calc.fmt, num = Calc.num;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = v => v == null || !Number.isFinite(v) ? '—' : Math.round(v * 100) + ' %';
  const sign = v => v == null ? '' : v >= 0 ? 'pos' : 'neg';
  const today = () => new Date().toISOString().slice(0, 10);
  const dfmt = d => { const t = Date.parse(d); return Number.isFinite(t) ? new Date(t).toLocaleDateString('fr-BE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; };

  const STATUS = [
    { id: 'analyse', label: 'À analyser' }, { id: 'nego', label: 'À négocier' }, { id: 'achat', label: 'Achat effectué' },
    { id: 'reparation', label: 'En réparation' }, { id: 'pret', label: 'Prêt à vendre' }, { id: 'publie', label: 'Publié en annonce' },
    { id: 'vendu', label: 'Vendu' }, { id: 'abandon', label: 'Abandonné' },
  ];
  const STATUS_LABEL = Object.fromEntries(STATUS.map(s => [s.id, s.label]));
  const KINDS = { gaming: 'PC gaming', bureautique: 'PC bureautique', workstation: 'Station de travail', pieces: 'Composants seuls' };
  const SEV = ['faible', 'moyen', 'élevé'];
  const TIERS = { eco: 'Économique', equi: 'Équilibrée', premium: 'Premium' };
  const EXP_CAT = { reparation: 'Réparation', pieces: 'Pièces', transport: 'Transport / déplacement', frais: 'Frais de vente', autre: 'Autre' };
  const CHECKLIST = [
    'PC démarré devant moi jusqu\'à Windows',
    'Test de charge GPU 10 min (FurMark / jeu) sans artefact ni coupure',
    'Températures CPU / GPU relevées en charge (HWiNFO)',
    'Modèles exacts vérifiés dans le Gestionnaire de périphériques / CPU-Z / GPU-Z',
    'État des disques vérifié (CrystalDiskInfo : santé, heures)',
    'RAM : capacité et fréquence vérifiées (CPU-Z onglet Memory)',
    'Ports USB, sortie vidéo et audio testés',
    'Bruit et ventilateurs vérifiés',
    'Mot de passe BIOS / Windows retirés',
    'Facture ou preuve d\'achat demandée (garantie, origine)',
  ];

  // ---------- icônes (traits fins)
  const P = {
    dash: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    chart: '<path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx="1"/><rect x="10.5" y="6" width="3" height="12" rx="1"/><rect x="16" y="9" width="3" height="9" rx="1"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    ext: '<path d="M14 4h6v6M10 14L20 4M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    photo: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10.5" r="1.8"/><path d="M21 16l-5-5-7 7"/>',
    down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  };
  const ic = (n, cls) => `<svg class="${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
  const LOGO = `<svg width="30" height="30" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="9" fill="var(--accent)"/><rect x="8" y="8" width="10" height="10" rx="3" fill="var(--sage)"/><rect x="14" y="14" width="10" height="10" rx="3" fill="none" stroke="var(--accent-text)" stroke-width="1.7"/></svg>`;

  // ---------- état
  const ui = { route: [], open: null, newPhotos: [], newText: '', newUrl: '', newPrice: '', opsFilter: 'all', opsQuery: '', statsPeriod: 'all', statsKind: 'all', photoCache: new Map() };
  const S = () => Store.settings();
  let deal = null; // fiche ouverte

  // ---------- utilitaires
  function getPath(o, p) { return p.split('.').reduce((a, k) => a == null ? a : a[k], o); }
  function setPath(o, p, v) {
    const ks = p.split('.'); let a = o;
    ks.slice(0, -1).forEach((k, i) => { if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[k]; });
    a[ks[ks.length - 1]] = v;
  }
  let saveT = null;
  function saveDeal() { if (!deal) return; clearTimeout(saveT); saveT = setTimeout(() => { if (!Store.upsert(deal)) toast('Stockage plein : exporte une sauvegarde et supprime des photos.'); }, 250); }
  function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
  const inp = (path, val, o = {}) => {
    const id = 'f_' + path.replace(/[^a-z0-9]/gi, '_');
    const cls = 'in' + (o.num ? ' num' : '');
    const field = `<input class="${cls}" id="${id}" ${o.settings ? 'data-s' : 'data-b'}="${esc(path)}" ${o.t ? `data-t="${o.t}"` : ''} value="${esc(val)}" ${o.num ? 'inputmode="decimal"' : ''} placeholder="${esc(o.ph || '')}" ${o.type ? `type="${o.type}"` : ''} autocomplete="off">`;
    const wrapped = o.eur ? `<span class="eur">${field}</span>` : o.pct ? `<span class="pctw">${field}</span>` : field;
    return o.label ? `<label class="f">${esc(o.label)}${wrapped}</label>` : wrapped;
  };
  const sel = (path, val, opts, o = {}) => {
    const id = 'f_' + path.replace(/[^a-z0-9]/gi, '_');
    const s = `<select class="in" id="${id}" ${o.settings ? 'data-s' : 'data-b'}="${esc(path)}">${Object.entries(opts).map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    return o.label ? `<label class="f">${esc(o.label)}${s}</label>` : s;
  };
  const confBadge = c => ({ 'élevé': '<span class="badge élevé-c">fiable</span>', 'moyen': '<span class="badge moyen-c">moyen</span>', 'faible': '<span class="badge faible-c">faible</span>', 'manuel': '<span class="badge manuel-c">manuel</span>', 'insuffisant': '<span class="badge insuffisant-c">insuffisant</span>' }[c] || '');
  const statusBadge = s => `<span class="badge ${esc(s)}">${esc(s)}</span>`;
  const vchip = v => `<span class="vchip v-${v.code}">${esc(v.label)}</span>`;
  const empty = (msg, cta) => `<div class="empty"><div class="ic">${ic('spark')}</div>${msg}${cta ? `<div class="mt">${cta}</div>` : ''}</div>`;

  // ---------- coque
  function shell() {
    const r = ui.route[0] || 'dash';
    const links = [['dash', '#/', 'Tableau de bord', 'dash'], ['new', '#/new', 'Nouvelle analyse', 'plus'], ['ops', '#/ops', 'Opérations', 'list'], ['stats', '#/stats', 'Statistiques', 'chart'], ['settings', '#/settings', 'Réglages', 'gear']];
    const on = k => (k === r || (k === 'ops' && r === 'deal')) ? 'on' : '';
    document.getElementById('side').innerHTML = `
      <a class="brand" href="#/">${LOGO}<span class="word"><b>PC FLIPPER</b><span>PRO</span></span></a>
      <nav class="nav">${links.map(l => `<a href="${l[1]}" class="${on(l[0])}">${ic(l[3])}${l[2]}</a>`).join('')}</nav>
      <div class="foot">Données enregistrées dans ce navigateur.<br>Pense à exporter une sauvegarde.</div>`;
    document.getElementById('mnav').innerHTML = links.map(l => l[0] === 'new'
      ? `<a href="${l[1]}" class="new ${on(l[0])}"><span class="ic">${ic('plus')}</span></a>`
      : `<a href="${l[1]}" class="${on(l[0])}">${ic(l[3])}${l[2].split(' ')[0].replace('Tableau', 'Accueil')}</a>`).join('');
    document.getElementById('mtop').innerHTML = `<a class="brand" href="#/">${LOGO}<span class="word"><b>PC FLIPPER</b><span>PRO</span></span></a>`;
  }

  // ======================================================== TABLEAU DE BORD
  function pageDash() {
    const ds = Store.deals();
    const pf = Calc.portfolio(ds, S());
    const an = d => Calc.analyse(d, S());
    const recent = ds.slice().sort((a, b) => (b.created || '').localeCompare(a.created || '')).slice(0, 6);
    const best = ds.filter(d => ['analyse', 'nego'].includes(d.status)).map(d => ({ d, a: an(d) })).filter(x => x.a.scen).sort((a, b) => b.a.scen.normal.profit - a.a.scen.normal.profit).slice(0, 5);
    const item = (d, right) => `<a class="item" href="#/deal/${d.id}"><div style="min-width:0"><div class="t">${esc(d.title || 'Sans titre')}</div><div class="s">${esc(d.platform || '—')} · ${dfmt(d.created)}</div></div><div class="r">${right}</div></a>`;
    const listOf = (st, label) => {
      const l = ds.filter(d => st.includes(d.status));
      return `<div class="card pad"><h2>${label}<small>${l.length}</small></h2>${l.length ? `<div class="items">${l.slice(0, 5).map(d => item(d, `<span class="badge night">${STATUS_LABEL[d.status]}</span><div class="s num">${fmt(num(d.purchase && d.purchase.price))}</div>`)).join('')}</div>` : empty('Rien pour l\'instant.')}</div>`;
    };
    const kpi = (l, v, s, cls) => `<div class="kpi"><div class="l">${l}</div><div class="v ${cls || ''}">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
    return `
      <div class="top"><div><h1>Tableau de bord</h1><p class="lead">Chiffres calculés uniquement à partir de tes opérations enregistrées.</p></div>
        <a class="btn primary" href="#/new">${ic('plus')}Nouvelle analyse</a></div>
      <div class="kpis">
        ${kpi('Capital investi', fmt(pf.invested), 'achats + dépenses')}
        ${kpi('Chiffre d\'affaires', fmt(pf.revenue), pf.soldCount + ' vente(s)')}
        ${kpi('Bénéfice net réalisé', fmt(pf.profit), 'après frais', sign(pf.profit))}
        ${kpi('Bénéfice potentiel', pf.potential == null ? '—' : fmt(pf.potential), pf.potentialCount ? 'stock estimé (' + pf.potentialCount + ' PC)' : 'aucun stock estimé', sign(pf.potential))}
        ${kpi('PC achetés', pf.bought, '')}
        ${kpi('PC vendus', pf.soldCount, '')}
        ${kpi('Marge moyenne', pct(pf.margin), 'sur les ventes')}
        ${kpi('ROI moyen', pct(pf.roi), 'sur les ventes', sign(pf.roi))}
        ${kpi('Capital immobilisé', fmt(pf.immobilized), 'stock non vendu')}
        ${kpi('Dépenses de réparation', fmt(pf.repairs), 'pièces + réparations')}
        ${kpi('Analyses', ds.length, ds.filter(d => d.status === 'analyse').length + ' à analyser')}
        ${kpi('Délai moyen de vente', pf.avgDays == null ? '—' : Math.round(pf.avgDays) + ' j', 'de l\'achat à la vente')}
      </div>
      <div class="grid g2 mt2">
        <div class="card pad"><h2>Dernières analyses<small><a href="#/ops">tout voir</a></small></h2>${recent.length ? `<div class="items">${recent.map(d => { const a = an(d); return item(d, `${vchip(a.verdict)}<div class="s num">${fmt(num(d.askPrice))}</div>`); }).join('')}</div>` : empty('Aucune analyse. Colle ta première annonce.', `<a class="btn primary sm" href="#/new">Nouvelle analyse</a>`)}</div>
        <div class="card pad"><h2>Meilleures affaires identifiées<small>bénéfice net estimé</small></h2>${best.length ? `<div class="items">${best.map(x => item(x.d, `<div class="num ${sign(x.a.scen.normal.profit)}" style="font-weight:600">${fmt(x.a.scen.normal.profit)}</div><div class="s">${pct(x.a.scen.normal.roi)} ROI</div>`)).join('')}</div>` : empty('Les affaires avec des prix de revente renseignés apparaîtront ici.')}</div>
      </div>
      <div class="grid g3 mt">
        ${listOf(['achat', 'reparation'], 'En préparation')}
        ${listOf(['publie'], 'Publiés en vente')}
        ${listOf(['pret'], 'En attente de vente')}
      </div>
      ${history(ds)}`;
  }
  function history(ds) {
    const ev = [];
    ds.forEach(d => (d.history || []).forEach(h => ev.push({ d, h })));
    ev.sort((a, b) => (b.h.date || '').localeCompare(a.h.date || ''));
    return `<div class="card pad mt"><h2>Historique des opérations</h2>${ev.length ? `<table class="tbl"><tbody>${ev.slice(0, 10).map(e => `<tr class="click" data-go="#/deal/${e.d.id}"><td class="muted small" style="width:130px">${dfmt(e.h.date)}</td><td>${esc(e.d.title || 'Sans titre')}</td><td class="n"><span class="badge night">${STATUS_LABEL[e.h.status] || e.h.status}</span></td></tr>`).join('')}</tbody></table>` : empty('Pas encore d\'opération.')}</div>`;
  }

  // ======================================================== NOUVELLE ANALYSE
  function pageNew() {
    const plat = Parser.detectPlatform(ui.newUrl, ui.newText);
    const preview = ui.newText.trim().length > 10 ? Parser.parseAd(ui.newText, ui.newUrl) : null;
    const found = preview ? PART_KEYS.filter(k => preview.parts[k].status !== 'inconnu').length : 0;
    return `
      <div class="top"><div><h1>Nouvelle analyse</h1><p class="lead">Colle l'annonce, ajoute les photos, le site identifie les composants. Tu pourras tout corriger ensuite.</p></div></div>
      <div class="grid g-new">
        <div class="card pad stack">
          <label class="f">Lien de l'annonce <span class="faint" style="font-weight:400">— gardé comme référence, le site ne l'ouvre pas à ta place</span>
            <input class="in" id="n_url" data-n="newUrl" value="${esc(ui.newUrl)}" placeholder="https://www.2ememain.be/… ou leboncoin, facebook, ebay"></label>
          <label class="f">Texte de l'annonce (titre, prix, description)
            <textarea class="in" id="n_text" data-n="newText" rows="11" placeholder="Copie-colle tout le texte de l'annonce ici…">${esc(ui.newText)}</textarea></label>
          <div class="row">
            <label class="f" style="width:170px">Prix demandé <span class="eur"><input class="in num" id="n_price" data-n="newPrice" inputmode="decimal" value="${esc(ui.newPrice || (preview && preview.price) || '')}" placeholder="auto"></span></label>
            <div class="small muted" style="padding-top:18px">${plat ? 'Plateforme : <b>' + esc(plat) + '</b>' : ''}</div>
          </div>
          <div>
            <div class="f" style="font-size:12px;color:var(--sub);font-weight:500;margin-bottom:6px">Photos (captures d'écran ou photos de l'annonce)</div>
            <label class="drop" id="drop">${ic('photo')}<div>Glisse tes photos ici ou clique pour choisir</div><div class="small faint">Elles restent sur ton appareil. Le site ne les lit pas automatiquement : ce qui n'est visible que sur une photo se tape à la main.</div>
              <input type="file" accept="image/*" multiple hidden id="n_files"></label>
            <div class="thumbs">${ui.newPhotos.map(id => `<div class="thumb" data-zoom="${id}"><img data-ph="${id}" alt=""><button data-a="rmNewPhoto" data-id="${id}" title="Retirer">×</button></div>`).join('')}</div>
          </div>
          <div class="row between">
            <button class="btn ghost" data-a="createManual">Saisie manuelle sans annonce</button>
            <button class="btn primary" data-a="createFromAd" ${ui.newText.trim().length < 5 ? 'disabled' : ''}>${ic('search')}Analyser l'annonce</button>
          </div>
        </div>
        <div class="card pad">
          <h2>Lecture en direct<small>${preview ? found + ' / ' + PART_KEYS.length + ' éléments' : ''}</small></h2>
          ${preview ? `<table class="tbl"><tbody>${PART_KEYS.map(k => { const p = preview.parts[k]; return `<tr><td class="plabel" style="width:120px">${PART_LABEL[k]}</td><td>${p.name ? esc(p.name) : '<span class="faint">—</span>'}</td><td class="n">${statusBadge(p.status)}</td></tr>`; }).join('')}
            <tr><td class="plabel">Prix</td><td class="num">${preview.price ? fmt(preview.price) : '<span class="faint">non trouvé</span>'}</td><td></td></tr></tbody></table>
            ${preview.defects.length ? `<div class="note warn mt"><b>${preview.defects.length} défaut(s) repéré(s)</b> : ${preview.defects.map(d => esc(d.label)).join(', ')}.</div>` : ''}
            <div class="note mt small"><b>confirmé</b> = écrit dans l'annonce · <b>déduit</b> = calculé à partir d'une info écrite · <b>inconnu</b> = à demander au vendeur.</div>`
            : empty('Colle le texte de l\'annonce : les composants apparaissent ici au fur et à mesure.')}
        </div>
      </div>`;
  }
  function blankDeal() {
    const s = S();
    return {
      id: Store.uid(), created: new Date().toISOString(), title: '', url: '', platform: '', text: '', askPrice: '', brand: '', kind: 'gaming',
      parts: Object.fromEntries(PART_KEYS.map(k => [k, Parser.emptyPart(k)])), completeComps: [], completeManual: {}, defects: [], repairs: [],
      costs: { buy: '', trip: '', transport: '', platformId: s.platforms[0].id, platformPct: s.platforms[0].pct, platformFixed: s.platforms[0].fixed, extraParts: '', labor: '', shipping: '', other: '' },
      strategy: 'auto', minProfit: '', negoPrice: '', status: 'analyse', purchase: { price: '', date: '' }, expenses: [],
      sale: { platform: '', listPrice: '', listDate: '', soldPrice: '', soldDate: '', fee: '' }, photos: [], notes: '', checklist: {},
      history: [{ date: new Date().toISOString(), status: 'analyse' }],
    };
  }
  function create(fromAd) {
    const d = blankDeal();
    if (fromAd) {
      const r = Parser.parseAd(ui.newText, ui.newUrl);
      Object.assign(d, { title: r.title || 'Annonce', url: ui.newUrl.trim(), platform: r.platform, text: ui.newText, brand: r.brand, parts: r.parts, defects: r.defects });
      const price = num(ui.newPrice) != null ? num(ui.newPrice) : r.price;
      d.askPrice = price == null ? '' : price; d.costs.buy = d.askPrice;
      if (d.parts.gpu.absent || !d.parts.gpu.name) d.kind = d.parts.gpu.absent ? 'bureautique' : 'gaming';
    } else d.title = 'Nouvelle configuration';
    d.photos = ui.newPhotos.slice();
    Store.upsert(d);
    ui.newPhotos = []; ui.newText = ''; ui.newUrl = ''; ui.newPrice = '';
    location.hash = '#/deal/' + d.id + '/parts';
  }

  // ======================================================== FICHE
  const TABS = [['parts', 'Composants'], ['profit', 'Rentabilité'], ['repair', 'Défauts & réparations'], ['compat', 'Compatibilité'], ['verdict', 'Verdict'], ['track', 'Suivi']];
  function pageDeal() {
    deal = Store.getDeal(ui.route[1]);
    if (!deal) return `<div class="card pad">${empty('Cette fiche n\'existe plus.', '<a class="btn" href="#/ops">Retour aux opérations</a>')}</div>`;
    const tab = ui.route[2] || 'parts';
    const a = Calc.analyse(deal, S());
    const nDef = (deal.defects || []).filter(d => !d.ignored).length;
    const nInc = a.compat.filter(c => c.state === 'incompatible').length;
    const body = { parts: tabParts, profit: tabProfit, repair: tabRepair, compat: tabCompat, verdict: tabVerdict, track: tabTrack }[tab] || tabParts;
    return `
      <a class="crumb" href="#/ops">${ic('back')}Opérations</a>
      <div class="top">
        <div style="min-width:0;flex:1">
          <input class="in titlein" id="f_title" data-b="title" value="${esc(deal.title)}" placeholder="Titre de l'analyse">
          <div class="row small muted" style="margin-top:4px">
            ${deal.platform ? `<span class="badge night">${esc(deal.platform)}</span>` : ''}
            <span>Demandé : <b class="num" style="color:var(--text)">${fmt(num(deal.askPrice))}</b></span>
            <span>·</span><span>${STATUS_LABEL[deal.status]}</span>
            ${deal.url ? `<span>·</span><a href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer" class="muted">annonce ${ic('ext', 'i14')}</a>` : ''}
          </div>
        </div>
        <div class="row">${vchip(a.verdict)}${a.scen ? `<span class="num ${sign(a.scen.normal.profit)}" style="font-weight:600">${fmt(a.scen.normal.profit)}</span>` : ''}</div>
      </div>
      <nav class="tabs">${TABS.map(t => `<a href="#/deal/${deal.id}/${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}${t[0] === 'repair' && nDef ? `<span class="badge risk-moyen">${nDef}</span>` : ''}${t[0] === 'compat' && nInc ? `<span class="badge risk-élevé">${nInc}</span>` : ''}</a>`).join('')}</nav>
      ${body(a)}`;
  }

  // ---------- onglet composants
  function priceCell(v, st, key) { return v == null ? '<span class="nodata">—</span>' : `<span class="num">${fmt(v)}</span>${st.manualUsed.includes(key) ? '<sup class="faint" title="valeur manuelle"> m</sup>' : ''}`; }
  function tabParts(a) {
    const rowsByKey = Object.fromEntries(a.val.rows.map(r => [r.key, r.st]));
    const rows = PART_KEYS.map(k => {
      const p = deal.parts[k] || Parser.emptyPart(k);
      const st = rowsByKey[k] || Calc.priceStats(p.comps, p.manual, S());
      const open = ui.open === k;
      const ins = st.conseille == null;
      const brief = Object.entries(p.specs || {}).slice(0, 2).map(([x, y]) => esc(y)).join(' · ');
      return `<tr class="click ${open ? 'open' : ''}" data-a="toggle" data-k="${k}">
          <td style="min-width:200px"><div class="plabel">${PART_LABEL[k]}</div><div class="pname">${p.absent ? '<span class="muted">Absent</span>' : p.name ? esc(p.name) : '<span class="faint">à compléter</span>'}</div></td>
          <td class="hm small muted">${brief || '—'}</td>
          <td class="hm">${statusBadge(p.status)}</td>
          <td class="n hm">${priceCell(st.neuf, st, 'neuf')}</td>
          <td class="n">${ins && !p.absent ? '<span class="nodata"><span class="hm2">DONNÉES </span>INSUFFISANTES</span>' : priceCell(st.occasion, st, 'occasion')}</td>
          <td class="n hm">${priceCell(st.rapide, st, 'rapide')}</td>
          <td class="n"><b>${priceCell(st.conseille, st, 'conseille')}</b></td>
          <td class="n hm">${priceCell(st.maxSeen, st, 'max')}</td>
          <td class="n hm small muted">${st.n.vendu + st.n.annonce + st.n.neuf || ''}</td>
          <td class="n hm">${p.absent ? '' : confBadge(st.confidence)}</td>
        </tr>${open ? `<tr class="detail"><td colspan="10">${partDetail(k, p, st)}</td></tr>` : ''}`;
    }).join('');
    const v = a.val, cs = v.completeStats;
    const openC = ui.open === 'complete';
    const shares = v.share.slice(0, 4).map(s => `<div><div class="row between small"><span>${PART_LABEL[s.key]}</span><span class="num muted">${pct(s.pct)}</span></div><div class="bar"><i style="width:${Math.round(s.pct * 100)}%"></i></div></div>`).join('');
    return `
      ${adBlock()}
      <div class="card pad mt">
        <h2>Composants<small>clique sur une ligne pour les détails, les prix et les sources</small></h2>
        <div style="overflow-x:auto"><table class="tbl parts">
          <thead><tr><th>Composant</th><th class="hm">Caractéristiques</th><th class="hm">Info</th><th class="n hm">Neuf</th><th class="n">Occasion</th><th class="n hm">Rapide</th><th class="n">Conseillé</th><th class="n hm">Max constaté</th><th class="n hm">Comp.</th><th class="n hm">Confiance</th></tr></thead>
          <tbody>${rows}
            <tr class="click ${openC ? 'open' : ''}" data-a="toggle" data-k="complete"><td><div class="plabel">Référence marché</div><div class="pname">PC complet (annonces similaires)</div></td><td class="hm small muted">comparables de PC entiers</td><td class="hm"></td>
              <td class="n hm">${priceCell(cs.neuf, cs, 'neuf')}</td><td class="n">${cs.conseille == null ? '<span class="nodata"><span class="hm2">DONNÉES </span>INSUFFISANTES</span>' : priceCell(cs.occasion, cs, 'occasion')}</td><td class="n hm">${priceCell(cs.rapide, cs, 'rapide')}</td>
              <td class="n"><b>${priceCell(cs.conseille, cs, 'conseille')}</b></td><td class="n hm">${priceCell(cs.maxSeen, cs, 'max')}</td><td class="n hm small muted">${cs.n.vendu + cs.n.annonce || ''}</td><td class="n hm">${confBadge(cs.confidence)}</td></tr>
            ${openC ? `<tr class="detail"><td colspan="10">${partDetail('complete', null, cs)}</td></tr>` : ''}
          </tbody>
        </table></div>
      </div>
      <div class="grid g4 mt">
        <div class="card scen"><div class="t">Valeur totale des composants</div><div class="big num">${v.parts ? fmt(v.parts.conseille) : '—'}</div><div class="small muted">${v.parts ? `rapide ${fmt(v.parts.rapide)} · optimisé ${fmt(v.parts.optimise)}` : 'Ajoute des prix aux pièces.'}</div>${v.missing.length ? `<div class="small faint mt">Sans prix : ${v.missing.map(k => PART_LABEL[k]).join(', ')}</div>` : ''}</div>
        <div class="card scen"><div class="t">Valeur du PC complet</div><div class="big num">${v.complete ? fmt(v.complete.conseille) : '—'}</div><div class="small muted">${v.complete ? 'médiane des comparables · ' + v.complete.basis : 'DONNÉES INSUFFISANTES — ajoute des PC similaires vendus.'}</div></div>
        <div class="card scen"><div class="t">Vente en pièces vs complète</div><div class="big num ${sign(v.diff)}">${v.diff == null ? '—' : (v.diff > 0 ? '+' : '') + fmt(v.diff)}</div><div class="small muted">${v.diff == null ? 'Il faut un prix pour toutes les pièces et pour le PC complet.' : v.diff > 0 ? 'La vente en pièces rapporte plus (mais demande plus de temps et d\'envois).' : 'La vente du PC complet rapporte plus.'}</div></div>
        <div class="card pad"><h2 style="margin-bottom:10px">Part de la valeur</h2>${shares || '<div class="small muted">Aucune pièce chiffrée.</div>'}</div>
      </div>
      <div class="note info mt small">Les prix ne sont jamais inventés : chaque valeur vient des comparables que tu relèves (boutons de recherche dans chaque ligne) ou d'un prix saisi à la main (marqué <b>m</b>). Les <b>ventes conclues</b> passent avant les prix demandés ; à défaut, les annonces sont comptées avec une décote de ${Math.round(S().annonceDiscount * 100)} %.</div>`;
  }
  function adBlock() {
    const ph = deal.photos || [];
    return `<details class="card pad" ${ui.adOpen ? 'open' : ''} id="adbox"><summary style="cursor:pointer;font-weight:600;font-size:13px;list-style:none" data-a="adToggle">Annonce d'origine <span class="hint">· ${ph.length} photo(s) · ${deal.text ? 'texte enregistré' : 'pas de texte'}</span></summary>
      <div class="grid g2 mt">
        <label class="f">Texte de l'annonce<textarea class="in" rows="8" id="f_text" data-b="text">${esc(deal.text)}</textarea>
          <span class="row"><button class="btn sm" data-a="reparse">Relire le texte</button><span class="small faint">remplace uniquement les composants encore « inconnus »</span></span></label>
        <div class="stack">
          <div class="form" style="grid-template-columns:1fr 1fr">${inp('url', deal.url, { label: 'Lien' })}${inp('askPrice', deal.askPrice, { label: 'Prix demandé', num: true, eur: true })}${sel('platform', deal.platform, { '': '—', '2ememain': '2ememain', 'Leboncoin': 'Leboncoin', 'Facebook Marketplace': 'Facebook Marketplace', 'eBay': 'eBay', 'Vinted': 'Vinted', 'Autre': 'Autre' }, { label: 'Plateforme' })}${sel('kind', deal.kind, KINDS, { label: 'Type de PC' })}</div>
          <div><label class="drop" style="padding:12px">${ic('photo')} Ajouter des photos<input type="file" accept="image/*" multiple hidden id="d_files"></label>
          <div class="thumbs">${ph.map(id => `<div class="thumb" data-zoom="${id}"><img data-ph="${id}" alt=""><button data-a="rmPhoto" data-id="${id}" title="Supprimer">×</button></div>`).join('')}</div></div>
        </div>
      </div></details>`;
  }
  function partDetail(k, p, st) {
    const isC = k === 'complete';
    const base = isC ? 'completeComps' : `parts.${k}.comps`;
    const comps = isC ? deal.completeComps : p.comps;
    const man = isC ? 'completeManual' : `parts.${k}.manual`;
    const manual = (isC ? deal.completeManual : p.manual) || {};
    const query = isC ? searchQueryPc() : (p.ref || p.name || '');
    const groups = {};
    Sources.SOURCES.forEach(s => { (groups[s.group] = groups[s.group] || []).push(s); });
    const flag = c => { for (const [kk, v] of st.flags) if (kk === c) return v; return null; };
    const left = isC ? `
        <div class="small muted">Relève ici les prix de PC <b>vraiment comparables</b> (même CPU et même carte graphique, ou très proches). Les lots, les PC HS et les configurations différentes faussent tout.</div>
        <div class="mt">${inp('completeQuery', deal.completeQuery || searchQueryPc(), { label: 'Recherche utilisée' })}</div>`
      : `
        <div class="form" style="grid-template-columns:1fr 1fr">
          ${p.absent ? '' : inp(`parts.${k}.name`, p.name, { label: 'Nom exact' })}
          ${p.absent ? '' : inp(`parts.${k}.ref`, p.ref || '', { label: 'Référence exacte', ph: 'ex. RTX 3060 / B550 Tomahawk' })}
          ${sel(`parts.${k}.status`, p.status, { 'confirmé': 'Confirmé (écrit dans l\'annonce)', 'déduit': 'Déduit', 'inconnu': 'Inconnu' }, { label: 'Fiabilité de l\'info' })}
          <label class="f">Présence<select class="in" id="f_abs_${k}" data-b="parts.${k}.absent" data-t="bool"><option value="" ${!p.absent ? 'selected' : ''}>Présent dans le PC</option><option value="1" ${p.absent ? 'selected' : ''}>Absent</option></select></label>
        </div>
        ${['cpu', 'gpu', 'mobo'].includes(k) && !p.absent ? `<div class="row mt"><button class="btn sm" data-a="lookup" data-k="${k}">${ic('search')}Chercher dans la base</button>${p.db ? `<span class="small faint">fiche liée : ${esc(p.db.model)}</span>` : ''}</div>` : ''}
        ${p.note ? `<div class="note warn mt small">${esc(p.note)}</div>` : ''}
        <div class="grouplbl">Caractéristiques</div>
        <dl class="specs">${Object.entries(p.specs || {}).map(([x, y]) => `<dt>${esc(x)}</dt><dd>${esc(y)}</dd>`).join('') || '<dt class="faint">—</dt><dd class="faint">aucune</dd>'}</dl>
        <div class="row mt" style="gap:6px"><input class="in" style="height:30px;width:40%" id="spec_k_${k}" placeholder="Caractéristique"><input class="in" style="height:30px;width:40%" id="spec_v_${k}" placeholder="Valeur"><button class="btn sm" data-a="addSpec" data-k="${k}">Ajouter</button></div>
        <div class="grouplbl">Fiches officielles</div>
        <div class="links">${specLinks(k, query)}</div>
        ${(deal.photos || []).length ? `<div class="grouplbl">Photo de la pièce</div><div class="thumbs" style="margin-top:0">${deal.photos.map(id => `<div class="thumb" style="width:56px;height:56px;outline:${p.photo === id ? '2px solid var(--sage)' : 'none'}" data-a="setPartPhoto" data-k="${k}" data-id="${id}" title="Associer cette photo"><img data-ph="${id}" alt=""></div>`).join('')}</div>` : ''}
        ${inp(`parts.${k}.condition`, p.condition || '', { label: 'État constaté', ph: 'ex. testé OK, poussiéreux, ventilateur bruyant…' })}`;
    const right = `
        <div class="grouplbl" style="margin-top:0">Rechercher les prix · « ${esc(query || '…')} »</div>
        ${query ? Object.entries(groups).map(([g, list]) => `<div class="small faint" style="margin:6px 0 4px">${g}</div><div class="links">${list.map(s => `<a href="${esc(s.url(query))}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ${ic('ext', 'i12')}</a>`).join('')}</div>`).join('') : '<div class="small muted">Indique d\'abord le nom ou la référence.</div>'}
        <div class="grouplbl">Comparables relevés <span class="faint" style="text-transform:none;letter-spacing:0;font-weight:400">— ${st.basis ? 'base : ' + st.basis : 'aucun'}</span></div>
        ${comps.length ? `<table class="comps"><thead><tr><th>Type</th><th>Prix</th><th>Source</th><th class="hc">Pays</th><th class="hc">Date</th><th></th></tr></thead><tbody>${comps.map((c, i) => {
          const f = flag(c);
          return `<tr class="${f === 'aberrant' || f === 'manuel' ? 'x' : ''}"><td>${esc(Sources.TYPE_LABEL[c.type] || c.type)}</td><td class="num">${fmt(num(c.price))}</td><td>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.source || 'lien')}</a>` : esc(c.source || '—')}<div class="faint" style="font-size:10.5px">${esc(Sources.LEVEL_LABEL[c.level] || '')}${f === 'aberrant' ? ' · écarté (aberrant)' : ''}</div></td><td class="hc">${esc(c.country || '')}</td><td class="muted hc">${dfmt(c.date)}</td>
            <td style="white-space:nowrap"><button class="btn ghost sm" data-a="toggleComp" data-p="${base}.${i}" title="${c.excluded ? 'Réintégrer' : 'Écarter (HS, lot, non comparable)'}">${c.excluded ? 'réintégrer' : 'écarter'}</button><button class="btn ghost sm danger" data-a="delComp" data-p="${base}" data-i="${i}" title="Supprimer">${ic('trash')}</button></td></tr>`;
        }).join('')}</tbody></table>` : '<div class="small muted">Aucun comparable : ouvre une recherche ci-dessus et note 3 à 6 prix.</div>'}
        <div class="addc">
          <select class="in" id="c_type_${k}"><option value="vendu">Vente conclue</option><option value="annonce">Prix demandé</option><option value="neuf">Prix neuf</option></select>
          <span class="eur"><input class="in num" id="c_price_${k}" inputmode="decimal" placeholder="Prix"></span>
          <select class="in" id="c_src_${k}">${Sources.SOURCES.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}<option value="other">Autre source…</option></select>
          <input class="in" id="c_url_${k}" placeholder="Lien vers l'annonce / la vente">
          <input class="in" id="c_date_${k}" type="date" value="${today()}">
          <button class="btn sm primary" data-a="addComp" data-k="${k}" data-p="${base}">Ajouter</button>
        </div>
        <div class="grid g3 mt" style="gap:10px">
          <div class="small"><div class="faint">Minimum</div><b class="num">${fmt(st.min)}</b></div>
          <div class="small"><div class="faint">Médiane</div><b class="num">${fmt(st.median)}</b></div>
          <div class="small"><div class="faint">Maximum</div><b class="num">${fmt(st.max)}</b></div>
        </div>
        <div class="small muted mt">${st.n.vendu} vente(s) · ${st.n.annonce} annonce(s) · ${st.n.neuf} prix neuf · ${st.n.exclus} écarté(s) · confiance ${confBadge(st.confidence)}${st.stale ? ' · <span class="neg">comparables de plus de ' + S().staleDays + ' jours : actualise</span>' : ''}</div>
        <div class="grouplbl">Forcer un prix à la main <span class="faint" style="text-transform:none;letter-spacing:0;font-weight:400">— laisse vide pour utiliser les comparables</span></div>
        <div class="form form5">
          ${[['neuf', 'Neuf'], ['occasion', 'Occasion'], ['rapide', 'Rapide'], ['conseille', 'Conseillé'], ['optimise', 'Optimisé']].map(([x, l]) => inp(`${man}.${x}`, manual[x] == null ? '' : manual[x], { label: l, num: true, eur: true })).join('')}
        </div>`;
    return `<div class="inner"><div>${left}</div><div>${right}</div></div>`;
  }
  function searchQueryPc() {
    const p = deal.parts;
    return [p.cpu && (p.cpu.ref || p.cpu.name), p.gpu && !p.gpu.absent && (p.gpu.ref || p.gpu.name)].filter(Boolean).join(' ') || deal.title || '';
  }
  function specLinks(k, query) {
    if (!query) return '<span class="small muted">—</span>';
    const p = deal.parts[k];
    const brand = (p.db && (HW.CPUS.find(c => c.model === p.db.model) || HW.GPUS.find(g => g.model === p.db.model) || {}).brand) || '';
    const l = [];
    if (k === 'cpu') { l.push(['Intel ARK', Sources.SPEC.Intel(query)]); l.push(['AMD', Sources.SPEC.AMD(query)]); }
    else if (k === 'gpu') { if (brand !== 'AMD') l.push(['NVIDIA', Sources.SPEC.NVIDIA(query)]); if (brand !== 'NVIDIA') l.push(['AMD', Sources.SPEC.AMD(query)]); }
    l.push(['Constructeurs (ASUS, MSI, Gigabyte, Corsair…)', Sources.SPEC.any(query)]);
    l.push(['PCPartPicker', `https://be.pcpartpicker.com/search/?q=${encodeURIComponent(query)}`]);
    return l.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener noreferrer">${esc(x[0])} ${ic('ext', 'i12')}</a>`).join('');
  }

  // ---------- onglet rentabilité
  function tabProfit(a) {
    const c = deal.costs, s = S();
    const plats = Object.fromEntries(s.platforms.map(p => [p.id, p.name]));
    const mp = a.minProfit;
    const scen = (k, title, sub, mid) => {
      const x = a.scen && a.scen[k];
      return `<div class="card scen ${mid ? 'mid' : ''}"><div class="t">${title}</div><div class="big num ${x ? sign(x.profit) : ''}">${x ? fmt(x.profit) : '—'}</div><div class="small muted">bénéfice net · ${sub}</div>
        ${x ? `<div class="lines"><div>Prix de revente<b class="num">${fmt(x.price)}</b></div><div>Frais de plateforme<b class="num">${fmt(x.fee)}</b></div><div>Coût global<b class="num">${fmt(x.total)}</b></div><div>Marge<b class="num">${pct(x.margin)}</b></div><div>ROI<b class="num">${pct(x.roi)}</b></div></div>` : ''}</div>`;
    };
    const t = a.targets;
    const neg = num(deal.negoPrice);
    let negRes = '';
    if (neg != null && a.rs.ok) {
      const k2 = Calc.costs(Object.assign({}, deal.costs, { buy: neg }), deal.repairs);
      negRes = ['rapide', 'normal', 'optimise'].map(key => { const sc = Calc.scenario(a.rs[key === 'normal' ? 'normal' : key], k2); return `<div><span class="faint small">${{ rapide: 'Vente rapide', normal: 'Vente normale', optimise: 'Vente optimisée' }[key]}</span><div class="num ${sign(sc.profit)}" style="font-weight:600">${fmt(sc.profit)}</div></div>`; }).join('');
    }
    return `
      <div class="grid g-profit">
        <div class="card pad">
          <h2>Coûts<small>tout se recalcule en direct</small></h2>
          <div class="form" style="grid-template-columns:1fr 1fr">
            ${inp('costs.buy', c.buy, { label: 'Prix d\'achat', num: true, eur: true })}
            ${inp('costs.trip', c.trip, { label: 'Frais de déplacement', num: true, eur: true })}
            ${inp('costs.transport', c.transport, { label: 'Frais de transport', num: true, eur: true })}
            ${inp('costs.extraParts', c.extraParts, { label: 'Pièces supplémentaires', num: true, eur: true })}
            ${inp('costs.labor', c.labor, { label: 'Main-d\'œuvre', num: true, eur: true })}
            ${inp('costs.shipping', c.shipping, { label: 'Frais d\'expédition', num: true, eur: true })}
            ${inp('costs.other', c.other, { label: 'Autres dépenses', num: true, eur: true })}
            <label class="f">Réparations<span class="in num" style="display:flex;align-items:center;justify-content:flex-end;background:transparent">${fmt(a.k.repairs)}</span></label>
          </div>
          <div class="grouplbl">Plateforme de revente</div>
          <div class="form" style="grid-template-columns:1.4fr 1fr 1fr">
            ${sel('costs.platformId', c.platformId, plats, { label: 'Plateforme' })}
            ${inp('costs.platformPct', c.platformPct, { label: 'Commission', num: true, pct: true })}
            ${inp('costs.platformFixed', c.platformFixed, { label: 'Frais fixes', num: true, eur: true })}
          </div>
          <div class="small faint mt">Les frais par défaut se règlent dans Réglages. Vérifie les conditions actuelles de la plateforme.</div>
          <div class="grouplbl">Résumé</div>
          <div class="scen" style="padding:0"><div class="lines">
            <div>Coût total d'acquisition<b class="num">${fmt(a.k.acquisition)}</b></div>
            <div>Coût total de remise en état<b class="num">${fmt(a.k.refurb)}</b></div>
            <div>Frais de vente fixes<b class="num">${fmt(a.k.saleFixed)}</b></div>
            <div>Coût global (hors commission)<b class="num">${fmt(a.k.fixedTotal)}</b></div>
          </div></div>
        </div>
        <div class="stack">
          <div class="card pad">
            <h2>Base de revente</h2>
            <div class="chips">${[['auto', 'Automatique'], ['complet', 'PC complet'], ['pieces', 'En pièces']].map(([k, l]) => `<button class="chip ${deal.strategy === k ? 'on' : ''}" data-a="set" data-p="strategy" data-v="${k}">${l}</button>`).join('')}</div>
            <div class="small muted mt">${a.rs.ok ? `Calcul basé sur : <b>${a.rs.use === 'complet' ? 'prix du PC complet' : 'somme des pièces'}</b>. ${esc(a.rs.reason || '')}` : `<span class="neg">${esc(a.rs.reason)}</span> Ajoute des comparables dans l'onglet Composants.`}</div>
            <div class="grouplbl">Bénéfice minimum souhaité</div>
            <div class="chips">${[50, 100, 150, 200].map(v => `<button class="chip ${mp === v ? 'on' : ''}" data-a="set" data-p="minProfit" data-v="${v}">${v} €</button>`).join('')}
              <span style="width:110px">${inp('minProfit', deal.minProfit, { num: true, eur: true, ph: 'autre' })}</span></div>
          </div>
          <div class="grid g3">${scen('rapide', 'Vente rapide', 'bas de fourchette (25 %)')}${scen('normal', 'Vente normale', 'médiane', true)}${scen('optimise', 'Vente optimisée', 'haut de fourchette (75 %)')}</div>
          <div class="card pad">
            <h2>Prix d'achat maximum<small>pour gagner au moins ${fmt(mp)}</small></h2>
            ${t ? `<div class="grid g4" style="gap:12px">
              <div><div class="small faint">Première offre</div><div class="num" style="font-size:20px;font-weight:600">${fmt(t.offer)}</div><div class="small faint">prix idéal −${Math.round(s.negotiation * 100)} %</div></div>
              <div><div class="small faint">Prix idéal</div><div class="num pos" style="font-size:20px;font-weight:600">${fmt(t.ideal)}</div><div class="small faint">bénéfice garanti même en vente rapide</div></div>
              <div><div class="small faint">Prix maximum</div><div class="num" style="font-size:20px;font-weight:600">${fmt(t.max)}</div><div class="small faint">bénéfice voulu en vente normale</div></div>
              <div><div class="small faint">À ne surtout pas dépasser</div><div class="num neg" style="font-size:20px;font-weight:600">${fmt(t.breakEven)}</div><div class="small faint">au-delà : perte en vente normale</div></div>
            </div>
            <div class="note small mt">Formule : prix de revente × (1 − commission) − frais (déplacement, transport, réparations, pièces, main-d'œuvre, expédition, autres) − bénéfice minimum.${num(deal.askPrice) != null ? ` Prix demandé : <b>${fmt(num(deal.askPrice))}</b> → ${num(deal.askPrice) <= t.max ? '<span class="pos">dans ta limite</span>' : '<span class="neg">' + fmt(num(deal.askPrice) - t.max) + ' au-dessus de ta limite</span>'}.` : ''}</div>
            <div class="row mt"><span style="width:180px">${inp('negoPrice', deal.negoPrice, { label: 'Si j\'achète à…', num: true, eur: true })}</span><div class="row" style="gap:26px">${negRes || '<span class="small muted">Entre un prix négocié pour voir le bénéfice.</span>'}</div></div>`
            : empty('Il faut un prix de revente (comparables) pour calculer ton prix maximum.')}
          </div>
        </div>
      </div>`;
  }

  // ---------- onglet défauts & réparations
  function tabRepair(a) {
    const defects = deal.defects || [];
    const reps = deal.repairs || [];
    const partOpts = Object.assign({ general: 'Général' }, PART_LABEL);
    const before = (() => { const d2 = Object.assign({}, deal, { repairs: [] }); const x = Calc.analyse(d2, S()); return x.scen ? x.scen.normal.profit : null; })();
    return `
      <div class="grid g2">
        <div class="card pad">
          <h2>Défauts<small>${defects.length ? 'repérés dans l\'annonce ou ajoutés' : ''}</small></h2>
          ${defects.length ? defects.map((d, i) => `
            <div style="padding:12px 0;border-bottom:1px solid var(--line);${d.ignored ? 'opacity:.5' : ''}">
              <div class="row between"><div><b>${esc(d.label)}</b> <span class="badge risk-${d.sev}">gravité ${d.sev}</span> <span class="badge">${esc(partOpts[d.part] || d.part)}</span> ${statusBadge(d.status || 'déduit')}</div>
                <div class="row" style="gap:4px"><button class="btn ghost sm" data-a="proposeRepairs" data-i="${i}">3 solutions</button><button class="btn ghost sm" data-a="toggleDefect" data-i="${i}">${d.ignored ? 'réactiver' : 'ignorer'}</button><button class="btn ghost sm danger" data-a="delDefect" data-i="${i}">${ic('trash')}</button></div></div>
              ${d.quote ? `<div class="small muted" style="margin-top:6px">Annonce : « ${esc(d.quote)} »</div>` : ''}
              <div class="small" style="margin-top:4px">${esc(d.why || '')}</div>
              <div class="row mt" style="gap:8px"><span style="width:130px">${sel(`defects.${i}.sev`, d.sev, { faible: 'Gravité faible', moyen: 'Gravité moyenne', 'élevé': 'Gravité élevée' })}</span><span style="width:150px">${sel(`defects.${i}.status`, d.status || 'déduit', { 'confirmé': 'Confirmé (testé)', 'déduit': 'Supposé', 'inconnu': 'À vérifier' })}</span><span class="small faint">Un diagnostic supposé n'est pas une certitude : teste avant d'acheter.</span></div>
            </div>`).join('') : empty('Aucun défaut repéré. Ajoute-en un si tu en constates.')}
          <div class="grouplbl">Ajouter un défaut</div>
          <div class="row" style="gap:6px"><input class="in" id="def_label" style="flex:2;min-width:160px" placeholder="ex. GPU qui coupe en charge"><select class="in" id="def_part" style="flex:1;min-width:120px">${Object.entries(partOpts).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select><select class="in" id="def_sev" style="width:110px">${SEV.map(s => `<option>${s}</option>`).join('')}</select><button class="btn sm primary" data-a="addDefect">Ajouter</button></div>
        </div>
        <div class="stack">
          <div class="card pad">
            <h2>Impact sur la rentabilité</h2>
            <div class="grid g3" style="gap:12px">
              <div><div class="small faint">Coût des réparations retenues</div><div class="num" style="font-size:20px;font-weight:600">${fmt(a.k.repairs)}</div></div>
              <div><div class="small faint">Bénéfice sans réparation</div><div class="num ${sign(before)}" style="font-size:20px;font-weight:600">${fmt(before)}</div></div>
              <div><div class="small faint">Bénéfice après réparations</div><div class="num ${a.scen ? sign(a.scen.normal.profit) : ''}" style="font-size:20px;font-weight:600">${a.scen ? fmt(a.scen.normal.profit) : '—'}</div></div>
            </div>
            ${!a.scen ? '<div class="small muted mt">Ajoute des prix de revente pour voir l\'impact.</div>' : ''}
          </div>
          <div class="card pad">
            <h2>Checklist avant achat<small>${Object.values(deal.checklist || {}).filter(Boolean).length} / ${CHECKLIST.length}</small></h2>
            ${CHECKLIST.map((c, i) => `<label class="row small" style="padding:5px 0;cursor:pointer;flex-wrap:nowrap"><input type="checkbox" data-b="checklist.${i}" data-t="check" ${deal.checklist && deal.checklist[i] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}
          </div>
        </div>
      </div>
      <div class="card pad mt">
        <h2>Solutions de réparation<small>coche les solutions retenues : elles entrent dans le calcul</small></h2>
        ${reps.length ? `<div style="overflow-x:auto"><table class="tbl"><thead><tr><th></th><th>Pièce</th><th>Niveau</th><th>Modèle exact proposé</th><th class="n">Prix</th><th>Source (lien)</th><th>Compatibilité</th><th></th></tr></thead><tbody>${reps.map((r, i) => `
          <tr><td><input type="checkbox" data-b="repairs.${i}.selected" data-t="check" ${r.selected !== false ? 'checked' : ''}></td>
            <td style="min-width:130px">${sel(`repairs.${i}.part`, r.part, partOpts)}</td>
            <td style="min-width:120px">${sel(`repairs.${i}.tier`, r.tier, TIERS)}</td>
            <td style="min-width:180px">${inp(`repairs.${i}.model`, r.model, { ph: 'ex. Corsair RM750e' })}<div class="links" style="margin-top:4px">${r.model ? Sources.SOURCES.filter(s => ['tweakers', 'alternate', 'ebayfr', '2ememain'].includes(s.id)).map(s => `<a href="${esc(s.url(r.model))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('') : ''}</div></td>
            <td class="n" style="width:110px">${inp(`repairs.${i}.amount`, r.amount, { num: true, eur: true })}</td>
            <td style="min-width:150px">${inp(`repairs.${i}.url`, r.url, { ph: 'https://…' })}</td>
            <td class="small" style="min-width:150px">${repairCompat(r)}</td>
            <td><button class="btn ghost sm danger" data-a="delRepair" data-i="${i}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : empty('Aucune solution. Clique « 3 solutions » sur un défaut ou ajoute une ligne.')}
        <div class="row mt"><button class="btn sm" data-a="addRepair">${ic('plus')}Ajouter une solution</button><span class="small faint">Les prix viennent de la source que tu indiques ; rien n'est pré-rempli.</span></div>
      </div>`;
  }
  function repairCompat(r) {
    const p = deal.parts;
    if (!r.model) return '<span class="faint">—</span>';
    if (r.part === 'cpu') {
      const hit = HW.findCpu(r.model); const cs = p.mobo && p.mobo.db && HW.chipset(p.mobo.db.model);
      if (!hit) return '<span class="faint">modèle non reconnu</span>';
      if (!cs) return `<span class="faint">socket ${esc(hit.cpu.socket)} · carte mère inconnue</span>`;
      const c = HW.cpuOnChipset(hit.cpu, cs); return `<span class="badge ${c.state}">${c.state === 'ok' ? 'compatible' : c.state === 'bios' ? 'BIOS' : c.state}</span>`;
    }
    if (r.part === 'gpu') {
      const g = HW.findGpu(r.model); if (!g) return '<span class="faint">modèle non reconnu</span>';
      const cpu = p.cpu && p.cpu.db && HW.CPUS.find(c => c.model === p.cpu.db.model);
      const need = Calc.psuNeed(cpu && cpu.tdp, g.tdp); const w = p.psu && p.psu.watts;
      return w ? `<span class="badge ${w >= need ? 'ok' : 'incompatible'}">alim ${w} W / ${need} W</span>` : `<span class="faint">besoin alim ≈ ${need} W</span>`;
    }
    if (r.part === 'psu') {
      const w = parseInt((r.model.match(/(\d{3,4})\s?w/i) || [])[1], 10) || parseInt((r.model.match(/\b(\d{3,4})\b/) || [])[1], 10);
      const cpu = p.cpu && p.cpu.db && HW.CPUS.find(c => c.model === p.cpu.db.model), g = p.gpu && p.gpu.db && HW.GPUS.find(x => x.model === p.gpu.db.model);
      const need = Calc.psuNeed(cpu && cpu.tdp, g && g.tdp);
      if (!w || !need) return '<span class="faint">puissance à préciser</span>';
      return `<span class="badge ${w >= need ? 'ok' : 'incompatible'}">${w} W / besoin ${need} W</span>`;
    }
    if (r.part === 'ram') {
      const t = (r.model.match(/ddr\s?([345])/i) || [])[1];
      const cs = p.mobo && p.mobo.db && HW.chipset(p.mobo.db.model); const cpu = p.cpu && p.cpu.db && HW.CPUS.find(c => c.model === p.cpu.db.model);
      const allowed = cs ? cs.mem : cpu ? cpu.mem : null;
      if (!t || !allowed) return '<span class="faint">type DDR à préciser</span>';
      return `<span class="badge ${allowed.includes('DDR' + t) ? 'ok' : 'incompatible'}">DDR${t} · plateforme ${allowed}</span>`;
    }
    return '<span class="faint">à vérifier sur la fiche</span>';
  }

  // ---------- onglet compatibilité
  function tabCompat(a) {
    const lbl = { ok: 'Compatible', bios: 'Attention', incompatible: 'Problème', inconnu: 'Non vérifiable' };
    return `<div class="card pad"><h2>Compatibilités<small>vérifiées à partir des composants identifiés</small></h2>
      <table class="tbl"><tbody>${a.compat.map(c => `<tr><td style="width:240px"><b>${esc(c.label)}</b></td><td>${esc(c.msg)}</td><td class="n"><span class="badge ${c.state}">${c.warnLabel || lbl[c.state]}</span></td></tr>`).join('')}</tbody></table>
      <div class="note small mt">Seules les règles connues avec certitude sont appliquées (sockets, chipsets, BIOS, type de mémoire, puissance estimée). Ce qui dépend du modèle exact (longueur de carte, hauteur du ventirad, connecteurs PCIe 8 broches / 12VHPWR) est marqué « non vérifiable » : contrôle-le sur la fiche du fabricant.</div></div>`;
  }

  // ---------- onglet verdict
  function tabVerdict(a) {
    const v = a.verdict, p = deal.parts;
    const cpu = p.cpu && p.cpu.db && HW.CPUS.find(c => c.model === p.cpu.db.model);
    const gpu = p.gpu && p.gpu.db && HW.GPUS.find(g => g.model === p.gpu.db.model);
    const yr = new Date().getFullYear();
    const plus = [], minus = [], check = [];
    if (a.scen && a.scen.normal.profit >= a.minProfit) plus.push(`Bénéfice estimé ${fmt(a.scen.normal.profit)} en vente normale.`);
    if (a.scen && a.scen.rapide.profit > 0) plus.push(`Reste rentable en vente rapide (${fmt(a.scen.rapide.profit)}).`);
    if (gpu && yr - gpu.year <= 3) plus.push(`Carte graphique récente (${gpu.model}, ${gpu.year}).`);
    if (cpu && ['AM5', 'LGA1700', 'LGA1851'].includes(cpu.socket)) plus.push(`Plateforme actuelle (${cpu.socket}) : facile à faire évoluer.`);
    if (a.val.diff != null && a.val.diff > 50) plus.push(`La vente en pièces rapporte ${fmt(a.val.diff)} de plus que la vente complète.`);
    if (a.val.complete && a.val.complete.n.vendu >= 3) plus.push(`${a.val.complete.n.vendu} ventes conclues comparables relevées.`);
    if (cpu && yr - cpu.year >= 7) minus.push(`Plateforme ancienne (${cpu.model}, ${cpu.year}).`);
    if (gpu && yr - gpu.year >= 7) minus.push(`Carte graphique ancienne (${gpu.model}, ${gpu.year}).`);
    const ram = parseInt((p.ram.specs || {})['Capacité'], 10); if (ram && ram < 16) minus.push(`Seulement ${ram} Go de RAM.`);
    if (p.storage.list && p.storage.list.every(s => s.type === 'HDD')) minus.push('Pas de SSD (disque dur uniquement).');
    (deal.defects || []).filter(d => !d.ignored).forEach(d => minus.push(`${d.label} (gravité ${d.sev}).`));
    a.compat.filter(c => c.state === 'incompatible').forEach(c => minus.push(c.msg));
    a.risk.reasons.filter(r => /comparables|Prix de revente/.test(r)).forEach(r => minus.push(r));
    PART_KEYS.forEach(k => { const x = p[k]; if (x.absent) return; if (x.status === 'inconnu' && ['cpu', 'gpu', 'ram', 'mobo', 'storage', 'psu'].includes(k)) check.push(`${PART_LABEL[k]} : demande le modèle exact au vendeur.`); else if (x.status === 'déduit') check.push(`${PART_LABEL[k]} : info déduite (${x.name || '—'}), à confirmer.`); });
    a.compat.filter(c => c.state === 'bios').forEach(c => check.push(c.msg));
    CHECKLIST.forEach((c, i) => { if (!(deal.checklist || {})[i]) check.push(c); });
    const pf = Calc.portfolio(Store.deals(), S());
    return `
      <div class="card verdict v-${v.code}">
        <div><div class="lbl">VERDICT</div><div class="word">${esc(v.label)}</div>
          <ul class="list mt">${v.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>
        <div class="grid" style="grid-template-columns:repeat(2,auto);gap:18px 30px;text-align:right">
          <div><div class="small faint">Bénéfice potentiel</div><div class="num ${a.scen ? sign(a.scen.normal.profit) : ''}" style="font-size:22px;font-weight:600">${a.scen ? fmt(a.scen.normal.profit) : '—'}</div></div>
          <div><div class="small faint">Prix d'achat maximum</div><div class="num" style="font-size:22px;font-weight:600">${a.targets ? fmt(a.targets.max) : '—'}</div></div>
          <div><div class="small faint">Niveau de risque</div><div style="margin-top:4px"><span class="badge risk-${a.risk.level}">${a.risk.level}</span></div></div>
          <div><div class="small faint">Temps de revente</div><div class="small" style="margin-top:4px">${pf.avgDays != null && pf.soldCount >= 3 ? `≈ ${Math.round(pf.avgDays)} j <span class="faint">(moyenne de tes ${pf.soldCount} ventes)</span>` : '<span class="faint">données insuffisantes</span>'}</div></div>
        </div>
      </div>
      <div class="grid g3 mt">
        <div class="card pad"><h2>Points forts</h2>${plus.length ? `<ul class="list plus">${plus.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<div class="small muted">Aucun point fort démontré par les données.</div>'}</div>
        <div class="card pad"><h2>Points faibles</h2>${minus.length ? `<ul class="list minus">${minus.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<div class="small muted">Aucun point faible relevé.</div>'}</div>
        <div class="card pad"><h2>À vérifier avant achat</h2><ul class="list check">${check.slice(0, 14).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      </div>
      ${a.risk.reasons.length ? `<div class="note mt small"><b>Raisons du risque ${a.risk.level}</b> : ${a.risk.reasons.map(esc).join(' ')}</div>` : ''}
      <div class="note info mt small">Le verdict suit des règles fixes : <b>Excellente</b> = bénéfice ≥ 2 × ton minimum, ROI ≥ 40 % et risque faible · <b>Intéressante</b> = bénéfice ≥ minimum et risque non élevé · <b>À négocier</b> = rentable seulement sous ton prix maximum · <b>Faible</b> = bénéfice positif mais sous ton minimum · <b>À éviter</b> = perte.</div>`;
  }

  // ---------- onglet suivi
  function tabTrack(a) {
    const s = deal.sale || {}, pu = deal.purchase || {};
    const real = Calc.realProfit(deal);
    const exp = deal.expenses || [];
    const plats = Object.fromEntries([['', '—']].concat(S().platforms.map(p => [p.name, p.name])));
    return `
      <div class="grid g2">
        <div class="card pad">
          <h2>Statut</h2>
          <div class="chips">${STATUS.map(st => `<button class="chip ${deal.status === st.id ? 'on' : ''}" data-a="status" data-v="${st.id}">${st.label}</button>`).join('')}</div>
          <div class="grouplbl">Achat</div>
          <div class="form" style="grid-template-columns:1fr 1fr">${inp('purchase.price', pu.price, { label: 'Prix d\'achat réel', num: true, eur: true })}${inp('purchase.date', pu.date, { label: 'Date d\'achat', type: 'date' })}</div>
          <div class="grouplbl">Vente</div>
          <div class="form" style="grid-template-columns:1fr 1fr">
            ${sel('sale.platform', s.platform, plats, { label: 'Plateforme' })}${inp('sale.listDate', s.listDate, { label: 'Date de mise en vente', type: 'date' })}
            ${inp('sale.listPrice', s.listPrice, { label: 'Prix affiché', num: true, eur: true })}${inp('sale.soldPrice', s.soldPrice, { label: 'Prix de vente réel', num: true, eur: true })}
            ${inp('sale.soldDate', s.soldDate, { label: 'Date de vente', type: 'date' })}${inp('sale.fee', s.fee, { label: 'Frais de plateforme payés', num: true, eur: true })}
          </div>
          <div class="note mt ${real == null ? '' : real >= 0 ? 'good' : 'bad'}">${real == null ? 'Le bénéfice net final s\'affiche quand le statut est « Vendu » et le prix de vente rempli.' : `Bénéfice net final : <b class="num">${fmt(real)}</b> (vente ${fmt(num(s.soldPrice))} − frais ${fmt(num(s.fee) || 0)} − achat et dépenses ${fmt(Calc.realCost(deal))})`}</div>
          ${deal.estimateAtBuy != null ? `<div class="small muted mt">Estimation au moment de l'achat : ${fmt(deal.estimateAtBuy)}${real != null ? ` · écart réel ${fmt(real - deal.estimateAtBuy)}` : ''}</div>` : ''}
        </div>
        <div class="stack">
          <div class="card pad">
            <h2>Dépenses réelles<small>${fmt(Calc.sum(exp.map(e => e.amount)))}</small></h2>
            ${exp.length ? `<table class="tbl"><tbody>${exp.map((e, i) => `<tr><td>${inp(`expenses.${i}.label`, e.label, { ph: 'Description' })}</td><td style="width:150px">${sel(`expenses.${i}.cat`, e.cat, EXP_CAT)}</td><td style="width:110px">${inp(`expenses.${i}.amount`, e.amount, { num: true, eur: true })}</td><td style="width:140px">${inp(`expenses.${i}.date`, e.date, { type: 'date' })}</td><td><button class="btn ghost sm danger" data-a="delExpense" data-i="${i}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table>` : '<div class="small muted">Aucune dépense enregistrée.</div>'}
            <button class="btn sm mt" data-a="addExpense">${ic('plus')}Ajouter une dépense</button>
          </div>
          <div class="card pad"><h2>Notes</h2><textarea class="in" rows="4" id="f_notes" data-b="notes" placeholder="Contact du vendeur, rendez-vous, remarques…">${esc(deal.notes)}</textarea></div>
          <div class="card pad"><h2>Historique</h2><ul class="list">${(deal.history || []).slice().reverse().map(h => `<li><span class="muted" style="width:110px;flex:none">${dfmt(h.date)}</span>${esc(STATUS_LABEL[h.status] || h.status)}</li>`).join('')}</ul>
            <div class="row mt"><button class="btn sm" data-a="duplicate">Dupliquer la fiche</button><button class="btn sm danger" data-a="delDeal">${ic('trash')}Supprimer la fiche</button></div></div>
        </div>
      </div>`;
  }

  // ======================================================== OPÉRATIONS
  function pageOps() {
    const ds = Store.deals();
    const q = ui.opsQuery.toLowerCase();
    const list = ds.filter(d => (ui.opsFilter === 'all' || d.status === ui.opsFilter) && (!q || (d.title + ' ' + d.text).toLowerCase().includes(q)));
    const count = id => ds.filter(d => d.status === id).length;
    return `
      <div class="top"><div><h1>Opérations</h1><p class="lead">Toutes tes analyses, achats et ventes.</p></div><a class="btn primary" href="#/new">${ic('plus')}Nouvelle analyse</a></div>
      <div class="row between"><div class="chips"><button class="chip ${ui.opsFilter === 'all' ? 'on' : ''}" data-a="opsFilter" data-v="all">Tout · ${ds.length}</button>${STATUS.map(s => `<button class="chip ${ui.opsFilter === s.id ? 'on' : ''}" data-a="opsFilter" data-v="${s.id}">${s.label} · ${count(s.id)}</button>`).join('')}</div>
        <input class="in" id="ops_q" data-n="opsQuery" style="width:240px" placeholder="Rechercher…" value="${esc(ui.opsQuery)}"></div>
      <div class="card pad mt">${list.length ? `<table class="tbl ops"><thead><tr><th>Analyse</th><th>Statut</th><th class="n">Achat</th><th class="n">Revente</th><th class="n">Bénéfice</th><th class="hm">Verdict</th><th class="n hm">Mis à jour</th></tr></thead><tbody>${list.map(d => {
        const a = Calc.analyse(d, S()); const real = Calc.realProfit(d);
        const buy = num(d.purchase && d.purchase.price) != null ? num(d.purchase.price) : num(d.costs && d.costs.buy);
        const resale = d.status === 'vendu' ? num(d.sale.soldPrice) : a.scen ? a.scen.normal.price : null;
        const profit = real != null ? real : a.scen ? a.scen.normal.profit : null;
        return `<tr class="click" data-go="#/deal/${d.id}"><td><div class="pname">${esc(d.title || 'Sans titre')}</div><div class="plabel">${esc(d.platform || '—')} · ${esc(KINDS[d.kind] || '')}</div></td><td><span class="badge night">${STATUS_LABEL[d.status]}</span></td><td class="n num">${fmt(buy)}</td><td class="n num">${fmt(resale)}${d.status !== 'vendu' && resale != null ? '<span class="faint small"> est.</span>' : ''}</td><td class="n num ${sign(profit)}" style="font-weight:600">${fmt(profit)}${real == null && profit != null ? '<span class="faint small" style="font-weight:400"> est.</span>' : ''}</td><td class="hm">${vchip(a.verdict)}</td><td class="n hm small muted">${dfmt(d.updated)}</td></tr>`;
      }).join('')}</tbody></table>` : empty(ds.length ? 'Aucune opération pour ce filtre.' : 'Aucune opération enregistrée.', ds.length ? '' : '<a class="btn primary sm" href="#/new">Nouvelle analyse</a>')}</div>`;
  }

  // ======================================================== STATISTIQUES
  function pageStats() {
    const now = Date.now();
    const per = { '3m': 92, '6m': 183, '12m': 366, all: null }[ui.statsPeriod];
    const from = per ? now - per * 864e5 : null;
    let ds = Store.deals().filter(d => ui.statsKind === 'all' || d.kind === ui.statsKind);
    const inPeriod = d => { if (!from) return true; const t = Date.parse((d.sale && d.sale.soldDate) || (d.purchase && d.purchase.date) || d.created); return Number.isFinite(t) && t >= from; };
    ds = ds.filter(inPeriod);
    const pf = Calc.portfolio(ds, S());
    const mo = Calc.monthly(ds, from);
    const sold = ds.filter(d => Calc.realProfit(d) != null).sort((a, b) => Calc.realProfit(b) - Calc.realProfit(a));
    const kpi = (l, v, cls) => `<div class="kpi"><div class="l">${l}</div><div class="v ${cls || ''}">${v}</div></div>`;
    return `
      <div class="top"><div><h1>Statistiques</h1><p class="lead">Basées uniquement sur tes ventes et achats enregistrés.</p></div></div>
      <div class="row between"><div class="chips">${[['3m', '3 mois'], ['6m', '6 mois'], ['12m', '12 mois'], ['all', 'Tout']].map(([k, l]) => `<button class="chip ${ui.statsPeriod === k ? 'on' : ''}" data-a="statsPeriod" data-v="${k}">${l}</button>`).join('')}</div>
        <div class="chips"><button class="chip ${ui.statsKind === 'all' ? 'on' : ''}" data-a="statsKind" data-v="all">Tous types</button>${Object.entries(KINDS).map(([k, l]) => `<button class="chip ${ui.statsKind === k ? 'on' : ''}" data-a="statsKind" data-v="${k}">${l}</button>`).join('')}</div></div>
      <div class="kpis mt">${kpi('Bénéfice net', fmt(pf.profit), sign(pf.profit))}${kpi('Chiffre d\'affaires', fmt(pf.revenue))}${kpi('Investissement', fmt(pf.invested))}${kpi('Dépenses de réparation', fmt(pf.repairs))}${kpi('Marge moyenne', pct(pf.margin))}${kpi('ROI moyen', pct(pf.roi), sign(pf.roi))}${kpi('PC achetés', pf.bought)}${kpi('PC vendus', pf.soldCount)}</div>
      <div class="grid g2 mt">
        <div class="card pad"><h2>Bénéfices mensuels</h2>${mo.length ? barChart(mo.map(m => ({ l: m.month, v: m.profit }))) : empty('Aucune vente sur la période.')}</div>
        <div class="card pad"><h2>Chiffre d'affaires et investissement<span class="legend"><span><i style="background:var(--night)"></i>CA</span><span><i style="background:var(--line2)"></i>Coût</span></span></h2>${mo.length ? barChart(mo.map(m => ({ l: m.month, v: m.revenue, v2: m.cost })), true) : empty('Aucune vente sur la période.')}</div>
      </div>
      <div class="card pad mt"><h2>Bénéfice par configuration et performance des achats<small>écart = bénéfice réel − bénéfice estimé à l'achat</small></h2>
        ${sold.length ? `<table class="tbl ops"><thead><tr><th>Configuration</th><th class="hm">CPU / GPU</th><th class="n">Achat + frais</th><th class="n">Vendu</th><th class="n">Bénéfice</th><th class="n hm">Estimé</th><th class="n hm">Écart</th><th class="n hm">Délai</th></tr></thead><tbody>${sold.map(d => {
          const r = Calc.realProfit(d), est = d.estimateAtBuy; const days = (Date.parse(d.sale.soldDate) - Date.parse(d.purchase && d.purchase.date)) / 864e5;
          return `<tr class="click" data-go="#/deal/${d.id}"><td class="pname">${esc(d.title)}</td><td class="hm small muted">${esc([d.parts.cpu && d.parts.cpu.ref, d.parts.gpu && d.parts.gpu.ref].filter(Boolean).join(' · ') || '—')}</td><td class="n num">${fmt(Calc.realCost(d) + (num(d.sale.fee) || 0))}</td><td class="n num">${fmt(num(d.sale.soldPrice))}</td><td class="n num ${sign(r)}" style="font-weight:600">${fmt(r)}</td><td class="n num hm">${fmt(est)}</td><td class="n num hm ${est != null ? sign(r - est) : ''}">${est != null ? fmt(r - est) : '—'}</td><td class="n hm small muted">${Number.isFinite(days) ? Math.round(days) + ' j' : '—'}</td></tr>`;
        }).join('')}</tbody></table>` : empty('Les PC vendus apparaîtront ici.')}</div>`;
  }
  function barChart(data, dual) {
    const W = 560, H = 220, pl = 46, pb = 26, pt = 10;
    const vals = data.flatMap(d => [d.v, d.v2 || 0]);
    const max = Math.max(1, ...vals), min = Math.min(0, ...vals);
    const y = v => pt + (H - pt - pb) * (1 - (v - min) / (max - min));
    const bw = (W - pl - 10) / data.length;
    const ticks = 4, lines = [];
    for (let i = 0; i <= ticks; i++) { const v = min + (max - min) * i / ticks; lines.push(`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 6}" y="${y(v) + 3}" text-anchor="end">${Math.round(v)}</text>`); }
    const bars = data.map((d, i) => {
      const x = pl + i * bw + bw * 0.18, w = bw * 0.64;
      const b = (v, xx, ww, col) => { const y0 = y(Math.max(0, v)), y1 = y(Math.min(0, v)); return `<rect x="${xx}" y="${y0}" width="${ww}" height="${Math.max(1, y1 - y0)}" rx="3" fill="${col}"><title>${d.l} : ${fmt(v)}</title></rect>`; };
      const bars = dual ? b(d.v, x, w / 2 - 1, 'var(--night)') + b(d.v2, x + w / 2 + 1, w / 2 - 1, 'var(--line2)') : b(d.v, x, w, d.v >= 0 ? 'var(--sage)' : 'var(--red)');
      const [yy, mm] = d.l.split('-');
      return bars + `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${['jan', 'fév', 'mar', 'avr', 'mai', 'juin', 'juil', 'août', 'sep', 'oct', 'nov', 'déc'][+mm - 1]} ${yy.slice(2)}</text>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g class="grid">${lines.join('')}</g>${bars}</svg>`;
  }

  // ======================================================== RÉGLAGES
  function pageSettings() {
    const s = S();
    return `
      <div class="top"><div><h1>Réglages</h1><p class="lead">Hypothèses de calcul, frais des plateformes et sauvegarde.</p></div></div>
      <div class="grid g2">
        <div class="card pad">
          <h2>Apparence</h2>
          <div class="chips">${[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => `<button class="chip ${s.theme === k ? 'on' : ''}" data-a="theme" data-v="${k}">${l}</button>`).join('')}</div>
          <div class="grouplbl">Hypothèses de calcul</div>
          <div class="form" style="grid-template-columns:1fr 1fr">
            ${inp('minProfit', s.minProfit, { label: 'Bénéfice minimum par défaut', num: true, eur: true, settings: true })}
            ${inp('annonceDiscount', Math.round(s.annonceDiscount * 100), { label: 'Décote sur les prix demandés', num: true, pct: true, settings: true, t: 'pct' })}
            ${inp('negotiation', Math.round(s.negotiation * 100), { label: 'Marge de négociation (1re offre)', num: true, pct: true, settings: true, t: 'pct' })}
            ${inp('staleDays', s.staleDays, { label: 'Comparables périmés après (jours)', num: true, settings: true })}
            ${inp('outlierLow', Math.round(s.outlierLow * 100), { label: 'Écarter sous (% de la médiane)', num: true, pct: true, settings: true, t: 'pct' })}
            ${inp('outlierHigh', Math.round(s.outlierHigh * 100), { label: 'Écarter au-dessus (% de la médiane)', num: true, pct: true, settings: true, t: 'pct' })}
          </div>
          <div class="note small mt">Pourquoi une décote ? Un prix demandé n'est pas un prix de vente : les acheteurs négocient. Les ventes conclues (eBay « objets vendus ») sont toujours prioritaires.</div>
        </div>
        <div class="card pad">
          <h2>Frais des plateformes<small>vérifie les conditions actuelles</small></h2>
          <table class="tbl"><thead><tr><th>Plateforme</th><th class="n">Commission</th><th class="n">Frais fixes</th></tr></thead><tbody>${s.platforms.map((p, i) => `<tr><td>${esc(p.name)}</td><td class="n" style="width:120px">${inp(`platforms.${i}.pct`, p.pct, { num: true, pct: true, settings: true })}</td><td class="n" style="width:120px">${inp(`platforms.${i}.fixed`, p.fixed, { num: true, eur: true, settings: true })}</td></tr>`).join('')}</tbody></table>
          <div class="small faint mt">Ces valeurs sont reprises quand tu choisis une plateforme dans l'onglet Rentabilité. Remise en main propre = souvent 0 €, mais vérifie (options payantes, envoi protégé…).</div>
        </div>
        <div class="card pad">
          <h2>Sauvegarde</h2>
          <p class="small muted" style="margin-top:0">Tes données restent dans ce navigateur (${Math.round(Store.usage() / 1024)} Ko hors photos). Si tu vides le cache ou changes d'appareil, elles ne suivent pas : exporte une sauvegarde régulièrement.</p>
          <div class="row"><button class="btn" data-a="export">${ic('down')}Exporter (.json)</button><label class="btn">${ic('up')}Importer<input type="file" accept="application/json,.json" hidden id="imp_file"></label></div>
          <div class="grouplbl">Zone sensible</div>
          <button class="btn danger sm" data-a="wipe">${ic('trash')}Tout effacer</button>
        </div>
        <div class="card pad">
          <h2>Sources et méthode</h2>
          <ul class="list small">
            <li><b>Niveau 1</b> · fiches constructeurs (Intel, AMD, NVIDIA, ASUS, MSI…) : caractéristiques.</li>
            <li><b>Niveau 2</b> · eBay « objets vendus » : prix réellement payés, prioritaires.</li>
            <li><b>Niveau 3</b> · boutiques établies (Tweakers, Alternate, Coolblue, LDLC, idealo, PCPartPicker) : prix neufs.</li>
            <li><b>Niveau 4</b> · annonces de particuliers (2ememain, Leboncoin, Facebook, Vinted) : prix demandés, indicatifs.</li>
          </ul>
          <div class="note small mt">Le site n'aspire aucune plateforme (leurs conditions l'interdisent). Il ouvre la bonne recherche ; tu relèves les prix avec leur lien et leur date, et chaque chiffre reste traçable.</div>
        </div>
      </div>`;
  }

  // ======================================================== RENDU
  function render() {
    const ae = document.activeElement;
    const focus = ae && ae.id ? { id: ae.id, s: ae.selectionStart, e: ae.selectionEnd } : null;
    const r = ui.route[0] || 'dash';
    shell();
    if (r !== 'deal') deal = null;
    const view = document.getElementById('view');
    const html = ({ dash: pageDash, new: pageNew, ops: pageOps, stats: pageStats, settings: pageSettings, deal: pageDeal }[r] || pageDash)();
    view.innerHTML = html;
    loadPhotos();
    bindFiles();
    if (focus) { const el = document.getElementById(focus.id); if (el) { el.focus(); try { if (focus.s != null) el.setSelectionRange(focus.s, focus.e); } catch (e) { } } }
  }
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const prev = ui.route.join('/');
    ui.route = h ? h.split('/') : [];
    if (prev.split('/').slice(0, 2).join('/') !== ui.route.slice(0, 2).join('/')) { ui.open = null; ui.adOpen = false; }
    view().classList.remove('view'); void view().offsetWidth; view().classList.add('view');
    render();
    if (prev.split('/')[0] !== ui.route[0]) window.scrollTo(0, 0);
  }
  const view = () => document.getElementById('view');

  async function loadPhotos() {
    for (const img of document.querySelectorAll('img[data-ph]')) {
      const id = img.dataset.ph;
      if (!ui.photoCache.has(id)) ui.photoCache.set(id, await Store.getPhoto(id).catch(() => null));
      const src = ui.photoCache.get(id); if (src) img.src = src;
    }
  }
  function bindFiles() {
    const nf = document.getElementById('n_files'); if (nf) nf.onchange = e => addPhotos(e.target.files, ids => { ui.newPhotos.push(...ids); render(); });
    const df = document.getElementById('d_files'); if (df) df.onchange = e => addPhotos(e.target.files, ids => { deal.photos = (deal.photos || []).concat(ids); ui.adOpen = true; saveDeal(); render(); });
    const drop = document.getElementById('drop');
    if (drop) {
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); addPhotos(e.dataTransfer.files, ids => { ui.newPhotos.push(...ids); render(); }); };
    }
    const imp = document.getElementById('imp_file');
    if (imp) imp.onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        const replace = confirm('Remplacer toutes les données actuelles par la sauvegarde ?\nOK = remplacer · Annuler = ajouter seulement les fiches manquantes');
        const n = await Store.importAll(obj, replace ? 'replace' : 'merge'); applyTheme(); toast(n + ' fiche(s) importée(s)'); render();
      } catch (err) { toast(err.message || 'Import impossible'); }
    };
  }
  async function addPhotos(files, done) {
    const ids = [];
    for (const f of [...files].filter(f => /^image\//.test(f.type))) {
      try { const data = await Store.compress(f); const id = await Store.putPhoto(data); ui.photoCache.set(id, data); ids.push(id); }
      catch (e) { toast('Photo ignorée : ' + (e.message || 'erreur')); }
    }
    if (ids.length) { done(ids); toast(ids.length + ' photo(s) ajoutée(s)'); }
  }

  // ---------- saisie
  function onInput(e) {
    const el = e.target;
    if (el.dataset.n) { ui[el.dataset.n] = el.value; if (e.type === 'input' && el.dataset.n !== 'opsQuery' && el.id !== 'n_text' && el.id !== 'n_url' && el.id !== 'n_price') return; render(); return; }
    if (el.dataset.s) {
      let v = el.value; const t = el.dataset.t;
      if (t === 'pct') v = num(v) == null ? 0 : num(v) / 100; else if (/^(minProfit|staleDays)$/.test(el.dataset.s) || /platforms\.\d+\.(pct|fixed)/.test(el.dataset.s)) v = num(v) == null ? 0 : num(v);
      setPath(S(), el.dataset.s, v); Store.saveSettings(); return;
    }
    if (el.dataset.b && deal) {
      const path = el.dataset.b; let v = el.value;
      if (el.dataset.t === 'check') v = el.checked; else if (el.dataset.t === 'bool') v = !!v;
      setPath(deal, path, v);
      if (path === 'costs.platformId') { const p = S().platforms.find(x => x.id === v); if (p) { deal.costs.platformPct = p.pct; deal.costs.platformFixed = p.fixed; } }
      if (path === 'url' && !deal.platform) deal.platform = Parser.detectPlatform(v, '');
      saveDeal();
      if (path === 'text' || path === 'notes' || path === 'title' || /\.label$|\.url$|condition$/.test(path)) { if (path === 'title') shell(); return; }
      render();
    }
  }

  // ---------- actions
  const A = {
    toggle(el) { const k = el.dataset.k; ui.open = ui.open === k ? null : k; render(); },
    adToggle(el, e) { e.preventDefault(); ui.adOpen = !ui.adOpen; render(); },
    createFromAd() { create(true); },
    createManual() { create(false); },
    rmNewPhoto(el) { const id = el.dataset.id; ui.newPhotos = ui.newPhotos.filter(x => x !== id); Store.delPhoto(id); render(); },
    rmPhoto(el) { const id = el.dataset.id; if (!confirm('Supprimer cette photo ?')) return; deal.photos = deal.photos.filter(x => x !== id); Store.delPhoto(id); saveDeal(); render(); },
    setPartPhoto(el) { const p = deal.parts[el.dataset.k]; p.photo = p.photo === el.dataset.id ? null : el.dataset.id; saveDeal(); render(); },
    reparse() {
      const r = Parser.parseAd(deal.text, deal.url); let n = 0;
      PART_KEYS.forEach(k => { const cur = deal.parts[k]; if (cur.status === 'inconnu' && !cur.name && r.parts[k].status !== 'inconnu') { r.parts[k].comps = cur.comps; r.parts[k].manual = cur.manual; deal.parts[k] = r.parts[k]; n++; } });
      const known = new Set((deal.defects || []).map(d => d.label)); r.defects.forEach(d => { if (!known.has(d.label)) { deal.defects.push(d); n++; } });
      if (num(deal.askPrice) == null && r.price) { deal.askPrice = r.price; if (num(deal.costs.buy) == null) deal.costs.buy = r.price; }
      saveDeal(); toast(n ? n + ' élément(s) ajouté(s)' : 'Rien de nouveau trouvé'); render();
    },
    lookup(el) {
      const k = el.dataset.k, p = deal.parts[k], q = p.ref || p.name;
      if (k === 'cpu') { const h = HW.findCpu(q); if (!h) return toast('Processeur absent de la base'); const c = h.cpu; Object.assign(p, { ref: c.model, db: { type: 'cpu', model: c.model }, specs: Object.assign({}, p.specs, { 'Cœurs / threads': c.cores + ' / ' + c.threads, 'Fréquence boost': c.boost + ' GHz', 'Socket': c.socket, 'Mémoire': c.mem, 'TDP': c.tdp + ' W', 'Sortie': String(c.year) }) }); if (!p.name) p.name = c.brand + ' ' + c.model; if (h.variant) p.note = `Variante proche retenue (${c.model}) : vérifie le suffixe exact.`; }
      else if (k === 'gpu') { const g = HW.findGpu(q); if (!g) return toast('Carte graphique absente de la base'); Object.assign(p, { ref: g.model, db: { type: 'gpu', model: g.model }, specs: Object.assign({ 'VRAM': g.vram.length === 1 ? g.vram[0] + ' Go' : 'à préciser (' + g.vram.join(' ou ') + ' Go)' }, p.specs, { 'Architecture': g.arch, 'Consommation (TBP)': g.tdp + ' W', 'Sortie': String(g.year) }) }); if (!p.name) p.name = g.brand + ' ' + g.model; }
      else if (k === 'mobo') { const m = String(q).match(/\b([abhxz]\d{3}e?)\b/i); const cs = m && HW.chipset(m[1]); if (!cs) return toast('Chipset non reconnu (ex. B550, Z690)'); Object.assign(p, { db: { type: 'chipset', model: cs.name }, specs: Object.assign({}, p.specs, { 'Chipset': cs.name, 'Socket': cs.socket, 'Mémoire': cs.mem }) }); if (!p.ref) p.ref = cs.name; }
      if (p.status === 'inconnu') p.status = 'confirmé';
      saveDeal(); toast('Fiche technique liée'); render();
    },
    addSpec(el) { const k = el.dataset.k; const kk = document.getElementById('spec_k_' + k).value.trim(), vv = document.getElementById('spec_v_' + k).value.trim(); if (!kk) return; deal.parts[k].specs = Object.assign({}, deal.parts[k].specs, { [kk]: vv }); saveDeal(); render(); },
    addComp(el) {
      const k = el.dataset.k, path = el.dataset.p;
      const price = num(document.getElementById('c_price_' + k).value);
      if (price == null || price <= 0) return toast('Indique un prix valide');
      const srcId = document.getElementById('c_src_' + k).value, src = Sources.byId(srcId);
      let type = document.getElementById('c_type_' + k).value;
      let name = src ? src.name : '';
      if (!src) { name = prompt('Nom de la source (boutique, site…) ?') || ''; if (!name) return toast('Indique une source : chaque prix doit être traçable'); }
      const url = document.getElementById('c_url_' + k).value.trim();
      const list = getPath(deal, path) || []; list.push({ type, price, source: name, sourceId: srcId, url, date: document.getElementById('c_date_' + k).value || today(), country: src ? src.country : '', level: src ? src.level : 4 });
      setPath(deal, path, list); saveDeal(); render();
      const p2 = document.getElementById('c_price_' + k); if (p2) p2.focus();
    },
    toggleComp(el) { const c = getPath(deal, el.dataset.p); c.excluded = !c.excluded; saveDeal(); render(); },
    delComp(el) { const list = getPath(deal, el.dataset.p); list.splice(+el.dataset.i, 1); saveDeal(); render(); },
    set(el) { const v = el.dataset.v; setPath(deal, el.dataset.p, /^\d+$/.test(v) ? +v : v); saveDeal(); render(); },
    addDefect() { const l = document.getElementById('def_label').value.trim(); if (!l) return toast('Décris le défaut'); deal.defects.push({ label: l, part: document.getElementById('def_part').value, sev: document.getElementById('def_sev').value, why: '', quote: '', status: 'confirmé' }); saveDeal(); render(); },
    toggleDefect(el) { const d = deal.defects[+el.dataset.i]; d.ignored = !d.ignored; saveDeal(); render(); },
    delDefect(el) { deal.defects.splice(+el.dataset.i, 1); saveDeal(); render(); },
    proposeRepairs(el) { const d = deal.defects[+el.dataset.i]; const part = d.part === 'general' ? 'psu' : d.part; ['eco', 'equi', 'premium'].forEach((t, j) => deal.repairs.push({ part, tier: t, model: '', amount: '', url: '', selected: j === 1, defect: d.label })); saveDeal(); toast('3 lignes ajoutées : remplis modèle, prix et source'); render(); },
    addRepair() { deal.repairs.push({ part: 'gpu', tier: 'equi', model: '', amount: '', url: '', selected: true }); saveDeal(); render(); },
    delRepair(el) { deal.repairs.splice(+el.dataset.i, 1); saveDeal(); render(); },
    status(el) {
      const v = el.dataset.v; if (deal.status === v) return;
      if (Calc.OWNED.includes(v) && !Calc.OWNED.includes(deal.status)) { const a = Calc.analyse(deal, S()); if (a.scen && deal.estimateAtBuy == null) deal.estimateAtBuy = Math.round(a.scen.normal.profit); if (num(deal.purchase.price) == null) deal.purchase.price = deal.costs.buy; if (!deal.purchase.date) deal.purchase.date = today(); }
      if (v === 'publie' && !deal.sale.listDate) deal.sale.listDate = today();
      if (v === 'vendu' && !deal.sale.soldDate) deal.sale.soldDate = today();
      deal.status = v; (deal.history = deal.history || []).push({ date: new Date().toISOString(), status: v }); saveDeal(); render();
    },
    addExpense() { deal.expenses.push({ label: '', cat: 'reparation', amount: '', date: today() }); saveDeal(); render(); },
    delExpense(el) { deal.expenses.splice(+el.dataset.i, 1); saveDeal(); render(); },
    duplicate() { const c = JSON.parse(JSON.stringify(deal)); Object.assign(c, { id: Store.uid(), created: new Date().toISOString(), title: deal.title + ' (copie)', status: 'analyse', history: [{ date: new Date().toISOString(), status: 'analyse' }], purchase: { price: '', date: '' }, sale: { platform: '', listPrice: '', listDate: '', soldPrice: '', soldDate: '', fee: '' }, expenses: [], estimateAtBuy: null }); Store.upsert(c); location.hash = '#/deal/' + c.id; toast('Fiche dupliquée'); },
    delDeal() { if (!confirm('Supprimer définitivement cette fiche et ses photos ?')) return; (deal.photos || []).forEach(id => Store.delPhoto(id)); Store.remove(deal.id); deal = null; location.hash = '#/ops'; toast('Fiche supprimée'); },
    opsFilter(el) { ui.opsFilter = el.dataset.v; render(); },
    statsPeriod(el) { ui.statsPeriod = el.dataset.v; render(); },
    statsKind(el) { ui.statsKind = el.dataset.v; render(); },
    theme(el) { S().theme = el.dataset.v; Store.saveSettings(); applyTheme(); render(); },
    async export() { const data = await Store.exportAll(); const blob = new Blob([JSON.stringify(data)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pc-flipper-pro-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Sauvegarde exportée'); },
    async wipe() { if (!confirm('Effacer toutes les fiches et photos de ce navigateur ? Exporte une sauvegarde avant.')) return; if (!confirm('Dernière confirmation : tout effacer ?')) return; await Store.wipe(); toast('Données effacées'); render(); },
  };

  document.addEventListener('click', e => {
    const z = e.target.closest('[data-zoom]');
    if (z && !e.target.closest('button')) { const src = ui.photoCache.get(z.dataset.zoom); if (src) { const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = `<img src="${src}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb); } return; }
    const go = e.target.closest('[data-go]');
    if (go && !e.target.closest('a,button,input,select')) { location.hash = go.dataset.go; return; }
    const el = e.target.closest('[data-a]');
    if (!el) return;
    if (el.tagName === 'TR' && e.target.closest('a,button,input,select,label')) return;
    const fn = A[el.dataset.a];
    if (fn) { if (el.tagName === 'BUTTON' || el.tagName === 'SUMMARY') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('input', onInput);
  // type de prix ↔ source : garde les deux cohérents
  document.addEventListener('change', e => {
    const id = e.target.id || '';
    if (id.startsWith('c_type_')) { const k = id.slice(7), s = document.getElementById('c_src_' + k), f = Sources.SOURCES.find(x => x.type === e.target.value); if (s && f && (Sources.byId(s.value) || {}).type !== e.target.value) s.value = f.id; }
    if (id.startsWith('c_src_')) { const k = id.slice(6), t = document.getElementById('c_type_' + k), src = Sources.byId(e.target.value); if (t && src) t.value = src.type; }
  });
  // les champs texte sont déjà enregistrés à la frappe : pas de re-rendu au « change » (il avalerait le clic suivant)
  document.addEventListener('change', e => { if (e.target.matches('select, input[type=checkbox], input[type=date]')) onInput(e); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const lb = document.querySelector('.lightbox'); if (lb) lb.remove(); } if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('c_price_')) { const b = document.querySelector(`[data-a="addComp"][data-k="${e.target.id.slice(8)}"]`); if (b) b.click(); } });

  function applyTheme() {
    const t = S().theme;
    const dark = t === 'dark' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  applyTheme();
  window.addEventListener('hashchange', route);
  route();
})();
