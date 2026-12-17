/* Tests automatiques : node tests/run.js */
globalThis.HW = require('../js/hwdb.js');
const P = require('../js/parser.js');
const C = require('../js/calc.js');

let pass = 0, fail = 0;
const near = (a, b, e = 0.01) => a != null && b != null && Math.abs(a - b) <= e;
function t(name, cond) { if (cond) pass++; else { fail++; console.log('✗', name); } }

// ---- percentiles / médiane
t('médiane impaire', C.median([3, 1, 2]) === 2);
t('médiane paire', C.median([1, 2, 3, 4]) === 2.5);
t('p25', near(C.percentile([100, 200, 300, 400, 500], 0.25), 200));
t('p75 interpolé', near(C.percentile([100, 200], 0.75), 175));

// ---- aberrants
const f = C.filterOutliers([200, 210, 190, 205, 600, 40], C.DEFAULTS);
t('aberrant haut écarté', f[4].out === true);
t('aberrant bas écarté', f[5].out === true);
t('valeurs normales gardées', f.slice(0, 4).every(x => !x.out));
t('moins de 3 valeurs : rien écarté', C.filterOutliers([100, 900], C.DEFAULTS).every(x => !x.out));

// ---- statistiques de prix
const today = new Date().toISOString().slice(0, 10);
const comps = [
  { type: 'vendu', price: 180, date: today, level: 2 }, { type: 'vendu', price: 200, date: today, level: 2 },
  { type: 'vendu', price: 220, date: today, level: 2 }, { type: 'annonce', price: 260, date: today, level: 4 },
  { type: 'vendu', price: 999, date: today, level: 2 }, { type: 'neuf', price: 320, date: today, level: 3 },
];
const st = C.priceStats(comps, {}, {});
t('ventes conclues prioritaires', st.basis === 'ventes conclues');
t('aberrant 999 exclu', st.n.vendu === 3 && st.n.exclus === 1);
t('médiane ventes = 200', st.median === 200);
t('rapide = p25 = 190', st.rapide === 190);
t('optimisé = p75 = 210', st.optimise === 210);
t('neuf = 320', st.neuf === 320);
t('max constaté inclut annonces', st.maxSeen === 260);
t('confiance moyen (3 ventes + 1 annonce)', st.confidence === 'moyen');

const onlyAsk = C.priceStats([{ type: 'annonce', price: 300, date: today }, { type: 'annonce', price: 320, date: today }], {}, {});
t('annonces seules : décote 10 %', near(onlyAsk.median, 279) && /demandés/.test(onlyAsk.basis));
t('annonces seules : confiance faible', onlyAsk.confidence === 'faible');
t('aucun comparable : insuffisant', C.priceStats([], {}, {}).confidence === 'insuffisant' && C.priceStats([], {}, {}).median == null);
const man = C.priceStats([], { occasion: 150 }, {});
t('prix manuel utilisé', man.conseille === 150 && man.confidence === 'manuel');
const old = C.priceStats([1, 2, 3, 4, 5, 6].map(i => ({ type: 'vendu', price: 100 + i, date: '2020-01-01' })), {}, {});
t('comparables anciens : confiance réduite', old.confidence === 'moyen' && old.stale);
t('exclusion manuelle', C.priceStats([{ type: 'vendu', price: 100 }, { type: 'vendu', price: 120, excluded: true }], {}, {}).median === 100);

// ---- coûts et scénarios
const k = C.costs({ buy: 400, trip: 20, transport: 0, platformPct: 5, platformFixed: 2, extraParts: 30, labor: 0, shipping: 0, other: 8 }, [{ amount: 40 }, { amount: 99, selected: false }]);
t('coût acquisition', k.acquisition === 420);
t('réparations sélectionnées seulement', k.repairs === 40);
t('remise en état', k.refurb === 70);
t('frais fixes totaux', k.fixedTotal === 500);
const sc = C.scenario(700, k);
t('frais plateforme 5 %', near(sc.fee, 35));
t('bénéfice net', near(sc.profit, 700 - 500 - 35));
t('marge', near(sc.margin, 165 / 700, 1e-9));
t('ROI', near(sc.roi, 165 / 535, 1e-9));

