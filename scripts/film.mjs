/*
 * Films the great moments of a run, one picture for each step of the game, to look at
 * them frame by frame.
 *
 *   npm run film                        all scenes of scripts/film/scenes.ts
 *   npm run film last hurt              only those that have this in their name
 *
 * After `--`, `--calm` films them without shaking and with fewer flashes, `--size=1280x720`
 * sets how large, `--every=2` takes only each second step, and `--root=../other` films
 * another copy of the game, to compare them.
 * They land in node_modules/.cache/film, or in the folder that OUT names: a clip of each,
 * and a folder with its pictures.
 */
import { chromium } from "@playwright/test"
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const root = resolve(
  option("root", fileURLToPath(new URL("..", import.meta.url))),
)
const out = process.env.OUT ?? `${root}/node_modules/.cache/film`
const only = words.filter((word) => !word.startsWith("--"))
const every = Number(option("every", 1))
/** Each paints with all it can get, so more of them are no faster. */
const PAGES = 2
const isCalm = words.includes("--calm")
const [width, height] = option("size", "960x540").split("x").map(Number)

/** The bots keep what they know in files, which a browser doesn't have. */
const withoutFiles = {
  name: "without-files",
  enforce: "pre",
  resolveId: (id) => (id.startsWith("node:") ? `\0${id}` : null),
  load: (id) =>
    id.startsWith("\0node:")
      ? `const none = () => false
         export const threadId = 0
         export {${"createHash existsSync mkdirSync readFileSync renameSync writeFileSync"
           .split(" ")
           .map((name) => ` none as ${name}`)} }`
      : null,
}
const server = await createServer({
  root,
  plugins: [withoutFiles],
  define: { "process.env.BOT_WAYS": "undefined" },
  logLevel: "error",
  cacheDir: `${out}/.vite`,
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
})
await server.listen()
const { port } = server.httpServer.address()
const cloudBrowser = "/opt/pw-browsers/chromium"
const own = existsSync(cloudBrowser) ? { executablePath: cloudBrowser } : {}

const openPage = async () => {
  const browser = await chromium.launch(own)
  const page = await browser.newPage({ viewport: { width, height } })
  page.on("pageerror", (error) => console.error(error.stack))
  await page.goto(`http://127.0.0.1:${port}/scripts/film/index.html`)
  await page.waitForFunction(() => "begin" in globalThis, null, {
    timeout: 90_000,
  })
  return page
}

try {
  const first = await openPage()
  const all = await first.evaluate(() => globalThis.names)
  const waiting = all.filter(
    (name) => only.length === 0 || only.some((part) => name.includes(part)),
  )
  const work = async (_, i) => {
    const page = i === 0 ? first : await openPage()
    for (let name = waiting.shift(); name; name = waiting.shift()) {
      const began = Date.now()
      const steps = await page.evaluate(
        ([scene, calm]) => globalThis.begin(scene, calm),
        [name, isCalm],
      )
      const folder = `${out}/${name}${isCalm ? "-calm" : ""}`
      await mkdir(folder, { recursive: true })
      for (let i = 0; i * every < steps; i += 1) {
        const data = await page.evaluate((n) => globalThis.next(n), every)
        const file = `${folder}/${String(i).padStart(4, "0")}.jpg`
        await writeFile(file, Buffer.from(data.split(",")[1], "base64"))
      }
      const made = "-crf 23 -pix_fmt yuv420p".split(" ")
      const from = `-y -loglevel error -framerate ${60 / every} -i`.split(" ")
      const pictures = `${folder}/%04d.jpg`
      spawnSync("ffmpeg", from.concat(pictures, made, `${folder}.mp4`))
      console.log(folder, `${Math.round((Date.now() - began) / 1000)} s`)
    }
    await page.context().browser().close()
  }
  await Promise.all(
    Array.from({ length: Math.min(PAGES, waiting.length) }, work),
  )
} finally {
  await server.close()
}
