/*
 * Lets every sound of the game be measured and listened to, without a speaker. Each is
 * made by the game itself, and what is new in the lists of the game comes by itself.
 *
 *   npm run sounds                   measures all of them, and tells what stands out
 *   npm run sounds knacks folk       only these groups
 *   npm run sounds pages knacks      a page and a sound file for each of these groups
 *   npm run sounds warnings          also tells which warnings are the most alike
 *   npm run sounds hits              the same for hits, on all that a foe can be made of
 *   npm run sounds crowd             twenty at once, over the music
 *   npm run sounds tales             a minute each of the music with the hunter, and coming home
 *   npm run sounds tales hunted      only this one of them
 *   npm run sounds pieces            each piece of music as it is written, equally loud
 *   npm run sounds pieces castle     only this one of them
 *   npm run sounds areas             each area while nobody fights: its air, steps and music
 *   npm run sounds areas air         only its air
 *   npm run sounds areas page        writes docs/sounds/area-sounds/index.html, to listen to them
 *   npm run sounds played            a bot fights lords and walks through the castle, as one hears it
 *   npm run sounds played walk-quiet-floor   only this one of them
 *
 * They land in node_modules/.cache/sounds, or in the folder that OUT names.
 */
import { chromium } from "@playwright/test"
import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"
import { SCENES } from "./sounds/scenes.mjs"
import { encodeEqually } from "./sounds/equally.mjs"
import { pageOf } from "./sounds/listen.mjs"
import { writeLivePage } from "./sounds/live.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const out = process.env.OUT ?? `${root}node_modules/.cache/sounds`
const words = process.argv.slice(2)
const isWithPages = words.includes("pages")

if (words.includes("areas") && words.includes("page")) {
  const folder = `${root}docs/sounds/area-sounds`
  await mkdir(folder, { recursive: true })
  await writeLivePage(root, `${folder}/index.html`)
  console.log(`${folder}/index.html`)
  process.exit()
}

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
/** In a browser of its own, as all pages of one work on the same thread. */
const openPage = async () => {
  const page = await (await chromium.launch(own)).newPage()
  page.on("pageerror", (error) => console.error(error.stack))
  await page.goto(`http://127.0.0.1:${port}/scripts/sounds/index.html`)
  await page.waitForFunction(() => "sounds" in globalThis)
  return page
}
const cores = Math.max(1, Math.min(4, availableParallelism()))
/** So often each is made, as none is quite the same twice. */
const TIMES = Number(process.env.TIMES ?? 1)

/** Writes the samples as an mp3 file, which every phone can play. */
const encode = (data, file) =>
  execFileSync(
    "ffmpeg",
    `-v error -y -f s16le -ar 44100 -ac 1 -i - -b:a 56k ${file}`.split(" "),
    { input: Buffer.concat(data.map((one) => Buffer.from(one, "base64"))) },
  )

/** What the left and the right ear hear, sample by sample in turn. */
const weave = ([left, right]) => {
  const sides = [left, right].map((one) => Buffer.from(one, "base64"))
  const both = Buffer.alloc(sides[0].length * 2)
  for (let i = 0; i < sides[0].length; i += 2) {
    sides.forEach((side, nth) => side.copy(both, (i + nth) * 2, i, i + 2))
  }
  return both
}

/** Writes what both ears hear, as an mp3 file in stereo. */
const encodeBoth = (sides, file, rate = "128k") =>
  execFileSync(
    "ffmpeg",
    `-v error -y -f s16le -ar 44100 -ac 2 -i - -b:a ${rate} ${file}`.split(" "),
    { input: weave(sides) },
  )

const makePage = async (page, group) => {
  const { data, starts, seconds } = await page.evaluate(
    (name) => globalThis.sounds.renderGroup(name),
    group,
  )
  const name = group.replaceAll(" ", "-")
  encode(data, `${out}/${name}.mp3`)
  await writeFile(`${out}/${name}.html`, pageOf(group, name, starts))
  console.log(`${out}/${name}.html, ${Math.round(seconds)} s`)
}

