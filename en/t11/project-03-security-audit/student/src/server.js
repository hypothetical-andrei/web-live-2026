import { createApp } from "./app.js";
import { loadSecurityConfig } from "./security-boundary.js";

try {
  const config = loadSecurityConfig(process.env);
  const { app } = createApp({ config });
  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, () => console.log(`Security audit reference listening on http://localhost:${port}`));
} catch {
  console.error("Security configuration is invalid");
  process.exitCode = 1;
}
