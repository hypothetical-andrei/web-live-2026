# Exemplul 03b — stare cu reducer găzduită într-un Context

## Concept demonstrat

Un provider apelează useReducer o singură dată și oferă starea și dispatch prin contexte separate. Componentele descendente citesc aceeași stare și trimit obiecte de acțiune fără să transmită aceste valori prin props. Exemplul pregătește modelul acțiune/reducer/stare folosit ulterior de Redux.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm run dev
```

## Ce trebuie să observați

- Lista și rezumatul pornesc cu două notificări necitite.
- Marcați o notificare drept citită: butonul ei devine inactiv, iar rezumatul se schimbă imediat. Ambele componente observă aceeași stare păstrată de provider.
- Activați Afișați doar notificările necitite: această opțiune rămâne în useState local al listei, iar notificările citite dispar.
- Resetați notificările: datele comune și numărul notificărilor necitite revin la valorile inițiale, iar filtrul local rămâne activ.
- Marcați drept citite toate notificările vizibile: rezumatul ajunge la zero și apare mesajul pentru lista goală.

## Explicație și limite

Urmăriți src/notifications.js (date inițiale, reducer pur, selector pentru număr), src/notifications-context.jsx (provider și hook-uri cu verificarea contextului), apoi src/app.jsx (consumatori separați). Starea este creată în provider, nu în hook-urile consumatorilor sau în variabile globale mutabile. Fiecare montare a unui provider creează o stare separată. Reducer-ul întoarce containere noi pentru înregistrarea schimbată și păstrează înregistrările neschimbate; pentru acțiuni necunoscute sau repetate întoarce aceeași stare. Resetarea creează date inițiale noi. Numărul notificărilor necitite nu este păstrat separat în stare.

Asemănarea cu Redux este componentă → dispatch(action) → reducer → stare nouă → consumatori. Diferența este locul stocării: useReducer aparține provider-ului React montat; Redux păstrează starea într-un store creat prin configureStore. Context transmite valori; nu oferă middleware Redux, abonările useSelector sau persistență. Schimbarea valorii contextului de stare notifică consumatorii acelui context; exemplul nu promite optimizarea abonărilor pe câmpuri. Contextul separat pentru dispatch deosebește această dependență de valoarea stării, care se schimbă.

Hook-urile cer NotificationsProvider și semnalează clar lipsa lui. dispatch primește obiecte de acțiune pentru reducer; operațiile asincrone pot rula într-un handler sau efect, în afara reducer-ului, urmate de acțiuni obișnuite. Exemplul nu implementează middleware thunk sau cereri HTTP. Starea rămâne în memorie și se resetează când provider-ul este recreat. Exemplul 04 reia notificările folosind Redux Toolkit, înregistrări normalizate și selectori.

## Variații

Adăugați evenimentul notification/unread, păstrând actualizările imuabile și calcularea numărului. Explicați ce componente trebuie să observe schimbarea. Anticipați ce se întâmplă dacă două provider-e separate conțin aceiași consumatori sau dacă un consumator este în afara tuturor provider-elor.

## Validare

La 2026-12-01, instalările curate offline, trei verificări reducer/Context pentru fiecare limbă și ambele build-uri Vite trec pe Node 24.5.0. Verificările ESLint pentru cod/JSX/hook-uri și Prettier trec. Testele reducer-ului verifică imutabilitatea, referințele neschimbate, acțiunile repetate/necunoscute și resetarea; testele Context verifică starea/dispatch oferite și erorile la lipsa provider-ului. Un Chrome real verifică în ambele limbi actualizarea listei și rezumatului, filtrarea locală, resetarea și lista goală. Verificarea browserului a folosit un script temporar; npm test execută verificările Node păstrate în proiect.
