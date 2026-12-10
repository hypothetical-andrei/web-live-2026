# Cursul 10 — Starea clientului și arhitectura frontend

## Rezultatele învățării

La finalul cursului, ar trebui să puteți distinge datele locale, partajate, derivate și confirmate de server, să folosiți un reducer și Context pentru starea comună și să explicați store-urile și selectorii Redux Toolkit. Veți putea evita suprascrierea datelor noi cu răspunsuri vechi și compara implementări pe baza acelorași cerințe. Veți putea gestiona fetch real, trata erorile unui grup de cereri și separa raportarea conexiunii prin middleware de erorile aplicației.

## Stabiliți unde păstrați fiecare valoare

Pe pagina atelierelor, un câmp de căutare poate avea propriul text local. Mai multe carduri și un rezumat pot avea nevoie de aceleași ID-uri ale sesiunilor salvate. Numărul lor se poate calcula din ID-uri. Disponibilitatea sesiunilor vine de la server.

Înainte să adăugați Context sau Redux, notați ce componentă păstrează fiecare valoare, cine o citește, cum se schimbă și dacă trebuie să supraviețuiască navigării. O **valoare derivată** se calculează din date existente, fără stocare separată. În acest curs partajați întâi starea prin React, apoi luați în calcul un store doar când coordonarea aplicației îl justifică.

## Stare locală, stare în părintele comun, reducer-e și Context

### 1. Starea locală este o arhitectură completă

Textul nesalvat, starea rândurilor extinse și fila selectată a unui widget pot rămâne în componenta care le folosește și le actualizează.

### 2. Ridicați starea numai pentru coordonare comună

Când componentele-surori au nevoie de aceeași valoare, mutați-o în cel mai apropiat părinte comun și transmiteți în jos valorile împreună cu funcții callback pentru acțiunile utilizatorului.

### 3. Transmiteți props cât timp clarifică fluxul datelor

Transmiterea unei valori și a unui callback prin câteva componente face relația explicită. Dacă multe componente intermediare doar le retransmit fără să le folosească, Context poate simplifica accesul. Simpla existență a props nu justifică starea globală.

### 4. Valorile derivate nu reprezintă stare nouă

Numărul elementelor necitite, listele filtrate, înregistrările selectate și capacitatea rămasă pot fi calculate din datele existente, fără stocare separată.

### 5. Autoritatea serverului rămâne distinctă

Locul unde este expus un cache nu schimbă cine confirmă starea resursei. Starea clientului urmărește ciclul de viață și reprezentările memorate în cache.

### 6. Exemplu — harta proprietății stării

[harta proprietății stării](examples/01-state-ownership-map/)

Părintele păstrează filtrul folosit de câmpul de căutare și rezultate. Lista vizibilă și numărul ei de elemente sunt calculate din sarcini și filtru, fără să fie păstrate separat.

### 7. Calculați starea următoare cu un reducer

Un **reducer** este o funcție pură care primește starea curentă și o **acțiune**, un obiect ce descrie ce s-a întâmplat, apoi întoarce starea următoare. De exemplu, `{ type: "session/toggled", id: "s1" }` descrie clicul pe sesiunea s1. **Dispatch** înseamnă trimiterea acțiunii către reducer prin funcția de actualizare React. Astfel puteți testa aceeași schimbare fără randarea unei componente.

### 8. Denumiți acțiunile după evenimentul descris

`session/toggled` spune ce s-a întâmplat, în timp ce un setter generic expune adesea cum este păstrată starea. Într-un exercițiu local mic cu `useReducer`, puteți arunca o eroare pentru o acțiune neacceptată ca să detectați greșeli de scriere. Reducer-ele Redux trebuie însă să inițializeze starea când este undefined și să întoarcă starea curentă pentru acțiunile pe care nu le tratează, inclusiv acțiunile fără legătură ale altor slice-uri.

### 9. `useReducer` nu creează stare globală

Acesta schimbă interfața tranzițiilor; starea rămâne în componenta care îl apelează.

### 10. Exemplu — urma evenimentelor unui reducer

[urma evenimentelor unui reducer](examples/02-reducer-event-trace/)

Acțiunea session/toggled schimbă enabled și păstrează seats. Acțiunea seat/incremented schimbă seats și păstrează enabled. Reducer-ul calculează ambele schimbări din starea curentă și acțiunea primită.

