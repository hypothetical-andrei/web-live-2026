# Roluri și permisiuni

## Concept demonstrat

Rolurile grupează permisiuni; compunerea combină drepturile acordate explicit.

## De ce apare în curs

Face vizibilă decizia API-ului și sursa datelor în care are încredere.

## Ce observați

Autentificați-vă ca Ada: funcția de administrare este ascunsă, dar butonul pentru apelul direct rămâne disponibil și arată răspunsul 403. Mira poate administra pisici; Alex poate consulta și jurnalul.

## Rulare și inspectare

```bash
npm ci
npm start
npm test
```

`npm start` păstrează serverul pornit; rulați `npm test` în alt terminal.

Deschideți http://127.0.0.1:3000. Interfața folosește fetch real și păstrează tokenul doar în memoria paginii.

## Explicație

Fișierele separă responsabilitățile: `auth.mjs` păstrează starea comună a conturilor și tokenurilor; `authentication.mjs` exportă middleware-ul de autentificare; `access-control.mjs` gestionează permisiunile. `api-router.mjs` declară funcțiile protejate, iar `auth-router.mjs` oferă autentificarea publică prin `POST /auth/tokens` și revocarea autentificată prin `DELETE /auth/tokens/current`. Routerul API începe cu `router.use(authenticate)`, astfel încât fiecare rută API necesită o identitate. O verificare de rol pentru întregul router, dacă este necesară, urmează autentificării; permisiunile pentru endpoint-uri rămân în definițiile rutelor. SPA-ul folosește adresele separate de autentificare și revocare.

access-control.mjs extinde cat-admin → member și reunește permisiunile din rolurile cat-admin + auditor ale lui Alex. /api/capabilities stabilește ce funcții apar în interfață; aceeași hartă de pe server protejează rutele. Numele unui rol nu acordă drepturi suplimentare. Exemplul selectează o funcție; exemplul 03 verifică o anumită resursă.

Conturile locale sunt `ada`, `mira`, `alex`; parola publică pentru demonstrație este `violet meadow quiet river`. Stocarea în memorie și lipsa limitării încercărilor sunt simplificări pentru rularea locală. Nu expuneți acest server pe internet.

## Variații

Comparați o cerere permisă cu una refuzată. Identificați verificarea de pe server care decide rezultatul.

## Validare

npm test verifică deciziile descrise folosind cereri HTTP reale; exemplul 05 verifică și TLS cu un certificat temporar. Testele au fost rulate pentru ambele limbi. Pașii din browser sunt consemnați în [raportul de validare](../../../validation.md).