const show = (value, digits, wide) => value.toFixed(digits).padStart(wide)
const tell = (heard) => {
  console.log(`${"".padEnd(30)}  dB(A)  +/-  peak  length  pitch  shrill  mud`)
  for (const one of heard) {
    const { name, loud, spread, peak, length, pitch, shrill, mud } = one
    console.log(
      name.padEnd(30),
      show(loud, 1, 6),
      show(spread, 1, 4),
      show(peak, 2, 5),
      show(length, 2, 7),
      show(pitch, 0, 6),
      show(shrill, 2, 7),
      show(mud, 2, 4),
    )
  }
}

const likeness = (a, b) => a.reduce((sum, one, i) => sum + one * b[i], 0)
const tellAlike = (heard, most = 24) => {
  const both = heard.flatMap((a, i) =>
    heard.slice(i + 1).map((b) => [likeness(a.print, b.print), a.name, b.name]),
  )
  both.sort(([a], [b]) => b - a)
  const all = both.reduce((sum, [like]) => sum + like, 0) / both.length
  console.log(
    `\nThe most alike, where 1 is the same, and ${show(all, 2)} is usual:`,
  )
  for (const [like, a, b] of both.slice(0, most)) {
    console.log(show(like, 2, 5), a, "|", b)
  }
}

