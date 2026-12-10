# Mai multe cereri și strategii pentru erori

## Concept demonstrat

Comparați actualizarea clientului doar la succesul ambelor cereri cu rezultatele parțiale pentru două cereri HTTP GET independente.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm start
```

Deschideți http://localhost:3007. Interfața React generată și API-ul folosesc aceeași origine Express. npm run server pornește același server; npm run dev oferă un proxy de dezvoltare, dar folosiți npm start pentru demonstrarea conexiunii întrerupte. Un proxy poate transforma eșecul conexiunii către API într-un răspuns HTTP 502, clasificat corect ca eroare HTTP primită. Nu porniți alt server pe același port.

## Ce trebuie să observați

Încărcați ok, apoi one-fails cu strategia Ambele cereri trebuie să reușească: profilul și notificările confirmate rămân, împreună cu eroarea ecranului. Selectați Rezultate parțiale și încărcați one-fails: profilul reușește, notificările afișează eroarea, iar starea este partial. both-fail arată erorile pe secțiuni și starea failed. Reîncercați ok pentru ștergerea erorilor. slow permite anularea grupului. Schimbarea strategiei se aplică următoarei încărcări.

## Explicație și limite

Promise.all este respinsă la primul eșec fără să anuleze automat lucrul rămas. Nicio cerere nu scrie separat în store. Promise.allSettled așteaptă ambele rezultate; thunk-ul stabilește partial/failed/succeeded pentru ecran. Acțiunea sa poate fi fulfilled chiar dacă rezultatul construit conține secțiuni eșuate. Atomic înseamnă aici o singură actualizare a clientului, nu o tranzacție pentru scrieri pe server. Strategia cu ambele rezultate necesare păstrează datele confirmate; strategia parțială înlocuiește secțiunile eșuate cu erorile lor. Un AbortSignal comun și requestId împiedică publicarea rezultatelor vechi.

Urmăriți src/api.js → src/store.js → src/app.jsx; server.js oferă scenarii HTTP reproductibile și servește dist. API-ul este injectat, astfel încât promisiunile controlate pot verifica ordinea fără presupuneri despre durată. Interfața păstrează vizibile cheile scenariilor pentru corelarea cererilor cu acțiunile store-ului.

## Variații

Anticipați starea înainte de rularea unui scenariu. Explicați ce strat clasifică erorile, ce strat schimbă datele afișate și ce strat afișează mesajele. Descrieți apoi ce se schimbă dacă cererea scrie date, în loc să le citească.

## Validare

La 2026-11-26, instalările curate offline, verificările Node HTTP/store, ESLint pentru cod/JSX/hook-uri, Prettier și build-urile de producție trec pe Node 24.5.0 în ambele limbi. Verificările Node execută fetch real către servere Express temporare și verifică ordinea controlată a rezultatelor vechi. Un Chrome real verifică și interfața afișată, succesul, strategiile de eroare relevante, anularea și revenirea după eșec, folosind serverul cu build-ul. Verificările browserului folosesc un script temporar de validare; npm test execută verificările Node păstrate în proiect. Cele cinci exemple inițiale nu au fost modificate prin această adăugare.
