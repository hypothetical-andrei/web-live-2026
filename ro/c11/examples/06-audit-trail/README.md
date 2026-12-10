# Jurnal de audit cu Winston

## Concept demonstrat

Două middleware-uri capturează contextul cererii, apoi înregistrează rezultatul procesării înainte de trimiterea răspunsului HTTP. Identitatea autentificată provine din `req.user`.

## De ce apare în curs

Arată cum operațiile permise, refuzurile și erorile produc un istoric structurat al aplicației, separat de un scanner de securitate.

## Ce observați

Autentificați-vă ca Mira, redenumiți c1, încercați c2, apoi trimiteți un nume gol pentru c1. Rezultatele sunt 200, 403 și 400. Autentificați-vă ca Alex și citiți jurnalul: înregistrările indică Mira, acțiunea, ținta, starea, codul rezultatului și durata. Mira nu poate citi jurnalul. O cerere API anonimă este și ea înregistrată, cu autor null.

## Rulare și inspectare

```bash
npm ci
npm start
```

Deschideți http://127.0.0.1:3000. Folosiți `mira` sau `alex`, cu parola `violet meadow quiet river`. Rulați `npm test` în alt terminal. `AUDIT_LOG_DIR` poate selecta alt director pentru jurnal.

Directorul implicit `logs/` este în afara `public/` și este ignorat de Git. Fiecare linie din `audit-YYYY-MM-DD.log` este JSON. Vizualizarea jurnalului citește ultimele 100 de evenimente păstrate, inclusiv din arhive gzip. `/api/audit` necesită `audit:read`; nu servește fișiere arbitrare.

## Explicație

```text
beginAudit: ID-ul cererii, momentul și timpul de început
  → routerele de autentificare/API
  → autentificarea stabilește req.user
  → permisiuni, verificări de resursă și handler
  → res.locals.result sau next(HttpError)
  → errorResult transformă erorile în rezultate fără detalii interne
  → auditAndRespond înregistrează rezultatul, apoi îl trimite
```

`audit.mjs` conține middleware-ul inițial și pe cel final. `beginAudit` rulează înaintea parsării/autentificării și generează `X-Request-Id`. `auditOperation` stabilește acțiunea și ținta înaintea verificărilor endpoint-ului. `auditAndRespond` citește autorul verificat din `req.user` și înregistrează doar date permise: stare, rezultat, cod ales de server și durată. Apoi trimite JSON sau răspunsul 204. Handler-ele și verificările trebuie să urmeze acest flux, nu să trimită răspunsul mai devreme.

Autentificarea rămâne primul `router.use(authenticate)` al routerului API. Refuzurile de autentificare, permisiune sau proprietate apelează `next(HttpError)`; handler-ele reușite stabilesc `res.locals.result` și apelează `next()`. Corpul răspunsului rămâne separat de jurnal: nu se copiază parole, tokenuri brute, antete arbitrare, parametri de căutare sau corpuri de cerere/răspuns. Autentificarea și revocarea urmează același flux; erorile neașteptate devin `internal_error`, nu urme de stivă.

`audit-log.mjs` configurează [Winston](https://github.com/winstonjs/winston) cu [DailyRotateFile](https://github.com/winstonjs/winston-daily-rotate-file): format JSON, fișiere zilnice, rotație după aproximativ 1 MiB, arhive gzip și păstrarea fișierelor gestionate timp de șapte zile. Fișierul de metadate urmărește retenția; nu este jurnalul aplicației. Succesul folosește info, refuzul 4xx folosește warn, iar eșecul 5xx folosește error. Erorile de fișier sunt raportate separat, fără date sensibile din cerere. Oprirea golește coada și închide logger-ul.

Apelul de jurnalizare are loc **înainte de trimiterea răspunsului**, nu într-un ascultător finish. Winston scrie asincron: punerea unei înregistrări în coadă nu garantează fsync sau primirea răspunsului de către client. Rotația fișierelor nu le face imposibil de modificat și nu creează o tranzacție atomică împreună cu actualizarea pisicii. Un istoric durabil pentru cerințe stricte necesită o politică explicită de stocare și erori; demonstrația locală nu pretinde acest lucru. Conturile și pisicile rămân volatile, iar jurnalele supraviețuiesc repornirii până la eliminarea prin retenție.

## Variații

Comparați redenumirea reușită, proprietarul greșit, resursa absentă, numele invalid și accesul neautentificat. Asociați `X-Request-Id` cu ID-ul evenimentului. Explicați de ce un corp care declară alt autor nu poate schimba atribuirea și de ce citirea jurnalului necesită autorizare separată.

## Validare

`npm test` verifică jurnalizarea înainte de antete, autorul de încredere, rezultatele fără detalii interne, lipsa credențialelor/corpurilor din jurnal, autentificarea/expirarea/revocarea, persistența JSON reală, rotația după dimensiune, retenția și citirea arhivelor gzip. Verificările Chrome folosesc interfața reală și fișierele rotite. Consultați [validarea](../../../validation.md).
