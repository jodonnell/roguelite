import { defineConfig } from "vitest/config"
import { fileURLToPath, URL } from "node:url"

export default defineConfig({
  base: "./",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: "node",
    // It would leave one core out, which has little to do then.
    maxWorkers: "100%",
    projects: [
      {
        extends: true,
        test: {
          name: "sim",
          include: ["test/sim/**/*.test.ts"],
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
