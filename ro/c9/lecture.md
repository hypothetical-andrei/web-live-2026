# Cursul 09 — Rutare, formulare și React full-stack

## Obiective de învățare

La finalul cursului, ar trebui să puteți compune ecrane cu rute imbricate, reface opțiunile listei din URL după reîncărcare, construi un hook mic pentru preferințele păstrate în browser, să gestionați datele nesalvate și starea salvării și să folosiți răspunsul serverului pentru datele afișate ca salvate. Veți putea separa cererile HTTP într-un adaptor și configura serverul astfel încât o pagină să poată fi deschisă direct prin URL.

## Urmăriți o notiță de la URL la datele salvate

Deschideți o notiță la `/notes/42/edit`. URL-ul furnizează ID-ul notiței. Componenta păstrează textul pe care îl editați. Răspunsul API furnizează notița salvată efectiv de server. Înainte să ruleze React, serverul web trebuie să livreze HTML-ul și JavaScript-ul aplicației.

Separați acești pași. Tastarea nu salvează; pornirea cererii nu confirmă salvarea; o rută care funcționează după un clic poate totuși eșua la reîncărcare. Veți urmări navigarea, editarea, salvarea și încărcarea directă în exemple concrete.

## Starea URL și rutarea clientului

### 1. Rutarea clientului schimbă ecranul fără încărcarea unui document nou

O **aplicație cu o singură pagină (SPA)** încarcă documentul inițial și actualizează ecranul la navigarea internă. Un **router client**, precum React Router, asociază locația browserului cu componente. URL-ul și istoricul există în continuare: utilizatorul poate copia adresa, reîncărca, deschide direct sau reveni cu Back.


`BrowserRouter` citește ruta din calea URL-ului; `HashRouter` o citește din fragmentul de după `#`. Ambele pot afișa același arbore de rute, dar serverul primește căi diferite pentru document. [Comparația routerelor](examples/05b-router-types/) leagă această alegere de deschiderea directă a paginii.

### 2. URL-urile fac stările reproductibile

Puteți salva un URL în marcaje, îl puteți trimite altcuiva sau îl puteți deschide într-o filă nouă. Aceeași adresă trebuie să identifice același ecran și după reîncărcare sau revenirea prin istoric.

### 3. Calea selectează un ecran

`/notes`, `/notes/new`, `/notes/:noteId` și `/notes/:noteId/edit` reprezintă stări distincte ale aplicației.

### 4. Citiți ID-ul resursei din parametrul rutei

În `/notes/:noteId`, `:noteId` este un parametru de cale: partea care variază. Pentru `/notes/42?view=compact`, valoarea lui este `"42"`; parametrul de interogare `view` are separat valoarea `"compact"`. Citiți ID-ul din rută în loc să păstrați încă o valoare pentru ID-ul selectat care poate contrazice URL-ul.

### 5. Afișați componentele rutate în interiorul unui părinte comun

Arborele de rute descrie atât URL-urile, cât și componentele afișate împreună. Componenta părinte afișează titlul și navigarea comune, iar `<Outlet />` afișează componenta rutei copil potrivite. O rută index este copilul implicit, afișat la URL-ul exact al părintelui. Căile copiilor sunt relative la calea părintelui.

```jsx
<Route path="/notes" element={<NotesLayout />}>
  <Route index element={<List />} />
  <Route path=":noteId" element={<NoteLayout />}>
    <Route index element={<Overview />} />
    <Route path="history" element={<History />} />
  </Route>
</Route>
```

La `/notes/42/history`, NotesLayout conține NoteLayout, iar NoteLayout conține History. Fiecare părinte are nevoie de propriul Outlet. List și NoteLayout sunt copii alternativi ai NotesLayout; Overview și History sunt copii alternativi ai NoteLayout. Nu sunt afișați toți simultan. Părintele poate conține și componente obișnuite, precum o bară de instrumente sau un meniu lateral, lângă Outlet. React Router selectează copilul rutat; restul ecranului este compus prin JSX obișnuit.

### 6. Exemplu — componente rutate imbricate

