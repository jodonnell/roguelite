import { chromium } from "@playwright/test"
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { createServer } from "vite"

/*
 * What films the game: a server for it, and browsers that open a page which steps
 * through it. That page puts a function `next` on its window, which goes on by so many
 * steps and hands over a picture.
 */

const pictureOf = async (page, count) => {
  const data = await page.evaluate((n) => globalThis.next(n), count)
  return Buffer.from(data.split(",")[1], "base64")
}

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

/** Opens one. `page` is the path of its page, and `size` how large a picture is. */
export const openStudio = async ({ root, out, page: path, size }) => {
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
  return {
    async openPage() {
      const browser = await chromium.launch(own)
      const page = await browser.newPage({ viewport: size })
      page.on("pageerror", (error) => console.error(error.stack))
      await page.goto(`http://127.0.0.1:${port}/${path}`)
      await page.waitForFunction(() => "begin" in globalThis, null, {
        timeout: 90_000,
      })
      return page
    },
    /** Takes a picture of every so many steps, and makes a clip of them. */
    async shoot({ page, folder, steps, every }) {
      await mkdir(folder, { recursive: true })
      for (let i = 0; i * every < steps; i += 1) {
        const file = `${folder}/${String(i).padStart(4, "0")}.jpg`
        await writeFile(file, await pictureOf(page, every))
      }
      const made = "-crf 23 -pix_fmt yuv420p".split(" ")
      const from = `-y -loglevel error -framerate ${60 / every} -i`.split(" ")
      const pictures = `${folder}/%04d.jpg`
      spawnSync("ffmpeg", from.concat(pictures, made, `${folder}.mp4`))
    },
    async picture({ page, file, steps }) {
      await writeFile(file, await pictureOf(page, steps))
    },
    close: () => server.close(),
  }
}
