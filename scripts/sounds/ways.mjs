/*
 * How the music goes from one thing to the next in whole runs that a bot plays.
 *
 *   node scripts/sounds/ways.mjs              all runs: what is cut, what clashes, how far each piece gets
 *   node scripts/sounds/ways.mjs run-1        only this one
 *   node scripts/sounds/ways.mjs moments      a sound file of each of some changes, in the folder that OUT names
 *   AGAIN=1 before it lets the bots play anew, which a change to the rules or to `score.ts` needs
 *
 * What the bots did is kept in the folder that TOLD names.
 */
import { chromium } from "@playwright/test"
import { execFileSync, spawn } from "node:child_process"
import { once } from "node:events"
import { existsSync, readFileSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = fileURLToPath(new URL("../..", import.meta.url))
const toldIn = process.env.TOLD ?? `${root}node_modules/.cache/sounds/runs`
const out = process.env.OUT ?? `${root}node_modules/.cache/sounds`
const WORKERS = 4
const words = process.argv.slice(2)
const fileOf = (name) => `${toldIn}/${name}.json`

await mkdir(toldIn, { recursive: true })
await mkdir(out, { recursive: true })
const server = await createServer({
  root,
  logLevel: "error",
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
})
const load = (name) => server.ssrLoadModule(`/scripts/sounds/${name}.ts`)

/** In a browser of its own, as all pages of one work on the same thread. */
const render = async (name, { told, from }) => {
  const own = "/opt/pw-browsers/chromium"
  const browser = await chromium.launch(
    existsSync(own) ? { executablePath: own } : {},
  )
  const page = await browser.newPage()
  page.on("pageerror", (error) => console.error(error.stack))
  const { port } = server.httpServer.address()
  await page.goto(`http://127.0.0.1:${port}/scripts/sounds/index.html`)
  await page.waitForFunction(() => "sounds" in globalThis)
  const only = process.env.ONLY
  const sides = await page.evaluate(
    (asked) => globalThis.sounds.renderTold(...asked),
    [told, only, from],
  )
  await browser.close()
  const [left, right] = sides.map((one) => Buffer.from(one, "base64"))
  const both = Buffer.alloc(left.length * 2)
  for (let i = 0; i < left.length; i += 2) {
    left.copy(both, i * 2, i, i + 2)
    right.copy(both, i * 2 + 2, i, i + 2)
  }
  const file = `${out}/${name}${only ? `-${only}` : ""}.mp3`
  const how = `-v error -y -f s16le -ar 44100 -ac 2 -i - -b:a 96k ${file}`
  execFileSync("ffmpeg", how.split(" "), { input: both })
  console.log(file)
}

try {
  const { cutOut, MOMENTS, playLong, runNames } = await load("runs")
  if (words[0] === "--play") {
    await writeFile(fileOf(words[1]), JSON.stringify(playLong(words[1])))
  } else {
    const isMoments = words.includes("moments")
    const wanted = Object.entries(MOMENTS)
    const ofMoments = wanted.map(([, { run }]) => run)
    const named = runNames().filter((name) =>
      (isMoments ? ofMoments : words).includes(name),
    )
    const names = named.length > 0 ? named : runNames()
    const left = names.filter(
      (n) => process.env.AGAIN || !existsSync(fileOf(n)),
    )
    const takeAll = async () => {
      for (let name = left.shift(); name; name = left.shift()) {
        const self = fileURLToPath(import.meta.url)
        const args = [self, "--play", name]
        const child = spawn(process.execPath, args, { stdio: "inherit" })
        const [code] = await once(child, "exit")
        if (code !== 0) throw new Error(`The bot can't play ${name}`)
      }
    }
    await Promise.all(Array.from({ length: WORKERS }, takeAll))
    const playedOf = (name) => JSON.parse(readFileSync(fileOf(name), "utf8"))
    if (isMoments) {
      await server.listen()
      await Promise.all(
        wanted.map(([name, { run }]) =>
          render(name, cutOut(playedOf(run), name)),
        ),
      )
    } else {
      const { tell } = await load("ways")
      console.log(tell(names.map((name) => [name, playedOf(name)])))
    }
  }
} finally {
  await server.close()
}