### 11. Folosiți Context pentru transmiterea unei valori prin arbore

Un **Context** permite unui descendent să citească o valoare oferită de un **provider** de deasupra, fără transmiterea prin props în toate componentele intermediare. Componenta care o citește este un consumator. Context distribuie o valoare; nu păstrează singur starea, nu încarcă date și nu implementează un cache.

### 12. Păstrați starea în componenta care afișează provider-ul

Apelați `useState` sau `useReducer` în componenta provider, apoi transmite valoarea și funcția de actualizare prin Context. Separați contextul stării de cel al dispatch-ului când aceasta clarifică interfața. Un Hook propriu precum `useWorkshopState` poate citi contextul și semnala clar lipsa provider-ului necesar.

### 13. Instanțele provider-ului trebuie izolate

Starea globală mutabilă a modulului cuplează arbori independenți, teste și randări pe server.

### 14. Exemplu — izolarea provider-ului

[izolarea provider-ului](examples/03-provider-isolation/)

Fiecare provider păstrează un contor separat. Actualizarea primului nu îl schimbă pe al doilea, deși folosesc aceeași componentă și aceeași definiție Context.

### 14a. Exemplu — un reducer găzduit într-un Context

[Reducer comun transmis prin Context](examples/03b-context-reducer/)

Provider-ul combină o instanță useReducer cu contexte separate pentru stare și dispatch:

```jsx
const [state, dispatch] = useReducer(
  notificationsReducer, undefined, createInitialState
);
return (
  <NotificationsStateContext value={state}>
    <NotificationsDispatchContext value={dispatch}>
      {children}
    </NotificationsDispatchContext>
  </NotificationsStateContext>
);
```

Lista notificărilor citește useNotifications() și trimite `{ type: "notification/read", payload: "n1" }` prin useNotificationsDispatch(). Un rezumat separat citește aceeași stare și calculează numărul notificărilor necitite. Niciun consumator nu creează propria instanță de reducer. Provider-ul păstrează starea; hook-urile doar citesc contextul.

```text
acțiune în listă → dispatch(action) → reducer pur → stare nouă în provider
→ contextul de stare se schimbă → lista și rezumatul afișează același rezultat
```

Marcarea n1 drept citită schimbă atât rândul ei, cât și rezumatul. Resetarea reface datele comune, dar nu schimbă filtrul păstrat local de listă. Reducer-ul copiază datele schimbate, fără să modifice datele primite. Acțiunile necunoscute sau repetate întorc starea curentă. Fiecare provider inițializează date noi, iar hook-urile semnalează explicit lipsa provider-ului.

### 14b. Legătura dintre Context/reducer și Redux

| Responsabilitate | Exemplul cu Context/reducer | Slice Redux Toolkit simplu (03c) |
| --- | --- | --- |
| Locul stocării stării | useReducer într-un provider montat | configureStore creează un store în afara componentelor individuale |
| Citirea stării comune | useNotifications citește contextul de stare | useSelector urmărește valori selectate din store |
| Descrierea schimbărilor | dispatch cu obiecte de acțiune | dispatch cu obiecte de acțiune, adesea generate de un slice |
| Calcularea schimbărilor | Reducer pur cu copii imuabile explicite | Reducer-ele slice folosesc Immer pentru actualizări imuabile |
| Date derivate | selectUnreadCount calculează din items | useSelector citește items; numărul celor necitite este calculat din acestea |
| Operații asincrone | Handler-e/efecte în afara reducer-ului, apoi acțiuni obișnuite | Middleware precum thunk permite operații asincrone |

Context transmite o valoare; nu adaugă middleware Redux sau abonări prin selectori. Schimbarea contextului de stare notifică utilizatorii săi. Contextele separate deosebesc dependențele de stare și dispatch, dar nu garantează singure un număr minim de randări. Exemplul nu oferă persistență sau păstrare automată între rute: starea există cât timp provider-ul rămâne montat. Context poate susține comportament asincron prin proiectare suplimentară; nu este limitat prin definiție la aplicații sincrone.

