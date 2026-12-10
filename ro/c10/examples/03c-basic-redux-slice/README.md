# Slice Redux Toolkit simplu

## Concept demonstrat

Reduceri definiți explicit actualizează un tablou simplu de notificări prin Redux Toolkit. Nu se folosește un adaptor de entități.

## De ce apare în curs

Leagă exemplul cu Context/reducer (03b) de entitățile normalizate (04). Domeniul rămâne același, iar exemplul face vizibile store-ul, abonările și actualizările prin Immer.

## Ce observați

- Marcați o notificare ca citită: rândul ei și numărul derivat al celor necitite se actualizează împreună.
- Adăugați o notificare: handler-ul creează ID-ul și trimite un payload; reducer-ul o adaugă.
- Resetați: reducer-ul returnează date inițiale noi.
- Slice-ul păstrează doar items; numărul notificărilor necitite nu este stocat separat.

## Rulare și inspectare

```bash
npm ci
npm run dev
```

Deschideți adresa afișată de Vite. În alt terminal:

```bash
npm test
npm run build
```

## Explicație

`src/notifications-slice.js` definește initialState și reducerii added, read și reset. Aceste funcții de tranziție sunt scrise de noi. createSlice generează creatorii de acțiuni și asamblează reducer-ul slice-ului; nu deduce regulile domeniului. De exemplu, notificationsSlice.actions.read("n1") creează o acțiune cu tipul notifications/read și payload n1.

Funcțiile added/read modifică draft-uri Immer. Redux Toolkit produce starea următoare imuabilă și păstrează starea anterioară. Sintaxa se folosește în slice; nu permite modificarea stării store-ului din componente. Generarea ID-ului are loc în handler-ul butonului, în afara reducer-elor.

`src/main.jsx` creează store-ul prin configureStore, îl oferă prin Provider, citește items cu useSelector și trimite acțiuni prin useDispatch. Numărul celor necitite este calculat din elementele selectate. Panoul de stare arată tabloul simplu, pentru comparație cu ids/entities din exemplul 04.

## Variații

Urmăriți read("n1") de la acțiunea generată, prin reducer, până la interfața abonată. Comparați căutarea explicită în tablou cu accesul la entitate din exemplul 04. Explicați ce comportament scriem în reducer și ce cod de acțiuni furnizează Toolkit.

## Validare

Ambele limbi trec instalarea din lock file, trei verificări de reducer/store, build-urile Vite și verificările Chrome pentru adăugare/citire/resetare. Testele verifică păstrarea stării anterioare, identitatea elementelor nemodificate, lipsa schimbării pentru ID-uri necunoscute, date noi la resetare și actualizările derivate văzute de abonați. Verificările de stil sunt consemnate în notele de autor ale unității.
