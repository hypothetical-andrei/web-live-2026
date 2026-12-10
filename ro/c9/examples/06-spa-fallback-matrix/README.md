# Exemplu de curs — Matricea fallback-ului SPA

## Concept demonstrat

Un fallback SPA este o politică restrânsă de rutare a serverului, nu „returnează `index.html` pentru orice resursă negăsită”.

## De ce apare exemplul în curs

Un server Express real arată ce cereri primesc documentul aplicației și ce cereri primesc în continuare 404.

## Ce să observați

- Paginile deschise direct prin URL HTML `GET` și `HEAD` sunt eligibile.
- Căile API, căile resurselor asemănătoare fișierelor cu extensie, cererile care modifică date și clienții non-HTML nu sunt eligibile.
- Eligibilitatea este evaluată numai după ce un fișier static real a avut ocazia să se potrivească.

## Rulare/inspectare

```bash
npm install
npm test
npm start
```

## Explicație

Middleware-ul Express tratează căile API și fișierele statice înainte de a decide dacă trimite documentul aplicației pentru navigare HTML. Tratarea resurselor lipsă vine la final. Documentul inclus este o demonstrație statică mică, nu build-ul unei aplicații React.

## Variații

- Eliminați verificarea extensiei și explicați răspunsul rezultat `200 text/html` pentru un script lipsă.
- Adăugați o politică explicită `/downloads/report` dacă există descărcări fără extensie.

## Validare

npm test trimite cereri HTTP reale pentru o pagină deschisă direct, un script lipsă, o rută API necunoscută și o cerere JSON. Verifică documentul primit în primul caz și codul 404 în celelalte.
