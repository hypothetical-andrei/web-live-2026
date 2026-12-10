# Adaptor HTTP folosit de o interfață React

## Concept demonstrat

Componenta React apelează api.list() și api.get(id). Adaptorul construiește URL-urile, codifică ID-urile, citește JSON-ul, extrage datele și transformă răspunsurile HTTP nereușite în erori. Interfața gestionează notițele, încărcarea și mesajele pentru utilizator.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
```

Porniți API-ul Express într-un terminal:

```bash
npm run server
```

Porniți Vite în alt terminal și deschideți adresa afișată:

```bash
npm run dev
```

Vite transmite cererile /api către API-ul de pe portul 3001. npm start rămâne o comandă care pornește doar API-ul; Vite servește interfața. Opriți întâi alte exemple care folosesc portul 3001.

## Ce trebuie să observați

- Lista este încărcată prin api.list(); deschiderea unei notițe apelează api.get(note.id).
- ID-ul a/b ajunge corect la API deoarece codificarea este făcută în adaptor.
- Deschideți o notiță inexistentă afișează un mesaj clar după ce adaptorul respinge răspunsul 404 real. Deschideți din nou notița validă pentru a reveni la un rezultat reușit.
- Reîncărcați lista repetă cererea listei. O listă goală este afișată separat de încărcare și erori.
- Schimbarea rapidă a selecției nu permite unui răspuns vechi să înlocuiască selecția curentă. Efectele anulează cererile vechi și verifică un indicator active.

## Explicație și limite

Urmăriți src/app.jsx → adapter.js → server.js, apoi răspunsul înapoi spre componentă. Componenta nu conține URL-uri de API, nu apelează fetch și nu extrage câmpuri din structura răspunsului HTTP. Recunoaște codul de eroare note_not_found al adaptorului pentru a alege mesajul. App acceptă un prop api, astfel încât comportamentul interfeței poate fi verificat separat cu un adaptor de test. Instanța implicită a adaptorului este definită în afara componentei, pentru ca efectele să nu repornească la fiecare randare.

Lista și notița selectată au stări de încărcare separate. Golirea datelor la pornirea fiecărei cereri face încărcarea explicită în acest exemplu mic. API-ul cu o singură notiță fixă demonstrează adaptorul; nu este o aplicație CRUD sau o stocare persistentă. Proxy-ul Vite este pentru dezvoltare, nu pentru găzduirea în producție.

## Validare

La 2026-11-25, instalarea curată offline, testul existent al adaptorului prin HTTP real și build-ul Vite au trecut pe Node 24.5.0 în ambele limbi. Verificările ESLint pentru cod/JSX/hook-uri și Prettier trec. Un Chrome real a verificat lista, detaliile și eroarea pentru notița inexistentă folosind API-ul real. Răspunsuri fetch controlate în browser au verificat încărcarea, lista goală, eroarea de rețea cu reîncercare și un răspuns vechi sosit după schimbarea selecției. Verificările browserului au folosit un script temporar de validare; npm test execută testul de integrare al adaptorului păstrat în proiect.
