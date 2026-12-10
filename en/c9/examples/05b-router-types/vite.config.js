import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        browser: fileURLToPath(
          new URL("./browser/index.html", import.meta.url),
        ),
        hash: fileURLToPath(new URL("./hash/index.html", import.meta.url)),
      },
    },
  },
});