Partea deja cunoscută din Redux este fluxul acțiune → reducer → stare. Alegerea arhitecturii privește durata stării, abonările, coordonarea comună și instrumentele, nu simpla existență a acțiunilor sau reducer-elor. Exemplul 03c mută mai întâi notificările într-un slice Redux simplu; exemplul 04 introduce apoi stocarea normalizată.

## Intermezzo 1 — locală, ridicată, reducer, Context

- Ce valori rămân locale, care au nevoie de un părinte comun și care pot fi calculate?
- useReducer transformă starea în stare globală?
- Ce componentă păstrează reducer-ul când doi consumatori Context îl folosesc?

[u10-i1-* — Întrebări de recapitulare](intermezzo.gift)

## Când este util Redux, starea normalizată, selectorii

### 15. Centralizarea trebuie să rezolve o problemă de coordonare

Un store centralizat poate ajuta când mai multe rute folosesc aceleași înregistrări, starea trebuie păstrată mult timp sau mai multe operații asincrone trebuie coordonate. Poate fi util și când aveți nevoie de un istoric al acțiunilor pentru depanare.

### 16. Dimensiunea aplicației nu este un criteriu

Aplicațiile mari conțin în continuare ciorne locale și marcaje pentru afișare. Centralizați numai domeniul care beneficiază.

### 17. Urmăriți o acțiune printr-un store Redux

Un **store** Redux păstrează starea în afara componentelor individuale. Componentele se abonează la valorile relevante și trimit acțiuni. Store-ul apelează reducer-ele pentru starea următoare, apoi notifică abonații ca interfața afectată să se poată randa din nou. O acțiune este un obiect de date; lucrul asincron rulează în afara reducer-ului, de exemplu într-un **thunk**, o funcție trimisă prin middleware care poate aștepta un API și trimite alte acțiuni.

### 18. Folosiți funcțiile Redux Toolkit pentru roluri precise

Un **slice** grupează starea inițială, reducer-ele și creatorii de acțiuni generați pentru un domeniu. `createSlice` construiește grupul; `configureStore` asamblează store-ul; `createAsyncThunk` creează un thunk cu acțiuni pending/fulfilled/rejected; `createEntityAdapter` ajută la păstrarea înregistrărilor după ID. Înțelegeți rolul fiecăruia în loc să le adăugați pe toate la orice funcționalitate.

### 19. Păstrați reducer-ele slice sincrone și dedicate stării

Redux Toolkit folosește **Immer**, care permite editarea unui draft în reducer și produce o stare următoare imuabilă. Acea sintaxă nu permite modificarea arbitrară a obiectelor în alte locuri. Păstrați apelurile API, parsarea răspunsurilor HTTP și JSX în afara reducer-ului; acesta calculează starea din cea anterioară și din acțiune.

### 19a. Exemplu — un slice simplu cu reduceri expliciți

[Slice Redux Toolkit simplu](examples/03c-basic-redux-slice/)

Același domeniu al notificărilor se află acum într-un store Redux, cu un tablou simplu items. Reducerii added, read și reset sunt definiți de noi în notifications-slice.js. Adăugarea introduce elementul primit, citirea caută elementul după ID și îi schimbă marcajul read, iar resetarea returnează date inițiale noi. Nu se folosește un adaptor de entități.

```js
read(state, action) {
  const item = state.items.find(item => item.id === action.payload);
  if (item) item.read = true;
}
```

createSlice generează creatorii de acțiuni și asamblează reducer-ul slice-ului. Logica de tranziție de mai sus este scrisă de noi: Toolkit nu deduce ce înseamnă „citirea unei notificări”. dispatch(notificationsSlice.actions.read("n1")) trimite acțiunea generată notifications/read cu payload n1. Immer permite modificarea unui draft în acel reducer și păstrează starea anterioară.

configureStore păstrează starea; Provider oferă acces la store; useSelector citește items; useDispatch trimite acțiuni. Marcarea unui rând ca citit îi actualizează starea și numărul calculat al celor necitite. Adăugarea creează un ID în handler-ul butonului, în afara reducer-ului. Exemplul următor înlocuiește gestionarea manuală a tabloului cu operațiile adaptorului de entități și selectorii generați.

### 20. Păstrați înregistrările partajate o singură dată, după ID

