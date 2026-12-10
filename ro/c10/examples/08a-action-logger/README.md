# Exemplul 08a — un middleware Redux simplu pentru afișarea acțiunilor

## Concept demonstrat

Un contor demonstrează middleware-ul ca extensie a dispatch-ului. logger-middleware.js afișează fiecare acțiune și o transmite mai departe; reducer-ul schimbă în continuare contorul.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm run dev
```

Deschideți adresa Vite afișată și consola browserului.

## Ce trebuie să observați

Incrementați schimbă contorul și afișează counter/incremented. Resetați schimbă contorul și afișează counter/reset. Obiectele afișate sunt acțiuni Redux obișnuite; afișarea nu schimbă singură starea. Demonstrația nu folosește un API sau un ciclu asincron.

## Explicație

Urmăriți src/logger-middleware.js → src/store.js → src/app.jsx. Store-ul folosește getDefaultMiddleware().concat(createActionLogger()), păstrând middleware-urile implicite și adăugând logger-ul. next(action) transmite acțiunea prin lanț spre reducer, iar returnarea rezultatului păstrează comportamentul dispatch. Funcția log opțională permite testelor să captureze acțiunile în loc să le afișeze în consolă.

Logger-ul este după middleware-ul thunk implicit, deci vede acțiuni obișnuite trimise prin dispatch, nu funcții thunk. Afișarea întregii acțiuni este intenționată pentru învățare; alegerea câmpurilor potrivite pentru jurnal într-o aplicație reală este o regulă separată. Exemplul 08b adaugă raportarea generică a erorilor asincrone într-o demonstrație separată.

## Validare

La 2026-12-01, instalarea curată din cache, două teste Node pentru fiecare limbă, ambele build-uri, ESLint și Prettier trec pe Node 24.5.0. Testele verifică starea, ordinea afișării, identitatea acțiunilor, rezultatele dispatch și păstrarea comportamentului thunk implicit. Verificările Chrome acoperă contorul și afișarea efectivă în consolă în ambele limbi. Browserul a fost verificat printr-un script temporar; npm test execută testele păstrate în proiect.
