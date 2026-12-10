# Exemplu de curs — Urma evenimentelor unui reducer

## Concept demonstrat

Un reducer transformă evenimentele denumite și starea anterioară într-o stare următoare deterministă.

## De ce este acest exemplu în curs

Aplicația Vite expediază evenimente de domeniu prin `useReducer` și afișează imediat starea rezultată.

## Ce trebuie observat

- Evenimentele descriu ce s-a întâmplat, nu atribuirea care trebuie executată.
- Câmpurile neafectate supraviețuiesc înlocuirii imuabile.
- Numele de evenimente necunoscute eșuează vizibil, în loc să ascundă greșeli generate.

## Executare/inspectare

```bash
npm install
npm run dev
npm run build
```

## Explicație

Reducer-ele îmbunătățesc inspectabilitatea când mai multe tranziții afectează un domeniu comun. Ele adaugă indirectare când o singură comutare locală ar fi fost mai clară.

## Variații

- Adăugați `saved/cleared` și formulați invariantul său înainte de implementare.

## Validare

Validat prin build-ul Vite și prin expedierea evenimentelor în browser.