**Starea normalizată** separă identitatea înregistrării de ecranele care o afișează. În loc să copiați aceeași notificare în mai multe liste, păstrați un tablou ordonat `ids` și un obiect `entities` indexat după ID. Citiți notificarea n1 prin `entities["n1"]`. Mai multe ecrane citesc astfel aceeași înregistrare, iar actualizarea ei schimbă datele comune o singură dată.

### 21. Normalizarea nu este obligatorie

Un tablou mic, folosit o singură dată, poate fi mai clar. Folosiți starea normalizată când identitatea și actualizările în mai multe vizualizări o justifică.

### 22. Citiți și calculați valori prin selectori

Un **selector** este o funcție care primește starea store-ului și întoarce o valoare: o notificare, o listă filtrată sau numărul celor necitite. Selectorul citește datele fără să modifice starea. Calculați aceste valori în loc să păstrați copii separate care trebuie sincronizate la fiecare schimbare.

### 23. Exemplu — stare normalizată și selectori

[starea normalizată și selectorii](examples/04-normalized-selectors/)

Adaptorul de entități păstrează notificările după ID și le ordonează după createdAt. Marcarea unei notificări drept citită schimbă acea înregistrare; numărul notificărilor necitite este recalculat din lista selectată.

### 24. Reutilizați un calcul anterior doar când ajută

**Memoizarea** reutilizează un rezultat calculat când intrările corespund unui apel anterior. Poate evita un calcul costisitor sau păstra referința unui tablou/obiect pentru abonați. Un selector care citește doar un câmp nu are adesea nevoie de ea. Măsurați problema înainte să introduceți cache suplimentar.

## Intermezzo 2 — Redux și selectorii

- Când justifică starea comună folosirea Redux?
- De ce calculăm numărul notificărilor necitite în loc să păstrăm încă o copie?

[u10-i2-* — Întrebări de recapitulare](intermezzo.gift)

## Actualizări asincrone și compararea arhitecturilor

### 25. Starea asincronă din store are faze

Reprezentați stările idle, loading, succeeded și failed; folosiți o stare pentru fiecare entitate când mutațiile se pot suprapune.

### 26. Injectați adaptorul API

Dependențele thunk-urilor trebuie să primească un adaptor de domeniu, în loc să importe căi `fetch` brute în slice-uri.

### 27. Datele salvate sunt confirmate de server

Reducer-ele pentru fulfilled publică entitățile returnate. Actualizările optimiste necesită o politică explicită de revenire/conflict.

### 28. Acceptați rezultatul doar dacă ID-ul cererii este încă actual

1. La pending, păstrați ID-ul noii cereri și starea de încărcare.
2. Când ajunge rezultatul, comparați ID-ul lui cu cel păstrat.
3. Dacă este același, aplicați rezultatul sau eroarea și încheiați încărcarea.
4. Dacă o cerere mai nouă l-a înlocuit, ignorați rezultatul vechi.

Dacă B se termină înaintea cererii A mai vechi, A nu trebuie să suprascrie datele lui B când ajunge în final.

### 29. Exemplu — protecția celei mai recente cereri

[protecția celei mai recente cereri](examples/05-latest-request-guard/)

O cerere lentă durează 900 ms, iar una rapidă durează 200 ms. Dacă cererea rapidă pornește la scurt timp după cea lentă, rezultatul ei apare primul. Rezultatul vechi este ignorat când ajunge deoarece ID-ul său nu mai este cel curent. Exemplul simulează cererile prin temporizatoare; nu trimite cereri HTTP.

### 29a. Exemplu — un thunk care folosește fetch real

[Ciclul de viață al unui fetch real](examples/06-fetch-lifecycle/)

```text
componenta trimite loadNotes prin dispatch
→ pending păstrează requestId și starea loading
→ thunk-ul apelează adaptorul API injectat cu semnalul de anulare
→ adaptorul execută fetch și verifică răspunsul HTTP
→ fulfilled publică datele confirmate, iar rejected păstrează eroarea clasificată
```

Adaptorul API verifică response.ok: primirea unui răspuns 422 sau 503 nu respinge automat promisiunea fetch. Un răspuns care nu poate fi citit ca JSON-ul așteptat este o eroare de protocol. Respingerea fetch fără răspuns HTTP este o eroare de transport. Anularea intenționată are un tratament separat; nu este o operație respinsă de regulile aplicației.

