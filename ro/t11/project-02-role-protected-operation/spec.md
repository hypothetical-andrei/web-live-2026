# Specificația exercițiului — Middleware pentru roluri și permisiuni

## Obiectiv

Implementează middleware reutilizabil pentru roluri și permisiuni. Urmărește cum autentificarea și autorizarea protejează rutele REST.

## Ce primești

Ai un API Express, utilizatori și tokenuri opace stocate prin Sequelize + SQLite, verificarea parolelor, login (`POST /api/tokens`), revocare (`DELETE /api/tokens/current`), utilizatorul curent (`GET /api/me`) și teste. Proiectul 2 furnizează și autentificarea, rutele rapoartelor și asocierea rolurilor cu permisiunile. Fiecare proiect rulează independent.

Nu folosim cookie-uri pentru autentificare; înregistrările tokenurilor păstrează starea autentificării pe server. Fiecare cerere protejată transmite propriul token. Valabilitatea tokenului este păstrată în baza de date; autentificarea fiecărei cereri este independentă. Tokenul aleator brut este returnat numai la emitere; SQLite păstrează hash-ul SHA-256, ID-ul utilizatorului, expirarea și momentul revocării. Nu folosim JWT.

## Ce implementezi

Modifică numai `student/src/authorization.js`. Exportă `requireRole(...roles)` și `requirePermission(...permissions)`, care returnează middleware Express. Autentificarea și asocierea rolurilor cu permisiunile sunt furnizate.

## Comportament cerut

- `requireRole(...roles)` acceptă oricare dintre rolurile configurate. Numele sunt exacte; nu există ierarhie implicită. Verificarea rolului nu inspectează nume de permisiuni.
- `requirePermission(...permissions)` cere toate permisiunile configurate din asocierea furnizată. Un rol necunoscut nu are permisiuni. Nu duplica asocierea și nu acorda administratorilor permisiuni nedeclarate.
- Ambele funcții aruncă TypeError la creare dacă lista este goală sau conține un rol ori o permisiune necunoscută. O greșeală de configurare nu deschide ruta.
- Lipsa `request.principal` produce `401 authentication_required` și o provocare Bearer. Utilizatorul autentificat fără acces primește `403 forbidden`. Refuzul nu apelează `next()` sau handlerul; acceptarea apelează `next()` exact o dată și nu modifică principalul.
- Citește identitatea și rolul numai din `request.principal`, stabilit de autentificarea furnizată. Ignoră rolurile, permisiunile și proprietarii declarați în corp, query sau alte antete.
- Rutele aplică autentificarea înaintea autorizării: listarea rapoartelor cere `report:read`, rezolvarea cere `report:resolve`, iar listarea administrativă a utilizatorilor cere rolul `admin`. Membrii citesc; moderatorii citesc și rezolvă; administratorii pot executa toate operațiile furnizate.
- Verificarea proprietarului este separată: rapoartele acestui exercițiu nu sunt private per utilizator. Verificarea unui rol sau a unei permisiuni nu verifică automat proprietarul. Handler-ele furnizate tratează raportul absent și starea incompatibilă.

## Infrastructura furnizată

Login verifică parola și emite un token aleator nou de 32 de octeți, valabil o oră. Returnează `{ data: { token, tokenType: "Bearer", expiresAt } }` cu `Cache-Control: no-store`. Credențialele invalide primesc același răspuns `401 invalid_credentials`. Logout revocă numai tokenul prezentat și returnează `204`; următoarea cerere cu el primește `401`. Login nu revocă alte tokenuri emise independent. Erorile publice nu includ date interne sau credențiale.

`npm start` folosește `data/auth.sqlite`; `SQLITE_STORAGE` selectează alt fișier. Testele folosesc baze SQLite izolate în memorie. Utilizatorii didactici `ada@example.test` (member), `mira@example.test` (moderator) și `alex@example.test` (admin) au parola `correct horse` și sunt destinați numai demonstrației locale.

## Restricții și verificare

JavaScript ESM, Express, Sequelize + SQLite, Node.js LTS, dependențele și lock file furnizate. Păstrează baza de date, utilitarele de parole/tokenuri, rutele, testele și tratarea erorilor. Nu introduce middleware de sesiune cu cookie, cookie-uri, JWT, stocarea persistentă a tokenurilor în browser sau privilegii declarate de client.

Rulează `npm ci`, `npm run test:baseline`, `npm run test:objective` și `npm run test:regression`. Pornește cu `npm start`. Verifică login, accesul cu Bearer, refuzul fără token, revocarea și refuzul după revocare. Pentru Proiectul 2 compară și accesul celor trei roluri. Modifică numai fișierul de middleware indicat.

## Plan de validare — doar pentru autori

Bază: schema SQLite, parole, emitere, căutarea hash-ului, persistență după redeschidere și health. Regresie: JSON incorect, rute necunoscute, refuz stabil la login, absența cookie-urilor, erori fără detalii interne și utilitare furnizate funcționale. Obiectiv: compoziția rolurilor și permisiunilor, oricare rol/toate permisiunile, configurare invalidă, 401 față de 403, revendicări false, cereri izolate și numărul apelurilor handlerului. Starterul păstrează testele de bază și de regresie funcționale; testele de obiectiv eșuează la middleware-ul eliminat.

## Sarcină pentru Codex

> Citește specificația, rutele și testele. Implementează numai src/authorization.js. Păstrează infrastructura. Rulează fiecare categorie de teste și urmărește o cerere acceptată și una refuzată. Explică datele de încredere folosite; voi inspecta diferențele.

## Depanare / extensie

Schimbă rolul unui utilizator în SQLite după emiterea tokenului. Verifică permisiunile la cererea următoare. Explică de ce ascunderea unui buton administrativ nu înlocuiește middleware-ul.

## Derivare — doar pentru autori

Validează referința și copiaz-o în starter. Înlocuiește numai cele două fabrici de autorizare cu middleware care returnează 501 authorization_not_implemented. Testele de bază și de regresie rămân funcționale. Starterul nu conține în altă parte implementarea responsabilității eliminate.

## În afara exercițiului

Înregistrare, recuperarea parolelor, MFA, OAuth, limitarea cererilor, implementare în producție, cookie-uri/CSRF, verificarea proprietarului și stocarea tokenurilor în browser. Proiectul separat de audit păstrează cazul CSRF cu autentificare prin cookie pentru comparație.

## Clientul de browser furnizat

Primești un client complet în `public/`, în ambele versiuni. El apelează backend-ul real și afișează răspunsurile HTTP și rezultatele asincrone. Păstrează clientul când implementezi obiectivul existent. Pagina rămâne disponibilă în starter și afișează erorile sau comportamentul intenționat incomplet al backend-ului; nu conține o a doua implementare a sarcinii lipsă. HTML, CSS, fetch și WebSocket native nu cer dependențe frontend noi. Verifică în browser o interacțiune reușită și cel puțin una refuzată sau eșuată.

## Furnizat: parametrii pentru parole

Funcția de parole furnizată folosește scrypt cu `N=2^17`, `r=8`, `p=1` și plafon de memorie de 256 MiB. Obiectivul și singurul fișier de implementat rămân cele de mai sus. Conturile publice sunt date de test. Dacă aveți o bază creată cu parametrii ediției anterioare, folosiți un fișier demonstrativ nou: `SQLITE_STORAGE=data/auth-v2.sqlite npm start`. Migrarea parolelor existente nu face parte din exercițiu.
