# Acces la propria resursă

## Concept demonstrat

Permisiunea pentru o funcție este necesară, dar nu dovedește cui îi aparține resursa.

## De ce apare în curs

Face vizibilă decizia API-ului și sursa datelor în care are încredere.

## Ce observați

Mira poate redenumi c1, dar primește 403 pentru c2. Alex are aceeași permisiune de administrare și deține c2. Ada nu poate redenumi nicio pisică. Operația refuzată nu modifică resursa.

## Rulare și inspectare

```bash
npm ci
npm start
npm test
```

`npm start` păstrează serverul pornit; rulați `npm test` în alt terminal.

Deschideți http://127.0.0.1:3000. Interfața folosește fetch real și păstrează tokenul doar în memoria paginii.

## Explicație

Structura continuă exemplul 02: `auth.mjs` păstrează starea comună, `authentication.mjs` verifică tokenurile, `auth-router.mjs` tratează autentificarea și revocarea pe `/auth`, iar `api-router.mjs` definește rutele care aplică autentificarea prin `router.use(authenticate)` la început, înainte de orice handler. Autentificarea este `POST /auth/tokens`; revocarea este `DELETE /auth/tokens/current`. `resource-access.mjs` încarcă separat pisica de încredere în `req.cat` și verifică proprietarul înainte ca handler-ul să modifice numele.

Ruta PATCH autentifică utilizatorul, verifică cats:edit:own, încarcă pisica, compară ownerId din înregistrare, validează numele și modifică doar numele. Ignoră ownerId și rolul trimise în corpul cererii. Ambii utilizatori sunt administratori de pisici; niciunul nu primește acces global. Lista publică este o regulă aleasă pentru acest domeniu, nu un model pentru date private.

Conturile locale sunt `ada`, `mira`, `alex`; parola publică pentru demonstrație este `violet meadow quiet river`. Stocarea în memorie și lipsa limitării încercărilor sunt simplificări pentru rularea locală. Nu expuneți acest server pe internet.

## Variații

Comparați o cerere permisă cu una refuzată. Identificați verificarea de pe server care decide rezultatul.

## Validare

npm test verifică deciziile descrise folosind cereri HTTP reale; exemplul 05 verifică și TLS cu un certificat temporar. Testele au fost rulate pentru ambele limbi. Pașii din browser sunt consemnați în [raportul de validare](../../../validation.md).
