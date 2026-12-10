# Poker Academy Live (bêta)

Tournoi en ligne des membres du club : lobby, inscription, tables en direct (PC, Android, iPhone), chat, mains enregistrées et revues cartes sur table.
Séparé de l'appli Poker Academy : rien dans l'appli n'est modifié.

- `src/worker.js` : le croupier (Cloudflare Worker + Durable Object « Club »)
- `src/engine.js` : le moteur de jeu (Texas Hold'em no-limit)
- `src/bots.js` : les adversaires simulés
- `src/export.js` : l'export au format Winamax (lu par Analyser › Review de tournoi)
- `public/` : le site des joueurs

Codes (à régler dans Cloudflare, jamais dans le code) : `ACCESS_CODE` (joueurs) et `ADMIN_CODE` (organisateur).
Essai local : `npm install`, fichier `.dev.vars` avec les deux codes, puis `npx wrangler dev`.

Mise en ligne : Cloudflare Workers (projet poker-academy-live), à chaque envoi sur GitHub (les codes restent réglés dans Cloudflare).
