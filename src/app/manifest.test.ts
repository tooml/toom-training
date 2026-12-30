import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import config from "../../vite.config";

const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));

test("Die App heißt Toom Training, auch unter dem Symbol", () => {
  expect(manifest.name).toBe("Toom Training");
  expect(manifest.short_name).toBe("Toom Training");
});

test("Die App öffnet sich im eigenen Fenster unter ihrem Pfad", () => {
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe(config.base);
  expect(manifest.scope).toBe(config.base);
});

test("Alle Symbole im Manifest sind vorhanden", () => {
  for (const icon of manifest.icons) {
    expect(existsSync(`public/${icon.src}`), icon.src).toBe(true);
  }
});
