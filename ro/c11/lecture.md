# Cursul 11 — Autentificare, autorizare și securitatea SPA

## 1. Sistemul pe care îl protejăm

O aplicație SPA afișează funcții și trimite cereri `fetch` către un API REST. API-ul deține datele persistente și decide ce operații sunt permise. Un utilizator poate modifica aplicația din browser, poate schimba o cerere sau poate apela API-ul fără SPA.

Exemplul comun este un registru de pisici. Membrii citesc registrul; administratorii de pisici redenumesc pisicile proprii; auditorii consultă istoricul operațiilor. „Administrator” descrie o responsabilitate, nu proprietatea asupra tuturor înregistrărilor.

## 2. Ce traversează granița

API-ul primește antete, parametri de rută, parametri de căutare și JSON în care nu poate avea încredere direct. Chiar și o cerere din SPA-ul oficial trebuie verificată. HTTPS protejează transportul; nu dovedește că valorile `ownerId` sau `role` trimise sunt adevărate.

Pentru `PATCH /api/cats/c2`, un atacator poate înlocui `c1` cu `c2`, poate trimite alt proprietar sau poate ocoli un buton ascuns. Datele relevante sunt identitatea autentificată și înregistrarea pisicii încărcată pe server.

## 3. Trei întrebări diferite

| Decizie | Întrebare | Date de încredere |
| --- | --- | --- |
| Autentificare | Cine trimite cererea? | Credențiala verificată și contul curent |
| Autorizarea funcției | Poate acest utilizator administra pisici? | Permisiuni gestionate de server |
| Autorizarea resursei | Poate redenumi această pisică? | Permisiunea și relația de proprietate stocată |

Autentificarea reușită răspunde la prima întrebare. Nu răspunde la celelalte două. Permisiunile pot include domeniul accesului: `cats:edit:own` este intenționat mai restrânsă decât o eventuală `cats:edit:any`.

## 4. Cererea REST protejată

```text
fetch din SPA + token Bearer
  → middleware de autentificare
  → permisiune pentru funcție
  → încărcarea resursei
  → verificarea proprietarului
  → validarea modificărilor permise
  → modificare și răspuns JSON
```

Orice refuz oprește execuția înainte de modificare. Rutele publice de autentificare și de stare nu necesită o identitate; rutele protejate necesită. Compunerea rutelor face verificările vizibile și reutilizabile, în loc să depindă de memoria autorului fiecărui handler.

## 5. Autentificarea verifică o credențială

SPA-ul trimite utilizatorul și parola la `POST /api/tokens` prin HTTPS. Serverul verifică hash-ul parolei și faptul că acel cont este activ. Dacă verificarea reușește, emite un token aleatoriu, cu durată limitată; o încercare invalidă primește un refuz uniform.

Exemplul 01 păstrează emiterea la `/api/tokens`; exemplele 02, 03, 05 și 06 separă autentificarea inițială într-un router pe `/auth/tokens` și aplică verificarea identității printr-un `router.use(authenticate)` inițial, în interiorul routerului API. Exemplul 04 folosește `/auth/login` pentru a începe MFA și `/auth/mfa` pentru a emite tokenul doar după al doilea factor; routerul său API începe cu aceeași verificare.

Parola brută nu este stocată, returnată sau înregistrată în jurnal. Un ID de utilizator trimis de browser nu înlocuiește verificarea credențialei. Înregistrarea, recuperarea contului și furnizorii externi de identitate necesită fluxuri suplimentare, dincolo de această demonstrație mică.

## 6. Tokenuri Bearer în acest curs

```http
GET /api/me
Authorization: Bearer <opaque-random-token>
```

Cine deține tokenul îl poate prezenta: un token furat poate fi reutilizat până când serverul îl refuză. Tokenul nostru este opac, nu un obiect JSON cu afirmații ale browserului considerate adevărate. Serverul păstrează hash-ul său împreună cu utilizatorul, expirarea și starea revocării.

REST nu impune JWT sau absența stării de autentificare pe server. Înregistrarea tokenului reprezintă durata unei autentificări și poate fi numită sesiune; nu necesită pagini generate pe server sau transport prin cookie.

