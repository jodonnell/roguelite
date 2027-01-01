/*
 * Finds out which hits nobody could have seen coming, in real fights of a middling
 * player: in rooms of all five parts, and with all lords.
 *
 *   npm run why                     half of all rooms and all lords, about 10 minutes
 *   npm run why lord 3-             only those with one of these in their name
 *
 * After `--`, `--root=../other` measures another copy of the game, `--json=file` keeps
 * it all, `--most=12` is how many hits of a fight are looked at, and `--shoot=folder`
 * keeps a picture of each hit, 6 steps before it, as it lands, and 14 steps after it, and
 * looks at no other steps: its tables say nothing then.
 * `--clip=folder --from=400 --to=1600` only keeps pictures of these steps of one fight.
 *
 * "Clear" is how far it is in light and color from what is right around it, for each bit
 * of unevenness there: under 1 it is lost. "Rivals" is how much of the picture catches
 * the eye as much. All of that is 15 steps before the hit, as later is too late.
 * A hit is "unseen" if then it wasn't there or not in the picture, was lost, smaller than
 * 20 pixels, or mostly behind the hero and our sparks.
 */
import { createHash } from "node:crypto"
import { once } from "node:events"
import { existsSync, readFileSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"
import { build } from "vite"
import { openStudio } from "./film/studio.mjs"

const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const root = resolve(
  option("root", fileURLToPath(new URL("..", import.meta.url))),
)
const only = words.filter((word) => !word.startsWith("--"))
const most = Number(option("most", 12))
const shoot = option("shoot")
const clip = option("clip")
const PAGES = 3
const THREADS = 4
const IN_TIME = 15
const SMALL = 20

for (const folder of [shoot, clip])
  if (folder) await mkdir(folder, { recursive: true })

/** The fights as they went by the rules, kept until the rules or the bots change. */
const own = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
const outDir = `${own}/node_modules/.cache/why-fights`
await build({
  root: own,
  logLevel: "error",
  build: { ssr: "scripts/film/hitsWorker.ts", outDir, emptyOutDir: false },
})
const worker = `${outDir}/hitsWorker.js`
const rules = createHash("sha1").update(readFileSync(worker)).digest("hex")
const all = await new Promise((done) => {
  new Worker(worker, { workerData: "names" }).once("message", done)
})
const waiting = all.filter((name, i) =>
  only.length > 0
    ? only.some((part) => name.includes(part))
    : name.startsWith("lord") || i % 2 === 0,
)
const fileOf = (name) => `${outDir}/${rules.slice(0, 8)}-${name}.json`
const unplayed = waiting.filter((name) => !existsSync(fileOf(name)))
await Promise.all(
  Array.from({ length: Math.min(THREADS, unplayed.length) }, async () => {
    const thread = new Worker(worker)
    for (let name = unplayed.shift(); name; name = unplayed.shift()) {
      thread.postMessage(name)
      const [{ keys, hits }] = await once(thread, "message")
      console.error(`${name}: ${hits.length} hits in ${keys.length} steps`)
      await writeFile(fileOf(name), JSON.stringify({ keys, hits }))
    }
    await thread.terminate()
  }),
)

const studio = await openStudio({
  root,
  out: `${own}/node_modules/.cache/why-${root.length}`,
  page: "scripts/film/why.html",
  size: { width: 960, height: 540 },
})
const found = []
const keep = async (page, name, folder = shoot) => {
  const data = await page.evaluate(() => globalThis.picture())
  await writeFile(
    `${folder}/${name}.jpg`,
    Buffer.from(data.split(",")[1], "base64"),
  )
}
const work = async () => {
  const page = await studio.openPage()
  for (let name = waiting.shift(); name; name = waiting.shift()) {
    const fight = JSON.parse(readFileSync(fileOf(name), "utf8"))
    const { hits } = fight
    if (hits.length === 0) continue
    await page.evaluate(
      ([one, all]) => globalThis.begin(one, all),
      [name, fight],
    )
    console.error(name)
    if (clip) {
      let frame = 0
      for (
        let at = Number(option("from", 0));
        at < option("to", 600);
        at += 3
      ) {
        await page.evaluate((to) => globalThis.goTo(to), at)
        await keep(page, String(frame++).padStart(4, "0"), clip)
      }
      continue
    }
    for (let which = 0; which < Math.min(most, hits.length); which += 1) {
      const { step, kind } = hits[which]
      const title = `${name}-${step}-${kind.replaceAll(" ", "-")}`
      if (shoot) {
        await page.evaluate((to) => globalThis.goTo(to), step - 6)
        await keep(page, `${title}-a`)
      }
      const hit = await page.evaluate(
        ([one, looks]) => globalThis.hit(one, looks),
        [which, shoot ? [6, 1] : undefined],
      )
      found.push({ fight: name, ...hit })
      if (shoot) {
        await keep(page, `${title}-b`)
        await page.evaluate((to) => globalThis.goTo(to), step + 14)
        await keep(page, `${title}-c`)
      }
    }
  }
  await page.context().browser().close()
}
await Promise.all(Array.from({ length: Math.min(PAGES, waiting.length) }, work))
await studio.close()
if (option("json")) await writeFile(option("json"), JSON.stringify(found))

if (clip) process.exit()

const share = (list, is) =>
  Math.round((list.filter(is).length / (list.length || 1)) * 100)
const mean = (list, key) => {
  const some = list.map((one) => one[key]).filter((one) => one != null)
  return some.reduce((sum, one) => sum + one, 0) / (some.length || 1)
}
const inTime = ({ seen }) => seen.find(({ before }) => before === IN_TIME) ?? {}
const last = ({ seen }) => seen.find(({ before }) => before === 1) ?? {}
const isMissing = (hit) => !inTime(hit).isThere
const isOutside = (hit) => inTime(hit).isThere && !inTime(hit).isIn
const isLost = (hit) => inTime(hit).clear < 1
const isSmall = (hit) => inTime(hit).size < SMALL
const isHidden = (hit) => inTime(hit).hidden > 0.5
const isUnseen = (hit) =>
  [isMissing, isOutside, isLost, isSmall, isHidden].some((is) => is(hit))
const row = (name, list) => {
  const early = list.map(inTime)
  return {
    name,
    hits: list.length,
    "unseen, %": share(list, isUnseen),
    "not there yet": share(list, isMissing),
    "out of picture": share(list, isOutside),
    lost: share(list, isLost),
    "behind ours": share(list, isHidden),
    size: mean(early, "size").toFixed(0),
    clear: mean(early, "clear").toFixed(1),
    core: mean(early, "core").toFixed(0),
    "rivals, %": (mean(early, "rivals") * 100).toFixed(1),
    "hidden at the end, %": Math.round(mean(list.map(last), "hidden") * 100),
    "known, steps": mean(list, "known").toFixed(0),
    "gap, px": mean(list, "gap").toFixed(0),
  }
}
const print = (title, rows) => {
  if (rows.length === 0) return
  console.log(`\n### ${title}\n`)
  const heads = Object.keys(rows[0])
  const lines = [heads, ...rows.map((one) => heads.map((h) => String(one[h])))]
  const wide = heads.map((_, i) => Math.max(...lines.map((l) => l[i].length)))
  lines.splice(
    1,
    0,
    wide.map((many) => "-".repeat(many)),
  )
  for (const line of lines)
    console.log(
      `| ${line.map((cell, i) => cell.padEnd(wide[i])).join(" | ")} |`,
    )
}
const groups = Object.entries(Object.groupBy(found, ({ kind }) => kind))
const unseenIn = (list) => list.filter(isUnseen).length
print("All hits", [
  row("all", found),
  ...["shot", "foe", "trap", "piece", "spikes"].flatMap((type) => {
    const list = found.filter(({ kind }) => kind.startsWith(type))
    return list.length ? [row(type, list)] : []
  }),
])
print(
  "What hits unseen most often",
  groups
    .toSorted(([, a], [, b]) => unseenIn(b) - unseenIn(a))
    .slice(0, 25)
    .map(([name, list]) => row(name, list)),
)
console.log(
  `\n${found.filter(({ isSame }) => !isSame).length} hits weren't there when played again`,
)
