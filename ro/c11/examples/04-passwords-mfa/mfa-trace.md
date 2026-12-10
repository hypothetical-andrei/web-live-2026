# Traseul MFA pentru exemplul executabil

Obiectiv: urmăriți parolă → aplicație de autentificare → token API folosind rutele reale din exemplu. SPA-ul furnizat face cererile; aplicația de autentificare generează codul celui de-al doilea factor.

| Cerere | Decizia serverului | Răspuns |
| --- | --- | --- |
| POST /auth/login cu credențialele valide ale Mirei, înainte de înrolare | Creează o verificare aleatorie cu durată scurtă și un secret TOTP provizoriu. Returnează un cod QR/URI local și cheia pentru introducere manuală. | 202, challengeId, expiresAt și enrollment; **fără token API** |
| GET /api/cats cu challengeId ca Bearer | Verificările intermediare nu există în stocarea tokenurilor de acces. | 401 |
| POST /auth/mfa cu challengeId și cod greșit | Păstrează autentificarea incompletă și numără eșecul pe cont. | 401 invalid_code |
| POST /auth/mfa la expirarea verificării sau după aceasta | Șterge verificarea expirată. | 401 challenge_expired |
| POST /auth/mfa cu o verificare validă și cod din aplicație | Verifică TOTP, confirmă înrolarea dacă este necesar, păstrează contorul acceptat, consumă verificarea și emite tokenul API. | 201, token și expiresAt |
| POST /auth/mfa cu aceeași verificare deja consumată | Refuză înregistrarea absentă. | 401 challenge_invalid |
| POST /auth/login după înrolare | Folosește secretul stocat al aplicației; nu îl returnează. | 202, challengeId și expiresAt; fără date de înrolare |
| POST /auth/mfa cu un cod deja acceptat în acel interval | Refuză reutilizarea chiar și cu o verificare nouă validă. | 401 code_reused |
| GET /api/cats cu tokenul API emis | Autentifică prin verificarea inițială a routerului API. | 200 |
| DELETE /auth/tokens/current cu acel token | Revocă doar tokenul API prezentat. | 204; folosirea ulterioară în API primește 401 |

Verificările durează două minute; tokenurile de acces durează un minut. Cinci încercări eșuate de parolă sau cod blochează contul timp de 30 de secunde (`429 retry_later`); pornirea altei verificări nu resetează eșecurile. Revocarea tokenului rămâne disponibilă în timpul blocării. O nouă etapă cu parolă înlocuiește verificarea în curs.

Înrolarea inițială are loc după verificarea parolei pentru un cont local demonstrativ. Repornirea resetează toată starea; aceasta nu este o rută de recuperare/resetare sau o politică de înrolare pentru producție. Secretul comun TOTP este recuperabil, spre deosebire de hash-ul parolei. După înrolare sunt necesari ambii factori; introducerea parolei de două ori nu este MFA. Codurile rămân vulnerabile la phishing.
