# Specificația exercițiului — Audit de securitate web generată

## Unitatea

Unitatea 11 — Autentificare, autorizare și securitate web

## Obiectiv de învățare

Repară verificările de securitate furnizate pentru origini, CSRF, interogări ale bazei de date, datele profilului afișate și secrete. Verifică dacă atacurile furnizate eșuează, iar cererile legitime funcționează în continuare.

## De ce există acest exercițiu

Codul de securitate generat de AI pare adesea plauzibil izolat, dar este nesigur la limitele de încredere: CORS reflexiv, verificări CSRF absente, SQL construit din șiruri, interpolare HTML sau secrete fallback. Trebuie să lege o constatare de o trasă de exploatare, să repare cel mai mic modul responsabil și să verifice atât securitatea, cât și comportamentul intenționat, fără a prezenta exercițiul drept un program complet de securitate pentru producție.

## Cunoștințe preliminare

- Autentificare/autorizare, ordinea middleware-ului Express, origini și cookie-uri în browser, parametrizare SQL, contexte HTML de text/atribut, configurare și erori centralizate.

## Context inițial

Ai primit o aplicație Express 5 mică pentru căutarea profilurilor, cu:

- `evidence/generated-insecure-boundary.js` păstrat și nemontat, conținând cinci constatări etichetate;
- un adaptor sigur de repository care acceptă numai `{ sql, parameters }`, înregistrează apelurile și respinge interogările concatenate;
- principal autentificat prin cookie, configurație de origine, sursă de token CSRF, fixture-uri, infrastructură și teste furnizate;
- `src/security-boundary.js` incomplet, care exportă `loadSecurityConfig`, `corsForTrustedOrigin`, `requireCsrf`, `buildProfileSearch` și `renderProfileCard`;
- rute pentru căutare, actualizare autentificată prin cookie și card de profil randat pe server.

Vulnerabilitățile sunt dovezi didactice delimitate. Trecerea exercițiului nu certifică securitatea aplicației pentru producție.

## Sarcina ta

Repară verificările de securitate furnizate pentru origini, CSRF, interogări ale bazei de date, datele profilului afișate și secrete. Verifică dacă atacurile furnizate eșuează, iar cererile legitime funcționează în continuare.

Lucrează în proiectul `student/` furnizat. Modifică doar `src/security-boundary.js`. Cerințele detaliate precizează cazurile, formele datelor și restricțiile pe care trebuie să le respecți. Folosește testele și instrucțiunile de pornire furnizate pentru verificare.

## Comportament obligatoriu

- `loadSecurityConfig(env)` impune un `APP_SESSION_SECRET` nevid de minimum 32 de octeți și o listă nevidă de origini exacte; nu furnizează fallback și nu expune secretul.
- `corsForTrustedOrigin` emite `Access-Control-Allow-Origin` numai pentru o origine configurată exact, adaugă `Vary: Origin`, permite credențiale numai originilor de încredere și tratează preflight-ul fără reflexie arbitrară ori confuzie de sufix.
- Cererile fără `Origin` rămân valide unde ruta le permite; originile explicit neîncrezătoare primesc `403 origin_forbidden` înaintea operațiilor sensibile.
- `requireCsrf` protejează numai metodele nesigure autentificate prin cookie și compară tokenul sesiunii cu `X-CSRF-Token` folosind comparatorul în timp constant furnizat. Tokenurile absente/incorecte produc `403 csrf_failed` înaintea mutației.
- `buildProfileSearch(term)` normalizează și limitează lungimea unui șir, apoi întoarce SQL constant cu parametri placeholder; metacaracterele rămân date.
- `renderProfileCard(profile)` encodează corect contextele de text și atribut, acceptă numai URL-uri avatar `https:` sau fallback-ul local fix și nu permite marcaj ori URL executabil.
- Erorile publice nu includ secrete, detalii SQL, stack-uri sau token-uri CSRF/sesiune.
- Controalele sunt pure ori locale cererii, acceptă configurații independente și propagă eșecurile neașteptate către tratarea centralizată sanitizată.

## Constrângeri

