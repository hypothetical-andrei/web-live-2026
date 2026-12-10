# Exemplu suplimentar opțional 05b — BrowserRouter și HashRouter

## Concept demonstrat

Același arbore de rute React rulează în BrowserRouter sau HashRouter. Forma URL-ului schimbă calea care ajunge la server când o pagină de detalii este deschisă direct sau reîncărcată.

## Rulare și verificare

```bash
npm ci
npm test
npm start
```

npm test generează ambele pagini de intrare și execută verificările HTTP. npm start servește fișierele generate pe portul 3002, fără fallback SPA. Deschideți http://localhost:3002/browser/ și http://localhost:3002/hash/. Folosiți serverul Express cu build-ul pentru comparație; comportamentul serverului de dezvoltare poate ascunde diferența.

## Ce trebuie să observați

1. Din intrarea BrowserRouter, deschideți notița 42. URL-ul devine /browser/notes/42, iar React afișează detaliile. Reîncărcați: serverul care servește doar fișiere statice întoarce 404 deoarece fișierul nu există.
2. Din intrarea HashRouter, deschideți notița 42. URL-ul devine /hash/#/notes/42. Reîncărcați: detaliile rămân afișate deoarece serverul servește /hash/, iar React citește fragmentul.
3. În DevTools → Network, examinați cererea documentului, nu doar bara de adrese. Jurnalul serverului arată și el calea cerută. Fragmentul de după # nu apare în acea cerere.
4. Opriți serverul, apoi activați fallback-ul pentru BrowserRouter:

```bash
npm run start:fallback
```

Deschiderea directă sau reîncărcarea /browser/notes/42 afișează acum aceeași pagină React de detalii. Scripturile lipsă, cererile JSON și cererile POST primesc în continuare 404. Varianta HashRouter funcționează la fel ca înainte.

## Explicație și limite

src/app.jsx conține linkurile, rutele, parametrii și afișarea căii routerului și a documentului. src/browser.jsx folosește BrowserRouter cu basename /browser deoarece acea intrare este găzduită sub /browser/. src/hash.jsx folosește HashRouter. Prefixul /hash/ identifică directorul HTML, iar #/notes/42 identifică ruta din aplicație.

BrowserRouter folosește istoricul browserului și URL-uri cu ruta în cale. HashRouter păstrează ruta după #, iar browserul nu trimite acea parte în cererile HTTP. Rutarea hash poate fi potrivită pe o găzduire statică unde nu puteți configura rescrierea căilor. Are în continuare nevoie de o pagină de intrare validă și de fișiere JavaScript accesibile; nu repară fișierele lipsă sau erorile API. Rutarea browser permite URL-uri bazate pe cale când găzduirea poate întoarce documentul aplicației pentru acele căi de navigare.

Fallback-ul opțional al serverului este limitat intenționat la căile de navigare browser și cererile HTML, după verificarea fișierelor statice. Exemplul 06 dezvoltă regulile mai generale pentru API, fișiere statice și fallback. Fiecare variantă folosește un singur router; nu puneți BrowserRouter în interiorul HashRouter pentru a schimba modul. MemoryRouter este util în teste fără URL de browser; nu este o altă soluție pentru găzduire.

## Variații

Anticipați ce primește Express pentru /hash/#/notes/42?sort=title_asc și comparați cu /browser/notes/42?sort=title_asc. În varianta hash, și parametrii query ai rutei sunt în fragment. Explicați de ce reîncărcarea paginii de detalii verifică mai mult decât folosirea unui Link în aplicația deja încărcată.

## Validare

La 2026-11-25, instalarea curată offline npm ci, build-ul de producție și două teste HTTP Node au trecut pe Node 24.5.0 în ambele limbi. Testele acoperă ambele intrări, cererile de detalii cu și fără fallback, căile fără fragment primite de server, fișierele lipsă, cererile JSON și POST. Un Chrome real a verificat suplimentar navigarea prin Link și reîncărcarea detaliilor pentru ambele routere, în ambele moduri ale serverului, același conținut rutat și căile cererilor primite de server. Verificările browserului au folosit un script temporar de validare; npm test execută build-ul și verificările HTTP păstrate în proiect.
