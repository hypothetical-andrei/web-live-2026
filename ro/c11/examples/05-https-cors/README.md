# HTTPS și CORS

## Concept demonstrat

TLS protejează traficul; CORS controlează citirea răspunsurilor de către codul din alte origini.

## De ce apare în curs

Face vizibilă decizia API-ului și sursa datelor în care are încredere.

## Ce observați

Deschideți http://127.0.0.1:4000 și autentificați-vă. Urmăriți în DevTools cererea OPTIONS, apoi POST sau GET autentificat. O origine nepermisă nu primește drept de citire. O cerere fără Origin are în continuare nevoie de token.

## Rulare și inspectare

```bash
npm ci
npm start
npm test
```

`npm start` păstrează serverul pornit; rulați `npm test` în alt terminal.

Deschideți http://127.0.0.1:4000. Interfața folosește fetch real și păstrează tokenul doar în memoria paginii.

## Explicație

Structura continuă exemplul 02: `auth.mjs` păstrează starea comună, `authentication.mjs` verifică tokenurile, `auth-router.mjs` tratează autentificarea și revocarea pe `/auth`, iar `api-router.mjs` definește rutele care aplică autentificarea prin `router.use(authenticate)` la început, înainte de orice handler. Autentificarea este `POST /auth/tokens`; revocarea este `DELETE /auth/tokens/current`. `cors.mjs` exportă middleware-ul pentru origine și verificarea prealabilă. Acesta rulează înaintea ambelor routere și a autentificării, astfel încât verificarea prealabilă a browserului nu necesită credențiale.

server.mjs pornește SPA-ul pe portul 4000 și API-ul REST pe portul 3000. Authorization și JSON determină verificarea prealabilă în browser. Originea exactă, metodele și antetele sunt permise explicit; nu sunt necesare cookie-uri sau credentials: include. CORS nu controlează accesul tuturor clienților la API. Modul TLS servește ambele origini prin HTTPS.

Conturile locale sunt `ada`, `mira`, `alex`; parola publică pentru demonstrație este `violet meadow quiet river`. Stocarea în memorie și lipsa limitării încercărilor sunt simplificări pentru rularea locală. Nu expuneți acest server pe internet.

Testul TLS și comanda de generare a certificatului necesită `openssl` în PATH. Folosiți Node.js 24 LTS.

### HTTPS local

Generați un certificat temporar și porniți ambele servere cu el:

```bash
npm run certs
TLS_KEY=.local-tls/key.pem TLS_CERT=.local-tls/cert.pem npm start
curl --cacert .local-tls/cert.pem -i https://127.0.0.1:3000/api/me
```

`generate-certs.mjs` creează `.local-tls/key.pem` (cheie privată RSA-2048) și `.local-tls/cert.pem` (certificat autosemnat valabil o zi, cu SAN pentru `127.0.0.1` și `localhost`). Fiecare rulare înlocuiește perechea locală; regenerați după expirare și reporniți ambele servere. Fișierele generate sunt ignorate de Git. Nu este inclus un certificat în depozit. Fără `TLS_KEY` și `TLS_CERT`, serverele folosesc HTTP.

curl verifică certificatul explicit și primește 401. Pentru browser, folosiți un profil separat care are încredere în acest certificat local și deschideți https://127.0.0.1:4000. Nu dezactivați verificarea certificatelor. Într-un mediu public folosiți un certificat emis de o autoritate de încredere și reînnoire automată; demonstrația nu configurează acest proces.

## Variații

Comparați o cerere permisă cu una refuzată. Identificați verificarea de pe server care decide rezultatul.

## Validare

npm test verifică deciziile descrise folosind cereri HTTP reale; exemplul 05 verifică și TLS cu un certificat temporar. Testele au fost rulate pentru ambele limbi. Pașii din browser sunt consemnați în [raportul de validare](../../../validation.md).
