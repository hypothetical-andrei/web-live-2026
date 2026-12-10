# Lista refăcută din URL

## Concept demonstrat

Refaceți pagina, sortarea și filtrul din URL, fără să depindeți de memoria componentei.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm run dev
```

## Ce trebuie să observați

Deschideți /notes?filter=active&sort=title_desc&page=2. Așteptați HTTP, apoi Forms, pe pagina 2 din 2. Reîncărcați, copiați adresa într-o filă nouă, schimbați controalele, folosiți Back/Forward și deschideți o notiță, apoi reveniți. URL-ul și controalele rămân în acord. Valorile invalide folosesc valori implicite; o pagină prea mare afișează ultima pagină validă fără rescrierea URL-ului.

## Explicație și limite

Schimbarea filtrului și sortării resetează pagina la 1 și păstrează ceilalți parametri. Linkurile spre detalii și înapoi transmit explicit parametrii query. Datele sunt fixe și prelucrate local; un API cu paginare ar primi aceste opțiuni. URL-ul reface opțiunile, nu un instantaneu al datelor. Nu este necesar localStorage.

## Validare

Instalările curate, verificările automate și build-urile de producție au trecut pe Node 24.5.0. Testele creează instanțe MemoryRouter noi pentru a verifica ierarhia rutelor și refacerea stării din URL; verificările listei acoperă validarea, ordonarea, limitele paginii și resetarea ei. Reîncărcarea în browser și Back/Forward se verifică manual, conform pașilor de mai sus.
