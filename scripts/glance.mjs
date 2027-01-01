/*
 * The harder measure of `npm run clear`: 60 moments of 30 fights in all five parts, each
 * as small as 320 pixels and a little blurred, on sheets that don't say who is in them.
 *
 *   npm run glance                 the way it is now
 *   npm run glance -- --ways=off,b each of these ways, on sheets of its own
 *
 * Look at a sheet once, write down where the foes are in each moment, and only then open
 * the answers beside it. A foe that wasn't found is missed, and a jar that was taken for
 * one is worse. They land in node_modules/.cache/glance, or in the folder that OUT names.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { openStudio } from "./film/studio.mjs"

const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
const out = process.env.OUT ?? `${root}/node_modules/.cache/glance`
const only = words.filter((word) => !word.startsWith("--"))
const ways = option("ways", "usual").split(",")
const PAGES = 3
/** The steps of a fight at which it is looked at: as it begins, and in full swing. */
const MOMENTS = [
  [40, 210],
  [90, 300],
  [150, 400],
]
/** Two fights of every five are left out, in all parts alike. */
const EACH = 5
const TAKEN = 3
const SHEET = 12
const ACROSS = 3

const studio = await openStudio({
  root,
  out,
  page: "scripts/film/clear.html",
  size: { width: 1280, height: 720 },
})
const first = await studio.openPage()
const all = await first.evaluate(() => globalThis.names)
const chosen = all.filter((name, i) =>
  only.length > 0 ? only.some((part) => name.includes(part)) : i % EACH < TAKEN,
)
const waiting = chosen.map((name, i) => ({ name, i }))
const found = []
const work = async (_, number) => {
  const page = number === 0 ? first : await studio.openPage()
  for (let next = waiting.shift(); next; next = waiting.shift()) {
    const { name, i } = next
    await page.evaluate((one) => globalThis.begin(one), name)
    let at = 0
    for (const [k, step] of MOMENTS[i % MOMENTS.length].entries()) {
      await page.evaluate((count) => globalThis.goOn(count), step - at)
      at = step
      for (const way of ways) {
        const seen = await page.evaluate((one) => globalThis.glance(one), way)
        // Both moments of a fight are far from each other on the sheets.
        if (seen) found.push({ name, step, way, place: i + k * 1000, ...seen })
      }
    }
  }
  if (page !== first) await page.context().browser().close()
}
await Promise.all(Array.from({ length: Math.min(PAGES, waiting.length) }, work))
await mkdir(out, { recursive: true })
for (const way of ways) {
  const here = found
    .filter((one) => one.way === way)
    .sort((a, b) => a.place - b.place)
  for (let at = 0; at < here.length; at += SHEET) {
    const some = here.slice(at, at + SHEET)
    const sheet = await first.evaluate(
      ([pictures, across]) => globalThis.sheetOf(pictures, across),
      [some.map(({ picture }) => picture), ACROSS],
    )
    const name = `${out}/${way}-${at / SHEET + 1}`
    await writeFile(`${name}.jpg`, Buffer.from(sheet.split(",")[1], "base64"))
    const answers = some.map(({ name: fight, step, there }, i) =>
      [
        `${i + 1} ${fight} ${step}: ${there.length}`,
        ...there.map(({ kind, mood, x, y }) => `${kind} ${mood} ${x},${y}`),
      ].join(" | "),
    )
    await writeFile(`${name}.txt`, `${answers.join("\n")}\n`)
    console.log(`${name}.jpg`)
  }
}
await first.context().browser().close()
await studio.close()
