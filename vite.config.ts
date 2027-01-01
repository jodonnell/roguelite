import { defineConfig } from "vitest/config"
import { availableParallelism } from "node:os"
import { fileURLToPath, URL } from "node:url"
import { keepReplays, tellVersion } from "./scripts/replay/plugin.ts"
import { LongestFirst } from "./test/setup/order.ts"

/**
 * Leaves half of the cores free. One less than half, as what hands out the files and
 * cleans up after them needs some of a core too.
 */
const HALF_OR_LESS = Math.max(2, Math.floor(availableParallelism() / 2) - 1)

export default defineConfig({
  base: "./",
  plugins: [tellVersion(), keepReplays()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: "node",
    // At GitHub nobody else needs the computer. Elsewhere somebody works at it.
    maxWorkers: process.env.CI ? "100%" : HALF_OR_LESS,
    sequence: { sequencer: LongestFirst },
    setupFiles: ["test/setup/limit.ts"],
    // Node loads the tests and the game itself, which runs them faster: see that file.
    experimental: { viteModuleRunner: false },
    execArgv: ["--import", new URL("test/setup/load.ts", import.meta.url).href],
    // How long a test may take is up to that file. This only stops what hangs.
    testTimeout: 120_000,
    hookTimeout: 120_000,
    projects: [
      {
        extends: true,
        test: {
          name: "sim",
          include: ["test/sim/**/*.test.ts"],
          setupFiles: ["test/sim/wholeGame.ts"],
          // The rules keep nothing between calls, so their files can share a
          // process. To start one for each takes longer than most of them run.
          isolate: false,
        },
      },
      {
        extends: true,
        test: {
          name: "rest",
          include: ["test/**/*.test.ts"],
          exclude: ["test/sim/**"],
        },
      },
    ],
  },
})
