# Centrul de notificări Redux Toolkit

## Sarcina ta

Implementează slice-ul de notificări în Redux Toolkit. Păstrează notificările partajate după ID și gestionează încărcarea asincronă fără ca o cerere veche să suprascrie una nouă.

Modifică doar `src/store/notifications-slice.js`. Citește [specificația](../spec.md) pentru cerințele exacte.

## Pornire și examinare

Dacă o comandă pornește un server de dezvoltare, lasă-l să ruleze și folosește alt terminal pentru teste. Oprește serverul cu Ctrl+C când termini.

Acest proiect centralizează numai notificările normalizate între rute și ciclul lor de viață asincron. Identitatea rutei și filtrarea listei rămân în afara Redux.

```sh
npm install
npm test
npm run build
npm run dev
```

## Verificări înainte și după modificări

Varianta `student/` este intenționat incompletă. Unele verificări eșuează până implementezi sarcina; consultă specificația pentru starea inițială așteptată. În varianta completă, verificările cerute trebuie să treacă. Rulează testele în alt terminal cât timp serverul de dezvoltare rulează.

Începe cu `npm run test:baseline` pentru a verifica infrastructura furnizată. `npm run test:objective` verifică implementarea ta; eșecurile inițiale sunt așteptate. După implementare, rulează `npm test` și verificările în browser/de build/de integrare cerute în specificație.
