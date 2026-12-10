# Specificația exercițiului — Autentificare cu token Bearer

## Obiectiv

Autentifică fiecare cerere printr-un token Bearer păstrat sub formă de hash în SQLite. Implementează middleware-ul Express de autentificare.

## Ce primești

Ai un API Express, utilizatori și tokenuri opace stocate prin Sequelize + SQLite, verificarea parolelor, login (`POST /api/tokens`), revocare (`DELETE /api/tokens/current`), utilizatorul curent (`GET /api/me`) și teste. Proiectul 2 furnizează și autentificarea, rutele rapoartelor și asocierea rolurilor cu permisiunile. Fiecare proiect rulează independent.

Nu folosim cookie-uri pentru autentificare; înregistrările tokenurilor păstrează starea autentificării pe server. Fiecare cerere protejată transmite propriul token. Valabilitatea tokenului este păstrată în baza de date; autentificarea fiecărei cereri este independentă. Tokenul aleator brut este returnat numai la emitere; SQLite păstrează hash-ul SHA-256, ID-ul utilizatorului, expirarea și momentul revocării. Nu folosim JWT.

## Ce implementezi

Modifică numai `student/src/authentication.js`. Exportă `createAuthentication({ repository, now })`, care returnează middleware Express asincron. Funcția injectată `now` returnează un Date.

## Comportament cerut

- Citește numai `Authorization: Bearer <token>`. Schema Bearer nu distinge majusculele; un singur spațiu separă schema de tokenul base64url de 43 de caractere. Respinge antetele absente, incorecte sau cu altă schemă. Nu accepta credențiale din cookie, query sau corp.
- Folosește `repository.findToken(rawToken)`, care calculează hash-ul înaintea interogării SQLite. Respinge tokenurile absente, revocate sau expirate, inclusiv când expirarea este exact `now()`.
- Încarcă utilizatorul cu `repository.findUserById(token.userId)` la fiecare cerere. Respinge utilizatorii absenți sau dezactivați. Folosește rolul curent din baza de date.
- Atașează proiecția publică înghețată `{ id, email, displayName, role }` ca `request.principal` și ID-ul tokenului stocat ca `request.authenticatedTokenId`. Apelează `next()` exact o dată. Nu expune parole, hash-uri sau tokenuri în principal.
- Refuzurile returnează `401 authentication_required` și `WWW-Authenticate: Bearer`, fără a apela handlerul protejat. Erorile neașteptate din repository ajung la `next(error)` și la tratarea centralizată fără detalii interne.
- O cerere nu moștenește autentificarea alteia. Repetă verificările tokenului și utilizatorului. Revocarea, dezactivarea și schimbarea rolului se aplică la cererea următoare. Ignoră identitatea și rolul declarate în corp.

## Infrastructura furnizată

Login verifică parola și emite un token aleator nou de 32 de octeți, valabil o oră. Returnează `{ data: { token, tokenType: "Bearer", expiresAt } }` cu `Cache-Control: no-store`. Credențialele invalide primesc același răspuns `401 invalid_credentials`. Logout revocă numai tokenul prezentat și returnează `204`; următoarea cerere cu el primește `401`. Login nu revocă alte tokenuri emise independent. Erorile publice nu includ date interne sau credențiale.

`npm start` folosește `data/auth.sqlite`; `SQLITE_STORAGE` selectează alt fișier. Testele folosesc baze SQLite izolate în memorie. Utilizatorii didactici `ada@example.test` (member), `mira@example.test` (moderator) și `alex@example.test` (admin) au parola `correct horse` și sunt destinați numai demonstrației locale.

## Restricții și verificare

JavaScript ESM, Express, Sequelize + SQLite, Node.js LTS, dependențele și lock file furnizate. Păstrează baza de date, utilitarele de parole/tokenuri, rutele, testele și tratarea erorilor. Nu introduce middleware de sesiune cu cookie, cookie-uri, JWT, stocarea persistentă a tokenurilor în browser sau privilegii declarate de client.

Rulează `npm ci`, `npm run test:baseline`, `npm run test:objective` și `npm run test:regression`. Pornește cu `npm start`. Verifică login, accesul cu Bearer, refuzul fără token, revocarea și refuzul după revocare. Pentru Proiectul 2 compară și accesul celor trei roluri. Modifică numai fișierul de middleware indicat.

## Plan de validare — doar pentru autori

Bază: schema SQLite, parole, emitere, căutarea hash-ului, persistență după redeschidere și health. Regresie: JSON incorect, rute necunoscute, refuz stabil la login, absența cookie-urilor, erori fără detalii interne și utilitare furnizate funcționale. Obiectiv: antet Bearer, expirare, revocare, identitate actuală, proiecție publică, cereri izolate și propagarea erorilor. Starterul păstrează testele de bază și de regresie funcționale; testele de obiectiv eșuează la middleware-ul eliminat.

## Sarcină pentru Codex

> Citește specificația, rutele și testele. Implementează numai src/authentication.js. Păstrează infrastructura. Rulează fiecare categorie de teste și urmărește o cerere acceptată și una refuzată. Explică datele de încredere folosite; voi inspecta diferențele.

## Depanare / extensie

Autentifică-te de două ori, revocă un token și verifică dacă celălalt funcționează. Explică de ce o cerere reușită nu autentifică o cerere ulterioară fără token.

## Derivare — doar pentru autori

Validează referința și copiaz-o în starter. Înlocuiește numai fabrica de autentificare cu middleware care returnează 501 authentication_not_implemented. Testele de bază și de regresie rămân funcționale. Starterul nu conține în altă parte implementarea responsabilității eliminate.

## În afara exercițiului

Înregistrare, recuperarea parolelor, MFA, OAuth, limitarea cererilor, implementare în producție, cookie-uri/CSRF, verificarea proprietarului și stocarea tokenurilor în browser. Proiectul separat de audit păstrează cazul CSRF cu autentificare prin cookie pentru comparație.

## Clientul de browser furnizat

Primești un client complet în `public/`, în ambele versiuni. El apelează backend-ul real și afișează răspunsurile HTTP și rezultatele asincrone. Păstrează clientul când implementezi obiectivul existent. Pagina rămâne disponibilă în starter și afișează erorile sau comportamentul intenționat incomplet al backend-ului; nu conține o a doua implementare a sarcinii lipsă. HTML, CSS, fetch și WebSocket native nu cer dependențe frontend noi. Verifică în browser o interacțiune reușită și cel puțin una refuzată sau eșuată.

## Furnizat: parametrii pentru parole

Funcția de parole furnizată folosește scrypt cu `N=2^17`, `r=8`, `p=1` și plafon de memorie de 256 MiB. Obiectivul și singurul fișier de implementat rămân cele de mai sus. Conturile publice sunt date de test. Dacă aveți o bază creată cu parametrii ediției anterioare, folosiți un fișier demonstrativ nou: `SQLITE_STORAGE=data/auth-v2.sqlite npm start`. Migrarea parolelor existente nu face parte din exercițiu.
