# Componente rutate imbricate

## Concept demonstrat

Compuneți părinți comuni și copii rutați prin Route imbricate, rute index și Outlet.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm run dev
```

## Ce trebuie să observați

Vizitați /notes, /notes/42 și /notes/42/history. Ambii părinți conțin istoricul; prezentarea și istoricul sunt copii alternativi. Reîncărcați direct URL-ul imbricat.

## Explicație și limite

Fiecare părinte cu copii rutați afișează un Outlet. Componentele obișnuite pot apărea lângă acesta; fiecare Outlet afișează un singur copil selectat. Refacerea rutelor după reîncărcare nu păstrează automat valorile useState.

## Validare

Instalările curate, verificările automate și build-urile de producție au trecut pe Node 24.5.0. Testele creează instanțe MemoryRouter noi pentru a verifica ierarhia rutelor și refacerea stării din URL; verificările listei acoperă validarea, ordonarea, limitele paginii și resetarea ei. Reîncărcarea în browser și Back/Forward se verifică manual, conform pașilor de mai sus.
