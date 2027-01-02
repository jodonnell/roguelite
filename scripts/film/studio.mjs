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

/** Opens one. `page` is the path of its page, and `size` how large a picture is. */
export const openStudio = async ({ root, out, page: path, size }) => {
  const server = await createServer({
    root,
    logLevel: "error",
    cacheDir: `${out}/.vite`,
    // A bot may play on the page, and would keep what it learns in files.
    define: { "process.env": "{}" },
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
    /** Gives the clip of a folder its sound: 16 bits for the left ear and the right one. */
    async sing({ folder, sides }) {
      const [left, right] = sides.map((side) => Buffer.from(side, "base64"))
      const both = Buffer.alloc(left.length * 2)
      for (let i = 0; i < left.length; i += 2) {
        left.copy(both, i * 2, i, i + 2)
        right.copy(both, i * 2 + 2, i, i + 2)
      }
      const clip = `${folder}.mp4`
      const from = `-y -loglevel error -i ${clip} -f s16le -ar 44100 -ac 2 -i -`
      const made = `-c:v copy -c:a aac -b:a 160k -shortest ${folder}-heard.mp4`
      spawnSync("ffmpeg", `${from} ${made}`.split(" "), { input: both })
    },
    async picture({ page, file, steps }) {
      await writeFile(file, await pictureOf(page, steps))
    },
    close: () => server.close(),
  }
}