[componentele rutate imbricate](examples/01-url-state-decoder/)

La `/notes/42/history`, conținutul istoricului apare în interiorul ambilor părinți. Titlul spațiului de lucru rămâne vizibil când se schimbă componenta copil. Încărcarea directă a URL-ului reconstruiește ierarhia componentelor; nu reface automat valorile useState după reîncărcarea documentului.

### 7. Exemplu — paginare, sortare și filtrare după reîncărcare

[lista cu stare păstrată prin URL](examples/02-reloadable-list-state/)

La `/notes?filter=active&sort=title_desc&page=2`, valorile controalelor și rezultatele sunt calculate din useSearchParams. Reîncărcarea sau deschiderea URL-ului într-o filă nouă reface aceleași opțiuni și aceleași rânduri pentru aceleași date. Nu păstrăm în useState alte copii ale paginii, sortării sau filtrului, care ar putea avea valori diferite de URL.

Urmați ordinea: citiți și validați parametrii, filtrați datele, sortați-le, apoi selectați pagina. Valorile invalide sunt înlocuite cu valori implicite sigure. Dacă pagina cerută depășește numărul de pagini, exemplul afișează ultima pagină validă fără să modifice URL-ul introdus. Schimbarea filtrului sau sortării resetează pagina la 1 și păstrează ceilalți parametri query. Astfel, utilizatorul nu rămâne pe o pagină care nu mai există după filtrare.

Fiecare schimbare explicită a controalelor adaugă o intrare în istoric. Back/Forward reface opțiunile anterioare. Linkurile spre detalii păstrează parametrii query, iar linkul de revenire îi transmite înapoi listei. Parametrii nu se păstrează automat când un link schimbă calea; verificați destinațiile Link. Starea componentei React se pierde la reîncărcarea completă. Parametrii din URL rămân deoarece browserul cere din nou aceeași adresă. localStorage poate reține preferințe personale între vizite, dar acestea nu sunt incluse într-un link partajat; datele salvate ale aplicației rămân pe server. Textul nesalvat al formularului nu aparține URL-ului listei.

Exemplul folosește șase notițe fixe și le filtrează și sortează local, pentru a izola lucrul cu URL-ul. Într-o aplicație mai mare, transmiteți aceleași opțiuni validate prin adaptor către un API cu paginare. URL-ul reface opțiunile cererii, nu o copie fixă a datelor de pe server, care se pot schimba.

### 7a. Alegeți unde păstrați starea

Reîncărcarea documentului creează un arbore nou de componente React. Un părinte care rămâne montat la navigarea în aplicație poate păstra valorile useState. Reîncărcarea completă sau repornirea browserului nu se poate baza pe acea memorie.

| Loc | Util pentru | După reîncărcare sau redeschidere |
| --- | --- | --- |
| Starea componentei | Interacțiunea curentă și textul nesalvat | Este recreată la încărcarea documentului |
| Parametrii query din URL | Pagină, sortare și filtru care pot fi partajate | Sunt recitiți când deschideți acel URL |
| localStorage | Preferințe reținute în acest browser | Sunt recitite pentru aceeași origine, dacă mai sunt disponibile |
| Server | Datele salvate ale aplicației | Sunt preluate prin API |

Nu copiați aceeași valoare activă în toate cele patru locuri. Decideți unde este păstrată și cum se aleg valorile implicite. Dacă folosiți împreună URL-ul și preferințele salvate, opțiunile explicite din URL trebuie să aibă prioritate, pentru ca un link partajat să funcționeze previzibil. Folosiți preferințele salvate doar pentru opțiunile lipsă, apoi valorile implicite fixe. Exemplul 02 folosește doar URL-ul; exemplul suplimentar de mai jos folosește doar stocarea browserului, pentru a face diferența vizibilă.

### 7b. Refolosiți logica de salvare printr-un hook propriu

Un **hook propriu** este o funcție al cărei nume începe cu `use` și care apelează hook-uri React pentru a oferi un comportament reutilizabil. Aici repetăm trei operații: citim preferința inițială, o păstrăm în starea React și salvăm modificările ulterioare. Componenta decide în continuare ce controale afișează.

