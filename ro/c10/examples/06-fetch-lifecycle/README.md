# Ciclul de viață al unui fetch real

## Concept demonstrat

Urmăriți o citire HTTP reală prin adaptor injectat, createAsyncThunk, verificarea ID-ului cererii și o interfață React. Separați erorile HTTP, de protocol, de transport și anularea.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm start
```

Deschideți http://localhost:3006. Interfața React generată și API-ul folosesc aceeași origine Express. npm run server pornește același server; npm run dev oferă un proxy de dezvoltare, dar folosiți npm start pentru demonstrarea conexiunii întrerupte. Un proxy poate transforma eșecul conexiunii către API într-un răspuns HTTP 502, clasificat corect ca eroare HTTP primită. Nu porniți alt server pe același port.

## Ce trebuie să observați

Folosiți ok pentru încărcarea unei notițe confirmate. app-error întoarce 422/filter_not_allowed, server-error întoarce 503/service_busy, invalid-json întoarce conținut nevalid, iar transport închide intenționat conexiunea fără răspuns. slow permite anularea înainte de finalizare. Datele confirmate anterior rămân după eșec.

## Explicație și limite

Adaptorul verifică response.ok, citește răspunsul și produce erori clasificate. Thunk-ul folosește rejectWithValue pentru obiecte serializabile. Reducer-ele verifică requestId atât la succes, cât și la eroare, păstrează datele confirmate și tratează abort drept anulare. dispatch(thunk) se rezolvă cu o acțiune; folosiți unwrap() când apelantul are nevoie de o promisiune care este respinsă. API-ul citește date fixe; nu este un exercițiu de persistență.

Urmăriți src/api.js → src/store.js → src/app.jsx; server.js oferă scenarii HTTP reproductibile și servește dist. API-ul este injectat, astfel încât promisiunile controlate pot verifica ordinea fără presupuneri despre durată. Interfața păstrează vizibile cheile scenariilor pentru corelarea cererilor cu acțiunile store-ului.

## Variații

Anticipați starea înainte de rularea unui scenariu. Explicați ce strat clasifică erorile, ce strat schimbă datele afișate și ce strat afișează mesajele. Descrieți apoi ce se schimbă dacă cererea scrie date, în loc să le citească.

## Validare

La 2026-11-26, instalările curate offline, verificările Node HTTP/store, ESLint pentru cod/JSX/hook-uri, Prettier și build-urile de producție trec pe Node 24.5.0 în ambele limbi. Verificările Node execută fetch real către servere Express temporare și verifică ordinea controlată a rezultatelor vechi. Un Chrome real verifică și interfața afișată, succesul, strategiile de eroare relevante, anularea și revenirea după eșec, folosind serverul cu build-ul. Verificările browserului folosesc un script temporar de validare; npm test execută verificările Node păstrate în proiect. Cele cinci exemple inițiale nu au fost modificate prin această adăugare.
