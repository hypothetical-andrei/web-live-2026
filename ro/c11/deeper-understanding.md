# Aprofundare — securitatea SPA și REST

Lecturi opționale după acest curs:

- [OWASP: autorizare](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — verificarea fiecărei cereri, privilegii minime și relațiile dintre utilizatori și resurse.
- [OWASP: stocarea parolelor](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — alegerea unei funcții de derivare întreținute și reglarea costului.
- [NIST: parole](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver) — lungime, refuzul parolelor compromise și suport pentru manageri de parole.
- [OWASP: MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) — factori, înrolare, recuperare și riscuri de phishing.
- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) — citirea răspunsurilor în browser, origini exacte și verificare prealabilă; comparați cu autentificarea API-ului.
- [OWASP: CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) și [prevenirea XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) — granițe de încredere diferite, inclusiv în SPA-uri.
- [OWASP: jurnale](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — câmpuri utile pentru audit, excluderea datelor sensibile și protejarea jurnalelor.
- [Primii pași cu ZAP](https://www.zaproxy.org/getting-started/) și [contexte](https://www.zaproxy.org/docs/desktop/start/features/contexts/) — inspectarea prin proxy și testarea într-un domeniu ales explicit.

- [Cadrul OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749.html), [PKCE](https://www.rfc-editor.org/rfc/rfc7636.html) și [recomandările de securitate OAuth](https://datatracker.ietf.org/doc/html/rfc9700) — acces delegat la API și fluxul modern cu cod pentru clienți publici. Citiți descrierile vechi ale fluxurilor în lumina recomandărilor actuale.
- [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html) — identitate pentru autentificare, ID token și diferența față de tokenurile de acces la API.
- [OTPAuth](https://github.com/hectorm/otpauth) și [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) — înrolarea și verificarea bazată pe timp folosite în exemplul 04.
