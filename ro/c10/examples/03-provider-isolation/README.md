# Exemplu de curs — Izolarea provider-ului

## Concept demonstrat

Fiecare instanță a unui provider Context trebuie să dețină stare independentă; starea mutabilă a modulului cuplează pe ascuns arborii și testele.

## De ce este acest exemplu în curs

Doi provideri Context reali sunt randați alături, astfel încât proprietatea independentă prin `useState` să fie observabilă direct.

## Ce trebuie observat

- Expedierea către un proprietar îl modifică numai pe acesta.
- Fiecare provider își creează propria stare cu `useState`.
- Consumatorii Context citesc numai valoarea celui mai apropiat provider.

## Executare/inspectare

```bash
npm install
npm run dev
npm run build
```

## Validare

Validat prin build-ul Vite și prin modificarea independentă a celor doi provideri în browser.
