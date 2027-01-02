/*
 * Measures every text in the picture itself: how large it is on a TV, how much it stands
 * out, and whether it lies over another or at the very edge.
 *
 *   npm run read                    all pages, in about a minute
 *   npm run read heirs pause        only these
 *   npm run read -- --films=found   the films of `npm run film` with this in their name,
 *                                   for what is written in the game itself
 *
 * After `--`, `--all` lists every text, not only the weak ones, and `--root=../other` reads
 * another copy of the game. Pictures land in node_modules/.cache/read, or in the folder
 * that OUT names.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { existsSync } from "node:fs"
import { createServer } from "vite"

const words = process.argv.slice(2)
const option = (name) =>
  words.find((word) => word.startsWith(`--${name}=`))?.slice(name.length + 3)
const own = fileURLToPath(new URL("..", import.meta.url))
const root = resolve(option("root") ?? own)
const out = process.env.OUT ?? `${root}/node_modules/.cache/read`
const only = words.filter((word) => !word.startsWith("--"))
const films = option("films")?.split(",")
const isAll = words.includes("--all")
/** What is smaller is hard to read from a sofa 3 m away. */
const SMALL = 28
/** As for all small texts on the web. */
const FAINT = 4.5
/** A TV may cut off this much. */
const EDGE = 24
/** All of them paint the same glass first, so more are no faster. */
const SHARES = 2

const server = await createServer({
  root,
  logLevel: "error",
  cacheDir: `${out}/.vite`,
  // A bot may play in a film, and would keep what it learns in files.
  define: { "process.env": "{}" },
  plugins: [
    {
      // As in sheets.mjs: every file that draws tells what it has at its top.
      name: "tell-all-glass",
      transform(code, id) {
        const [, file] = id.match(/\/src\/draw\/(.*)\.ts$/) ?? []
        if (!file) return
        const names = [...code.matchAll(/^(?:export )?const (\w+)/gm)]
        const told = names.map(([, name]) => name).join(", ")
        return `${code}\nglobalThis.glassFiles?.push([${JSON.stringify(file)}, { ${told} }])\n`
      },
    },
  ],
  resolve: {
    alias: ["crypto", "fs", "worker_threads"].map((name) => ({
      find: `node:${name}`,
      replacement: `${root}/scripts/film/noNode.ts`,
    })),
  },
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
})
await server.listen()
const { port } = server.httpServer.address()
const cloudBrowser = "/opt/pw-browsers/chromium"

const openPage = async () => {
  const browser = await chromium.launch(
    existsSync(cloudBrowser) ? { executablePath: cloudBrowser } : {},
  )
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  })
  page.on("pageerror", (error) => console.error(error.stack))
  await page.addInitScript(() => {
    globalThis.glassFiles = []
  })
  await page.goto(`http://127.0.0.1:${port}/scripts/read/index.html`)
  await page.waitForFunction(() => "readPages" in globalThis)
  return page
}

const tell = ({ name, reads }) => {
  const rows = reads
    .map((read) => ({
      ...read,
      weak: [
        read.size < SMALL && "small",
        read.contrast < FAINT && "faint",
        read.margin < EDGE && "edge",
        read.over.length > 0 && `over "${read.over[0].slice(0, 30)}"`,
      ].filter(Boolean),
    }))
    .filter(({ weak }) => isAll || weak.length > 0)
    .sort((a, b) => a.size - b.size)
  console.log(`\n${name}: ${reads.length} texts, ${rows.length} listed`)
  for (const { size, contrast, margin, text, weak } of rows)
    console.log(
      `${size.toFixed(0)}\t${contrast.toFixed(1)}\t${margin.toFixed(0)}\t${text.slice(0, 70)}\t${weak.join(", ")}`,
    )
}

const keep = async (shown) => {
  for (const one of shown) {
    const data = Buffer.from(one.picture.split(",")[1], "base64")
    await writeFile(`${out}/${one.name}.jpg`, data)
    tell(one)
  }
}

await mkdir(out, { recursive: true })
console.log("size\tcontrast\tto the edge\ttext")
try {
  if (films) {
    const first = await openPage()
    const all = await first.evaluate(() => globalThis.filmNames())
    const waiting = all.filter((name) =>
      films.some((word) => name.includes(word)),
    )
    await first.context().browser().close()
    const work = async () => {
      for (let name = waiting.shift(); name; name = waiting.shift()) {
        const page = await openPage()
        await keep(await page.evaluate((one) => globalThis.readFilm(one), name))
        await page.context().browser().close()
      }
    }
    await Promise.all(Array.from({ length: SHARES }, work))
  } else {
    await Promise.all(
      Array.from({ length: SHARES }, async (_, i) => {
        const page = await openPage()
        await keep(
          await page.evaluate(
            ([names, number, of]) => globalThis.readPages(names, number, of),
            [only, i, SHARES],
          ),
        )
        await page.context().browser().close()
      }),
    )
  }
} finally {
  await server.close()
}
