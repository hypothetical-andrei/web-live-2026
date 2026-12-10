# Exemplu de curs — Politica de navigare a formularului

## Concept demonstrat

Păstrați textul nesalvat și starea salvării în componentă. Schimbați ruta numai după reușită. Exemplul simulează salvarea printr-o întârziere și ID-ul fix 42; nu apelează un API.

## De ce apare exemplul în curs

Formularul React Router arată validarea, păstrarea datelor invalide pentru corectare, dezactivarea butonului în timpul salvării simulate și înlocuirea intrării formularului din istoric după reușită.

## Ce să observați

- Trimiterea schimbă numai starea activității în curs.
- Eșecul păstrează textul nesalvat și nu navighează.
- Confirmarea folosește identitatea/titlul returnat și înlocuiește intrarea formularului din istoric.

## Rulare/inspectare

```bash
npm install
npm run dev
npm run build
```

## Validare

Exemplele 01–03 se verifică în browser. Folosiți npm run build pentru verificarea build-ului și urmăriți comportamentul descris în browser. Acest proiect nu are o comandă de teste automate.