| Rezultat | Tipul erorii sau metadate | Interpretare |
| --- | --- | --- |
| Succes JSON | payload în fulfilled | Se folosesc datele confirmate de server |
| HTTP 422, filter_not_allowed | http | Aplicația a respins filtrul cerut |
| HTTP 503, service_busy | http | Serviciul a răspuns, dar nu a putut finaliza operația |
| HTTP 200 cu JSON invalid | protocol | A sosit un răspuns într-un format care nu poate fi folosit |
| Conexiune întreruptă înainte de răspuns | transport | Cererea nu a primit răspuns HTTP |
| Utilizatorul anulează | meta.aborted | Așteptarea se oprește fără o eroare a aplicației |

Thunk-ul folosește rejectWithValue pentru a transmite reducer-elor un obiect mic, serializabil, cu kind, code și status. Instanțele Error și obiectele Response nu sunt păstrate în starea Redux. Atât succesul, cât și eroarea sunt verificate față de ID-ul cererii curente. Datele confirmate rămân vizibile în timpul reîncărcării și după eșec.

Dispatch-ul unei operații createAsyncThunk întoarce o promisiune care se rezolvă de obicei cu acțiunea finală, inclusiv cu o acțiune rejected. Dacă apelantul are nevoie de try/catch pentru rezultat, folosește `.unwrap()`:

```js
try {
  const notes = await dispatch(loadNotes("ok")).unwrap();
  // Continuați numai cu rezultatul confirmat.
} catch (error) {
  // Tratați eroarea clasificată sau anularea dacă apelantul are nevoie de aceasta.
}
```

Interfața exemplului citește status și error din store, fără să adauge încă un mecanism de afișare a erorilor. Operația întoarsă de dispatch oferă și abort(); semnalul ei ajunge la fetch prin adaptor. Verificarea ID-ului cererii rămâne necesară chiar dacă operația este anulată.

### 29b. Exemplu — mai multe cereri necesită o strategie explicită pentru erori

[Erori la încărcarea mai multor resurse](examples/07-multi-request-errors/)

Ecranul citește un profil și notificările prin două cereri GET independente. Același eșec produce rezultate diferite în funcție de regula aplicației:

| Strategie | Mecanism | Dacă notificările eșuează, dar profilul reușește |
| --- | --- | --- |
| Sunt necesare ambele rezultate | Promise.all | Nu se publică niciun rezultat nou; se păstrează ecranul confirmat anterior și se afișează eroarea încărcării |
| Secțiuni independente | Promise.allSettled | Se publică profilul; se afișează eroarea notificărilor și starea partial |

Promise.all este respinsă imediat ce una dintre promisiuni este respinsă. Nu anulează automat cealaltă cerere. Exemplul nu scrie în store după fiecare cerere: datele sunt publicate numai după succesul grupului. Aceasta oferă o singură actualizare în client; nu este o tranzacție și nu poate anula scrieri deja făcute pe server.

Promise.allSettled așteaptă toate cererile și întoarce pentru fiecare un rezultat fulfilled sau rejected. Nu decide cum trebuie să se comporte ecranul. Thunk-ul transformă rezultatele în profil, notificări și erori separate pe secțiuni. Un succes duce la starea partial; lipsa oricărui succes duce la failed. O reîncercare cu ambele răspunsuri reușite șterge erorile vechi ale secțiunilor.

În strategia cu rezultate parțiale, thunk-ul Redux poate trimite fulfilled deoarece a construit corect rezultatul grupului, chiar dacă starea ecranului este partial sau failed. Acțiunea ciclului de viață descrie încheierea lucrului thunk-ului, nu neapărat succesul fiecărei cereri HTTP din interior.

Cererile independente pot rula în paralel. O cerere dependentă trebuie să aștepte datele necesare dintr-un rezultat anterior. În ambele cazuri, stabiliți ce se întâmplă la eșec, ce date confirmate rămân și dacă lucrul rămas trebuie anulat. Transmiterea aceluiași AbortSignal către ambele cereri permite apelantului să anuleze grupul; nu face ca Promise.all sau Promise.allSettled să anuleze automat cererile. Aceste exemple execută doar citiri.

### 29b.1. Exemplu — trei await-uri și un catch

