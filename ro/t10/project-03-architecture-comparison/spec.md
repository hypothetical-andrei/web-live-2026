# Specificația exercițiului — Implementează și compară mecanisme de stare

## Obiectiv

Implementează aceleași preferințe de lectură prin ridicarea stării într-un părinte comun și prin Context cu un reducer. Compară codul necesar pentru a partaja valorile între bara de instrumente și rezumatul lecturii.

## Ce primești

Ai două panouri cu aceleași controale și același conținut. Ambele pornesc cu aspect aerisit și text de 16px. Fiecare panou are propria stare. Ciorna unei note de lectură este deja implementată local în conținut. Nu trebuie să termini celelalte proiecte înainte.

## Ce implementezi

Lucrează în `student/`. Modifică numai:

- `src/state/useLiftedPreferences.js`: Hook-ul care deține preferințele și returnează valorile și callback-urile folosite de componentele cu stare ridicată;
- `src/state/preferences-context.jsx`: reducerul, providerul și Hook-ul folosite de componentele cu Context.

Citește importurile și apelurile din componente pentru a înțelege interfețele exportate. Păstrează prezentarea și testele furnizate.

## Comportament cerut

- Fiecare panou montat pornește cu `{ compact: false, fontSize: 16 }`.
- `toggleLayout()` schimbă aspectul; `setFontSize(value)` acceptă valorile numerice 16, 20 și 24. Alte valori nu schimbă starea. `reset()` restabilește ambele valori inițiale.
- Bara de instrumente și rezumatul afișează imediat aceleași preferințe. Articolul primește dimensiunea textului și aspectul prin props deja furnizate.
- Folosește stare React și callback-uri transmise prin props în prima variantă. Folosește `useReducer` și Context în cealaltă, cu stare proprie fiecărui provider.
- Exportă `preferencesReducer(state, action)` pentru acțiunile `layout/toggled`, `font/selected` (cu `payload` numeric) și `preferences/reset`. Acțiunile necunoscute păstrează starea. Nu modifica obiectul primit.
- Exportă `PreferencesProvider` și `usePreferences`. Hook-ul returnează `{ preferences, toggleLayout, setFontSize, reset }` și aruncă o eroare clară dacă este apelat în afara providerului.
- Montările separate și cele două panouri sunt independente. Nu folosi stare mutabilă la nivel de modul, persistență, server sau dependențe noi.
- Resetarea preferințelor păstrează ciorna notei. Menține ciorna locală; nu stoca separat etichete calculabile din preferințe.

## Verificare

Rulează `npm ci`, `npm run test:baseline`, `npm run test:objective`, `npm run test:regression` și `npm run build`. Pornește `npm run dev` și încearcă ambele panouri. Testele de bază și de regresie trec în starter; cele de obiectiv eșuează inițial. Ai terminat când toate verificările trec și ai modificat numai cele două module de stare.

Testele de bază verifică structura și afișarea inițială. Testele de obiectiv verifică tranzițiile ambelor variante, valorile invalide, resetarea, sincronizarea, izolarea instanțelor, imutabilitatea reducerului și eroarea fără provider. Testele de regresie protejează ciorna locală și etichetele controalelor.

## Compară implementările

Explică pe scurt: ce componentă deține fiecare valoare, ce props o transmit în prima variantă și ce componente citesc Context în cealaltă? Care implementare este mai ușor de urmărit la această dimensiune? Dacă muți rezumatul mai adânc în arbore, ce fișiere trebuie modificate? Argumentează folosind codul, fără punctaje sau afirmații că Context este întotdeauna mai bun.

## Sarcină pentru Codex

> Citește specificația și componentele furnizate. Implementează numai cele două module de stare. Păstrează testele și starea locală a notei. Rulează verificările, explică eventualele eșecuri și cum ajunge aceeași schimbare la controale și rezumat în fiecare variantă. Voi inspecta diferențele și voi compara implementările.

## Depanare / extensie

Montează un al doilea panou Context și modifică numai preferințele sale. Explică de ce primul rămâne neschimbat. Apoi urmărește de ce resetarea preferințelor nu șterge nota de lectură.

## Doar pentru autori — derivare

Validează mai întâi referința. Copiaz-o în starter și înlocuiește numai cele două module de stare cu exporturi inactive care păstrează afișarea inițială și interfețele importate. Elimină tranzițiile reducerului, actualizările reactive, conexiunea Context și verificarea providerului. Păstrează componentele și testele.

## În afara exercițiului

Redux, date asincrone, persistență, punctaje arhitecturale și benchmark-uri. Exercițiul dezvoltă comparația arhitecturală din programa aprobată: implementezi mecanismele pe care le compari.

## Legătura dintre mecanisme

Starea locală și cea ridicată diferă prin componenta care le deține. Reducerele React schimbă modul de actualizare a stării componentei; Context schimbă accesul descendenților. Reducerele Redux actualizează un store separat. Ghidul compară toate cele patru cazuri cu exemplul Redux din Proiectul 2.
