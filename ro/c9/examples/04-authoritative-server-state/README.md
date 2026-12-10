# Exemplu de curs — Datele confirmate de server

## Concept demonstrat

Datele formularului sunt intenție locală; datele resursei preluate sau confirmate reprezintă datele confirmate de server. O cerere în curs este o a treia preocupare distinctă.

## De ce apare exemplul în curs

Un formular React și un API Express real arată diferența dintre editarea textului local și primirea notiței salvate prin HTTP.

## Ce să observați

- Schimbările textului nesalvat nu modifică niciodată notița curentă.
- Pornirea salvării schimbă status în saving.
- Răspunsul confirmat — nu datele trimise — înlocuiește notița.
- Eșecul păstrează atât datele anterioare ale serverului, cât și o ciornă care poate fi retrimisă.

## Rulare/inspectare

```bash
npm install
npm run server
npm run dev
npm run build
```

## Explicație

Componenta folosește valori useState separate pentru note, draft și status. Salvarea trimite PATCH; numai răspunsul reușit înlocuiește notița afișată ca salvată. Porniți API-ul și Vite în terminale separate. Exemplul mic nu tratează complet erorile de rețea sau răspunsurile întârziate.

## Variații

- Schimbați titlul confirmat de server pentru a modela normalizarea.
- Adăugați rezultatul unei reîmprospătări și decideți dacă ar trebui să suprascrie textul nesalvat.

## Validare

Exemplele 01–03 se verifică în browser. Folosiți npm run build pentru verificarea build-ului și urmăriți comportamentul descris în browser. Acest proiect nu are o comandă de teste automate.