```js
const [preferences, setPreferences, listSaved] = useLocalStorage(
  preferencesKey, defaults, isPreferences
);
const [compact, setCompact, compactSaved] = useLocalStorage(
  compactKey, false, isBoolean
);
```

Apelați hook-ul direct în corpul componentei, nu într-un handler de eveniment sau într-o condiție. Cele două apeluri refolosesc logica, dar au stări separate și chei de stocare diferite. Nu creează o stare comună a aplicației. Schimbarea modului compact nu resetează filtrul sau pagina. Folosirea aceleiași chei în două componente nu ar sincroniza automat starea lor React; acest hook nu urmărește modificările făcute din alte locuri.

### 7c. Urmăriți inițializarea, afișarea și salvarea

Inițializarea și salvarea în [`useLocalStorage.js`](examples/02b-local-storage-hook/src/useLocalStorage.js):

```js
const [value, setValue] = useState(
  () => readStoredValue(key, initialValue, isValid)
);
useEffect(() => {
  setIsPersistent(writeStoredValue(key, value));
}, [key, value]);
```

Funcția de inițializare citește și validează valoarea stocată când hook-ul este montat. Nu scrie în timpul randării. Funcția setValue schimbă starea React, iar componenta este afișată cu valoarea nouă. Efectul sincronizează apoi valoarea cu stocarea. Sunt acceptate și actualizări bazate pe valoarea anterioară, precum `setCompact(previous => !previous)`. Nu scrieți în storage din funcția de actualizare; React o poate apela de mai multe ori la verificările din dezvoltare.

Păstrați cheia fixă cât timp hook-ul este montat; schimbarea ei nu face parte din contractul acestui exemplu mic. Aplicația Vite este afișată în browser; hook-ul nu oferă o soluție pentru randare pe server și hidratare. La fiecare montare se citește valoarea salvată, dar modificările externe nu sunt urmărite continuu. La prima montare, efectul salvează și valoarea implicită dacă datele lipseau sau erau invalide.

### 7d. Exemplu — refaceți preferințele după redeschidere

[localStorage și un hook propriu](examples/02b-local-storage-hook/)

Cu filtrul Active, sortarea descrescătoare după titlu, pagina 2 și Listă compactă activată, rezultatele sunt HTTP și Forms. Reîncărcarea sau redeschiderea browserului la aceeași adresă reface controalele și rezultatele dacă datele acelei origini sunt păstrate. Spre deosebire de exemplul 02, opțiunile nu apar în URL; copierea adresei în alt browser nu le transmite.

În DevTools → Application → Local Storage, cheile cu versiune `lecture09:list:v1` și `lecture09:compact:v1` păstrează șiruri JSON. Obiectul listei conține filtrul, sortarea și pagina; cealaltă cheie păstrează o valoare booleană. Schimbarea filtrului sau sortării readuce pagina la 1. Revenirea la opțiunile implicite ale listei nu modifică modul compact. Dacă pagina depășește rezultatele disponibile, funcția refolosită de selectare a listei afișează ultima pagină validă fără să rescrie numărul stocat.

### 7e. Verificați datele salvate și tratați erorile de stocare

Citirea JSON-ului poate eșua, iar un JSON valid poate avea o structură greșită. Exemplul validează fiecare valoare încărcată și folosește valorile implicite când datele sunt corupte sau au un format vechi. Versiunea din cheie arată formatul așteptat; o versiune viitoare poate transforma datele vechi sau poate porni de la valorile implicite. Atât accesul la storage, cât și scrierea pot produce erori. Hook-ul le tratează și afișează că modificările se păstrează doar în memorie, fără să blocheze formularul.

