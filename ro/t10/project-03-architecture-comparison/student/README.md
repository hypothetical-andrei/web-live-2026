# Implementează și compară mecanisme de stare

Implementează aceleași preferințe de lectură de două ori: cu `useState` într-un părinte comun și cu `useReducer` din React plus Context. Panourile furnizate au aceleași controale și același conținut. Citește [specificația](../spec.md).

Modifică numai `src/state/useLiftedPreferences.js` și `src/state/preferences-context.jsx`. Componentele furnizate apelează deja exporturile lor. Urmărește apelurile înainte să modifici codul.

## Cum se leagă mecanismele

| Mecanism | Unde se află starea | Cum o folosesc alte componente |
| --- | --- | --- |
| `useState` local | În componenta care apelează Hook-ul | Nota rămâne în `ReadingContent`. |
| `useState` ridicat | Într-un părinte comun, prin Hook-ul său propriu | Părintele transmite preferințe și callback-uri prin props. |
| `useReducer` din React | În componenta care apelează Hook-ul | Dispatch cere o tranziție; descendenții pot primi starea și dispatch prin props sau Context. |
| Reducere Redux (Proiectul 2) | Într-un store Redux creat în afara componentelor | Componentele selectează valori și trimit acțiuni prin React Redux. |

Un reducer calculează starea următoare din starea curentă și o acțiune. Nu face starea globală. Context oferă valori descendenților fără transmiterea lor prin fiecare componentă intermediară; poate transporta stare gestionată prin `useState` sau `useReducer`. Un Hook propriu organizează codul; starea sa aparține în continuare componentei care îl apelează. Apelurile separate ale unui Hook nu partajează automat starea.

## Pornire și verificare

Folosește Node.js LTS. Instalează cu `npm ci`, apoi rulează `npm run dev`. Păstrează serverul în terminalul său și rulează verificările în alt terminal:

```sh
npm run test:baseline
npm run test:objective
npm run test:regression
npm run build
```

În starter, testele de bază și de regresie trec. Nouă teste de obiectiv eșuează deoarece mecanismele preferințelor sunt incomplete. Panourile afișează valorile inițiale, iar notele pot fi editate. În referința completă trec toate cele 12 teste.

## Inspectează rezultatul

Schimbă aspectul și dimensiunea textului, apoi resetează. Verifică dacă bara de instrumente, articolul și rezumatul sunt sincronizate, dacă celălalt panou rămâne neschimbat și dacă nota supraviețuiește resetării. Inspectează diferențele celor două fișiere.

Cere Codex câte un mecanism, inspectează modificările și rulează verificările. Cere-i să explice ce componentă montată deține fiecare valoare și cum ajunge o schimbare la fiecare consumator.

## Compară codul

Urmărește o schimbare de aspect în ambele panouri. Enumeră props transmise de `LiftedPreferences` și `Reader`, apoi citirile Context din `Toolbar`, `Content` și `Summary`. Explică ce variantă este mai simplă pentru acest arbore și ce se schimbă dacă muți rezumatul mai adânc. Compară apoi dispatch din React cu dispatch și selectorii Redux din Proiectul 2: cine deține starea în fiecare caz? Nu trebuie să termini Proiectul 2 pentru a implementa acest proiect.

Montează un al doilea panou Context și verifică independența sa. Explică de ce resetarea preferințelor partajate păstrează nota locală. Nu deduce performanța randării din dimensiunea codului și nu presupune că transmiterea props pe o distanță mai mare cere automat Redux.