[O secvență simplă de cereri dependente](examples/07b-sequential-requests/)

```js
try {
  const participant = await extra.api.participant(scenario);
  const registration = await extra.api.registration(participant.id, scenario);
  const session = await extra.api.session(registration.sessionId, scenario);
  return { participant, registration, session };
} catch (error) {
  return rejectWithValue(error.code ?? "load_failed");
}
```

Următoarea cerere folosește un identificator din răspunsul anterior, deci apelurile rulează în ordine. O respingere duce la catch și oprește apelurile rămase. Thunk-ul nu are nevoie de o variabilă de pas sau de acțiuni pentru progres.

Fiecare metodă a adaptorului atașează propriul cod de eroare:

| Operație eșuată | Codul erorii din adaptor | Mesaj pentru utilizator |
| --- | --- | --- |
| participant | participant_load_failed | Participantul nu a putut fi încărcat |
| registration | registration_load_failed | Înscrierea nu a putut fi încărcată |
| session | session_load_failed | Sesiunea nu a putut fi încărcată |

Toate cele trei scenarii de eșec întorc HTTP 503/demo_failure. Metoda adaptorului cunoaște operația și dă erorii un nume util. Thunk-ul transmite șirul către rejected prin rejectWithValue; componenta îl asociază cu un mesaj localizat. Slice-ul are nevoie doar de status, result și error.

O încărcare nouă șterge eroarea veche, dar păstrează ultimul rezultat confirmat. Fiecare await păstrează răspunsul într-o variabilă locală; nu se trimite niciun rezultat intermediar prin dispatch. Succesul complet publică împreună participantul, înscrierea și sesiunea. Dacă un apel eșuează, rejected primește codul specific operației, iar rezultatul din store rămâne exact cel de dinaintea secvenței. Se schimbă doar status și error. Nu trebuie restaurată o copie a stării deoarece datele aplicației nu au fost modificate. Butonul rămâne inactiv în timpul încărcării, iar o încărcare eșuată poate fi reluată. Exemplul lasă concurența, anularea și clasificarea detaliată a transportului pentru demonstrațiile anterioare.

Exemplul 07 combină cereri independente. Exemplul 07b așteaptă cereri dependente. async/await obișnuit este suficient pentru această secvență scurtă.

### 29c. Middleware-ul se află între dispatch și reducer-e

Middleware-ul Redux înconjoară următorul pas al dispatch-ului. Forma este:

```js
const middleware = store => next => action => {
  const result = next(action);
  // Observați acțiunea și starea actualizată sau trimiteți o notificare separată.
  return result;
};
```

next(action) transmite acțiunea următorului middleware și, în final, reducer-ului. Trimiterea altei acțiuni prin dispatch pornește din nou lanțul. Un middleware care raportează orice acțiune printr-o nouă acțiune de raportare poate intra într-o recursie fără sfârșit; selectarea doar a acțiunilor dorite evită bucla. Returnarea result păstrează rezultatul întors de pașii următori ai dispatch-ului.

Middleware-ul thunk permite deja funcțiilor să execute lucru asincron și să trimită acțiuni pentru ciclul de viață. Middleware-ul suplimentar de raportare procesează acțiuni obișnuite ale acestui ciclu. Nu încarcă date și nu citește răspunsuri HTTP, iar reducer-ele rămân sincrone. Store-ul păstrează middleware-urile implicite Toolkit și adaugă raportarea la final, astfel încât prelucrarea thunk-urilor și verificările din dezvoltare sunt păstrate.

### 29c.1. Exemplul 08a — afișarea simplă a acțiunilor

[Afișarea acțiunilor](examples/08a-action-logger/)

Un contor mic demonstrează middleware-ul fără cereri sau clasificarea erorilor. `logger-middleware.js` observă acțiunile și le transmite mai departe:

```js
export const createActionLogger = (log = console.log) =>
  _store => next => action => {
    log(action);
    return next(action);
  };
```

Incrementarea și resetarea produc acțiuni ale contorului vizibile în consolă. Logger-ul nu schimbă starea; transmiterea acțiunii permite reducer-ului să actualizeze contorul. Store-ul adaugă logger-ul prin getDefaultMiddleware().concat(createActionLogger()), păstrând comportamentul implicit.

