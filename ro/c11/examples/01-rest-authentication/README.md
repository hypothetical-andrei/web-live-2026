# Autentificare într-un API REST

## Concept demonstrat

Middleware-ul de autentificare stabilește identitatea dintr-un token Bearer valid.

## De ce apare în curs

Face vizibilă decizia API-ului și sursa datelor în care are încredere.

## Ce observați

Autentificați-vă ca Mira, apelați /api/me, revocați tokenul și apelați din nou. O cerere validă primește 200; lipsa tokenului, un token fals, expirat sau revocat duc la 401. Tokenurile expiră după un minut.

## Rulare și inspectare

```bash
npm ci
npm start
npm test
```

`npm start` păstrează serverul pornit; rulați `npm test` în alt terminal.

Deschideți http://127.0.0.1:3000. Interfața folosește fetch real și păstrează tokenul doar în memoria paginii.

## Explicație

auth.mjs verifică un hash real al parolei, emite un token aleatoriu și păstrează doar hash-ul său SHA-256. Fiecare cerere protejată folosește identitatea și rolurile curente de pe server. Parolele folosesc scrypt; tokenurile aleatorii cu suficientă entropie folosesc SHA-256. Riscurile sunt diferite.

Conturile locale sunt `ada`, `mira`, `alex`; parola publică pentru demonstrație este `violet meadow quiet river`. Stocarea în memorie și lipsa limitării încercărilor sunt simplificări pentru rularea locală. Nu expuneți acest server pe internet.

## Variații

Comparați o cerere permisă cu una refuzată. Identificați verificarea de pe server care decide rezultatul.

## Validare

npm test verifică deciziile descrise folosind cereri HTTP reale; exemplul 05 verifică și TLS cu un certificat temporar. Testele au fost rulate pentru ambele limbi. Pașii din browser sunt consemnați în [raportul de validare](../../../validation.md).
