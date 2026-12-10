import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { App } = await vite.ssrLoadModule("/src/app.jsx");
  function render(url) {
    return renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: [url] },
        createElement(App),
      ),
    );
  }
  test("nested routes compose both parent layouts and the selected child", () => {
    const html = render("/notes/42/history");
    assert.match(html, /Spațiul de lucru pentru notițe/);
    assert.match(html, /Notița 42/);
    assert.match(html, /Istoricul notiței/);
    assert.doesNotMatch(html, /Prezentarea notiței/);
    assert.match(render("/notes"), /Deschideți notița 42/);
    assert.match(render("/notes/42"), /Prezentarea notiței/);
  });
} finally {
  await vite.close();
}
