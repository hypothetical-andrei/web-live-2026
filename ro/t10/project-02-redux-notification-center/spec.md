# Specificația exercițiului — Centrul de notificări Redux Toolkit

## Unitate

Unitatea 10 — Starea clientului și arhitectura frontend

## Obiectiv de învățare

Implementează slice-ul de notificări în Redux Toolkit. Păstrează notificările partajate după ID și gestionează încărcarea asincronă fără ca o cerere veche să suprascrie una nouă.

## De ce există acest exercițiu

Redux devine util când mai multe rute îndepărtate și elemente persistente ale structurii coordonează aceleași entități și același ciclu de viață al cererii — nu pentru că o aplicație folosește React. Numărul notificărilor din antet, ruta listei și ruta de detaliu trebuie să fie consecvent după operațiile de reîmprospătare și marcare drept citit. Trebuie să vadă ce elimină Redux Toolkit, ce decizii rămân și ce trebuie păstrat în continuare local.

## Cunoștințe preliminare

- Proprietatea Context/reducer din Proiectul 1 și limitele rutării/API din Unitatea 09.
- Imuabilitatea reducer-ului, stările eșecurilor asincrone, adaptoarele injectate și ID-urile stabile.

## Context inițial

Ai primit o aplicație React 19 + Vite + React Router + Redux Toolkit cu:

- rute furnizate, insigna notificărilor necitite din antet, vizualizări ale listei/detaliilor notificărilor, filtru local al listei, CSS, fixture-uri și stări accesibile;
- un `notificationsApi` asincron furnizat, injectat prin `extraArgument` al thunk-ului, cu un comportament determinist pentru amânare/eșec și fără HTTP direct în slice;
- fabrica store-ului furnizată și utilizarea selectorului/dispatch-ului tipizată prin convenție;
- `src/store/notifications-slice.js` incomplet, care trebuie să exporte adaptorul/reducer-ul slice-ului, acțiunile, thunk-urile și selectorii denumiți de consumatori;
- teste clasificate și fișier lock fixat.

Domeniul centralizat este format din notificările normalizate împreună cu starea cererilor de încărcare a listei și marcare drept citit. Ruta actuală, ID-ul rutei selectate, filtrul local `all/unread` și afișarea temporară a panoului nu aparțin Redux.

## Sarcina ta

Implementează slice-ul de notificări în Redux Toolkit. Păstrează notificările partajate după ID și gestionează încărcarea asincronă fără ca o cerere veche să suprascrie una nouă.

Lucrează în proiectul `student/` furnizat. Modifică doar `src/store/notifications-slice.js`. Cerințele detaliate precizează cazurile, formele datelor și restricțiile pe care trebuie să le respecți. Folosește testele și instrucțiunile de pornire furnizate pentru verificare.

## Comportament necesar

- Folosește `createEntityAdapter` cu ID-uri șir stabile și ordonare de la cel mai nou după `createdAt`, fără a modifica payload-urile furnizate.
- Folosește `createAsyncThunk` pentru reîmprospătarea listei și marcarea drept citit, obținând `notificationsApi` din `extraArgument` al thunk-ului și returnând valori stabile de respingere în locul erorilor interne brute.
- Urmăriți explicit starea inițială/loading/succeeded/failed a reîmprospătării și o limită pending/eroare per ID pentru marcarea drept citit.
- La reîmprospătarea reușită, înlocuiți autoritativ datele normalizate ale serverului; o reîmprospătare mai veche și învechită nu trebuie să suprascrie rezultatul unei cereri mai noi.
- La marcarea drept citit reușită, inserați sau actualizați notificarea autoritativă returnată; nu comutați optimist `read` înainte de confirmare.
- O reîmprospătare eșuată păstrează entitățile existente și expune un mesaj stabil care permite reîncercarea; o marcare drept citit eșuată păstrează starea entității și înregistrează numai eșecul stabil al acelui ID.
- Exportați selectori pentru notificările ordonate, notificarea după ID, numărul celor necitite, starea/eroarea reîmprospătării și starea marcării per ID, fără a duplica în stare tablouri/numere derivate.
- Păstrează toți selectorii exportați siguri pentru cheia-rădăcină configurată și ID-urile necunoscute.
- Păstrează instanțele independente ale store-ului și resetează toate metadatele cererilor prin acțiunea de resetare furnizată, folosită de teste.

## Constrângeri

