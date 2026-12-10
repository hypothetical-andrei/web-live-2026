# Exemplu de curs — Protecția celei mai recente cereri

## Concept demonstrat

Starea asincronă centralizată publică îndeplinirea/respingerea numai când ID-ul cererii acțiunii este încă actual.

## De ce este acest exemplu în curs

Un thunk asincron Redux Toolkit real furnizează ID-urile cererilor; aplicația permite unei cereri lente să se încheie după o cerere rapidă mai nouă.

## Ce trebuie observat

- Fiecare acțiune în așteptare înregistrează proprietatea.
- O îndeplinire veche este ignorată după începerea unei operații mai noi.
- Îndeplinirea actuală publică entitățile autoritative.

## Executare/inspectare

```bash
npm install
npm run dev
npm run build
```

## Validare

Validat prin build-ul Vite și prin declanșarea succesivă a cererilor lentă și rapidă în browser.
