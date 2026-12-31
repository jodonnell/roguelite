/*
 * Puts all that there is in the game on a few large sheets, side by side and at one
 * size, so that what doesn't belong stands out.
 *
 *   npm run sheets                  all of them, in about ten minutes
 *   npm run sheets heroes foes      only these: heroes, foes, things, rooms, play, pages
 *   npm run sheets rooms jarPantry  only what has this in its name
 *
 * Every picture is drawn by the game itself. "things" finds each piece of glass in
 * src/draw/, and the others go through the lists of the game: so new ones come onto
 * their sheet without being told. `plain` beside a name says that its glass says
 * nothing of paint, `red` that much of it has the color of danger.
 * They land in node_modules/.cache/sheets, or in the folder that OUT names.
 */
import { chromium } from "@playwright/test"
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = fileURLToPath(new URL("..", import.meta.url))
const out = process.env.OUT ?? `${root}node_modules/.cache/sheets`
const kinds = ["heroes", "foes", "things", "rooms", "play", "pages"]
const words = process.argv.slice(2)
const chosen = kinds.filter((kind) => words.includes(kind))
const only = words.filter((word) => !kinds.includes(word))

/** Every file that draws tells what it has at its top, whether it exports it or not. */
const tellAll = {
  name: "tell-all-glass",
  transform(code, id) {
    const [, file] = id.match(/\/src\/draw\/(.*)\.ts$/) ?? []
    if (!file) return
    const names = [...code.matchAll(/^(?:export )?const (\w+)/gm)]
    const told = names.map(([, name]) => name).join(", ")
    return `${code}\nglobalThis.glassFiles?.push([${JSON.stringify(file)}, { ${told} }])\n`
  },
}

const server = await createServer({
  root,
  logLevel: "error",
  plugins: [tellAll],
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
})
await server.listen()
const { port } = server.httpServer.address()
/** On a cloud VM there is a browser already, in a place of its own. */
const cloudBrowser = "/opt/pw-browsers/chromium"
const browser = await chromium.launch(
  existsSync(cloudBrowser) ? { executablePath: cloudBrowser } : {},
)
/** Without a graphics card each page keeps a core busy. */
const sharing = Math.max(1, Math.min(4, availableParallelism()))

const openPage = async () => {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  })
  page.on("pageerror", (error) => console.error(error.stack))
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("404")) {
      console.error(message.text())
    }
  })
  page.on("requestfailed", (request) => console.error("No", request.url()))
  await page.goto(`http://127.0.0.1:${port}/scripts/sheets/index.html`)
  await page.waitForFunction(() => "drawTiles" in globalThis, null, {
    timeout: 40_000,
  })
  return page
}

await mkdir(out, { recursive: true })
try {
  // The first one has Vite get everything ready for the others.
  const pages = [await openPage()]
  pages.push(
    ...(await Promise.all(Array.from({ length: sharing - 1 }, openPage))),
  )
  for (const kind of chosen.length > 0 ? chosen : kinds) {
    // What the last kind has put on the stage is gone with a new page.
    await Promise.all(
      pages.splice(0).map((page, i, { length }) =>
        page
          .evaluate(
            ([what, names, number, count]) =>
              globalThis.drawTiles(what, names, number, count),
            [kind, only, i, length],
          )
          .then(async (tiles) => {
            await page.close()
            return tiles
          }),
      ),
    ).then(async (parts) => {
      const tiles = parts.flat()
      const layer = await openPage()
      for (const sheet of new Set(tiles.map((tile) => tile.sheet))) {
        const sheets = await layer.evaluate(
          (own) => globalThis.laySheets(own),
          tiles.filter((tile) => tile.sheet === sheet),
        )
        for (const [i, data] of sheets.entries()) {
          const file = `${out}/${sheet}${i > 0 ? `-${i + 1}` : ""}.jpg`
          await writeFile(file, Buffer.from(data.split(",")[1], "base64"))
          console.log(file)
        }
      }
      await layer.close()
    })
    pages.push(
      ...(await Promise.all(Array.from({ length: sharing }, openPage))),
    )
  }
} finally {
  await browser.close()
  await server.close()
}
