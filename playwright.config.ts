import { defineConfig } from "@playwright/test"
import { createHash } from "node:crypto"

/**
 * Each copy of the game (each worktree) has a port of its own, so that its
 * tests never reach the server of another, which has other code.
 */
const ownPort = () => {
  const hash = createHash("sha256")
    .update(import.meta.dirname)
    .digest()
  return 5200 + (hash.readUInt16BE(0) % 700)
}
const port = Number(process.env.E2E_PORT ?? ownPort())
const url = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: "e2e",
  // One at a time: without a graphics card, drawing the game takes all of a small
  // computer, and two games at once each run at half their speed or less.
  workers: 1,
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  webServer: {
    // The built game, as that is what players get. It fails if the port is taken.
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url,
    reuseExistingServer: false,
  },
})