localStorage păstrează șiruri pentru o singură origine: protocol, gazdă și port. Schimbarea portului Vite duce la o altă zonă de stocare; de aceea demonstrația folosește un port fix. În mod normal, datele rămân după închiderea browserului, dar utilizatorul le poate șterge, sesiunile private le șterg la închidere, iar setările browserului pot bloca stocarea. Nu este o copie de siguranță sau o stocare de cont accesibilă de pe alte dispozitive. sessionStorage are o durată mai scurtă, legată de sesiunea paginii. Păstrați aici preferințe mici, nu date de autentificare sau singura copie a unor înregistrări importante. Scrierile sunt sincrone, deci evitați datele mari și scrierile foarte dese.

Hook-ul nu sincronizează file deschise sau mai multe apeluri care folosesc aceeași cheie. O soluție mai completă ar trebui să urmărească explicit modificările și să stabilească ce valoare câștigă la un conflict. Acestea sunt probleme separate; Cursul 13 tratează stocarea în browser mai larg. Pașii sunt: citire → validare → afișare → actualizarea stării → salvare → remontare și recitire.

### 8. Folosiți legături pentru navigare și navigate după o acțiune

`Link` din React Router afișează o legătură cu navigare pe client; `NavLink` poate indica și ruta activă. Utilizatorul păstrează comportamente precum deschiderea într-un alt tab. Folosiți `navigate(...)` când codul trebuie să schimbe ruta după un rezultat, precum salvarea reușită, în loc să imitați o legătură printr-un `div` clicabil.

### 9. Alegeți între adăugarea și înlocuirea unei intrări în istoric

Un **push** adaugă o intrare: navigarea listă–detalii–editare lasă locațiile accesibile prin Back. **Replace** înlocuiește intrarea curentă, de exemplu URL-ul formularului terminat cu cel al detaliilor salvate. `navigate(url, { replace: true })` schimbă istoricul; nu împiedică trimiterea cererilor HTTP duplicate. Trebuie în continuare să împiedicați retrimiterea formularului cât timp cererea este în curs și să aplicați regulile serverului pentru cereri repetate.

### 10. Testați URL-ul prin acces direct

Deschideți sau reîncărcați direct URL-ul de detalii. Dacă funcționează doar după navigarea din listă, verificați două cauze posibile: componenta se poate baza pe date primite doar la navigare sau serverul de producție nu livrează documentul inițial pentru acea cale. Sunt probleme separate ale clientului și serverului.

## Intermezzo 1 — URL și istoric


- Ce valori aparțin URL-ului și ce valori rămân în formular?
- De ce are nevoie un părinte cu rute copil de Outlet?
- Cum diferă opțiunile din URL de preferințele localStorage?

[u09-i1-* — Întrebări de recapitulare](intermezzo.gift)

## Formulare, stare confirmată de server și adaptoare

### 11. Datele editate în formular nu sunt încă date salvate

Valorile câmpurilor controlate se schimbă imediat în starea componentei. Aceasta nu modifică automat datele salvate de server. Ruta stabilește dacă creați sau editați o notiță și care este ID-ul ei; formularul păstrează textul nesalvat.

### 12. Urmăriți stările operației de salvare

1. Păstrați valorile nesalvate în formularul local.
2. Validați-le înainte să trimiteți cererea.
3. Afișați salvarea și împiedicați trimiterea repetată cât timp cererea este în curs.
4. La succes, folosiți resursa returnată și apoi schimbați ruta.
5. La eșec, afișați un mesaj de eroare accesibil și păstrați datele pentru corectare sau reîncercare.

O **mașină de stări** denumește aceste stări și schimbările permise între ele; aici vă ajută să nu afișați succes înainte să răspundă serverul.

### 13. Navigați numai după reușită

Nu goliți o ciornă și nu schimbați ruta doar pentru că a pornit o cerere. Așteptați răspunsul cu ID-ul și datele salvate de server.

### 14. Exemplu — politica de navigare a formularului

[politica de navigare a formularului](examples/03-form-navigation-policy/)

Un titlu gol produce un mesaj de validare, iar textul rămâne disponibil pentru corectare. Un titlu valid duce la `navigate(..., { replace: true })` după o salvare simulată printr-o întârziere și ID-ul fix 42. Nu se trimite nicio cerere HTTP. Înlocuirea intrării din istoric schimbă comportamentul Back; nu confirmă o scriere pe server.