## 7. Autentificarea aparține middleware-ului

[Exemplul 01 — autentificare REST](examples/01-rest-authentication/) verifică tokenul pentru fiecare cerere protejată. Middleware-ul verifică sintaxa, caută hash-ul tokenului, refuză expirarea sau revocarea, apoi încarcă acel cont activ, cu datele curente.

Atașează un `principal` public cu identitatea și rolurile, fără parole sau înregistrări de token. Handler-ele următoare citesc această identitate, nu `req.body.role`. Fiecare cerere reia verificările: un răspuns 200 anterior nu autentifică o cerere ulterioară.

## 8. Refuzurile au sensuri diferite

| Răspuns | Sensul în aceste API-uri |
| --- | --- |
| 401 | Autentificare absentă sau inacceptabilă; include solicitarea Bearer |
| 403 | Identitate acceptată, dar operație sau proprietar nepermis |
| 404 | Resursă absentă, conform politicii API-ului de divulgare a existenței |
| 400 | Operație permisă, date cerute invalide |

Exemplul 03 returnează 404 pentru o pisică inexistentă și 403 pentru pisica altui proprietar, deja vizibilă în lista publică. Un API cu resurse private poate folosi intenționat 404 pentru a nu confirma existența lor. Indiferent de politică, refuzul nu trebuie să execute modificarea.

## 9. Expirare, revocare și reîncărcare

API-ul verifică expirarea, nu un cronometru din browser. Tokenurile exemplelor durează un minut; cele din tutorial durează o oră. Deconectarea revocă tokenul prezentat. Datele contului sunt încărcate din nou, deci dezactivarea sau schimbarea rolurilor afectează cererea următoare.

SPA-ul păstrează tokenul brut în memoria paginii. Reîncărcarea îl pierde; aceasta nu revocă înregistrarea de pe server. Hook-ul cu local storage din cursul 09 este potrivit pentru preferințe de afișare, nu reprezintă alegerea implicită pentru tokenuri Bearer. Stocarea persistentă accesibilă scripturilor mărește consecințele unui XSS. Păstrarea autentificării într-o aplicație reală necesită o politică explicită de stocare și reînnoire a credențialelor.

## 10. Exemplul 01: viața unei credențiale

Interfața dintr-o singură pagină face cereri reale la API. Mira se autentifică, `/api/me` returnează identitatea ei curentă, revocarea reușește, iar cererea următoare este refuzată. Un antet cu rol fals nu o transformă în alt utilizator.

Comparați două situații: reîncărcați pagina cât tokenul de pe server este încă valid sau păstrați pagina deschisă până expiră tokenul. Ambele ajung la 401, din motive diferite. Testele folosesc un ceas injectat pentru a verifica momentul exact al expirării, fără a aștepta. Stocarea în memorie păstrează exemplul mic; tutorialul păstrează tokenurile în SQLite.

## 11. Intermezzo 1 — identitate și durată

Întrebările `u11-i1-*` din [intermezzo.gift](intermezzo.gift).

Ce date stabilesc identitatea? Ce se întâmplă după revocare, la reîncărcare și la momentul exact al expirării?

## 12. Permisiunile descriu acțiuni și domeniul accesului

O permisiune este un drept definit de aplicație, precum `cats:read`, `cats:edit:own` sau `audit:read`. Numele nu produce singur un comportament; codul de pe server îi dă sens.

Un drept restrâns este mai ușor de analizat decât „este superuser”. O eventuală permisiune de modificare globală ar necesita acordare și regulă separate, explicite. Rutele noi sunt refuzate dacă nu sunt acoperite intenționat. Permisiunea decide dacă utilizatorul poate încerca un tip de operație; verificarea resursei stabilește ce înregistrări se califică.

## 13. Rolurile simplifică gestionarea drepturilor

Un rol grupează permisiuni pentru o responsabilitate. Atribuirea rolului `cat-admin` evită întreținerea aceleiași liste de permisiuni separat pentru fiecare administrator. Revocarea rolului elimină drepturile care provin din el.

