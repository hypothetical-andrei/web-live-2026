# Audit de securitate web generată

## Sarcina ta

Repară verificările de securitate furnizate pentru origini, CSRF, interogări ale bazei de date, datele profilului afișate și secrete. Verifică dacă atacurile furnizate eșuează, iar cererile legitime funcționează în continuare.

Modifică doar `src/security-boundary.js`. Citește [specificația](../spec.md) pentru cerințele exacte.

## Pornire și examinare

Dacă o comandă pornește un server de dezvoltare, lasă-l să ruleze și folosește alt terminal pentru teste. Oprește serverul cu Ctrl+C când termini.

Această aplicație de profil, delimitată intenționat, compară dovezile nesigure păstrate cu o limită reparată pentru cereri și randare. Este un exemplu didactic, nu o certificare a securității pentru producție.

```sh
npm install
APP_SESSION_SECRET=development-only-secret-with-32-bytes APP_TRUSTED_ORIGINS=http://127.0.0.1:3000 npm start
npm test
```

Serverul folosește implicit portul `3000`. Numai `src/security-boundary.js` este responsabilitatea exercițiului; aplicația nu importă niciodată `evidence/`.

## Verificări înainte și după modificări

Varianta `student/` este intenționat incompletă. Unele verificări eșuează până implementezi sarcina; consultă specificația pentru starea inițială așteptată. În varianta completă, verificările cerute trebuie să treacă. Rulează testele în alt terminal cât timp serverul de dezvoltare rulează.

Începe cu `npm run test:baseline` pentru a verifica infrastructura furnizată. `npm run test:objective` verifică implementarea ta; eșecurile inițiale sunt așteptate. După implementare, rulează `npm test` și verificările în browser/de build/de integrare cerute în specificație.

## Folosește clientul de browser furnizat

Folosește configurarea de dezvoltare documentată cu `APP_TRUSTED_ORIGINS=http://127.0.0.1:3000`, apoi deschide exact acel URL. Dacă schimbi `PORT`, actualizează împreună originea configurată și URL-ul browserului. Deschide pagina servită de backend, nu fișierul HTML direct. Rulează pe rând proiectele cu portul implicit sau alege porturi diferite.

Caută profiluri, editează biografia și compară fixture-urile Bearer și cookie. În modul cookie, omite antetul CSRF, apoi include-l. Previzualizează profilul și inspectează răspunsul HTML. iframe-ul este izolat prin sandbox pentru ca markup-ul intenționat nesigur al starterului să nu execute scripturi în client. Valorile fixe cookie și CSRF sunt fixture-uri ale auditului, nu o implementare de login. Pagina nu poate falsifica antetul Origin controlat de browser; folosește atacurile separate pentru origine/CORS.

Clientul complet din `public/` este furnizat identic în ambele versiuni. Păstrează-l când implementezi middleware-ul, coordonatorul sau ciclul joburilor. Jurnalul afișează stările și erorile reale, inclusiv eșecurile intenționate ale starterului. Nu înlocuiește implementarea lipsă a studentului.