### 29c.2. Recunoașteți acțiunile asincrone după contract

```js
isPending(action)
isFulfilled(action)
isRejected(action)
isRejectedWithValue(action)
```

Aceste funcții recunosc acțiuni din orice createAsyncThunk. Numele ceva/rejected al unei acțiuni obișnuite nu este suficient: metadatele asincrone identifică ciclul de viață. Middleware-ul transmite toate acțiunile mai departe, dar interpretează doar evenimentele potrivite. Normalizează payload-uri structurate, șiruri cu coduri de eroare și excepții serializate. Diferența transport/aplicație urmează contractul comun al erorii, nu numele funcționalității din acțiune.

Regula raportării din exemplu șterge eroarea afișată la o operație nouă și mesajele la succes. Succesul nu este un test universal al conexiunii; exemplul are un singur mesaj comun. Alte aplicații pot păstra erorile separat pe operație sau serviciu.

### 29d. Exemplul 08b — middleware generic pentru erori asincrone

[Raportarea generică a erorilor asincrone](examples/08b-error-middleware/)

| Fișier | Responsabilitate |
| --- | --- |
| error-middleware.js | Trimite erorile curente spre mesajul de conexiune sau eroarea funcționalității |
| error-slice.js | Păstrează starea raportării |
| store.js | Păstrează datele/starea cererilor și configurează lanțul middleware |

Exemplul separat pentru erori adaugă doar raportarea:

```js
getDefaultMiddleware({ thunk: { extraArgument: { api } } }).concat(
  createErrorReporter(),
);
```


```text
adaptorul clasifică eroarea
→ thunk-ul trimite rejected cu un payload serializabil
→ reducer-ul notițelor actualizează starea cererii
→ middleware-ul erorilor alege starea de raportare potrivită
→ un mesaj global este afișat separat de erorile funcționalității
```

O eroare de transport produce mesajul comun pentru conexiune. Un răspuns 422 rămâne o eroare a funcționalității; un răspuns 503 este o eroare a serviciului, nu dovada pierderii conexiunii. Nici JSON-ul invalid nu dovedește că browserul este offline. Aceste răspunsuri arată că s-a primit un răspuns HTTP și șterg mesajul de conexiune al acestui exemplu. Un succes ulterior îl șterge și el. Mesajul descrie acest serviciu, nu toate conexiunile posibile la internet.

Middleware-ul folosește funcțiile Redux Toolkit de recunoaștere a ciclului de viață pentru orice operație createAsyncThunk, fără să importe loadNotes sau să citească slice-ul funcționalității. O asociere între operație și requestId împiedică erorile vechi să producă mesaje întârziate și păstrează independente operațiile diferite. Anularea nu afișează și nu șterge mesajul, deoarece nu spune nimic despre accesibilitatea serviciului. Componenta nu repetă local eroarea de transport; afișează erorile aplicației sau protocolului lângă notițe, iar mesajul de conexiune separat.

Lipsa unui răspuns HTTP poate fi cauzată de o problemă de rețea, un server indisponibil, restricții ale browserului sau CORS. Middleware-ul nu poate deduce cauza exactă sau starea conexiunii la internet doar din respingerea fetch. navigator.onLine este un indiciu, nu dovada că acest API poate fi accesat.

Demonstrația închide intenționat o conexiune fără răspuns. Folosește build-ul aplicației servit direct de Express. Un proxy de dezvoltare poate transforma eșecul conexiunii către API într-un răspuns HTTP 502; atunci browserul a primit totuși un răspuns de la proxy. Tratarea erorilor trebuie să descrie ce s-a observat efectiv, fără să presupună că orice eroare înseamnă offline. Exemplul raportează erorile fără reîncercări automate; acestea necesită o regulă separată cu un număr limitat de încercări și o decizie privind siguranța repetării operației.

### 30. Separați starea, adaptorul efectelor și prezentarea

Logica de stare stabilește regulile, actualizările și selectorii. Adaptoarele gestionează comunicarea externă. Componentele afișează interfața și gestionează interacțiunea locală.

### 31. Comparați implementări care îndeplinesc aceleași cerințe

