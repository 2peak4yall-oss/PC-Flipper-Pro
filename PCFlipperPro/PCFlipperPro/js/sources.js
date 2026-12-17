/* PC FLIPPER PRO — sources de prix et de caractéristiques.
   Le site ne récupère rien automatiquement (les plateformes l'interdisent) :
   il ouvre la bonne recherche, tu relèves les prix, il fait les calculs.
   Niveau 1 = constructeur, 2 = ventes réelles, 3 = boutique établie, 4 = annonce de particulier. */
(function (root) {
  'use strict';
  const q = s => encodeURIComponent(String(s || '').trim());
  const SOURCES = [
    // ventes conclues
    { id: 'ebayfr', name: 'eBay.fr · vendus', group: 'Ventes conclues', type: 'vendu', level: 2, country: 'FR', url: s => `https://www.ebay.fr/sch/i.html?_nkw=${q(s)}&LH_Sold=1&LH_Complete=1` },
    { id: 'ebaybe', name: 'eBay.be · vendus', group: 'Ventes conclues', type: 'vendu', level: 2, country: 'BE', url: s => `https://www.befr.ebay.be/sch/i.html?_nkw=${q(s)}&LH_Sold=1&LH_Complete=1` },
    { id: 'ebayde', name: 'eBay.de · vendus', group: 'Ventes conclues', type: 'vendu', level: 2, country: 'DE', url: s => `https://www.ebay.de/sch/i.html?_nkw=${q(s)}&LH_Sold=1&LH_Complete=1` },
    // annonces
    { id: '2ememain', name: '2ememain', group: 'Annonces (prix demandés)', type: 'annonce', level: 4, country: 'BE', url: s => `https://www.2ememain.be/q/${q(s).replace(/%20/g, '+')}/` },
    { id: 'leboncoin', name: 'Leboncoin', group: 'Annonces (prix demandés)', type: 'annonce', level: 4, country: 'FR', url: s => `https://www.leboncoin.fr/recherche?text=${q(s)}` },
    { id: 'facebook', name: 'Facebook Marketplace', group: 'Annonces (prix demandés)', type: 'annonce', level: 4, country: 'BE', url: s => `https://www.facebook.com/marketplace/search/?query=${q(s)}` },
    { id: 'vinted', name: 'Vinted', group: 'Annonces (prix demandés)', type: 'annonce', level: 4, country: 'BE', url: s => `https://www.vinted.be/catalog?search_text=${q(s)}` },
    // neuf
    { id: 'tweakers', name: 'Tweakers Pricewatch', group: 'Prix neuf (boutiques)', type: 'neuf', level: 3, country: 'BE', url: s => `https://tweakers.net/zoeken/?keyword=${q(s)}` },
    { id: 'pcpp', name: 'PCPartPicker BE', group: 'Prix neuf (boutiques)', type: 'neuf', level: 3, country: 'BE', url: s => `https://be.pcpartpicker.com/search/?q=${q(s)}` },
    { id: 'alternate', name: 'Alternate.be', group: 'Prix neuf (boutiques)', type: 'neuf', level: 3, country: 'BE', url: s => `https://www.alternate.be/listing.xhtml?q=${q(s)}` },
    { id: 'coolblue', name: 'Coolblue', group: 'Prix neuf (boutiques)', type: 'neuf', level: 3, country: 'BE', url: s => `https://www.coolblue.be/fr/rechercher?query=${q(s)}` },
    { id: 'ldlc', name: 'LDLC', group: 'Prix neuf (boutiques)', type: 'neuf', level: 3, country: 'FR', url: s => `https://www.ldlc.com/recherche/${q(s)}/` },
    { id: 'idealo', name: 'idealo.fr', group: 'Prix neuf (boutiques)', type: 'neuf', level: 3, country: 'FR', url: s => `https://www.idealo.fr/prechcat.html?q=${q(s)}` },
  ];
  const SPEC = {
    Intel: s => `https://www.google.com/search?q=${q(s + ' site:intel.com')}`,
    AMD: s => `https://www.google.com/search?q=${q(s + ' site:amd.com')}`,
    NVIDIA: s => `https://www.google.com/search?q=${q(s + ' site:nvidia.com')}`,
    any: s => `https://www.google.com/search?q=${q(s + ' fiche technique site:asus.com OR site:msi.com OR site:gigabyte.com OR site:asrock.com OR site:corsair.com OR site:kingston.com OR site:crucial.fr OR site:samsung.com OR site:westerndigital.com')}`,
  };
  const LEVEL_LABEL = { 1: 'N1 · Constructeur', 2: 'N2 · Ventes réelles', 3: 'N3 · Boutique', 4: 'N4 · Annonce' };
  const TYPE_LABEL = { vendu: 'Vente conclue', annonce: 'Prix demandé', neuf: 'Prix neuf' };
  root.Sources = { SOURCES, SPEC, LEVEL_LABEL, TYPE_LABEL, byId: id => SOURCES.find(s => s.id === id) };
})(window);