### 15. Afișați resursa întoarsă de server

Puteți trimite un titlu cu spații la început și la sfârșit, iar serverul îl curăță și atribuie un ID nou. Folosiți notița întoarsă ca valoare salvată, nu o copie a formularului trimis. Serverul poate aplica și valori implicite, permisiuni sau modificări de la alți clienți, deci intenția locală nu stabilește singură datele salvate.

### 16. Separați datele salvate, datele formularului și starea cererii

Datele confirmate de server, textul nesalvat și starea cererii se actualizează în momente diferite. Dacă le amestecați, puteți afișa ca salvat un text pe care serverul l-a respins sau puteți pierde textul necesar unei reîncercări.

### 17. Exemplu — datele confirmate de server

[datele confirmate de server](examples/04-authoritative-server-state/)

Editarea schimbă textul local al formularului. Salvarea trimite o cerere către API-ul Express; numai răspunsul normalizat înlocuiește notița afișată ca salvată.

### 18. Încărcarea, starea goală, reușita și eroarea diferă

Încărcarea inițială nu are date confirmate. Încărcarea la reîmprospătare poate păstra date utile. Starea goală reprezintă date preluate cu succes, nu eșec.

### 19. Nu lăsați un răspuns vechi să înlocuiască datele unei cereri mai noi

Anulați cererea veche și verificați că numai cererea curentă poate actualiza starea. Un răspuns poate sosi după ce utilizatorul a trecut la altă notiță. Un adaptor de test sau o operație aproape încheiată poate returna totuși un rezultat după anulare; de aceea, verificarea cererii curente rămâne necesară.

### 20. Puneți detaliile HTTP într-un adaptor API

Un **adaptor** oferă componentei operații precum `list`, `create` și `update`, gestionând URL-urile, `fetch`, antetele, stările și JSON-ul. Pentru un răspuns de forma `{ data: note }`, extrage `note` înainte să întoarcă rezultatul. Interfața poate astfel trata notițele și interacțiunea fără să repete parsarea HTTP în fiecare componentă.

### 21. Exemplu — contractul adaptorului HTTP

[contractul adaptorului HTTP](examples/05-http-adapter-contract/)

Interfața React încarcă lista prin `api.list()` și deschide o notiță prin `api.get(id)`. Controalele și afișarea folosesc datele notiței; construirea URL-urilor, fetch, citirea JSON-ului și interpretarea codurilor HTTP rămân în adaptor.

```text
Componenta React → api.get(id) → cerere HTTP cu ID codificat → Express
Componenta React ← notiță sau eroare a adaptorului ← răspuns JSON ← Express
```

ID-ul `a/b` este codificat de adaptor. Butonul pentru notița inexistentă arată cum un răspuns 404 real este transformat într-o eroare a adaptorului, apoi într-un mesaj pentru utilizator. Lista și detaliile au stări separate de încărcare și eroare; o listă goală este un rezultat reușit. Răspunsurile vechi nu pot înlocui selecția curentă deoarece fiecare efect anulează cererea și verifică dacă mai este activ.

### 22. Testați separat componenta și adaptorul

Transmiteți componentei un adaptor de test cu promisiuni controlate pentru a verifica încărcarea, erorile și răspunsurile sosite în altă ordine. Rulați apoi adaptorul real cu un server Express local pentru a verifica rutele, antetele, JSON-ul și codurile de stare. Cele două teste răspund unor întrebări diferite; niciunul nu înlocuiește verificarea aplicației asamblate.

## Intermezzo 2 — formulare și starea serverului


- Ce valori se pot schimba înainte ca serverul să confirme salvarea?
- Ce trebuie păstrat după o salvare eșuată?
- Două apeluri ale unui hook propriu folosesc aceeași stare React?

[u09-i2-* — Întrebări de recapitulare](intermezzo.gift)

## Organizare full-stack și acces direct prin URL

### 23. Păstrați explicite limitele clientului și serverului

