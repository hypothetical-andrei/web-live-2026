# Exemplu suplimentar opțional 02b — localStorage și un hook propriu

## Concept demonstrat

Folosiți un hook mic useLocalStorage pentru a inițializa starea React din JSON-ul salvat și pentru a păstra modificările printr-un efect. Opțiunile listei și modul compact folosesc același hook, cu chei diferite și stări independente.

## De ce apare exemplul în curs

Exemplul 02 reface din URL opțiuni care pot fi partajate. Acest exemplu suplimentar reține preferințele chiar dacă redeschideți adresa fără parametri în același browser. Arată și cum extrageți comportamentul într-un hook, fără să mutați în el afișarea interfeței. Este a șaptea demonstrație fizică, o comparație opțională cerută explicit, alături de șase exemple de bază.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm run dev -- --port 5173 --strictPort
```

Păstrați aceeași origine la redeschidere. Opriți întâi un server care folosește deja portul 5173; strictPort împiedică Vite să schimbe automat portul și, astfel, zona de stocare.

## Ce trebuie să observați

1. Alegeți Active, Titlu descrescător, pagina 2 și Listă compactă. Trebuie să apară HTTP și Forms.
2. Reîncărcați. Închideți complet browserul, redeschideți-l și vizitați aceeași adresă cu același profil. Dacă stocarea este păstrată, controalele și rezultatele reapar.
3. Examinați DevTools → Application → Local Storage: lecture09:list:v1 păstrează un obiect JSON; lecture09:compact:v1 păstrează o valoare booleană JSON.
4. Schimbați filtrul sau sortarea: pagina revine la 1. Reveniți la opțiunile implicite ale listei: modul compact rămâne neschimbat.
5. Înlocuiți valoarea stocată a listei cu JSON corupt sau cu un obiect având un filtru invalid, apoi reîncărcați. Se folosesc valorile implicite, iar efectul le salvează.
6. Dacă accesul sau scrierea sunt blocate, un mesaj explică faptul că modificările se păstrează doar în memorie; controalele continuă să funcționeze.

## Explicație și limite

Urmăriți storage.js (citire JSON, validare și scriere cu tratarea erorilor), useLocalStorage.js (inițializare, stare React și efect), apoi app.jsx (două apeluri independente și actualizări bazate pe valoarea anterioară). Păstrați cheia fixă pe durata montării. Sunt validate doar valorile citite la pornire; funcțiile de actualizare din componentă trebuie să păstreze valori valide. Efectul scrie și valoarea inițială sau implicită. Revenirea la opțiunile implicite le salvează; nu șterge cheia. Funcția refolosită de selectare a listei limitează pagina afișată fără să rescrie un număr stocat prea mare.

Acest exemplu nu preia preferințe din URL. Un URL partajat nu transmite datele localStorage. Dacă veți combina mecanismele, dați prioritate opțiunilor explicite din URL, apoi preferințelor salvate, apoi valorilor implicite. Hook-ul mic rulează în browser, fără suport pentru randare pe server și hidratare sau urmărirea schimbărilor între file ori apeluri. Stocarea este sincronă, separată după protocol/gazdă/port și poate fi ștearsă sau indisponibilă. sessionStorage păstrează datele pe durata sesiunii paginii; localStorage le păstrează de obicei între sesiuni de browser. Nu stocați date de autentificare și nu tratați preferințele drept copie de siguranță a înregistrărilor de pe server.

## Variații

Adăugați o preferință salvată pentru numărul de rânduri pe pagină și resetați pagina când se schimbă. Validați în continuare formatul salvat. Explicați de ce schimbarea structurii poate necesita o versiune nouă a cheii. Explicați de ce două apeluri ale hook-ului nu creează o singură stare comună.

## Validare

La 2026-11-24, instalarea curată offline npm ci, trei verificări Node și build-ul Vite au trecut pe Node 24.5.0 în ambele limbi. Verificările Node acoperă rezultatele refăcute, cheile independente, datele lipsă/corupte/vechi, accesul blocat și scrierile eșuate. Verificările într-un Chrome real fără interfață grafică au folosit hook-ul afișat: schimbarea controalelor, reîncărcarea, închiderea completă și repornirea cu același profil temporar, valorile independente, resetarea, datele corupte și stocarea blocată. Verificarea browserului a folosit un script temporar de validare; npm test execută verificările Node păstrate în proiect. Pașii interactivi de mai sus pot fi urmați fără acel script.
