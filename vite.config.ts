import { execFileSync } from "node:child_process";
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

function readCommitVersion(): string {
  return execFileSync("git", ["log", "-1", "--abbrev=7", "--format=%cs · %h"], {
    encoding: "utf8",
  }).trim();
}

export default defineConfig({
  base: "/toom-training/",
  plugins: [solid()],
  define: {
    __APP_VERSION__: JSON.stringify(readCommitVersion()),
  },
  test: {
    environment: "node",
  },
});
