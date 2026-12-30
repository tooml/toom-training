import { expect, test } from "vitest";
import page from "../../index.html?raw";

test("Die Seite bittet Suchmaschinen, sie nicht aufzunehmen", () => {
  expect(page).toContain('<meta name="robots" content="noindex" />');
});
