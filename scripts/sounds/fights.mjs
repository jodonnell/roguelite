/*
 * Renders fights as they are heard, and measures what is drowned in them.
 *
 *   node scripts/sounds/fights.mjs                      all fights
 *   node scripts/sounds/fights.mjs lord-tollcrab        only this one
 *   node scripts/sounds/fights.mjs often                the sounds heard most often, one by one
 *
 * What bots did is kept in TOLD, so that the same fights can be heard again after a change:
 * delete that folder after a change to the rules. All else lands in the folder that OUT names.
 */
import { chromium } from "@playwright/test"
import { execFileSync, spawn } from "node:child_process"
import { once } from "node:events"
import { existsSync, readFileSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = fileURLToPath(new URL("../..", import.meta.url))
const cache = `${root}node_modules/.cache/sounds`
const out = process.env.OUT ?? `${cache}/fights`
const toldIn = process.env.TOLD ?? `${cache}/told`
const WORKERS = 4
/** What is heard at least so often in all of these fights gets a file of its own. */
const OFTEN = 30
const words = process.argv.slice(2)

await mkdir(out, { recursive: true })
await mkdir(toldIn, { recursive: true })
const server = await createServer({
  root,
  logLevel: "error",
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
})
const fights = () => server.ssrLoadModule("/scripts/sounds/fights.ts")
const fileOf = (name) => `${toldIn}/${name}.json`

/** Does the work in turns, each of them taking the next as soon as it is done. */
const share = async (all, work) => {
  const left = [...all]
  const takeAll = async (_, nth) => {
    for (let next = left.shift(); next; next = left.shift())
      await work(next, nth)
  }
  await Promise.all(Array.from({ length: WORKERS }, takeAll))
}

if (words[0] === "--play") {
  const { fightOut } = await fights()
  await writeFile(fileOf(words[1]), JSON.stringify(fightOut(words[1])))
  await server.close()
  process.exit()
}

const { fightNames } = await fights()
const named = fightNames().filter((name) => words.includes(name))
const names = named.length > 0 ? named : fightNames()
await share(
  names.filter((name) => !existsSync(fileOf(name))),
  async (name) => {
    const self = fileURLToPath(import.meta.url)
    const child = spawn(process.execPath, [self, "--play", name], {
      stdio: "inherit",
    })
    const [code] = await once(child, "exit")
    if (code !== 0) throw new Error(`The bot can't play ${name}`)
  },
)
const toldOf = (name) => JSON.parse(readFileSync(fileOf(name), "utf8"))

await server.listen()
const { port } = server.httpServer.address()
const own = "/opt/pw-browsers/chromium"
const openPage = async () => {
  const browser = await chromium.launch(
    existsSync(own) ? { executablePath: own } : {},
  )
  const page = await browser.newPage()
  page.on("pageerror", (error) => console.error(error.stack))
  await page.goto(`http://127.0.0.1:${port}/scripts/sounds/index.html`)
  await page.waitForFunction(() => "sounds" in globalThis)
  return page
}
const pages = await Promise.all(Array.from({ length: WORKERS }, openPage))

const encode = (text, file, sides, rate) =>
  execFileSync(
    "ffmpeg",
    `-v error -y -f s16le -ar 44100 -ac ${sides} -i - -b:a ${rate} ${file}`.split(
      " ",
    ),
    { input: Buffer.from(text, "base64") },
  )

/** What is the same sound, whoever makes it and however hard. */
const kindOf = ({ type, foe, kind, hero, attack, shot, what, weapon, trap }) =>
  [type, foe, kind, hero, attack, shot, what, weapon, trap]
    .filter(Boolean)
    .join(" ")

try {
  if (words.includes("often")) {
    const all = new Map()
    for (const cue of names.flatMap(toldOf).flatMap(({ cues }) => cues)) {
      if (cue.type === "hush") continue
      const kind = kindOf(cue)
      all.set(kind, [...(all.get(kind) ?? []), cue])
    }
    /** One that is neither hard nor soft, and that isn't the silent beat of an idler. */
    const middleOf = (cues) =>
      cues.toSorted((a, b) => (a.damage ?? 0) - (b.damage ?? 0))[
        cues.length >> 1
      ]
    const heard = []
    await share(all, async ([name, cues], nth) => {
      const one = await pages[nth].evaluate(
        (cue) => globalThis.sounds.measureCue(cue),
        { ...middleOf(cues), side: 0 },
      )
      const { data, ...told } = one
      if (told.loud > -100 && cues.length >= OFTEN)
        encode(data, `${out}/${name.replaceAll(" ", "-")}.mp3`, 1, "64k")
      heard.push({ name, count: cues.length, ...told })
    })
    heard.sort((a, b) => b.count - a.count)
    for (const { name, count, loud, peak, length } of heard)
      console.log(
        String(count).padStart(5),
        loud.toFixed(1).padStart(6),
        peak.toFixed(2),
        length.toFixed(2),
        name,
      )
    await writeFile(`${out}/often.json`, JSON.stringify(heard))
  } else {
    await share(names, async (name, nth) => {
      const { both, ...heard } = await pages[nth].evaluate(
        (told) => globalThis.sounds.measureFight(told),
        toldOf(name),
      )
      encode(both, `${out}/${name}.mp3`, 2, "128k")
      await writeFile(`${out}/${name}.json`, JSON.stringify(heard))
    })
    const { tell } = await server.ssrLoadModule("/scripts/sounds/drowned.ts")
    const heard = names.map((name) => [
      name,
      JSON.parse(readFileSync(`${out}/${name}.json`, "utf8")),
    ])
    console.log(tell(heard))
  }
} finally {
  await Promise.all(pages.map((page) => page.context().browser().close()))
  await server.close()
}