```text
client/  rute React, componente, adaptor, stiluri
server/  aplicația Express și fișierul care pornește serverul
tests/   teste pentru componente și cereri HTTP către serverul local
```

Comenzile comune le pot coordona fără să le unească responsabilitățile.

### 24. Un proxy Vite este o facilitate de dezvoltare

Redirecționarea `/api` prin proxy în dezvoltare nu definește găzduirea de producție. O compilare de producție constă în fișiere statice pe care un server/o platformă trebuie să le livreze.

### 25. Succesul compilării răspunde unei singure întrebări

Un build reușit arată că instrumentele pot genera fișierele aplicației. Nu dovedește că aplicația funcționează corect. Testele cu un adaptor simulat verifică logica interfeței, cererile către serverul local verifică integrarea API, iar verificarea în browser arată dacă părțile funcționează împreună.

### 26. Deschiderea directă a unui URL implică serverul și routerul React

```text
GET /notes/42
→ serverul de producție returnează documentul
→ pachetul se încarcă
→ React Router potrivește ruta de detaliu
```

Clicurile din aplicație pot ascunde un prim pas defect.

### 26a. BrowserRouter și HashRouter schimbă ce ajunge la server

| Router | URL de detalii | Calea documentului trimisă serverului |
| --- | --- | --- |
| BrowserRouter, găzduit sub /browser | /browser/notes/42 | /browser/notes/42 |
| HashRouter, găzduit sub /hash | /hash/#/notes/42 | /hash/ |

Browserul nu trimite fragmentele URL în cererile HTTP. Cu HashRouter, React citește /notes/42 din fragment după încărcarea documentului. Cu BrowserRouter, serverul de găzduire trebuie să poată trimite documentul aplicației pentru /browser/notes/42. Prefixul /browser este configurat prin basename; arborele de rute folosește în continuare /notes/:noteId.

HashRouter poate funcționa pe o găzduire statică fără reguli de rescriere pentru navigare, deoarece calea documentului rămâne aceeași. Are în continuare nevoie de HTML și JavaScript accesibile. Nu repară erorile API sau fișierele lipsă. BrowserRouter oferă URL-uri bazate pe cale când găzduirea permite încărcarea lor directă. MemoryRouter păstrează adresele în memorie, fiind util, de exemplu, în teste; nu oferă un URL de browser care poate fi refăcut la reîncărcare.

### 26b. Exemplu — aceeași interfață cu două tipuri de router

[BrowserRouter și HashRouter](examples/05b-router-types/)

Ambele pagini de intrare afișează aceleași componente, Link și Routes. Se schimbă doar routerul care le conține:

```jsx
<BrowserRouter basename="/browser"><App /></BrowserRouter>
// În intrarea hash separată:
<HashRouter><App /></HashRouter>
```

Pe serverul care servește doar fișierele statice generate, folosirea unui Link deschide notița 42 în ambele variante. Reîncărcarea /browser/notes/42 întoarce 404 deoarece nu există un fișier la acea cale; reîncărcarea /hash/#/notes/42 afișează în continuare detaliile. Serverul primește /hash/, fără fragment. Activarea fallback-ului de navigare repară și reîncărcarea variantei BrowserRouter.

Diferența apare în cererea documentului, nu doar în bara de adrese. Serverul de dezvoltare poate ascunde lipsa regulilor de fallback din producție. Exemplul 06 explică modul în care fallback-ul poate trimite documentul fără să ascundă erorile API sau fișierele lipsă.

### 27. Alegeți răspunsul serverului într-o ordine explicită

Un **deep link** este un URL către un ecran intern, precum detaliile unei notițe. Un **fallback SPA** trimite `index.html` pentru o cale de navigare fără fișier propriu. În exemplul de producție, procedați astfel:

1. Tratați rutele API, inclusiv răspunsul API pentru rută lipsă.
2. Serviți fișierul static real dacă există.
3. Pentru o navigare HTML `GET`/`HEAD` eligibilă și încă netratată, trimiteți `index.html`.
4. Întoarceți răspunsul obișnuit de resursă lipsă pentru celelalte cereri.

