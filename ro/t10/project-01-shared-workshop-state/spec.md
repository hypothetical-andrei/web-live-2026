# Specificația exercițiului — Starea comună a atelierului

## Unitate

Unitatea 10 — Starea clientului și arhitectura frontend

## Obiectiv de învățare

Partajează selecția atelierelor prin Context și reducer-ul furnizate. Păstrează datele formularelor local, calculează valorile derivate din starea existentă și păstrează independența provider-elor separate.

## De ce există acest exercițiu

Transmiterea prin proprietăți nu este greșită în sine, iar Context nu înlocuiește întreaga stare a componentelor. Ai nevoie de un arbore mic în care un filtru de pistă și ID-urile sesiunilor salvate sunt citite sau modificate de componente-surori îndepărtate, în timp ce o ciornă de căutare și controalele de afișare rămân private. Exercițiul face din amplasarea stării — nu din sintaxa Context — decizia analizată.

## Cunoștințe preliminare

- Proprietatea stării, actualizările imuabile, intrările controlate și descompunerea componentelor din Unitatea 08.
- Limitele stării URL/server/interfață din Unitatea 09.

## Context inițial

Ai primit un planificator de atelier React 19 + Vite cu:

- fixture-uri imuabile ale sesiunilor și o interfață caracterizată pentru bara de instrumente, lista/cardurile sesiunilor, sumarul salvărilor și controalele locale de căutare/afișare;
- un arbore de componente furnizat care folosește deja `WorkshopProvider`, `useWorkshopState` și `useWorkshopDispatch` dintr-o limită incompletă `src/state/workshop-state.jsx`;
- `evidence/prop-drilled-app.jsx` păstrat, care arată calea funcțională a datelor/callback-urilor înainte de refactorizare;
- teste, stiluri, punct de intrare și fișier lock fixat.

Numai starea comună aparține provider-ului: `{ track, savedIds }`. Textul căutării rămâne local barei de instrumente, iar starea deschisă a detaliilor fiecărui card rămâne locală acelui card.

## Sarcina ta

Partajează selecția atelierelor prin Context și reducer-ul furnizate. Păstrează datele formularelor local, calculează valorile derivate din starea existentă și păstrează independența provider-elor separate.

Lucrează în proiectul `student/` furnizat. Modifică doar `src/state/workshop-state.jsx`. Cerințele detaliate precizează cazurile, formele datelor și restricțiile pe care trebuie să le respecți. Folosește testele și instrucțiunile de pornire furnizate pentru verificare.

## Comportament necesar

- Exportați `WorkshopProvider`, `useWorkshopState` și `useWorkshopDispatch` cu contexte separate pentru stare și dispatch.
- Inițializați câte o valoare independentă a stării pentru fiecare provider din `initialState` opțional, clonând/eliminând duplicatele din `savedIds` și folosind implicit `track: "all"` și o listă goală de salvări.
- Implementează un reducer pur pentru `track/selected`, `session/toggled` și `saved/cleared`; păstrează celelalte câmpuri neschimbate. Inițializarea elimină ID-urile salvate duplicate. Fiecare comutare elimină un ID deja salvat sau adaugă o dată un ID nesalvat; două comutări restabilesc starea inițială salvat/nesalvat.
- Respinge acțiunile neacceptate cu o eroare stabilă adresată dezvoltatorului, în loc să ascundeți în tăcere o greșeală generată.
- Starea provider-ului nu trebuie să fie globală modulului sau partajată între instanțele provider-ului.
- Hook-urile trebuie să eșueze cu un mesaj focalizat când sunt folosite în afara provider-ului.
- Consumatorii îndepărtați din bara de instrumente/carduri/sumar se actualizează dintr-un singur dispatch, fără redirecționarea valorilor comune sau a callback-urilor prin componente intermediare de aspect.
- Păstrează ciornele căutării, sesiunile/numerele vizibile derivate și afișarea cardului în afara stării provider-ului.
- Păstrează ID-urile stabile ale sesiunilor, controalele semantice, stările goale și fixture-urile imuabile.

## Constrângeri

