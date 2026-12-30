import { execFileSync } from "node:child_process";
import solid from "@solidjs/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

function readCommitVersion(): string {
  return execFileSync("git", ["log", "-1", "--abbrev=7", "--format=%cs · %h"], {
    encoding: "utf8",
  }).trim();
}

export default defineConfig({
  base: "/toom-training/",
  plugins: [
    solid(),
    VitePWA({
      // Eine neue Version wartet, bis die App ganz geschlossen war. "autoUpdate" würde sie von selbst neu laden.
      registerType: "prompt",
      injectRegister: "script-defer",
      manifest: false,
      workbox: {
        globPatterns: ["**/*.{html,js,css,svg,png,webmanifest,woff2}"],
      },
    }),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(readCommitVersion()),
  },
  test: {
    environment: "node",
  },
});
