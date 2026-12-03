# Starea comună a atelierului

## Sarcina ta

Partajează selecția atelierelor prin Context și reducer-ul furnizate. Păstrează datele formularelor local, calculează valorile derivate din starea existentă și păstrează independența provider-elor separate.

Modifică doar `src/state/workshop-state.jsx`. Citește [specificația](../spec.md) pentru cerințele exacte.

## Pornire și examinare

Dacă o comandă pornește un server de dezvoltare, lasă-l să ruleze și folosește alt terminal pentru teste. Oprește serverul cu Ctrl+C când termini.

Acest proiect compară transmiterea păstrată prin proprietăți cu o limită Context + reducer care deține numai pista și ID-urile sesiunilor salvate. Căutarea și afișarea rămân locale.

```sh
npm install
npm test
npm run build
npm run dev
```

## Verificări înainte și după modificări

Varianta `student/` este intenționat incompletă. Unele verificări eșuează până implementezi sarcina; consultă specificația pentru starea inițială așteptată. În varianta completă, verificările cerute trebuie să treacă. Rulează testele în alt terminal cât timp serverul de dezvoltare rulează.

Începe cu `npm run test:baseline` pentru a verifica infrastructura furnizată. `npm run test:objective` verifică implementarea ta; eșecurile inițiale sunt așteptate. După implementare, rulează `npm test` și verificările în browser/de build/de integrare cerute în specificație.