// ---- prix max d'achat
// revente 700, 5 % → 665 ; frais hors achat = 100 ; bénéfice voulu 100 → max 465
t('prix max', near(C.maxBuy(700, k, 100), 465));
const check = C.scenario(700, C.costs({ buy: 465, trip: 20, platformPct: 5, platformFixed: 2, extraParts: 30, other: 8 }, [{ amount: 40 }]));
t('au prix max, bénéfice = minimum voulu', near(check.profit, 100));
const tg = C.buyTargets({ ok: true, rapide: 600, normal: 700, optimise: 760 }, k, 100, {});
t('seuil de rentabilité', tg.breakEven === 565);
t('prix idéal basé sur vente rapide', tg.ideal === 370);
t('première offre = idéal −10 %', tg.offer === 333);

// ---- verdict
function deal(price, compsSold, extra) {
  return Object.assign({ askPrice: price, costs: { buy: price }, parts: {}, completeComps: compsSold.map(p => ({ type: 'vendu', price: p, date: today, level: 2 })), defects: [], repairs: [], strategy: 'auto' }, extra || {});
}
t('verdict excellente', C.analyse(deal(300, [700, 720, 740, 760, 780]), {}).verdict.code === 'EXCELLENT');
t('verdict intéressante', C.analyse(deal(560, [700, 720, 740]), {}).verdict.code === 'INTERESSANT');
t('verdict faible', C.analyse(deal(660, [700, 720, 740]), {}).verdict.code === 'FAIBLE' || C.analyse(deal(660, [700, 720, 740]), {}).verdict.code === 'NEGO');
t('verdict à négocier (perte au prix demandé)', C.analyse(deal(800, [700, 720, 740]), {}).verdict.code === 'NEGO');
t('verdict insuffisant sans données', C.analyse(deal(300, []), {}).verdict.code === 'INSUFFISANT');
t('défaut grave → risque élevé', C.analyse(deal(300, [700, 720, 740, 760, 780], { defects: [{ sev: 'élevé', label: 'GPU HS' }] }), {}).risk.level === 'élevé');

// ---- vente en pièces vs complet
const d2 = { askPrice: 300, costs: { buy: 300 }, completeComps: [{ type: 'vendu', price: 600, date: today }],
  parts: { cpu: { name: 'R5 5600X', comps: [{ type: 'vendu', price: 100, date: today }], manual: {} }, gpu: { name: 'RTX 3060', comps: [{ type: 'vendu', price: 220, date: today }], manual: {} } } };
const v2 = C.valuation(d2, {});
t('total pièces', v2.parts.conseille === 320);
t('différence pièces - complet', v2.diff === -280);
t('pièce la plus chère en premier', v2.ranked[0].key === 'gpu');
t('stratégie auto = complet si dispo', C.resale(v2, 'auto').use === 'complet');

// pièces incomplètes : pas de verdict trompeur
const d3 = { askPrice: 650, costs: { buy: 650 }, completeComps: [], parts: { cpu: { name: 'R5 5600X', comps: [], manual: {} }, gpu: { name: 'RTX 3060', comps: [{ type: 'vendu', price: 220, date: today }], manual: {} } } };
const a3 = C.analyse(d3, {});
t('pièces incomplètes + auto : données insuffisantes', a3.verdict.code === 'INSUFFISANT' && a3.scen === null);
const a4 = C.analyse(Object.assign({}, d3, { strategy: 'pieces' }), {});
t('pièces forcées incomplètes : insuffisant mais calcul affiché', a4.verdict.code === 'INSUFFISANT' && a4.scen && a4.rs.incomplete);
d3.parts.cpu.comps.push({ type: 'vendu', price: 100, date: today });
t('toutes les pièces chiffrées : verdict calculé', C.analyse(d3, {}).verdict.code !== 'INSUFFISANT');

