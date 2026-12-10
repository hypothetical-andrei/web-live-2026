# Parole și MFA cu o aplicație de autentificare

## Concept demonstrat

Parola verifică primul factor. Un cod real bazat pe timp confirmă al doilea factor înainte de emiterea tokenului API.

## De ce apare în curs

Face vizibile înrolarea, autentificarea parțială și autentificarea completă prin cereri SPA–REST reale. Scriptul separat de parole demonstrează în continuare hash-ul cu salt.

## Ce observați

1. Deschideți pagina și verificați parola furnizată pentru Mira. API-ul returnează **202 și o verificare suplimentară**, fără token de acces.
2. La prima autentificare, scanați codul QR cu o aplicație compatibilă TOTP sau introduceți manual cheia. Folosiți un cont bazat pe timp: SHA1, șase cifre, 30 de secunde. Confirmați cu un cod din aplicație.
3. Doar un cod valid returnează **201 și un token API**. `/api/me` și `/api/cats` funcționează acum. ID-ul verificării intermediare trimis ca Bearer nu permite accesul la API.
4. Revocați tokenul și autentificați-vă din nou. Cheia și codul QR nu mai apar: folosiți aplicația deja înrolată. Un cod folosit în același interval este refuzat; așteptați codul următor.
5. Verificarea suplimentară expiră după două minute. Cinci încercări eșuate de parolă sau cod blochează contul demonstrativ timp de 30 de secunde, inclusiv după pornirea unor verificări noi. Tokenurile API durează un minut.

## Rulare și inspectare

Folosiți Node.js 24 LTS. În acest director:

```bash
npm ci
npm start
```

Deschideți http://127.0.0.1:3000. Contul este `mira`, parola `violet meadow quiet river`. În alt terminal:

```bash
npm test
npm run passwords
```

Repornirea serverului șterge înrolarea, tokenurile și contoarele. Ștergeți contul vechi din aplicația de autentificare și înrolați-l din nou. Reîncărcarea paginii pierde doar tokenul și verificarea din memoria clientului; nu resetează înrolarea de pe server. Păstrați ceasurile telefonului și serverului rezonabil de apropiate. Telefonul nu trebuie să acceseze localhost: calculează codurile local, folosind secretul și ceasul său.

## Explicație

- `passwords.mjs` păstrează derivarea scrypt cu salt, verificarea și politica demonstrativă de alegere. `example.mjs` rămâne scriptul independent pentru hash-uri.
- `auth.mjs` păstrează starea demonstrativă a contului, verificărilor și tokenurilor, precum și numărul eșecurilor pe cont.
- `auth-router.mjs` oferă `POST /auth/login` și `POST /auth/mfa`; `DELETE /auth/tokens/current` verifică tokenul înainte de revocare. Limita de încercări acoperă autentificarea și MFA, astfel încât blocarea nu împiedică revocarea.
- `mfa.mjs` folosește [OTPAuth](https://github.com/hectorm/otpauth) pentru secretul TOTP, URI-ul de înrolare și verificare. [qrcode](https://github.com/soldair/node-qrcode) transformă local URI-ul într-un PNG; niciun serviciu extern nu primește secretul. Un cod generat de aplicație confirmă înrolarea înainte de activarea secretului.
- `authentication.mjs` protejează API-ul prin `router.use(authenticate)` inițial din `api-router.mjs`. Consultă doar tokenurile API emise, nu verificările MFA în curs.
- O singură verificare în curs pe cont limitează demonstrația. O nouă etapă cu parolă o înlocuiește, iar succesul o consumă. Diferența zero la validare este un rezultat valid. Contorul acceptat se păstrează pentru a refuza reutilizarea codului între verificări diferite; o fereastră de ±1 interval permite mici diferențe de ceas.

SPA-ul nu generează niciodată codul TOTP. Afișează secretul doar la configurarea inițială și șterge panoul de înrolare după finalizare. Răspunsurile ulterioare de autentificare nu divulgă secretul. Tokenurile și verificările rămân în memoria paginii; credențialele și datele de înrolare nu sunt înregistrate în jurnal.

Această demonstrație locală, cu un singur cont, folosește credențiale publice și stocare volatilă. Nu este un serviciu de identitate pentru publicare: înrolarea, resetarea și recuperarea reale necesită controale suplimentare, stocare persistentă protejată și limite distribuite, rezistente la abuz. TOTP necesită un secret comun recuperabil, protejat la stocare, nu transformat ca o parolă în hash; codurile pot fi furate prin phishing. Folosiți HTTPS în afara acestei demonstrații locale izolate. Consultați [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) și [recomandările OWASP pentru MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html).

## Variații

Comparați o verificare expirată cu un token API expirat. Încercați un cod greșit, unul reutilizat și unul nou, din intervalul următor. Urmăriți aceleași cereri în [mfa-trace.md](mfa-trace.md). Explicați de ce acest flux local cu doi factori nu este OAuth 2.0; cursul discută separat accesul delegat.

## Validare

`npm test` verifică înrolarea și confirmarea prin HTTP real, codul QR și URI-ul, expirarea verificării și a tokenului, coduri greșite, vechi și reutilizate, revocarea, limita pe cont, un vector publicat în RFC și verificările parolelor. Dovezile din browser și verificarea dependențelor sunt consemnate în [validation.md](../../../validation.md).
