# Secure Service 24 — sito web

Landing page statica (HTML/CSS/JS, nessun build step) per Secure Service 24:
porte blindate, serrature, ingressi condominiali e pronto intervento 24/7 a Roma e provincia.

- `index.html` — pagina unica (header, hero, servizi, pronto intervento, condomini, check gratuito, chi siamo, FAQ, contatti)
- `assets/css/styles.css` — stili, palette ricavata dal logo
- `assets/js/main.js` — menu mobile, calcolo dei prossimi sabati, prenotazione check → WhatsApp
- `assets/img/` — logo scontornato (WebP), favicon, immagine Open Graph
- `assets/fonts/` — Archivo e Inter self-hosted (nessuna chiamata a Google Fonts)

Numero WhatsApp/telefono: `393396342903` in `assets/js/main.js` (`WA_NUMBER`) e nei link `tel:`/`wa.me` di `index.html`.

Deploy: Vercel, progetto statico senza framework.

Cache: CSS e JS hanno `?v=N` in `index.html` (CSS `v=5`, JS `v=6`): a ogni modifica di CSS o JS incrementare il numero.