Folosiți metoda, calea și reprezentarea acceptată pentru eligibilitate. Nu transformați fiecare script lipsă sau apel API într-un răspuns HTML reușit.

### 28. Resursele lipsă trebuie să rămână lipsă

Returnarea `200 text/html` pentru `/assets/missing.js` transformă un 404 clar într-o eroare de sintaxă JavaScript mai greu de explicat. Browserul poate și să păstreze în cache HTML-ul ca răspuns pentru URL-ul scriptului.

### 29. Resursele API negăsite trebuie să rămână răspunsuri API

Rutele `/api` necunoscute, cererile care modifică date și clienții JSON nu trebuie să primească documentul SPA.

### 30. Exemplu — matricea fallback-ului SPA

[matricea fallback-ului SPA](examples/06-spa-fallback-matrix/)

Un deep link HTML primește documentul aplicației. Un script lipsă, o rută API necunoscută și o cerere JSON păstrează răspunsurile potrivite pentru resurse lipsă.

### 31. Fallback-ul serverului și ruta universală a clientului diferă

Fallback-ul serverului livrează documentul aplicației. Ruta care acceptă orice cale necunoscută afișează mesajul „Pagina nu a fost găsită” după pornirea React.

### 32. Testați livrarea în stilul producției

Generați build-ul, porniți serverul cu regulile de fallback și deschideți direct un URL de detalii. Apoi verificați resursele lipsă, căile API negăsite, cererile care modifică date și antetele JSON `Accept`.

## Intermezzo 3 — livrarea paginilor deschise direct


- De ce trebuie ca scripturile și rutele API lipsă să păstreze propriile răspunsuri?
- Cum diferă fallback-ul serverului de ruta universală a clientului?
- Ce cale a documentului ajunge la server pentru un URL de detalii HashRouter?

[u09-i3-* — Întrebări de recapitulare](intermezzo.gift)

## Sinteză

```text
identitate URL → livrarea documentului de server → potrivirea rutei clientului
→ ciornă/eveniment local → cererea adaptorului → rezultat confirmat de server
→ actualizarea stării → decizia de navigare/istoric
```

Pentru fiecare pas, identificați funcția executată și rezultatul pe care îl puteți verifica.

## Greșeli frecvente

- Valori booleene locale care înlocuiesc starea URL.
- Oglindirea ID-urilor rutei în stare.
- Identitatea din corp suprascrie identitatea din cale.
- Navigarea înainte de confirmare.
- Ștergerea textului nesalvat când cererea eșuează.
- Înlocuirea datelor confirmate cu fiecare indicator de reîmprospătare.
- Presupunerea că anularea cererii împiedică orice răspuns întârziat.
- Detalii fetch/stare/cale în interiorul componentelor.
- Tratarea proxy-ului Vite drept găzduire de producție.
- Fallback universal la index pentru resurse și API-uri.
- Testarea numai a clicurilor din aplicație.

## Legătura cu tutorialul

Notițele cu rutare fac starea URL canonică. CRUD full-stack izolează adaptorul și datele confirmate de server. Repararea eșecului paginilor deschise direct implementează un fallback de producție restrâns după compararea modurilor de eșec păstrate.

## Considerații pentru dezvoltarea asistată de AI

Înainte de editare, cereți agentului să precizeze rutele, locul unde este păstrată fiecare valoare, contractul adaptorului, comportamentul istoricului și verificările pentru erori și acces direct. Verificați dacă ID-ul este duplicat în stare, dacă navigarea folosește linkuri, dacă succesul este afișat înaintea confirmării și dacă răspunsurile vechi pot înlocui date noi. Verificați și efectele cu prea multe responsabilități, detaliile HTTP repetate în componente și regulile de fallback care acceptă orice cerere.

## Referințe

- Documentația React Router, React pentru inputuri controlate/efecte, Express pentru fișiere statice/fallback și Vite pentru producție.

- [React Router: BrowserRouter](https://reactrouter.com/api/declarative-routers/BrowserRouter)
- [React Router: HashRouter](https://reactrouter.com/api/declarative-routers/HashRouter)