const pages = []
await mkdir(out, { recursive: true })
try {
  const page = await openPage()
  const others = await Promise.all(Array.from({ length: cores - 1 }, openPage))
  pages.push(page, ...others)
  const groups = await page.evaluate(() => globalThis.sounds.groups())
  const chosen = groups.filter(
    ({ group }) =>
      words.includes(group) || words.every((word) => word === "pages"),
  )
  if (isWithPages) {
    // Each browser takes the next group as soon as it is done with one.
    const left = [...chosen]
    const takeAll = async (one) => {
      for (let next = left.shift(); next; next = left.shift()) {
        await makePage(one, next.group)
      }
    }
    await Promise.all(pages.map(takeAll))
  }
  for (const { group } of isWithPages ? [] : chosen) {
    console.log(`\n== ${group}`)
    const shares = await Promise.all(
      pages.map((one, i) =>
        one.evaluate(
          (all) => globalThis.sounds.measureGroup(...all),
          [group, TIMES, i, pages.length],
        ),
      ),
    )
    const heard = chosen
      .find((one) => one.group === group)
      .names.map(
        (_, i) => shares[i % pages.length][Math.floor(i / pages.length)],
      )
    tell(heard)
    await writeFile(`${out}/${group}.json`, JSON.stringify(heard))
    if (group === "warnings") tellAlike(heard)
    // Those of one weight are to differ by what the foe is made of.
    if (group === "hits")
      tellAlike(
        heard.filter(({ name }) => name.endsWith(" middling")),
        10,
      )
  }
  if (words.includes("tales")) {
    // With ONLY=hunter or ONLY=others, only their strings are heard.
    const only = process.env.ONLY
    const all = await page.evaluate(() => globalThis.sounds.tales())
    const named = all.filter((name) => words.includes(name))
    const names = named.length > 0 ? named : all
    const makeAll = async (one) => {
      for (let name = names.shift(); name; name = names.shift()) {
        const both = await one.evaluate(
          (tale) => globalThis.sounds.renderTale(...tale),
          [name, only],
        )
        const file = `${out}/${name}${only ? `-${only}` : ""}.mp3`
        encodeBoth(both, file)
        console.log(file)
      }
    }
    await Promise.all(pages.map(makeAll))
  }
  if (words.includes("pieces")) {
    const named = words.filter((word) => word !== "pieces")
    const all = await page.evaluate(() => globalThis.sounds.pieces())
    const names = named.length > 0 ? named : all
    const makeAll = async (one) => {
      for (let name = names.shift(); name; name = names.shift()) {
        const sides = await one.evaluate(
          (piece) => globalThis.sounds.renderPiece(piece),
          name,
        )
        const file = `${out}/${name}.mp3`
        console.log(file, encodeEqually(weave(sides), file))
      }
    }
    await Promise.all(pages.map(makeAll))
  }
  if (words.includes("areas")) {
    const all = ["air", "steps", "music"]
    const named = all.filter((kind) => words.includes(kind))
    const kinds = named.length > 0 ? named : all
    const left = Array.from({ length: 5 }, (_, part) => part).flatMap((part) =>
      kinds.map((kind) => ({ part, kind })),
    )
    const found = []
    const makeAll = async (one) => {
      for (let next = left.shift(); next; next = left.shift()) {
        const { part, kind } = next
        const { sides, ...heard } = await one.evaluate(
          (area) => globalThis.sounds.renderArea(...area),
          [part, 60, [kind]],
        )
        encodeBoth(sides, `${out}/area-${part + 1}-${kind}.mp3`, "96k")
        found.push({ part, kind, ...heard })
      }
    }
    await Promise.all(pages.map(makeAll))
    for (const kind of kinds) {
      const row = found
        .filter((one) => one.kind === kind)
        .toSorted((a, b) => a.part - b.part)
      console.log(
        `\n== ${kind}: dB(A) mean, soft, usual, loud; pitch; comes round`,
      )
      for (const { part, mean, soft, usual, loud, pitch, comesRound } of row) {
        const louds = [mean, soft, usual, loud].map((value) =>
          show(value, 1, 6),
        )
        const { much, after } = comesRound
        console.log(
          part + 1,
          ...louds,
          show(pitch, 0, 6),
          show(much, 2, 5),
          `after ${show(after, 1, 4)} s`,
        )
      }
      const pairs = row.flatMap((a, i) => row.slice(i + 1).map((b) => [a, b]))
      const likes = await page.evaluate(
        (pair) => pair.map((both) => globalThis.sounds.apart(...both)),
        pairs.map((both) => both.map(({ colors }) => colors)),
      )
      console.log(
        "dB apart:",
        pairs
          .map(
            ([a, b], i) =>
              `${a.part + 1}-${b.part + 1} ${show(likes[i], 1, 4)}`,
          )
          .join("  "),
      )
    }
  }
  if (words.includes("played")) {
    // With ONLY=music or ONLY=sounds, nothing else is heard.
    const only = process.env.ONLY
    const played = "/scripts/sounds/playing.ts"
    // The bot needs more than a browser has, so it plays here.
    const { gameNames, playNamed } = await server.ssrLoadModule(played)
    const named = gameNames().filter((name) => words.includes(name))
    const names = named.length > 0 ? named : gameNames()
    const makeAll = async (one) => {
      for (let name = names.shift(); name; name = names.shift()) {
        const { told, ...rest } = playNamed(name)
        const sides = await one.evaluate(
          (game) => globalThis.sounds.renderTold(...game),
          [told, only],
        )
        const file = `${out}/${name}${only ? `-${only}` : ""}`
        encodeBoth(sides, `${file}.mp3`, "80k")
        await writeFile(`${file}.json`, JSON.stringify({ told, ...rest }))
        console.log(`${file}.mp3`, rest.ending ?? "goes on")
      }
    }
    await Promise.all(pages.map(makeAll))
  }
  if (words.includes("crowd") || words.length === 0) {
    console.log("\n== many at once")
    for (const [name, { scene, seconds, hasMusic }] of Object.entries(SCENES)) {
      const { data, ...heard } = await page.evaluate(
        ([all, long, music]) => globalThis.sounds.renderScene(all, long, music),
        [scene, seconds, hasMusic],
      )
      encode(data, `${out}/${name}.mp3`)
      tell([{ name, spread: 0, ...heard }])
    }
  }
} finally {
  await Promise.all(pages.map((page) => page.context().browser().close()))
  await server.close()
}
