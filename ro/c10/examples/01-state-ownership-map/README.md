# Exemplu de curs — Harta proprietății stării

## Concept demonstrat

Amplasarea stării urmează realitatea proprietății, nu o bibliotecă preferată.

## De ce este acest exemplu în curs

Tabelul cu patru rânduri verifică dacă o valoare este derivată, are autoritatea în altă parte, este de lungă durată sau este consumată de mai multe ramuri înainte de alegerea proprietarului.

## Ce trebuie observat

- O ciornă locală rămâne locală chiar și într-o aplicație mare.
- Un număr vizibil este calculat, nu sincronizat ca stare suplimentară.
- Mai mulți consumatori apropiați justifică un proprietar comun, nu automat Redux.
- Autoritatea serverului rămâne distinctă de locul unde este expus cache-ul clientului.

## Executare/inspectare

```bash
npm install
npm run dev
npm run build
```

## Explicație

Aplicația Vite folosește `useState` pentru filtrul partajat, îl transmite componentelor consumatoare și derivă lista și numărul vizibil la randare. Exemplul face proprietatea observabilă într-un arbore React real.

## Variații

- Modificați ciorna căutării pentru a supraviețui navigării și decideți dacă starea din URL este mai potrivită.

## Validare

Validat prin build-ul Vite și prin interacțiunea cu filtrul în browser.
