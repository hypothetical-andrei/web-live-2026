# Exemplul 08b — middleware generic pentru erori asincrone

## Concept demonstrat

Un middleware independent de funcționalitate recunoaște acțiunile createAsyncThunk și transmite erorile clasificate către starea raportării. Nu importă un thunk al funcționalității și nu citește starea ei. Exemplul 08a introduce middleware-ul printr-un logger; acesta conține doar raportarea erorilor.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm start
```

Deschideți http://localhost:3008. Express servește interfața generată și API-ul pe aceeași origine. Sunt disponibile și npm run dev împreună cu npm run server, dar un proxy poate transforma conexiunea întreruptă către API într-un HTTP 502; folosiți serverul cu build-ul pentru scenariul transport.

## Ce trebuie să observați

transport produce mesajul comun de conexiune. app-error (422), server-error (503) și invalid-json produc erori ale funcționalității. ok șterge mesajele. Anularea slow nu produce un mesaj nou de eroare. Rezultatele vechi nu pot afișa erori întârziate.

## Explicație și limite

src/error-middleware.js folosește isPending/isFulfilled/isRejected și isRejectedWithValue pentru orice operație createAsyncThunk. Normalizează payload-uri structurate {kind, code, status}, șiruri cu coduri de eroare și excepții serializate. Doar tipul transport produce mesajul de conexiune; o excepție neclasificată nu înseamnă automat offline.

Middleware-ul transmite fiecare acțiune și păstrează rezultatul next(action). O asociere păstrată pentru fiecare instanță urmărește ultimul requestId pe prefix de acțiune, astfel încât operațiile diferite rămân independente. Acțiunile obișnuite, cele de raportare, anularea și respingerea prin condition nu produc mesaje. Numele ceva/rejected fără metadate asincrone nu este suficient pentru recunoaștere.

src/error-slice.js păstrează connectionProblem și featureError. src/store.js păstrează datele/starea cererilor și adaugă createErrorReporter() după middleware-urile implicite. Acest exemplu nu conține un logger. Raportarea comună este intenționat mică: pending șterge eroarea funcționalității, iar fulfilled șterge mesajele. Aceasta este o regulă pentru ultima operație, nu dovada că toate serviciile sunt online sau un registru al erorilor fiecărei funcționalități. Problemele de rețea, serverele indisponibile, restricțiile browserului și CORS pot împiedica primirea unui răspuns utilizabil. Nu există reîncercări automate.

## Validare

La 2026-12-01, instalările curate din cache, cinci teste Node HTTP/store pentru fiecare limbă, ambele build-uri, ESLint și Prettier trec pe Node 24.5.0. Testele acoperă clasificarea erorilor HTTP reale, ignorarea rezultatelor vechi, anularea/revenirea, thunk-uri fără legătură cu notițele într-un store doar cu errors, normalizarea payload-urilor și transmiterea acțiunilor obișnuite. Chrome verifică toate scenariile interfeței în ambele limbi pe serverul cu build-ul. Browserul a fost verificat printr-un script temporar; npm test execută testele păstrate în proiect.