SPA-ul poate cere la `/api/capabilities` ce funcții să afișeze. De exemplu, poate ascunde vizualizarea jurnalului pentru un utilizator fără `audit:read`. Aceasta îmbunătățește interfața; nu aplică politica API-ului. Un `fetch` direct către funcția ascunsă ajunge tot la middleware-ul de autentificare și permisiuni.

## 14. Compunerea este explicită

| Rol | Permisiuni directe | Moștenește |
| --- | --- | --- |
| member | cats:read | — |
| cat-admin | cats:edit:own | member |
| auditor | audit:read | — |

Mira are `cat-admin`; Alex are `cat-admin` și `auditor`. Exemplul reunește permisiunile extinse și elimină duplicatele. Nu există permisiuni negative sau regula implicită „admin înseamnă orice”. Rolurile necunoscute nu acordă nimic; ciclurile din configurație sunt refuzate. Compunerea este opțională: tutorialul începe intenționat cu o hartă simplă de roluri.

## 15. Exemplul 02: funcțiile urmează permisiunile

[Exemplul 02 — roluri și permisiuni](examples/02-roles-permissions/) îi permite Adei doar citirea, Mirei administrarea pisicilor, iar lui Alex administrarea și consultarea jurnalului. Lista de permisiuni returnată și middleware-ul folosesc aceeași hartă.

`server.mjs` montează routerul de autentificare pe `/auth` și protejează API-ul prin `app.use("/api", createApiRouter(authenticate))`. Routerul API începe cu `router.use(authenticate)`; o verificare de rol pentru întregul router ar urma după acesta, înaintea verificărilor de permisiune pentru endpoint-uri. Autentificarea este în `authentication.mjs`; middleware-ul de permisiuni rămâne în `access-control.mjs`. Autentificarea inițială folosește `POST /auth/tokens`, în afara API-ului protejat. Revocarea folosește tot routerul de autentificare, cu propria verificare a tokenului.

Butonul pentru apelul direct rămâne vizibil chiar când funcția de administrare este ascunsă. Ada primește 403 la această cerere. Răspunsul de administrare al Mirei spune `owned-cats-only`: indică domeniul accesului, dar nu autorizează încă o anumită pisică. Modificările interfeței și ale permisiunilor trebuie verificate separat.

## 16. Proprietatea este o relație

`cat.ownerId === principal.id` leagă o înregistrare de încredere de o identitate verificată. Niciuna dintre valori nu provine din afirmația browserului despre proprietar. Browserul poate alege ID-ul țintei; serverul decide dacă înregistrarea aleasă este accesibilă.

Cunoașterea unui ID nu acordă un drept. Atât ID-urile secvențiale, cât și UUID-urile necesită autorizare. Aceasta este problema accesului la nivel de obiect: verificarea rolului poate permite corect accesul Mirei la rută, dar trebuie încă refuzată resursa aleasă. [Recomandările OWASP pentru autorizare](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) subliniază relațiile dintre date și verificarea fiecărei cereri.

## 17. Exemplul 03: doi administratori, doi proprietari

[Exemplul 03 — acces la propria resursă](examples/03-resource-ownership/) folosește acest tabel de decizie:

| Solicitant | Are cats:edit:own? | Deține c1? | Redenumire c1 |
| --- | --- | --- | --- |
| Anonim | — | — | 401 |
| Ada | Nu | Nu | 403 |
| Mira | Da | Da | 200 |
| Alex | Da | Nu | 403 |

Pentru c2, rezultatele de proprietate se inversează între Mira și Alex. Testele trimit și câmpuri `ownerId` și `role` false: ele nu acordă acces și nu transferă proprietatea. O redenumire refuzată lasă numele inițial intact.

## 18. Doar modificarea permisă ajunge în stocare

În exemplele 03 și 06, `api-router.mjs` compune middleware-ul de permisiune cu `loadCat(cats)` și `requireOwner` din `resource-access.mjs`. Încărcarea atașează `req.cat`; middleware-ul de proprietate compară proprietarul stocat cu identitatea autentificată. Handler-ul final primește o resursă pentru care accesul este deja permis.

Handler-ul PATCH acceptă un nume, nu înlocuirea liberă a întregii pisici. După autentificare și verificarea permisiunii, încarcă înregistrarea, verifică proprietarul stocat, validează numele și modifică doar acel câmp.

