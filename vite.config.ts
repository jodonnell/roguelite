import { defineConfig } from "vitest/config"
import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { join } from "node:path"
import { fileURLToPath, URL } from "node:url"
import { keepReplays, tellVersion } from "./scripts/replay/plugin.ts"
import { LongestFirst } from "./test/setup/order.ts"

/**
 * Leaves half of the cores free. One less than half, as what hands out the files and
 * cleans up after them needs some of a core too.
 */
const HALF_OR_LESS = Math.max(2, Math.floor(availableParallelism() / 2) - 1)

/** Whatever changes here may change what a run that was kept is like: see `kept.ts`. */
const RULES = ["src/sim", "src/session"]

/** The same for two builds that have the same rules. */
const rulesVersion = (): string => {
  const hash = createHash("sha256")
  for (const folder of RULES) {
    const path = new URL(folder, import.meta.url).pathname
    const files = readdirSync(path, { recursive: true, encoding: "utf8" })
    for (const file of files.filter((one) => one.endsWith(".ts")).toSorted()) {
      hash.update(file).update(readFileSync(join(path, file)))
    }
  }
  return hash.digest("hex").slice(0, 16)
}

export default defineConfig({
  base: "./",
  plugins: [
    tellVersion(),
    keepReplays(),
    {
      // In the page, and not in the code, so that `npm run dev` has it anew each time.
      name: "rules-version",
      transformIndexHtml: () => [
        { tag: "meta", attrs: { name: "rules", content: rulesVersion() } },
      ],
    },
  ],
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
          // With an "exclude" here, it would be deaf to that of `scripts/quick.mjs`.
          include: ["test/!(sim)/**/*.test.ts"],
        },
      },
    ],
  },
})
