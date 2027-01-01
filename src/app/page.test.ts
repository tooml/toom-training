import { expect, test } from "vitest";
import page from "../../index.html?raw";

test("Die Seite bittet Suchmaschinen, sie nicht aufzunehmen", () => {
  expect(page).toContain('<meta name="robots" content="noindex" />');
});

test("Die Seite erreicht außer sich selbst nur GitHub", () => {
  expect(page).toContain("connect-src 'self' https://api.github.com;");
  expect(page.match(/https:\/\/[^\s;"]+/g)).toEqual(["https://api.github.com"]);
});
