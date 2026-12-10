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
  test("a fresh render restores URL controls, ordering, page and return link", () => {
    const url = "/notes?filter=active&sort=title_desc&page=2";
    const html = render(url);
    assert.equal(render(url), html);
    assert.ok(html.indexOf(">HTTP</a>") < html.indexOf(">Forms</a>"));
    assert.doesNotMatch(html, />React<\/a>/);
    assert.match(html, /value="active" selected/);
    assert.match(html, /value="title_desc" selected/);
    assert.match(html, /Pagina 2 \/ 2/);
    assert.match(
      render("/notes/1?filter=active&sort=title_desc&page=2"),
      /href="\/notes\?filter=active&amp;sort=title_desc&amp;page=2"/,
    );
  });
  const { readChoices, selectPage, changeChoices } = await import(
    "./src/list-state.js"
  );
  test("query validation, page bounds and control updates", () => {
    assert.deepEqual(
      readChoices(new URLSearchParams("filter=bad&sort=bad&page=-2")),
      { filter: "all", sort: "title_asc", page: 1 },
    );
    assert.equal(
      readChoices(new URLSearchParams("page=9007199254740992")).page,
      1,
    );
    assert.equal(
      selectPage({ filter: "archived", sort: "title_asc", page: 99 }).page,
      1,
    );
    const query = new URLSearchParams(
      "filter=active&sort=title_desc&page=2&view=compact",
    );
    const changed = changeChoices(query, "filter", "archived");
    assert.equal(changed.get("page"), "1");
    assert.equal(changed.get("sort"), "title_desc");
    assert.equal(changed.get("view"), "compact");
    assert.equal(query.get("page"), "2");
    assert.equal(changeChoices(query, "sort", "title_asc").get("page"), "1");
    assert.deepEqual(
      selectPage({ filter: "archived", sort: "title_asc", page: 1 }).rows.map(
        (n) => n.title,
      ),
      ["CSS", "SQL"],
    );
  });
} finally {
  await vite.close();
}
