/*
 * Tells how loud each kind of thing in a fight is, and whether that is in the order of
 * docs/art/standard.md: warnings, foes, the hero, blows, and then all that the hero brings.
 *
 *   npm run loud                one of the fullest fights of each hero, about two and a half minutes
 *   npm run loud full-3 miller  only fights with one of these in their name
 *
 * After `--`, `--every=40` says how many steps apart it looks, `--until=480` for how long, `--shoot=folder` keeps a
 * picture of each look, `--json=file` the numbers, and `--root=../other` measures another
 * copy of the game, which has to have this script as well.
 *
 * "Loud" is how much what is seen of it catches the eye, and "much" how much of the picture
 * that is. "Hides" is how much of the foes it lies over. It ends with an error if something
 * breaks the order.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { openStudio } from "./film/studio.mjs"

const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const root = resolve(
  option("root", fileURLToPath(new URL("..", import.meta.url))),
)
const only = words.filter((word) => !word.startsWith("--"))
const every = Number(option("every", 80))
const shoot = option("shoot")
const PAGES = 3
/** In steps: a fight is at its fullest in its first eight seconds. */
const LOOKS_FOR = Number(option("until", 480))

if (shoot) await mkdir(shoot, { recursive: true })
const studio = await openStudio({
  root,
  out: `${root}/node_modules/.cache/loud`,
  page: "scripts/film/loud.html",
  // The smaller it is, the sooner it is drawn. It is measured smaller still.
  size: shoot ? { width: 960, height: 540 } : { width: 640, height: 360 },
})
const first = await studio.openPage()
const all = await first.evaluate(() => globalThis.names)
const full = all.filter((name) => name.startsWith("full-"))
const waiting =
  only.length > 0
    ? all.filter((name) => only.some((part) => name.includes(part)))
    : // Each hero once, and each part as often as the others.
      full.filter((_, i) => i % 10 === 0 || i % 10 === 5)
const found = []
const work = async (_, i) => {
  const page = i === 0 ? first : await studio.openPage()
  for (let name = waiting.shift(); name; name = waiting.shift()) {
    await page.evaluate((one) => globalThis.begin(one), name)
    for (let at = every; at <= LOOKS_FOR; at += every) {
      const seen = await page.evaluate(
        ([steps, keeps]) => globalThis.look(steps, keeps),
        [every, !!shoot],
      )
      if (!seen || seen.foes === 0) break
      for (const one of seen.kinds) found.push({ fight: name, at, ...one })
      if (!shoot) continue
      await writeFile(
        `${shoot}/${name}-${String(at).padStart(3, "0")}.jpg`,
        Buffer.from(seen.picture.split(",")[1], "base64"),
      )
    }
    console.error(name)
  }
  await page.context().browser().close()
}
await Promise.all(Array.from({ length: Math.min(PAGES, waiting.length) }, work))
await studio.close()
if (option("json")) await writeFile(option("json"), JSON.stringify(found))

const PIXELS = 480 * 270
const sum = (list, key) => list.reduce((all, one) => all + one[key], 0)
const row = (name, list) => ({
  name,
  loud: +(sum(list, "loud") / (sum(list, "many") || 1)).toFixed(1),
  "much, %": +((sum(list, "many") / PIXELS / (list.length || 1)) * 100).toFixed(
    1,
  ),
  "hides, %": +((sum(list, "hides") / (sum(list, "of") || 1)) * 100).toFixed(1),
  "at worst, %": +(
    Math.max(0, ...list.map((one) => one.hides / (one.of || 1))) * 100
  ).toFixed(0),
})
const rows = Object.fromEntries(
  Object.entries(Object.groupBy(found, ({ kind }) => kind)).map(
    ([name, list]) => [name, row(name, list)],
  ),
)
console.table(Object.values(rows))

/*
 * The order of loudness, as in docs/art/standard.md. What is hardly there is never too
 * loud, and a little more than allowed may be chance.
 */
const LEAST = 0.05
const CHANCE = 2
const allFoes = row(
  "all foes",
  found.filter(({ kind }) => kind === "foes" || kind === "warns"),
).loud
/** Who may be as loud as what, and how much of the foes it may lie over, in percent. */
const ORDER = [
  {
    kinds: ["blows", "knack"],
    under: "the hero",
    most: rows.hero.loud,
    hides: 6,
  },
  {
    kinds: ["spell", "finds", "quirks", "light"],
    under: "foes",
    most: allFoes,
    hides: 4,
  },
]
const broken = ORDER.flatMap(({ kinds, under, most, hides }) =>
  kinds.flatMap((kind) => {
    const one = rows[kind]
    if (!one || one["much, %"] < LEAST) return []
    return [
      one.loud > most + CHANCE &&
        `${kind} are louder than ${under}: ${one.loud}, and ${most} is allowed`,
      one["hides, %"] > hides &&
        `${kind} lie over ${one["hides, %"]}% of the foes, and ${hides}% is allowed`,
    ].filter(Boolean)
  }),
)
for (const kind of ["foes", "hero"])
  if (rows.hurts?.["much, %"] >= LEAST && rows.hurts.loud < rows[kind].loud)
    broken.push(`what hurts is less loud than ${kind}: ${rows.hurts.loud}`)
for (const line of broken) console.error(`Too loud: ${line}`)
if (broken.length === 0) console.log("All is in the order of loudness")
else process.exitCode = 1
