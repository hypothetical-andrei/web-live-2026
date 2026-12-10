# Middleware pentru roluri și permisiuni

Implementează middleware reutilizabil pentru roluri și permisiuni. Autentificarea Bearer este furnizată; nu trebuie să termini Proiectul 1 înainte.

Modifică numai `src/authorization.js`. Citește [specificația](../spec.md), importurile și înregistrarea rutelor.

## Pornește API-ul

Folosește Node.js LTS. Rulează `npm ci`, apoi `npm start`. API-ul ascultă la `http://127.0.0.1:3000`. Variabila `PORT` selectează alt port. Păstrează serverul în terminalul său și rulează testele în alt terminal.

Baza de date folosește Sequelize și SQLite. La prima pornire creează `data/auth.sqlite`; utilizatorii și tokenurile se păstrează după repornire. `SQLITE_STORAGE` selectează alt fișier. Testele folosesc baze izolate în memorie sau fișiere temporare. Conturile didactice locale sunt:

| Email | Parolă | Rol |
| --- | --- | --- |
| `ada@example.test` | `correct horse` | `member` |
| `mira@example.test` | `correct horse` | `moderator` |
| `alex@example.test` | `correct horse` | `admin` |

Aceste conturi sunt destinate demonstrației. Calcularea hash-urilor și verificarea parolelor sunt furnizate. SQLite păstrează hash-urile tokenurilor, nu tokenurile brute returnate de login.

## Urmărește o cerere

Folosește un client REST sau curl:

1. Trimite `POST /api/tokens` cu JSON `{"email":"ada@example.test","password":"correct horse"}`. Copiază `data.token` din răspunsul `201`.
2. Trimite `GET /api/me` cu `Authorization: Bearer <token>`. După implementare, răspunsul conține numai câmpurile publice curente ale utilizatorului.
3. Repetă fără antet: trebuie să primești `401`, chiar după login sau o cerere autentificată reușită.
4. Trimite `DELETE /api/tokens/current` cu același antet: trebuie să primești `204`.
5. Repetă `GET /api/me` cu tokenul revocat: trebuie să primești `401`.

Fiecare cerere protejată transmite propriile credențiale. Middleware-ul verifică din nou tokenul și utilizatorul curent; nu se bazează pe o cerere anterioară sau pe un cookie. Baza de date păstrează expirarea și revocarea. Revocarea oprește accesul acelui token, nu al tuturor tokenurilor utilizatorului.

## Implementarea ta

`requireRole(...roles)` acceptă oricare dintre rolurile enumerate. `requirePermission(...permissions)` cere toate permisiunile enumerate. Asocierea furnizată transformă rolul curent într-o listă de permisiuni. Administratorul nu moștenește roluri arbitrare sau permisiuni nedeclarate.

| Rută | Verificare după autentificare | Member | Moderator | Admin |
| --- | --- | --- | --- | --- |
| `GET /api/reports` | `requirePermission("report:read")` | Acceptă | Acceptă | Acceptă |
| `POST /api/reports/:reportId/resolve` | `requirePermission("report:resolve")` | Refuză | Acceptă | Acceptă |
| `GET /api/admin/users` | `requireRole("admin")` | Refuză | Refuză | Acceptă |

Testează fiecare rută cu tokenuri din conturi diferite. Eșecul autentificării produce `401`; un utilizator autentificat fără acces primește `403`. După autorizare, handlerul raportului poate produce `404` pentru un raport absent sau `409` pentru stare incompatibilă. Rapoartele sunt fixture-uri mici în memorie, resetate la repornire; utilizatorii și tokenurile persistă în SQLite.

Rolurile și permisiunile nu stabilesc proprietarul resursei. Exercițiul folosește rapoarte comune de moderare. Un raport privat per utilizator ar necesita o verificare suplimentară a proprietarului pe server.

## Verifică rezultatul

Rulează `npm run test:baseline`, `npm run test:objective` și `npm run test:regression`. `npm test` rulează toate categoriile. În starter trec trei teste de bază și trei de regresie; nouă teste de obiectiv eșuează deoarece middleware-ul returnează un răspuns provizoriu `501`. Identificarea utilizatorului curent și revocarea funcționează deja; rutele rapoartelor și administrării așteaptă autorizarea ta. Referința trece toate cele 15 teste.

Cere Codex să citească apelurile și să propună o modificare mică în fișierul permis. Inspectează diferențele, rulează verificările și cere-i să urmărească o cerere acceptată și una refuzată. Nu modifica testele sau infrastructura ca să dispară un eșec.

## Explică și extinde

Schimbă rolul utilizatorului în baza de date după login și refolosește tokenul. Explică de ce se schimbă permisiunile la cererea următoare, diferența dintre verificarea rolului și a permisiunii și de ce revendicările clientului nu au efect.

Păstrează scopul exercițiului: fără cookie-uri, middleware de sesiune cu cookie, JWT sau stocarea persistentă a tokenurilor în browser. Auditul separat păstrează un caz CSRF cu autentificare prin cookie pentru studierea acelui mecanism diferit.

## Folosește clientul de browser furnizat

Rulează `npm start` și deschide `http://127.0.0.1:3000/`. Deschide pagina servită de backend, nu fișierul HTML direct. Rulează pe rând proiectele cu portul implicit sau alege porturi diferite.

Autentifică-te ca membru și încearcă citirea, rezolvarea și administrarea. Repetă cu moderatorul și administratorul. Clientul trimite aceleași cereri reale; serverul ia toate deciziile de acces. Tokenurile rămân în memoria filei și sunt mascate în jurnal.

Clientul complet din `public/` este furnizat identic în ambele versiuni. Păstrează-l când implementezi middleware-ul, coordonatorul sau ciclul joburilor. Jurnalul afișează stările și erorile reale, inclusiv eșecurile intenționate ale starterului. Nu înlocuiește implementarea lipsă a studentului.

## Furnizat: parametrii pentru parole

Funcția de parole furnizată folosește scrypt cu `N=2^17`, `r=8`, `p=1` și plafon de memorie de 256 MiB. Obiectivul și singurul fișier de implementat rămân cele de mai sus. Conturile publice sunt date de test. Dacă aveți o bază creată cu parametrii ediției anterioare, folosiți un fișier demonstrativ nou: `SQLITE_STORAGE=data/auth-v2.sqlite npm start`. Migrarea parolelor existente nu face parte din exercițiu.
