// OBIECTIV: generați un certificat local autosemnat și o cheie privată pentru demonstrația TLS.
// O nouă rulare înlocuiește doar perechea ignorată din .local-tls a acestui exemplu.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const directory = fileURLToPath(new URL("./.local-tls/", import.meta.url));
process.umask(0o077);
mkdirSync(directory, { recursive: true });
execFileSync(
  "openssl",
  [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-days",
    "1",
    "-subj",
    "/CN=127.0.0.1",
    "-addext",
    "subjectAltName=IP:127.0.0.1,DNS:localhost",
    "-keyout",
    `${directory}/key.pem`,
    "-out",
    `${directory}/cert.pem`,
  ],
  { stdio: "inherit" },
);
