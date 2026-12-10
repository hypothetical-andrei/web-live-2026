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
    assert.match(html, /Notes workspace/);
    assert.match(html, /Note 42/);
    assert.match(html, /Note history/);
    assert.doesNotMatch(html, /Note overview/);
    assert.match(render("/notes"), /Open note 42/);
    assert.match(render("/notes/42"), /Note overview/);
  });
} finally {
  await vite.close();
}
