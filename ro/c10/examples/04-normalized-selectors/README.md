# Exemplu de curs — Stare normalizată și selectori

## Concept demonstrat

Stocarea normalizată a entităților păstrează identitatea; selectorii derivă vizualizări ordonate și numere fără a le duplica în stare.

## De ce este acest exemplu în curs

Aplicația Vite folosește un store Redux Toolkit real, un adaptor de entități, selectori generați, provider-ul React Redux și o interfață abonată.

## Ce trebuie observat

- `entities` păstrează înregistrările după ID; `ids` urmează ordinea menținută de `sortComparer`.
- Ordinea și numărul elementelor necitite sunt vizualizări recalculabile.
- Actualizarea unei entități nu trebuie să reconstruiască manual mai multe liste/numere duplicate.

## Executare/inspectare

```bash
npm install
npm run dev
npm run build
```

## Explicație

Normalizarea este utilă când entitățile stabile sunt adresate din mai multe vizualizări. O listă mică, folosită o singură dată, poate fi mai clară ca tablou; arhitectura trebuie să corespundă problemei de coordonare.

## Variații

- Înlocuiți o entitate după ID și confirmați că ambii selectori reflectă schimbarea.

## Validare

Validat prin build-ul Vite și prin actualizarea entităților din interfața abonată.