- JavaScript ESM, Express 5.1.0, Node.js LTS, fetch nativ, repository-ul parametrizat furnizat și lockfile fixat.
- Implementează numai `src/security-boundary.js`; păstrează dovezile, rutele, repository-ul, autentificarea, contractul de configurare, testele și dependențele.
- Nu adăuga pachete CORS/CSRF/template/validare/SQL/securitate; scopul este inspectarea limitelor mici.
- Nu monta dovezile nesigure, nu slăbi testele, nu accepta CORS wildcard cu credențiale, nu folosi potrivirea parțială a originii, nu concatena SQL, nu interpola HTML brut, nu permite URL-uri `javascript:`/data, nu compara secrete prin egalitate obișnuită și nu furniza un secret implicit.

## Criterii observabile de finalizare

- Trasele păstrate demonstrează expunerea credențialelor către origini arbitrare, mutația CSRF, injectarea SQL, XSS și secretul fallback.
- Trasele reparate resping sau encodează aceleași intrări, păstrând funcționale căutarea, actualizarea și randarea normale.
- Capturile repository-ului dovedesc parametrizarea și absența mutației după refuzurile de origine/CSRF.
- Configurația și erorile nu expun secrete ori token-uri, iar configurațiile independente nu se contaminează.
- Verificările trec și se modifică numai `src/security-boundary.js`.

## Plan de validare (pentru autorii cursului)

### Verificări de bază

- Contractul repository-ului, rutele, autentificarea, randarea, configurația și erorile funcționează cu probe sigure.
- Dovezile nesigure reproduc independent constatările și rămân explicit nemontate.

### Verificări ale obiectivului

- Validarea secretului/listelor, fără fallback, scurgeri sau contaminare.
- CORS exact cu credențiale, `Vary`, preflight, origine absentă și refuz ostil.
- Matrice CSRF sigur/nesigur, comparator constant și întreruperea mutației.
- Căutare parametrizată și limitată pentru intrări normale și ostile.
- Encodare de text/atribut/URL pentru conținut normal și XSS.
- Eșecuri propagate, erori publice stabile și absența tiparelor nesigure.

### Verificări de regresie

- Autentificarea și autorizarea rămân limite separate.
- Sănătatea, căutarea, actualizarea, cardul, JSON-ul malformat, rutele necunoscute și recuperarea rămân funcționale.
- Dovezile rămân identice, nemontate și etichetate drept neadecvate producției.
- Nu apar dependențe, secrete comise, dump-uri de mediu sau afirmații de securitate completă.

## Notă pentru autori — pregătirea proiectului inițial

După validarea referinței, copiază referința și înlocuiește numai `src/security-boundary.js` cu adaptoare către dovezile nesigure și un marcaj vizibil de audit. Aplicația și demonstrațiile rămân executabile; infrastructura sigură trece, iar obiectivele eșuează prin cele cinci constatări documentate.

Dovezile sunt identice în ambii arbori și demonstrează defecte fără a dezvălui controalele reparate. Soluția sigură nu este duplicată în teste, fixture-uri, comentarii sau alte module.

## Sarcină pentru Codex

> Repară verificările de securitate furnizate pentru origini, CSRF, interogări ale bazei de date, datele profilului afișate și secrete. Verifică dacă atacurile furnizate eșuează, iar cererile legitime funcționează în continuare. Modifică doar `src/security-boundary.js`. Citește această specificație și codul furnizat înainte să editezi. Respectă comportamentul cerut, intrările/ieșirile exacte și restricțiile de aici. Păstrează testele și infrastructura furnizată. Rulează verificările documentate și spune ce trece, ce eșuează și de ce. Explică modificările ca să le pot inspecta.

## Sarcină de depanare/extensie

- Înlocuiește apartenența exactă a originii cu `origin.endsWith("example.test")`, încearcă `https://notexample.test`, explică ocolirea prin confuzie de sufix, apoi restaurează originile exacte și regresia ostilă.

## În afara domeniului

- CSP complet, limitarea ratei, blocarea contului, implementarea parolelor/sesiunilor, detalii ale driverului bazei de date, integrare DOMPurify/motor de șabloane, rotația cheilor, manager de secrete, certificare prin testare de penetrare sau aprobare de securitate pentru producție.

## Clientul de browser furnizat

Primești un client complet în `public/`, în ambele versiuni. El apelează backend-ul real și afișează răspunsurile HTTP și rezultatele asincrone. Păstrează clientul când implementezi obiectivul existent. Pagina rămâne disponibilă în starter și afișează erorile sau comportamentul intenționat incomplet al backend-ului; nu conține o a doua implementare a sarcinii lipsă. HTML, CSS, fetch și WebSocket native nu cer dependențe frontend noi. Verifică în browser o interacțiune reușită și cel puțin una refuzată sau eșuată.
