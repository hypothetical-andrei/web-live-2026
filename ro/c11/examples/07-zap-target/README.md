# Țintă ZAP intenționat vulnerabilă

## Concept demonstrat

Un scanner poate găsi o vulnerabilitate XSS reflectată reală și lipsa unor antete de protecție într-o aplicație locală de test. O comparație sigură arată reparația relevantă.

## De ce apare în curs

Un instrument de securitate necesită o constatare observabilă. Ținta este separată de jurnalul de audit: scanarea găsește probleme; jurnalizarea înregistrează procesarea aplicației.

## Ce observați

SPA-ul încarcă lista publică de pisici din `/api/cats`. Legătura și formularul duc la `/preview?name=Luna`. Ruta introduce intenționat `name` direct într-un context text HTML. `/preview-safe` codifică aceeași valoare și adaugă antete de protecție. Limita de lungime nu repară injectarea de HTML.

## Rulare și inspectare

```bash
npm ci
npm start
```

Deschideți http://127.0.0.1:4307. Serverul ascultă doar local și folosește date fictive. Este intenționat vulnerabil: păstrați-l local și nu introduceți informații reale. `PORT` poate selecta alt port local; actualizați corespunzător domeniul ZAP. Rulați `npm test` în alt terminal.

[Pașii pentru ZAP](zap-review.md) descriu proxy-ul, domeniul testării, scanarea și comparația. Nu este necesară autentificarea, deoarece ținta expune intenționat un registru și o previzualizare publice; exemplele de API protejat rămân separate.

## Explicație

`preview-router.mjs` conține perechea vulnerabilă/reparată. Ramura nesigură interpolează direct parametrul în corpul HTML; cea sigură îl codifică. `api-router.mjs` furnizează o resursă REST publică, iar `public/client.js` afișează JSON-ul prin textContent. ZAP poate găsi previzualizarea prin legături obișnuite și un formular GET, fără un flux complex de autentificare.

Pentru o dovadă locală fără efecte distructive, setați `name` la `<script>document.body.dataset.zapProof="executed"</script>`. Pe pagina vulnerabilă, browserul setează acel marcaj. Pe pagina sigură, același șir este afișat ca text și nu se execută. Nu există o rută de extragere a datelor sau date reale ale utilizatorilor. Răspunsul vulnerabil nu are intenționat CSP sau antet împotriva încadrării; constatările pasive completează constatarea activă XSS, nu o înlocuiesc.

Constatările ZAP așteptate includ [XSS reflectat, 40012](https://www.zaproxy.org/docs/alerts/40012/) și [lipsa protecției anti-clickjacking, 10020](https://www.zaproxy.org/docs/alerts/10020/). Regulile, extensiile și versiunea influențează raportul exact. Ruta sigură este o comparație punctuală, nu dovada că întregul laborator este reparat. Păstrați vulnerabilitatea intenționată când studiați scannerul; proiectul separat Audit de securitate din tutorial rămâne exercițiul de reparare.

## Variații

Comparați răspunsurile vulnerabil și sigur pentru aceeași intrare. Identificați alerta care dovedește execuția scriptului și pe cea care raportează o protecție absentă. Explicați de ce o scanare fără alerte nu dovedește politica de proprietate asupra resurselor.

## Validare

`npm test` dovedește reflectarea intenționată, comparația codificată, diferențele de antete, rutele ușor de găsit și comportamentul REST normal. Chrome verifică execuția reală a unui script fără efecte distructive pe ruta vulnerabilă și afișarea ca text pe cea sigură. Dovezile scannerului sunt consemnate în [validare](../../../validation.md).