- JavaScript JSX, React 19 + Vite, ESM și fișier lock fixat.
- Implementează numai `src/state/workshop-state.jsx`; păstrează componentele, proprietatea stării locale, fixture-urile, dovezile, testele, CSS-ul, punctul de intrare și dependențele.
- Folosește React Context împreună cu `useReducer`; fără Redux, biblioteci externe pentru stare/date, singleton mutabil, stocare în browser, sincronizare prin efecte sau context care conține JSX randat.
- Nu centralizați căutarea locală, afișarea cardului sau valorile derivate la randare doar pentru a satisface exercițiul.

## Criterii observabile de finalizare

- Schimbarea pistei în bara de instrumente, salvările cardurilor și acțiunile de ștergere din sumar actualizează fiecare consumator îndepărtat relevant.
- Căutarea/afișarea locală supraviețuiesc acțiunilor comune fără legătură și rămân izolate între instanțele componentei/provider-ului.
- Tranzițiile reducer-ului, acțiunile neacceptate, hook-urile cu provider lipsă, inițializarea și izolarea celor doi provideri sunt deterministe.
- Dovada transmiterii prin proprietăți și versiunea Context finalizată rămân echivalente comportamental pentru acțiunile comune.
- Compilarea, verificările clasificate, auditul și verificarea de bază în browser trec; numai `src/state/workshop-state.jsx` se modifică.

## Plan de validare (pentru autorii cursului)

### Verificări de bază

- Fixture-urile, selectorii derivați, căutarea/afișarea locală componentei, structura semantică, configurarea Vite și caracterizarea transmiterii prin proprietăți funcționează independent de provider-ul obiectivului.

### Verificările obiectivului

- Valorile implicite ale provider-ului și normalizarea stării inițiale furnizate.
- Selectarea pistei, comutarea salvării, ștergerea, imuabilitatea și comportamentul acțiunilor neacceptate.
- Hook-urile pentru stare/dispatch și diagnosticele provider-ului lipsă.
- Sincronizarea consumatorilor îndepărtați fără proprietăți intermediare pentru starea comună.
- Izolarea instanțelor provider-ului și absența stării globale modulului.
- Verificări ale sursei pentru limita Context/reducer și interzicerea centralizării stării locale/derivate.

### Verificări de regresie

- Compilarea de producție și punctul de intrare în browser rămân funcționale.
- Ciorna căutării și afișarea cardului rămân locale pe parcursul acțiunilor comune.
- Fixture-urile, dovada transmiterii prin proprietăți și fișierele componentelor fără legătură rămân neschimbate.
- Nu este introdusă nicio dependență Redux/singleton global/efect/stocare.

## Notă pentru autori — pregătirea proiectului inițial

După validarea referinței, copiați referința și înlocuiți numai `src/state/workshop-state.jsx` cu o limită provider/hook-uri indisponibilă, care păstrează exporturile, importurile React, vocabularul acțiunilor și TODO-urile focalizate. Structura, fixture-urile, dovezile, controalele locale, compilarea și verificările de bază rămân funcționale; obiectivele stării comune eșuează la contractul provider-ului lipsă.

Niciun reducer/provider complet nu este duplicat în dovezi, teste, comentarii, rezultatul generat sau module alternative.

## Sarcină Codex

> Partajează selecția atelierelor prin Context și reducer-ul furnizate. Păstrează datele formularelor local, calculează valorile derivate din starea existentă și păstrează independența provider-elor separate. Modifică doar `src/state/workshop-state.jsx`. Citește această specificație și codul furnizat înainte să editezi. Respectă comportamentul cerut, intrările/ieșirile exacte și restricțiile de aici. Păstrează testele și infrastructura furnizată. Rulează verificările documentate și spune ce trece, ce eșuează și de ce. Explică modificările ca să le pot inspecta.

## Sarcină de depanare/extindere

- Mută ciorna căutării din bara de instrumente în Context, introduceți text în timp ce comutați sesiunile salvate și compară domeniul actualizărilor la nivelul provider-ului și suprafața API. Readuceți-o la cel mai apropiat proprietar și explică de ce numai distanța proprietăților nu a justificat centralizarea.

## În afara scopului

- Persistență pe server, rutare, autentificare, Redux, micro-benchmark-uri de performanță, selectori de context sau sincronizare între file.
