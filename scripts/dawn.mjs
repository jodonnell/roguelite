/*
 * Makes the pictures that are seen while the game loads: each title as it is before its
 * light comes, so that one goes over into the other. Run it after a title was changed.
 *
 *   npm run dawn
 *
 * They land in assets/loading/, and `index.html` shows them.
 */
import { chromium } from "@playwright/test"
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = fileURLToPath(new URL("..", import.meta.url))
const out = `${root}assets/loading`

const server = await createServer({
  root,
  logLevel: "error",
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
})
await server.listen()
const { port } = server.httpServer.address()
/** On a cloud VM there is a browser already, in a place of its own. */
const cloudBrowser = "/opt/pw-browsers/chromium"
const own = existsSync(cloudBrowser) ? { executablePath: cloudBrowser } : {}
const browser = await chromium.launch({
  ...own,
  args: ["--enable-unsafe-swiftshader"],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  })
  page.on("pageerror", (error) => console.error(error.stack))
  const address = `http://127.0.0.1:${port}/dawn`
  await page.route(address, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<script type="module" src="/scripts/dawn/page.ts"></script>`,
    }),
  )
  await page.goto(address)
  await page.waitForFunction(() => globalThis.drawDawns, null, {
    timeout: 120_000,
  })
  await mkdir(out, { recursive: true })
  const pictures = await page.evaluate(() => globalThis.drawDawns())
  for (const [name, data] of Object.entries(pictures)) {
    const bytes = Buffer.from(data.split(",")[1], "base64")
    await writeFile(`${out}/${name}.webp`, bytes)
    console.log(`${name}: ${Math.round(bytes.length / 1000)} kB`)
  }
} finally {
  await browser.close()
  await server.close()
}
