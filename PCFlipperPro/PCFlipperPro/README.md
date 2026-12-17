# PC FLIPPER PRO

Analyse d'annonces de PC, prix de revente, rentabilité, prix d'achat maximum, réparations, compatibilités et suivi des achats/ventes.

- Site 100 % statique : HTML + CSS + JavaScript, aucun serveur ni clé d'API.
- Les données restent dans ton navigateur (localStorage + IndexedDB pour les photos).
- Exporte une sauvegarde (Réglages → Exporter) pour changer d'appareil ou ne rien perdre.

## Lancer en local
Double-clique sur `index.html`.

## Tests
`node tests/run.js` (calculs, prix, aberrants, verdict, compatibilités, lecture d'annonce).

## Mettre en ligne sur GitHub Pages
1. Crée un compte sur https://github.com.
2. Clique sur **+ → New repository**, nomme-le `pc-flipper-pro`, choisis **Public**, puis **Create repository**.
3. Sur la page du dépôt, clique sur **uploading an existing file**, glisse **le contenu** du dossier (index.html, css, js, tests, README.md), puis **Commit changes**.
4. Va dans **Settings → Pages**. Sous « Branch », choisis **main** et **/(root)**, puis **Save**.
5. Attends 1 à 2 minutes : ton site est à `https://TON-PSEUDO.github.io/pc-flipper-pro/`.

Pour mettre à jour : refais l'étape 3 avec les nouveaux fichiers (ils remplacent les anciens).

Note : le code est public sur un dépôt public, mais **tes données ne le sont pas** (elles restent dans ton navigateur).
