import { createApp } from "./app.js";
import { loadSecurityConfig } from "./security-boundary.js";

try {
  const config = loadSecurityConfig(process.env);
  const { app } = createApp({ config });
  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, () => console.log(`Auditul de securitate de referință ascultă la http://localhost:${port}`));
} catch {
  console.error("Configurația de securitate este invalidă");
  process.exitCode = 1;
}
