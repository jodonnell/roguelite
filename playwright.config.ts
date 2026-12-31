import { defineConfig } from "@playwright/test"
import { createHash } from "node:crypto"
import { setPriority } from "node:os"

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

const isAtGitHub = !!process.env.CI
// One browser alone can fill several cores without a graphics card. Whatever else runs
// on the computer goes first: the browser and the server take over how urgent this is.
if (!isAtGitHub) setPriority(10)

export default defineConfig({
  testDir: "e2e",
  // Without a graphics card, drawing the game takes more than a core, even as small
  // as this. With three at once, or two on a page of the usual size, tests run out of
  // time at GitHub. There, two machines have half of the files each, by the alphabet.
  // The longest, boss, castle and limits, are named so that each machine begins with its own.
  // Elsewhere, somebody works at the computer meanwhile.
  workers: isAtGitHub ? 2 : 1,
  // It says how long each test took, and each part of the long ones, also at GitHub.
  reporter: [["list", { printSteps: true }]],
  forbidOnly: isAtGitHub,
  // To start the game takes more than the usual five seconds while others paint.
  expect: { timeout: 20_000 },
  use: { baseURL: url, viewport: { width: 320, height: 180 } },
  webServer: {
    // The built game, as that is what players get. It fails if the port is taken.
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url,
    reuseExistingServer: false,
  },
})
