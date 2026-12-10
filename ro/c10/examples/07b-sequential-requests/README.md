# Exemplul 07b — o secvență simplă de cereri dependente

## Concept demonstrat

Trei apeluri await consecutive încarcă participantul, înscrierea lui și sesiunea la care este înscris. Fiecare metodă API oferă un cod clar pentru eroarea sa, astfel încât un singur catch poate raporta operația eșuată fără urmărirea pașilor.

## Rulare și verificare

```bash
npm ci
npm test
npm run build
npm start
```

Deschideți http://localhost:3017. Express servește interfața React generată și API-ul de citire. Pentru dezvoltare sunt disponibile și npm run dev împreună cu npm run server.

## Ce trebuie să observați

| Scenariu | Cereri trimise | Codul adaptorului | Mesaj |
| --- | --- | --- | --- |
| ok | participant → registration → session | Niciunul | Sunt afișate participantul și sesiunea |
| participant-fails | participant | participant_load_failed | Participantul nu a putut fi încărcat |
| registration-fails | participant → registration | registration_load_failed | Înscrierea nu a putut fi încărcată |
| session-fails | participant → registration → session | session_load_failed | Sesiunea nu a putut fi încărcată |

Selectați un scenariu și încărcați. Examinați DevTools Network pentru a vedea unde se opresc cererile. Serverul folosește același HTTP 503/demo_failure pentru toate cele trei scenarii de eroare. Metoda adaptorului îi oferă un cod clar. Ultimul rezultat confirmat rămâne vizibil lângă eroare. Selectați ok și încărcați din nou pentru reîncercare; eroarea anterioară este ștearsă.

## Explicație și limite

Citiți întâi src/store.js: trei await-uri, un rezultat întors și un catch care apelează rejectWithValue(error.code). Adaptorul din src/api.js gestionează căile, fetch și codurile specifice operațiilor. Componenta din src/app.jsx asociază codul cu un mesaj localizat. Nu interpretează răspunsuri HTTP și nu păstrează o listă de pași.

Slice-ul păstrează doar status, result și error. Payload-ul erorii este un șir, nu un obiect Error. Pending șterge eroarea veche și păstrează rezultatul confirmat; fulfilled este singura acțiune care înlocuiește rezultatul; rejected păstrează codul și rezultatul anterior. Răspunsurile apelurilor reușite rămân în variabile locale până la succesul întregii secvențe. La eșec, datele aplicației rămân cele de dinaintea apelurilor; se schimbă doar status/error. După o respingere, cererile următoare nu mai pornesc deoarece execuția trece la catch. Nu sunt necesare alte biblioteci, acțiuni de progres sau un flux propriu. Butonul de încărcare este inactiv cât timp se încarcă; cererile concurente și anularea sunt subiecte separate, tratate în exemplele anterioare. Acest exemplu mic nu implementează acele reguli.

Metodele API grupează intenționat erorile după operație pentru mesajele utilizatorului. Exemplele 06 și 08 păstrează clasificarea mai detaliată HTTP/protocol/transport când diferența contează. Aici există doar cereri GET și date fixe de demonstrație.

## Variații

Anticipați ce cereri sunt vizibile după fiecare eșec. Explicați de ce este necesar await înainte de folosirea participant.id și registration.sessionId. Identificați cum adăugați o a patra operație dependentă și cum îi dați metodei API un cod de eroare potrivit.

## Validare

La 2026-12-01, șapte teste Node pentru fiecare limbă, ambele build-uri, ESLint pentru cod/JSX/hook-uri și Prettier trec pe Node 24.5.0. Testele acoperă ordinea HTTP reală, oprirea și codul fiecărui eșec, reîncercarea, ID-urile întoarse, codurile adaptorului pentru erori de rețea/răspuns și codul implicit. Un Chrome real verifică cele patru scenarii, mesajele localizate, numărul efectiv de cereri și reîncercarea. Verificarea browserului a folosit un script temporar; npm test execută testele Node păstrate în proiect. Dependențele și comportamentul serverului sunt neschimbate.

Verificările păstrării pornesc de la un rezultat confirmat înaintea fiecărei erori HTTP și îi verifică identitatea în timpul încărcării și după respingere. Un eșec controlat la ultimul apel verifică și faptul că niciun abonat nu observă rezultatul parțial al apelurilor anterioare.