Copierea întregului `req.body` într-o actualizare de bază de date ar putea transforma o redenumire permisă într-o schimbare de proprietar sau privilegii. Permisiunea pentru o acțiune nu autorizează toate câmpurile trimise. Exemplul executabil păstrează etapele alăturate, pentru a putea urmări ordinea și locul modificării.

## 19. Aceeași politică trebuie să acopere celelalte rute

Listele private, exporturile, numărările și modificările în grup necesită aceeași restricție de proprietate ca citirea sau modificarea individuală. Filtrarea datelor private după ce au ajuns în SPA este prea târzie. Într-o implementare persistentă, restrângeți interogarea folosind proprietarul de încredere sau o altă relație permisă.

Exemplul permite intenționat tuturor membrilor autentificați să citească registrul public. Un registru privat ar avea altă regulă de citire. Dacă proprietatea se poate schimba concurent, modificarea în baza de date trebuie să păstreze atomic condiția de autorizare, printr-o actualizare condiționată sau o tranzacție potrivită; verificarea anterioară poate deveni depășită.

## 20. Alegerea rezonabilă a parolelor

Preferați parole lungi și imprevizibile, generate de un manager, sau fraze din cuvinte alese independent. Permiteți spații, lipirea textului și managerii de parole. Verificați parolele noi față de o listă relevantă de valori comune sau compromise; lungimea singură nu face sigură o frază previzibilă.

Exemplul acceptă 15–128 de puncte de cod Unicode și nu impune combinații de clase de caractere sau schimbări periodice. O listă reală de parole refuzate este mai mare decât cele două valori demonstrative. Politica urmează [recomandările NIST](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver). Nu estimați entropia unei parole alese de om presupunând că fiecare caracter a fost ales uniform aleatoriu.

## 21. Salt și derivare costisitoare

Un salt aleatoriu nou face ca parolele egale să producă hash-uri stocate diferite și împiedică reutilizarea unui singur tabel precalculat pentru toate conturile. Saltul se păstrează cu hash-ul; nu este o cheie secretă. O funcție de derivare intenționat costisitoare mărește costul fiecărei încercări offline după o scurgere a bazei de date.

Folosiți o implementare întreținută pentru hash-ul parolelor, cu un cost ales explicit. Un hash rapid SHA-256 nu este potrivit pentru parole. În schimb, exemplele folosesc SHA-256 pentru tokenuri aleatorii de 32 de octeți: ele sunt generate cu entropie mare, nu alese de oameni.

## 22. Exemplul 04: stocarea parolelor, vizibilă

[Exemplul 04 — parole și MFA](examples/04-passwords-mfa/) calculează de două ori hash-ul aceleiași parole. Salturile și hash-urile diferă; parola corectă se verifică folosind oricare înregistrare, iar cea greșită este refuzată. Verificarea derivă o valoare cu saltul stocat și compară buffere de aceeași lungime prin `timingSafeEqual`.