Un **candidat** este o implementare luată în calcul. Verificați întâi echivalența comportamentului: execută ambele corect aceleași acțiuni cerute utilizatorului? Verificați apoi capabilitățile necesare, precum păstrarea stării între rute sau istoricul inspectabil al acțiunilor. Abia după eliminarea variantelor nepotrivite comparați conceptele, dependențele și codul de coordonare suplimentar necesar fiecăreia.

### 32. Precizați când niciun candidat furnizat nu se potrivește

Dacă nicio implementare furnizată nu asigură coordonarea asincronă sau istoricul cerut, precizați că niciun candidat nu îndeplinește cerințele. Nu alegeți unul doar pentru că are mai puține fișiere. Concluzia privește implementările respective, nu susține că Context nu poate lucra asincron cu proiectare suplimentară.

### 33. Metricile necesită dovezi reprezentative

Numărul liniilor nu reprezintă mentenabilitatea; numărul randărilor nu reprezintă performanța fără un benchmark reprezentativ; familiaritatea nu este un cost universal al echipei.

### 34. Notați motivele și alternativele respinse

Deciziile arhitecturale trebuie să lege cerințele de proprietarul ales și să precizeze de ce alternativele eligibile costă mai mult.

## Intermezzo 3 — dovezi asincrone și arhitecturale

- De ce verificăm ID-ul cererii curente înainte de a folosi un rezultat?
- Când trebuie publicate împreună două rezultate și când poate reuși o singură secțiune?
- De ce un răspuns 422 nu trebuie să producă un mesaj offline?
- Cum poate același cod HTTP să producă o eroare specifică fiecărui pas?
- Ce trebuie să îndeplinească două implementări înainte de a compara cât sunt de simple?

[u10-i3-* — Întrebări de recapitulare](intermezzo.gift)

## Sinteză

```text
derivați dacă este posibil
→ păstrați local dacă există un singur proprietar
→ ridicați la cel mai apropiat proprietar comun
→ folosiți Context pentru accesul în subarbore
→ folosiți un store centralizat pentru coordonarea reală a domeniului aplicației
```

Alegeți locul cel mai simplu care îndeplinește cerințele pentru păstrarea stării, nu biblioteca cea mai puternică.

## Moduri comune de eșec

- Tratarea oricărei transmiteri de proprietăți ca defect.
- Globalizarea ciornelor și a marcajelor pentru afișare.
- Stocarea tablourilor/numerelor derivate.
- Folosirea Context pentru date asincrone fără reguli clare de încărcare și actualizare.
- Stare mutabilă comună instanțelor de provider/store.
- Identitatea rutei duplicată în Redux.
- Căi/stări HTTP în interiorul slice-urilor.
- Răspunsuri vechi care suprascriu rezultate noi.
- Tratarea răspunsurilor 422/503 sau a anulării ca dovadă a pierderii conexiunii.
- Presupunerea că Promise.all anulează cererile rămase.
- Oprirea acțiunilor sau pierderea rezultatului dispatch în middleware.
- Schimbări optimiste fără revenire.
- Alegerea Redux deoarece aplicația este „mare”.
- Compararea candidaților fără aceleași comportamente observabile.

## Legătura cu tutorialul

Starea comună a aplicației introduce o limită Context/reducer, păstrând starea locală. Varianta Redux Toolkit centralizează numai notificările normalizate între rute. Compararea arhitecturilor evaluează candidați funcționali pe baza dovezilor explicite ale scenariilor.

## Considerații pentru dezvoltarea asistată de AI

Cereți unui agent să precizeze ce valori sunt păstrate și cine le actualizează înainte de a propune biblioteci. Verificați Context pentru izolare și domeniu; Redux pentru adaptoare injectate, identitate normalizată, protecția cererilor, selectori stabili și API-uri moderne; comparațiile pentru preferințe ascunse și lipsa parității.

## Referințe

- Documentația React despre partajarea stării, Context și reducer-e.
- Documentația Redux Toolkit și React Redux.

- [Redux state, actions, and reducers](https://redux.js.org/tutorials/fundamentals/part-3-state-actions-reducers).
- [Redux thunks](https://redux.js.org/usage/writing-logic-thunks).

- [Redux Toolkit: createAsyncThunk](https://redux.js.org/toolkit/api/createAsyncThunk)
- [Redux middleware](https://redux.js.org/understanding/history-and-design/middleware)
- [MDN: Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