- JavaScript, React 19, React Router, Vite, versiunea curentă fixată Redux Toolkit, ESM și fișier lock.
- Implementează numai `src/store/notifications-slice.js`; păstrează fabrica store-ului, contractul adaptorului, componentele/rutele, testele, fixture-urile, CSS-ul și dependențele.
- Numai API-uri Redux Toolkit; fără vechiul `createStore`, utilitare imuabile scrise manual, pachet middleware Redux, înlocuire cu React Context, RTK Query, `fetch` direct, actualizare optimistă, starea rutei sau filtrul local în slice.
- Identitatea cererii asincrone trebuie să fie explicită și deterministă în cazul soluționării amânate.

## Criterii observabile de finalizare

- Numărul notificărilor necitite din antet, ordonarea/filtrul listei și starea citită din detalii sunt consecvente pe parcursul navigării și după operațiile confirmate de server.
- Încărcarea, eșecul păstrat al reîmprospătării, starea trimiterii per ID și reîncercarea sunt accesibile și exacte.
- Verificările amânate demonstrează că cea mai recentă reîmprospătare câștigă și că marcarea drept citit nu este publicată optimist.
- Două store-uri configurate cu API-uri injectate diferite rămân izolate.
- Compilarea, verificările clasificate, auditul și verificarea de bază în browser trec; numai `src/store/notifications-slice.js` se modifică.

## Plan de validare (pentru autorii cursului)

### Verificări de bază

- Injectarea fabricii store-ului, fixture-ul API, rutele/componentele, filtrul local al listei, inițializarea ruterului și un slice simplu de verificare furnizat funcționează independent de slice-ul obiectivului.

### Verificările obiectivului

- Normalizarea/ordonarea adaptorului și înlocuirea imuabilă și autoritativă la reîmprospătare.
- Reîmprospătare pending/reușită/eșec păstrat/reîncercare și identitatea celei mai recente cereri.
- Marcare drept citit pending/confirmată/eșuată per ID fără schimbare optimistă.
- Selectorii pentru necitite/ordine/după ID/stare/eroare și comportamentul pentru ID necunoscut.
- Sincronizarea antetului/listei/detaliilor pe parcursul navigării.
- Instanțe independente store/API, resetare și interdicțiile din sursă.

### Verificări de regresie

- Compilarea de producție și punctul de intrare în browser rămân funcționale.
- Identitatea rutei și filtrul local `all/unread` rămân în afara Redux.
- API-ul/fabrica store-ului/componentele furnizate nu conțin o implementare duplicată a reducer-ului.
- Nu este introdus niciun API Redux vechi, detaliu HTTP direct, publicare a erorii brute sau modificare a fixture-ului.

## Notă pentru autori — pregătirea proiectului inițial

După validarea referinței, copiați referința și înlocuiți numai `src/store/notifications-slice.js` cu un modul slice indisponibil, care păstrează importurile/exporturile necesare și limitele TODO focalizate pentru acțiuni/thunk-uri/selectori. Construirea store-ului, rutarea, filtrul local, fixture-urile, API-ul, compilarea și verificările de bază rămân funcționale; obiectivele domeniului notificărilor eșuează la contractul reducer-ului indisponibil.

Niciun slice/thunk/selector complet nu rămâne în teste, fabrica store-ului, comentarii, pachete generate sau fișiere alternative.

## Sarcină Codex

> Implementează slice-ul de notificări în Redux Toolkit. Păstrează notificările partajate după ID și gestionează încărcarea asincronă fără ca o cerere veche să suprascrie una nouă. Modifică doar `src/store/notifications-slice.js`. Citește această specificație și codul furnizat înainte să editezi. Respectă comportamentul cerut, intrările/ieșirile exacte și restricțiile de aici. Păstrează testele și infrastructura furnizată. Rulează verificările documentate și spune ce trece, ce eșuează și de ce. Explică modificările ca să le pot inspecta.

## Sarcină de depanare/extindere

- Elimină protecția ID-ului cererii de reîmprospătare, soluționați o reîmprospătare mai nouă înaintea uneia mai vechi, observă revenirea insignei/listei și restaurați publicarea numai pentru cea mai recentă. Compară această protecție cu identitatea reîmprospătării deținută de componentă din Unitatea 09.

## În afara scopului

- Autentificare, WebSockets, persistență, RTK Query, revenire optimistă, paginare, service workers sau livrarea notificărilor în producție.