// ---- compatibilités
const pc = P.parseAd('Ryzen 5 5600X, MSI B450 Tomahawk, 16 Go DDR4, RTX 3070, alimentation 450W', '');
const cp = C.compat(pc);
t('B450 + 5600X : BIOS', cp.find(x => x.id === 'socket').state === 'bios');
t('DDR4 OK', cp.find(x => x.id === 'ram').state === 'ok');
t('450 W trop faible pour RTX 3070', cp.find(x => x.id === 'psu').state === 'incompatible');
const pc2 = P.parseAd('i5 12400F, B660, 16go DDR3', '');
t('DDR3 sur LGA1700 incompatible', C.compat(pc2).find(x => x.id === 'ram').state === 'incompatible');
t('12400F sans GPU : pas d\'affichage', C.compat(pc2).some(x => x.id === 'igpu'));
t('i7-7700K sur Z390 : incompatible', HW.cpuOnChipset(HW.findCpu('7700K').cpu, HW.chipset('Z390')).state === 'incompatible');
t('besoin alim', C.psuNeed(65, 200) === 550);

// ---- lecture d'annonce
const ad = P.parseAd(`PC Gamer RTX 3060 12Go - Ryzen 5 5600X
Prix : 650 €
Carte mère MSI B550 Tomahawk, 16 Go DDR4 3200 MHz (2x8Go), SSD NVMe 1 To + HDD 2 To, Corsair RM750 750W 80+ Gold, NZXT H510, watercooling 240mm. Windows 11. Petite rayure sur la vitre.`, 'https://www.2ememain.be/v/x');
t('prix lu', ad.price === 650);
t('plateforme', ad.platform === '2ememain');
t('cpu', ad.parts.cpu.ref === 'Ryzen 5 5600X');
t('gpu + vram', ad.parts.gpu.ref === 'RTX 3060' && /12 Go/.test(ad.parts.gpu.name));
t('ram', ad.parts.ram.specs['Capacité'] === '16 Go' && ad.parts.ram.specs['Type'] === 'DDR4');
t('chipset', ad.parts.mobo.ref === 'B550');
t('stockage 2 disques', ad.parts.storage.list.length === 2);
t('alim 750 W', ad.parts.psu.watts === 750);
t('défaut boîtier', ad.defects.some(d => d.part === 'case'));
const vague = P.parseAd('PC gamer intel processeur puissant, 16 go ram, 400 euros', '');
t('CPU vague : rien inventé', vague.parts.cpu.name === '' && vague.parts.cpu.status === 'inconnu');
t('prix "euros"', vague.price === 400);
const ko = P.parseAd('PC ne démarre plus, vendu pour pièces, GTX 1060 6go', '');
t('défaut non fonctionnel', ko.defects.some(d => d.sev === 'élevé'));
t('GTX 1060 6 Go', ko.parts.gpu.name === 'NVIDIA GTX 1060 6 Go');

// ---- portefeuille
const deals = [
  { status: 'vendu', purchase: { price: 300, date: '2026-10-01' }, expenses: [{ amount: 40, cat: 'reparation' }], sale: { soldPrice: 500, fee: 10, soldDate: '2026-10-20' } },
  { status: 'vendu', purchase: { price: 200, date: '2026-11-01' }, expenses: [], sale: { soldPrice: 260, fee: 0, soldDate: '2026-11-05' } },
  { status: 'pret', purchase: { price: 150, date: '2026-12-01' }, expenses: [{ amount: 20, cat: 'pieces' }], parts: {}, completeComps: [{ type: 'vendu', price: 300, date: today }], costs: { buy: 150 } },
  { status: 'analyse', purchase: {}, expenses: [] },
];
const pf = C.portfolio(deals, {});
t('capital investi', pf.invested === 300 + 40 + 200 + 150 + 20);
t('CA', pf.revenue === 760);
t('bénéfice réalisé', pf.profit === (500 - 10 - 340) + 60);
t('capital immobilisé', pf.immobilized === 170);
t('dépenses réparation', pf.repairs === 60);
t('bénéfice potentiel', pf.potential === 300 - 170);
t('délai moyen', near(pf.avgDays, (19 + 4) / 2));
const mo = C.monthly(deals);
t('mensuel 2 mois', mo.length === 2 && mo[0].month === '2026-10' && mo[0].profit === 150);

console.log(`\n${pass} tests OK, ${fail} échec(s)`);
process.exit(fail ? 1 : 0);