Funcția asincronă scrypt din Node folosește un cost explicit de memorie și calcul, conform [recomandărilor OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Păstrați algoritmul și parametrii pentru actualizări viitoare. Măsurați verificarea legitimă sub o încărcare realistă; un cost arbitrar de mare poate epuiza serverul. Politica de alegere a parolei se aplică la alegere, nu ca motiv de refuz al unei autentificări anterior valide.

## 23. Intermezzo 2 — autorizare și stocarea parolelor

Întrebările `u11-i2-*` din [intermezzo.gift](intermezzo.gift).

Combinați două roluri, verificați o afirmație falsă despre proprietar, ordonați verificările routerului și separați derivarea parolelor de hash-ul tokenurilor aleatorii.

## 24. Încercările online necesită alt control

Hash-ul cu salt ajută când sunt furate înregistrările. Încercările online ajung la serviciul real de autentificare, deci acesta necesită și limitarea încercărilor, monitorizarea abuzului și recuperare sigură. Răspunsul uniform „credențiale invalide” evită divulgarea directă a existenței unui utilizator.

API-urile demonstrative ascultă doar local și folosesc conturi publice, de unică folosință. Omit intenționat un sistem de protecție pentru producție. O verificare demonstrativă și pentru utilizatorii inexistenți reduce diferențele evidente de timp, dar nu dovedește că întreaga cerere HTTP durează constant.

## 25. MFA cu o aplicație de autentificare

[Exemplul 04](examples/04-passwords-mfa/) rulează acum un flux REST real cu doi factori. Prima verificare validă a parolei creează o etapă suplimentară de două minute, nu un token API. La prima folosire oferă și un cod QR generat local și cheia pentru introducere manuală. O aplicație compatibilă păstrează secretul comun TOTP și generează coduri de șase cifre, care se schimbă la 30 de secunde; SPA-ul nu le generează.

`POST /auth/mfa` verifică acel cod prin OTPAuth. Doar succesul confirmă înrolarea, consumă verificarea și emite tokenul API. Middleware-ul inițial al routerului API refuză ID-ul verificării intermediare prezentat ca Bearer. Verificările ulterioare de parolă returnează o etapă suplimentară fără să divulge din nou secretul înrolat. [Traseul cererilor](examples/04-passwords-mfa/mfa-trace.md) urmărește aceste endpoint-uri reale.

Serverul păstrează ultimul contor de timp acceptat, deci un cod folosit nu poate finaliza altă verificare. Permite mici diferențe de ceas, verifică expirarea și limitează încercările eșuate inclusiv între verificări noi. Codul rămâne vulnerabil la phishing. Contul local se resetează la repornirea serverului; înrolarea reală, protejarea secretului, pierderea dispozitivului și recuperarea necesită reguli explicite. Secretul trebuie să poată fi recuperat pentru verificarea TOTP, spre deosebire de hash-ul parolei.

## 26. OAuth 2.0: delegarea accesului la un API

Presupuneți că un SPA separat, un calendar pentru pisici, necesită acces limitat la registrul Mirei. OAuth 2.0 permite unui server de autorizare să emită un token de acces cu un domeniu limitat pentru acel client. Mira se autentifică la furnizor, fără să îi dea calendarului parola registrului. Furnizorul poate aplica MFA în propriul flux de autentificare.

| Participant | Responsabilitate |
| --- | --- |
| Proprietarul resursei | Mira, care autorizează accesul delegat |
| Clientul | SPA-ul care cere acces |
| Serverul de autorizare | Autentifică, obține autorizarea și emite tokenuri |
| Serverul de resurse | API-ul nostru REST, care validează accesul și aplică politica |

Acești participanți la protocol diferă de rolurile aplicației, precum `cat-admin`. Exemplele locale `/auth` emit propriile tokenuri; nu sunt servere OAuth. [Cadrul OAuth 2.0, RFC 6749](https://www.rfc-editor.org/rfc/rfc6749.html).

## 27. Un SPA folosește authorization code cu PKCE

Un SPA este un client public: `client_id` îl identifică, dar un secret inclus în codul distribuit nu poate rămâne confidențial. Folosiți un SDK întreținut al furnizorului pentru authorization code cu PKCE, cu adrese de întoarcere înregistrate exact și o valoare `state` asociată încercării. SDK-ul creează un verificator aleatoriu, trimite valoarea `S256` derivată prin SHA-256 în cererea de autorizare și furnizează verificatorul original doar la schimbarea codului primit. Un cod furat nu este suficient pentru acel schimb. [PKCE, RFC 7636](https://www.rfc-editor.org/rfc/rfc7636.html).

```mermaid
sequenceDiagram
    actor User as Mira
    participant SPA
    participant AS as Server de autorizare
    participant API as API REST
    SPA->>AS: Redirecționare: code challenge, state, scope, redirect_uri
    User->>AS: Autentificare, MFA și aprobare dacă sunt necesare
    AS-->>SPA: Întoarcere: cod de autorizare și state
    Note over SPA: Validează state și recuperează verificatorul încercării
    SPA->>AS: Token endpoint: code și code_verifier
    AS-->>SPA: Token de acces; ID token când se folosește OIDC
    SPA->>API: Authorization: Bearer access_token
    API-->>SPA: Resursă sau refuz conform politicii API-ului
```

Redirecționarea reîncarcă documentul: SDK-ul trebuie să păstreze și să consume datele temporare ale încercării pe parcursul acestui drum. PKCE nu protejează un SPA compromis prin XSS. Urmați [recomandările actuale OAuth, RFC 9700](https://datatracker.ietf.org/doc/html/rfc9700): preferați acest flux în locul trimiterii implicite a tokenului sau al transmiterii parolei utilizatorului prin client.

## 28. OpenID Connect adaugă identitatea pentru autentificare

OAuth 2.0 descrie accesul delegat; OpenID Connect (OIDC) adaugă un nivel de identitate. O integrare de tip „autentificare cu un furnizor” folosește de obicei OIDC și cere `openid`. Pe lângă tokenul de acces, clientul poate primi un **ID token**, destinat clientului. Un SDK al furnizorului îi validează semnătura, emitentul, destinatarul, expirarea și valoarea nonce cerută pentru acea încercare înainte de a-l trata ca dovadă de autentificare.

Un **token de acces** este destinat API-ului de resurse. ID token nu îl înlocuiește în `Authorization: Bearer`. Decodarea unui JWT nu înseamnă validare. Asociați identitatea externă verificată prin perechea emitent–subiect cu un cont și politica aplicației; un e-mail neverificat sau un rol trimis de browser nu reprezintă acea asociere. [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html).

## 29. Scope-urile furnizorului nu înlocuiesc proprietatea

Un token emis de furnizor schimbă etapa de validare a credențialei, nu elimină autorizarea. API-ul acceptă doar tokenuri destinate lui, de la un emitent de încredere, cu durată și drepturi potrivite. În funcție de contractul furnizorului, validarea folosește verificarea unui token semnat sau introspecția autentificată a unui token opac. API-ul nu acceptă pur și simplu orice token trimis de browser.

Un scope precum `cats:read` limitează accesul delegat; rolurile aplicației organizează drepturile, iar proprietatea selectează înregistrările permise. Un scope care pare larg sau autentificarea reușită la furnizor nu îl face pe Alex proprietarul pisicii Mirei. După autentificare, verificările de rol pe router și cele de permisiune/proprietar pe endpoint-uri rulează în aceeași ordine. Integrarea unui furnizor necesită configurarea furnizorului, clientului și API-ului; demonstrația MFA locală nu pretinde să implementeze acel protocol.

## 30. HTTPS protejează conexiunea

TLS criptează traficul în tranzit și îi protejează integritatea; verificarea certificatului autentifică serverul. Parolele și tokenurile Bearer necesită HTTPS în afara demonstrației locale izolate. Atât SPA-ul, cât și API-ul trebuie să evite cererile nesigure de tip mixed content.

TLS nu autorizează o redenumire, nu criptează baza de date stocată și nu elimină efectele XSS. În spatele unui reverse proxy care termină TLS, protejați legătura proxy–API conform mediului și acceptați antete redirecționate doar de la proxy-uri configurate. Certificatele publice necesită emitere și reînnoire; dezactivarea verificării elimină o parte importantă a protecției.

## 31. CORS este o graniță a browserului

O origine este combinația dintre schemă, gazdă și port. `http://127.0.0.1:4000` și `http://127.0.0.1:3000` sunt origini diferite. Politica same-origin a browserului restrânge citirea răspunsurilor; CORS permite API-ului să acorde excepții deliberate.

O listă exactă evită acordarea accesului la răspunsuri unei origini ostile. Antetul Authorization și cererile JSON necesită de obicei o verificare prealabilă: browserul întreabă despre metodă și antete înainte de cererea efectivă între origini. Alte cereri pot fi trimise fără această verificare. Clienții din afara browserului nu aplică CORS. [Ghidul MDN despre CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).

## 32. Exemplul 05: separați cele două protecții

[Exemplul 05 — HTTPS și CORS](examples/05-https-cors/) rulează SPA-ul pe portul 4000 și API-ul pe 3000. API-ul permite exact originea SPA-ului, tratează OPTIONS și cere în continuare tokenul Bearer la `/api/me`. O origine asemănătoare sau alternativă este refuzată.

Middleware-ul separat din `cors.mjs` rulează înaintea routerelor de autentificare și API. OPTIONS primește răspuns înainte de verificarea tokenului; cererea efectivă către API-ul protejat necesită în continuare tokenul.

Aceleași servere au un mod HTTPS cu certificat local temporar. Un test TLS dovedește că încrederea locală explicită funcționează, iar un certificat neacceptat este refuzat. Un test CORS dovedește că o origine permisă fără token primește tot 401. TLS, CORS și autentificarea răspund la trei întrebări diferite.

## 33. Cookie-uri și CSRF: comparația scurtă

Un SPA poate folosi și autentificare prin cookie. În acest caz, browserul poate atașa automat credențialele. `Secure` restrânge transportul, `HttpOnly` restrânge accesul obișnuit din scripturi, iar `SameSite` controlează anumite trimiteri între site-uri. Atributele rezolvă probleme diferite.

Pentru modificări autentificate prin cookie, luați în calcul CSRF: o pagină ostilă poate provoca cereri care poartă credențiale atașate automat. SameSite, verificarea originii și tokenurile anti-CSRF aparțin acelui model; CORS singur nu oprește toate modificările nedorite. Exemplele Bearer atașează explicit credențiala și nu folosesc cookie-uri. Proiectul 3 din tutorial păstrează o comparație separată cookie/CSRF, nu înlocuiește arhitectura proiectelor 1–2.

## 34. Securitatea SPA include și intrări și ieșiri

Parametrii SQL separă valorile necontrolate de sintaxa interogării; folosirea unui ORM nu justifică interpolarea în interogări brute. Validarea termenului căutat nu înlocuiește parametrii legați.

Afișarea ca text în React sau prin DOM `textContent` tratează numele unei pisici ca text. Inserarea de HTML brut schimbă granița și necesită sanitizare potrivită; un URL codificat poate avea în continuare o schemă periculoasă. XSS poate citi tokenuri din memorie sau trimite cereri în numele victimei. Păstrați secretele reale pe server: variabilele expuse prin Vite ajung în browser, iar secretele implicite de rezervă nu sunt o strategie de publicare. Proiectul 3 din tutorial oferă reparații concrete pentru interogări, afișare, URL-uri și configurație.

## 35. O operație poate lăsa dovezi

Un eveniment de audit răspunde la „cine a încercat ce, asupra cărei resurse, când și cu ce rezultat?”. Middleware-ul inițial `beginAudit` generează un ID de cerere și păstrează timpul de început. Autentificarea stabilește apoi `req.user`; middleware-ul de rezultat citește acea identitate verificată. Un câmp trimis de client care declară autorul nu este o dovadă.

Rezultatul include starea HTTP, un cod de procesare ales de server, rezultatul și durata. Înregistrați aceste câmpuri permise, nu parole, tokenuri sau corpuri complete de cerere/răspuns. Citirea jurnalului necesită o permisiune. Durata păstrării și limitele de acces contează deoarece istoricul conține date personale și de afaceri. Un eveniment util poate descrie o operație refuzată sau o procesare eșuată, nu doar o modificare reușită.

## 36. Exemplul 06: un jurnal de audit cu rotație

[Exemplul 06 — jurnal de audit](examples/06-audit-trail/) folosește două middleware-uri asociate. `beginAudit` rulează înainte de autentificare; `auditAndRespond` rulează după rutare și tratarea erorilor. Verificările apelează `next(HttpError)` la refuz, handler-ele reușite stabilesc `res.locals.result`, iar middleware-ul final înregistrează rezultatul **înainte** să trimită răspunsul. Rezultatele normale și erorile fără detalii interne urmează aceeași cale.

Redenumirea lui c1 de către Mira produce `cat_renamed`; încercarea asupra lui c2 produce `not_owner`. Ambele o identifică pe Mira prin `req.user`. Alex poate citi evenimentele păstrate prin `audit:read`; Mira nu poate. Eșecurile neașteptate sunt înregistrate ca eșuate, cu `internal_error`, fără detaliile interne ale excepției.

Winston scrie JSON printr-un transport cu rotație zilnică: aproximativ 1 MiB pentru rotația după dimensiune, arhive gzip și retenție de șapte zile. Fișierele supraviețuiesc repornirii și rămân în afara directorului public. Scrierea este asincronă: o înregistrare în coadă nu garantează fsync, livrarea răspunsului sau o tranzacție atomică împreună cu modificarea datelor. Jurnalizarea și găsirea vulnerabilităților sunt exemple separate deoarece producerea istoricului și testarea granițelor nesigure folosesc mecanisme și dovezi diferite.

## 37. Exemplul 07: OWASP ZAP necesită o țintă reală

[Exemplul 07 — țintă ZAP vulnerabilă](examples/07-zap-target/) este o aplicație separată, doar locală, cu date fictive. Lista REST publică și formularul de previzualizare îi permit lui ZAP să exploreze fără autentificare. `/preview?name=...` interpolează intenționat intrarea brută în HTML; `/preview-safe` codifică aceeași valoare. Un marcaj în browser, fără efecte distructive, dovedește execuția doar în versiunea vulnerabilă.

[Pașii pentru ZAP](examples/07-zap-target/zap-review.md) încep cu analiza pasivă, apoi restrâng testarea activă în Protected mode la această țintă locală. O scanare de validare a găsit XSS reflectat (**40012**) pe `name`, precum și antete absente. Inspectați cererea, răspunsul și dovada, fără să tratați fiecare alertă ca o concluzie incontestabilă. Comparația sigură repară injectarea; nu transformă întreaga țintă într-o aplicație reparată.

Cursul are șapte exemple distincte după separarea istoricului de audit de găsirea problemelor prin scanner. Scanările active trimit atacuri și se aplică doar unei ținte de test autorizate. Un scanner nu poate deduce că Mira nu trebuie să redenumească pisica lui Alex: regula necesită teste explicite cu două identități valide. Tutorialul păstrează exercițiul separat de reparare; nu transformați această țintă într-un model pentru producție.

## 38. Dovezi pentru o modificare de securitate

O constatare verificabilă leagă o valoare controlată de atacator de o decizie sau de un loc sensibil de utilizare. Dovezile includ o cerere normală reușită, o cerere adversă, verificarea responsabilă și faptul că o modificare refuzată a lăsat datele intacte.

Cereți Codex o modificare bine delimitată și inspectați ordinea middleware-urilor și sursele de date de încredere. Verificați credențiale absente, malformate, expirate și revocate; permisiuni insuficiente; alt proprietar; câmpuri false; și comportamentul normal permis. Auditul dependențelor, constatările ZAP și testele politicii se completează. Niciunul nu înlocuiește modelul de acces al aplicației, iar asigurarea unui agent nu este un rezultat de verificare.

## 39. Intermezzo 3 — MFA, acces prin furnizor și dovezi de securitate

Întrebările `u11-i3-*` din [intermezzo.gift](intermezzo.gift).

Când poate MFA să emită tokenul API? Ce token urmează schimbului PKCE/OIDC? TLS și CORS autentifică utilizatorul? Ce dovezi oferă jurnalul de audit și ce dovezi oferă ZAP?

## 40. Legătura cu tutorialul

| Proiect din tutorial | Responsabilitate | Legătura cu acest curs |
| --- | --- | --- |
| API autentificat | Implementarea middleware-ului Bearer | Exemplul 01; funcție de parole cu salt furnizată |
| Operație protejată prin rol | Implementarea middleware-urilor de rol și permisiune | Exemplul 02; roluri simple, fără compunere |
| Audit de securitate | Repararea verificărilor pentru origine, CSRF, interogări, afișare și secrete | Comparația pentru browser și metoda de scanare din exemplul 07 |

Clienții SPA nativi din tutorial apelează API-urile REST reale. Primele două proiecte folosesc Sequelize/SQLite și tokenuri opace; al treilea păstrează un caz separat cu cookie pentru audit. Proprietatea este un exemplu complet de curs și o extensie opțională, nu o cerință nouă ascunsă în tutorial. MFA și istoricul durabil de audit sunt, de asemenea, în afara criteriilor actuale de finalizare.
