/* PC FLIPPER PRO — tous les calculs (prix, rentabilité, prix max, risque, verdict, compatibilités, statistiques).
   Fonctions pures : testées dans tests/run.js. Aucune valeur inventée : sans donnée, le résultat est null. */
(function (root) {
  'use strict';
  const HW = root.HW || (typeof require !== 'undefined' ? require('./hwdb.js') : null);

  const DEFAULTS = {
    minProfit: 100,          // bénéfice minimum souhaité (€)
    annonceDiscount: 0.10,   // une annonce n'est pas une vente : -10 % appliqué aux prix demandés (hypothèse modifiable)
    outlierLow: 0.5,         // écarte < 50 % de la médiane
    outlierHigh: 1.8,        // écarte > 180 % de la médiane
    staleDays: 60,           // comparables plus vieux = confiance réduite
    negotiation: 0.10,       // première offre = prix idéal - 10 %
    platforms: [
      { id: '2ememain', name: '2ememain', pct: 0, fixed: 0 },
      { id: 'leboncoin', name: 'Leboncoin', pct: 0, fixed: 0 },
      { id: 'facebook', name: 'Facebook Marketplace', pct: 0, fixed: 0 },
      { id: 'ebay', name: 'eBay', pct: 0, fixed: 0 },
      { id: 'vinted', name: 'Vinted', pct: 0, fixed: 0 },
    ],
  };

  const num = v => { const n = typeof v === 'string' ? parseFloat(v.replace(',', '.').replace(/\s/g, '')) : v; return Number.isFinite(n) ? n : null; };
  const sum = a => a.reduce((s, x) => s + (num(x) || 0), 0);
  const round = (v, d = 0) => v == null ? null : Math.round(v * 10 ** d) / 10 ** d;

  function percentile(sorted, p) {
    if (!sorted.length) return null;
    if (sorted.length === 1) return sorted[0];
    const i = (sorted.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
  }
  const median = a => percentile([...a].sort((x, y) => x - y), 0.5);

  /* Écarte les valeurs aberrantes par rapport à la médiane du groupe (≥ 3 valeurs nécessaires). */
  function filterOutliers(values, s) {
    if (values.length < 3) return values.map(v => ({ v, out: false }));
    const m = median(values);
    return values.map(v => ({ v, out: v < m * s.outlierLow || v > m * s.outlierHigh }));
  }

  const daysAgo = d => { const t = Date.parse(d); return Number.isFinite(t) ? (Date.now() - t) / 864e5 : null; };

  /* Statistiques de prix d'une pièce (ou d'un PC complet) à partir de ses comparables.
     Retourne aussi la liste des comparables avec le drapeau "exclu" pour l'affichage. */
  function priceStats(comps, manual, settings) {
    const s = Object.assign({}, DEFAULTS, settings || {});
    comps = (comps || []).filter(c => num(c.price) > 0);
    const flags = new Map();
    const groups = { vendu: [], annonce: [], neuf: [] };
    comps.forEach(c => { if (!c.excluded && groups[c.type]) groups[c.type].push(c); else flags.set(c, c.excluded ? 'manuel' : 'type'); });
    const kept = {};
    Object.keys(groups).forEach(k => {
      const f = filterOutliers(groups[k].map(c => num(c.price)), s);
      kept[k] = [];
      groups[k].forEach((c, i) => { if (f[i].out) flags.set(c, 'aberrant'); else kept[k].push(num(c.price)); });
    });
    const sold = kept.vendu.slice().sort((a, b) => a - b);
    const asked = kept.annonce.slice().sort((a, b) => a - b);
    const base = sold.length ? sold : asked.map(v => v * (1 - s.annonceDiscount)).sort((a, b) => a - b);
    const basis = sold.length ? 'ventes conclues' : asked.length ? `prix demandés −${Math.round(s.annonceDiscount * 100)} %` : null;

    const r = {
      n: { vendu: sold.length, annonce: asked.length, neuf: kept.neuf.length, total: comps.length, exclus: [...flags.values()].filter(v => v !== 'type').length },
      basis,
      neuf: kept.neuf.length ? Math.min(...kept.neuf) : null,
      min: base.length ? base[0] : null,
      median: percentile(base, 0.5),
      max: base.length ? base[base.length - 1] : null,
      maxSeen: (sold.length || asked.length) ? Math.max(...sold, ...asked) : null,
      rapide: percentile(base, 0.25),
      conseille: percentile(base, 0.5),
      optimise: percentile(base, 0.75),
      flags,
      manualUsed: [],
    };
    r.occasion = r.median;
    // confiance
    const score = sold.length + asked.length * 0.5;
    let conf = !base.length ? 'insuffisant' : score >= 5 && sold.length >= 2 ? 'élevé' : score >= 2.5 ? 'moyen' : 'faible';
    const ages = comps.filter(c => !flags.has(c) || flags.get(c) === undefined).map(c => daysAgo(c.date)).filter(v => v != null);
    const stale = ages.length && Math.min(...ages) > s.staleDays;
    if (stale && conf === 'élevé') conf = 'moyen'; else if (stale && conf === 'moyen') conf = 'faible';
    const lowLevel = comps.length && comps.every(c => (c.level || 4) >= 4);
    if (lowLevel && conf === 'élevé') conf = 'moyen';
    r.confidence = conf; r.stale = !!stale;
    // valeurs saisies à la main : priorité
    const m = manual || {};
    ['neuf', 'occasion', 'rapide', 'conseille', 'optimise'].forEach(k => {
      const v = num(m[k]);
      if (v != null && v >= 0) { r[k] = v; r.manualUsed.push(k); }
    });
    if (num(m.occasion) != null && num(m.conseille) == null) { r.conseille = num(m.occasion); }
    if (r.manualUsed.length && r.confidence === 'insuffisant') r.confidence = 'manuel';
    return r;
  }

  const hasValue = st => st && st.conseille != null;

  /* Valeur des pièces + PC complet. parts = objet { cpu:{...}, ... } */
  function valuation(deal, settings) {
    const parts = deal.parts || {};
    const rows = [];
    const tot = { rapide: 0, conseille: 0, optimise: 0, neuf: 0 };
    const missing = [];
    Object.keys(parts).forEach(k => {
      const p = parts[k];
      if (!p || p.absent) return;
      const named = (p.name || '').trim() !== '';
      const st = priceStats(p.comps, p.manual, settings);
      if (!named && !p.comps.length && !Object.keys(p.manual || {}).length) return;
      rows.push({ key: k, st });
      if (hasValue(st)) { tot.rapide += st.rapide; tot.conseille += st.conseille; tot.optimise += st.optimise; if (st.neuf) tot.neuf += st.neuf; }
      else missing.push(k);
    });
    const complete = priceStats(deal.completeComps, deal.completeManual, settings);
    const ranked = rows.filter(r => hasValue(r.st)).sort((a, b) => b.st.conseille - a.st.conseille);
    const partsOk = rows.length > 0 && missing.length === 0;
    return {
      rows, missing, ranked,
      parts: rows.some(r => hasValue(r.st)) ? tot : null,
      partsComplete: partsOk,
      complete: hasValue(complete) ? complete : null,
      completeStats: complete,
      diff: hasValue(complete) && partsOk ? tot.conseille - complete.conseille : null,
      share: ranked.map(r => ({ key: r.key, pct: tot.conseille ? r.st.conseille / tot.conseille : 0 })),
    };
  }

  /* Choix de la stratégie et prix de revente des 3 scénarios */
  function resale(val, strategy) {
    const canComplete = !!val.complete, canParts = !!val.parts && val.partsComplete;
    let use = strategy === 'complet' ? 'complet' : strategy === 'pieces' ? 'pieces' : canComplete ? 'complet' : 'pieces';
    if (use === 'complet' && !canComplete) return { use, ok: false, reason: 'Aucun comparable de PC complet.' };
    if (use === 'pieces' && !val.parts) return { use, ok: false, reason: 'Aucun prix de revente : ajoute des comparables (PC complet ou pièces).' };
    // en mode automatique, un total de pièces incomplet n'est pas une base fiable
    if (use === 'pieces' && !canParts && strategy !== 'pieces') return { use, ok: false, reason: 'Toutes les pièces n\'ont pas encore de prix, et aucun PC complet comparable n\'est relevé.' };
    const src = use === 'complet' ? val.complete : val.parts;
    return {
      use, ok: true, incomplete: use === 'pieces' && !val.partsComplete,
      rapide: src.rapide, normal: src.conseille, optimise: src.optimise,
      reason: use === 'pieces' && !val.partsComplete ? 'Certaines pièces n\'ont pas encore de prix : total sous-estimé.' : '',
    };
  }

  /* Coûts. c = { buy, trip, transport, platformId, platformPct, platformFixed, extraParts, labor, shipping, other } ; repairs = [{amount}] */
  function costs(c, repairs) {
    c = c || {};
    const rep = sum((repairs || []).filter(r => r.selected !== false).map(r => r.amount));
    const acquisition = (num(c.buy) || 0) + (num(c.trip) || 0) + (num(c.transport) || 0);
    const refurb = rep + (num(c.extraParts) || 0) + (num(c.labor) || 0);
    const saleFixed = (num(c.shipping) || 0) + (num(c.other) || 0) + (num(c.platformFixed) || 0);
    return { acquisition, repairs: rep, refurb, saleFixed, fixedTotal: acquisition + refurb + saleFixed, pct: (num(c.platformPct) || 0) / 100, buy: num(c.buy) || 0 };
  }

  function scenario(price, k) {
    if (price == null) return null;
    const fee = price * k.pct;
    const total = k.fixedTotal + fee;
    const profit = price - total;
    return { price, fee, total, profit, margin: price > 0 ? profit / price : null, roi: total > 0 ? profit / total : null };
  }

  /* Prix d'achat maximum : revente × (1 − %frais) − frais fixes hors achat − réparations − bénéfice voulu */
  function maxBuy(price, k, minProfit) {
    if (price == null) return null;
    return price * (1 - k.pct) - (k.fixedTotal - k.buy) - (minProfit || 0);
  }
  function buyTargets(rs, k, minProfit, settings) {
    const s = Object.assign({}, DEFAULTS, settings || {});
    if (!rs || !rs.ok) return null;
    const max = maxBuy(rs.normal, k, minProfit);
    const ideal = maxBuy(rs.rapide, k, minProfit);
    const breakEven = maxBuy(rs.normal, k, 0);
    return {
      max: round(max), ideal: round(Math.min(ideal, max)), offer: round(Math.min(ideal, max) * (1 - s.negotiation)), breakEven: round(breakEven),
    };
  }

  function risk(val, rs, scen, defects, minProfit) {
    const reasons = [];
    let lvl = 0;
    const bump = (l, why) => { lvl = Math.max(lvl, l); reasons.push(why); };
    const conf = rs && rs.ok ? (rs.use === 'complet' ? val.complete.confidence : worstConf(val)) : 'insuffisant';
    if (!rs || !rs.ok) bump(2, 'Prix de revente inconnu.');
    else {
      if (conf === 'insuffisant') bump(2, 'Pas assez de comparables.');
      else if (conf === 'faible' || conf === 'manuel') bump(1, conf === 'manuel' ? 'Prix saisis à la main sans comparables.' : 'Peu de comparables : estimation fragile.');
      if (rs.incomplete) bump(1, 'Toutes les pièces n\'ont pas de prix.');
      if (scen.rapide && scen.rapide.profit < 0) bump(2, 'Perte en cas de vente rapide.');
      else if (scen.rapide && scen.rapide.profit < minProfit) bump(1, 'Bénéfice minimum non atteint en vente rapide.');
    }
    (defects || []).forEach(d => { if (d.ignored) return; if (d.sev === 'élevé') bump(2, 'Défaut grave : ' + d.label.toLowerCase() + '.'); else if (d.sev === 'moyen') bump(1, 'Défaut : ' + d.label.toLowerCase() + '.'); });
    return { level: ['faible', 'moyen', 'élevé'][lvl], reasons, confidence: conf };
  }
  function worstConf(val) {
    const order = ['élevé', 'moyen', 'manuel', 'faible', 'insuffisant'];
    let w = 0;
    val.rows.forEach(r => { const i = order.indexOf(r.st.confidence); if (i > w) w = i; });
    return order[w];
  }

  /* Verdict fondé uniquement sur les chiffres ci-dessus */
  function verdict(ctx) {
    const { rs, scen, rk, targets, ask, minProfit } = ctx;
    if (!rs || !rs.ok) return { code: 'INSUFFISANT', label: 'DONNÉES INSUFFISANTES', why: [(rs && rs.reason) || 'Ajoute des comparables (ventes conclues de préférence) pour obtenir un verdict.'] };
    if (rs.incomplete) return { code: 'INSUFFISANT', label: 'DONNÉES INSUFFISANTES', why: ['Vente en pièces choisie, mais certaines pièces n\'ont pas de prix : le total est sous-estimé.'] };
    const n = scen.normal, why = [];
    const p = n.profit;
    why.push(`Bénéfice net en vente normale : ${fmt(p)} (minimum voulu : ${fmt(minProfit)}).`);
    if (n.roi != null) why.push(`ROI : ${Math.round(n.roi * 100)} %.`);
    why.push(`Risque ${rk.level}.`);
    if (p < 0 || (scen.rapide.profit < 0 && rk.level === 'élevé')) {
      if (targets && targets.max > 0 && ask != null && ask > targets.max) {
        why.push(`À ${fmt(ask)} l'affaire perd de l'argent, mais elle devient rentable sous ${fmt(targets.max)}.`);
        return { code: 'NEGO', label: 'À NÉGOCIER', why };
      }
      return { code: 'EVITER', label: 'À ÉVITER', why };
    }
    if (p >= 2 * minProfit && n.roi >= 0.4 && rk.level === 'faible') return { code: 'EXCELLENT', label: 'EXCELLENTE AFFAIRE', why };
    if (p >= minProfit && rk.level !== 'élevé') return { code: 'INTERESSANT', label: 'AFFAIRE INTÉRESSANTE', why };
    if (targets && ask != null && ask > targets.max && targets.max > 0) {
      why.push(`Le prix demandé dépasse ton prix maximum (${fmt(targets.max)}).`);
      return { code: 'NEGO', label: 'À NÉGOCIER', why };
    }
    return { code: 'FAIBLE', label: 'RENTABILITÉ FAIBLE', why };
  }

  /* Analyse complète d'une fiche */
  function analyse(deal, settings) {
    const s = Object.assign({}, DEFAULTS, settings || {});
    const minProfit = num(deal.minProfit) != null ? num(deal.minProfit) : s.minProfit;
    const val = valuation(deal, s);
    const rs = resale(val, deal.strategy || 'auto');
    const k = costs(deal.costs, deal.repairs);
    const scen = rs.ok ? { rapide: scenario(rs.rapide, k), normal: scenario(rs.normal, k), optimise: scenario(rs.optimise, k) } : null;
    const targets = buyTargets(rs, k, minProfit, s);
    const rk = risk(val, rs, scen || {}, deal.defects, minProfit);
    const ask = num(deal.askPrice);
    const v = verdict({ rs, scen, rk, targets, ask, minProfit });
    return { val, rs, k, scen, targets, risk: rk, verdict: v, minProfit, compat: compat(deal) };
  }

  /* Compatibilités vérifiables avec les données disponibles */
  function psuNeed(cpuTdp, gpuTdp) {
    if (!cpuTdp && !gpuTdp) return null;
    return Math.ceil(((cpuTdp || 65) + (gpuTdp || 0) + 80) * 1.5 / 50) * 50;
  }
  function compat(deal) {
    const p = deal.parts || {}, out = [];
    const cpu = p.cpu && p.cpu.db && HW.CPUS.find(c => c.model === p.cpu.db.model);
    const gpu = p.gpu && p.gpu.db && HW.GPUS.find(g => g.model === p.gpu.db.model);
    const cs = p.mobo && p.mobo.db && HW.chipset(p.mobo.db.model);
    if (cpu && cs) { const r = HW.cpuOnChipset(cpu, cs); out.push({ id: 'socket', label: 'Processeur / carte mère / BIOS', state: r.state, msg: r.msg }); }
    else out.push({ id: 'socket', label: 'Processeur / carte mère / BIOS', state: 'inconnu', msg: !cpu ? 'Processeur non identifié.' : 'Chipset de la carte mère inconnu.' });

    const ramType = p.ram && p.ram.specs && /DDR\d/.test(p.ram.specs['Type'] || '') ? p.ram.specs['Type'] : null;
    if (ramType && (cpu || cs)) {
      const allowed = (cs ? cs.mem : cpu.mem);
      const ok = allowed.split('/').includes(ramType);
      out.push({ id: 'ram', label: 'Type de mémoire', state: ok ? (allowed.includes('/') ? 'ok' : 'ok') : 'incompatible',
        msg: ok ? `${ramType} accepté (${allowed}).` + (allowed.includes('/') ? ' Une carte mère LGA1700 est soit DDR4 soit DDR5, jamais les deux : vérifie le modèle.' : '') : `${ramType} non accepté : la plateforme demande ${allowed}.` });
    } else out.push({ id: 'ram', label: 'Type de mémoire', state: 'inconnu', msg: 'Type de RAM ou plateforme inconnus.' });

    const watts = p.psu && (p.psu.watts || parseInt((p.psu.specs || {})['Puissance'], 10)) || null;
    const need = psuNeed(cpu && cpu.tdp, gpu && gpu.tdp);
    if (watts && need) out.push({ id: 'psu', label: 'Puissance de l\'alimentation', state: watts >= need ? 'ok' : watts >= need * 0.85 ? 'bios' : 'incompatible',
      msg: `${watts} W pour un besoin estimé de ${need} W` + ` (estimation : (TDP CPU + TBP GPU + 80 W) × 1,5 ; la recommandation du fabricant de la carte graphique fait foi).` + (watts < need ? ' Prévoir une alimentation plus puissante.' : '') , warnLabel: watts >= need * 0.85 && watts < need ? 'limite' : null });
    else out.push({ id: 'psu', label: 'Puissance de l\'alimentation', state: 'inconnu', msg: need ? `Besoin estimé : ${need} W. Puissance de l'alimentation inconnue.` : 'Processeur, carte graphique ou alimentation inconnus.' });

    if (cpu && /F$/.test(cpu.model) && (!p.gpu || p.gpu.absent || !p.gpu.name)) out.push({ id: 'igpu', label: 'Affichage', state: 'incompatible', msg: `${cpu.model} n'a pas de puce graphique : sans carte graphique, aucune image.` });
    out.push({ id: 'size', label: 'Dimensions carte graphique / boîtier', state: 'inconnu', msg: 'Non vérifiable automatiquement : compare la longueur de la carte (fiche du modèle exact) au maximum indiqué par le boîtier.' });
    if (p.ram && p.ram.specs && parseInt(p.ram.specs['Capacité'], 10) && parseInt(p.ram.specs['Capacité'], 10) < 16 && gpu)
      out.push({ id: 'ramsize', label: 'Capacité mémoire', state: 'bios', msg: 'Moins de 16 Go pour un PC gaming : les acheteurs le remarquent, passer à 16 Go aide la revente.', warnLabel: 'conseil' });
    return out;
  }

  /* Statistiques globales à partir des opérations enregistrées */
  const OWNED = ['achat', 'reparation', 'pret', 'publie', 'vendu'];
  function realCost(d) { return (num(d.purchase && d.purchase.price) || 0) + sum((d.expenses || []).map(e => e.amount)); }
  function realProfit(d) {
    if (d.status !== 'vendu' || !d.sale || num(d.sale.soldPrice) == null) return null;
    return num(d.sale.soldPrice) - (num(d.sale.fee) || 0) - realCost(d);
  }
  function portfolio(deals, settings) {
    const owned = deals.filter(d => OWNED.includes(d.status));
    const sold = owned.filter(d => d.status === 'vendu' && realProfit(d) != null);
    const unsold = owned.filter(d => d.status !== 'vendu');
    const invested = sum(owned.map(realCost));
    const revenue = sum(sold.map(d => d.sale.soldPrice));
    const profit = sum(sold.map(realProfit));
    const margins = sold.map(d => realProfit(d) / num(d.sale.soldPrice)).filter(Number.isFinite);
    const rois = sold.map(d => { const c = realCost(d) + (num(d.sale.fee) || 0); return c > 0 ? realProfit(d) / c : null; }).filter(v => v != null);
    let potential = 0, potentialCount = 0;
    unsold.forEach(d => {
      const a = analyse(d, settings);
      if (a.scen) { potential += a.scen.normal.price * (1 - a.k.pct) - a.k.saleFixed - realCost(d); potentialCount++; }
    });
    const repairs = sum(owned.flatMap(d => (d.expenses || []).filter(e => e.cat === 'reparation' || e.cat === 'pieces').map(e => e.amount)));
    const avgDays = sold.map(d => { const a = Date.parse(d.purchase && d.purchase.date), b = Date.parse(d.sale.soldDate); return Number.isFinite(a) && Number.isFinite(b) ? (b - a) / 864e5 : null; }).filter(v => v != null);
    return {
      invested, revenue, profit, potential: potentialCount ? potential : null, potentialCount,
      bought: owned.length, soldCount: sold.length,
      margin: margins.length ? margins.reduce((a, b) => a + b, 0) / margins.length : null,
      roi: rois.length ? rois.reduce((a, b) => a + b, 0) / rois.length : null,
      immobilized: sum(unsold.map(realCost)), repairs,
      avgDays: avgDays.length ? avgDays.reduce((a, b) => a + b, 0) / avgDays.length : null,
    };
  }
  function monthly(deals, from, to) {
    const map = new Map();
    deals.forEach(d => {
      const p = realProfit(d); if (p == null) return;
      const t = Date.parse(d.sale.soldDate); if (!Number.isFinite(t)) return;
      if ((from && t < from) || (to && t > to)) return;
      const k = d.sale.soldDate.slice(0, 7);
      const e = map.get(k) || { month: k, profit: 0, revenue: 0, cost: 0, count: 0 };
      e.profit += p; e.revenue += num(d.sale.soldPrice); e.cost += realCost(d); e.count++;
      map.set(k, e);
    });
    return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
  }

  function fmt(v, d = 0) {
    if (v == null || !Number.isFinite(v)) return '—';
    return v.toLocaleString('fr-BE', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' €';
  }

  const API = { DEFAULTS, num, sum, round, percentile, median, filterOutliers, priceStats, valuation, resale, costs, scenario, maxBuy, buyTargets, risk, verdict, analyse, compat, psuNeed, portfolio, monthly, realCost, realProfit, fmt, OWNED };
  root.Calc = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
