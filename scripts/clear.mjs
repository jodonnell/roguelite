/*
 * Measures how well one finds the foes of a fight, and lists those that get lost.
 *
 *   npm run clear                 one fight of each hero in each part, about 4 minutes
 *   npm run clear fight-1 miller  only those with one of these in their name
 *
 * After `--`, `--ways=off,a,b` measures several ways of showing them on the very same
 * steps, `--every=12` says how many steps apart, and `--json=file` keeps it all.
 * `--oomph=2` measures it with more weight in blows (see `src/session/oomph.ts`).
 * `--cost` tells instead what a frame takes in each way: for one fight, about a minute.
 *
 * "Clear" is how far a foe is in light and color from what is right around it, for each
 * bit of unevenness there. Under 1 it is lost. "As striking" is how much of the picture
 * catches the eye at least as much as it does, and is neither a foe nor the hero.
 */
import { writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { openStudio } from "./film/studio.mjs"

const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
const only = words.filter((word) => !word.startsWith("--"))
const ways = option("ways", "usual").split(",")
const every = Number(option("every", 15))
const hasCost = words.includes("--cost")
const FRAMES = 20
const LOST = 1
/** Nothing else may go on while the time of a frame is taken. */
const PAGES = hasCost ? 1 : 3
/** In steps: a fight is at its fullest in its first eight seconds. */
const LOOKS_FOR = 480
/** After so many looks at nobody, the fight is over. */
const QUIET = 3

const studio = await openStudio({
  root,
  out: `${root}/node_modules/.cache/clear`,
  page: `scripts/film/clear.html?oomph=${option("oomph", "0")}`,
  size: { width: 960, height: 540 },
})
const first = await studio.openPage()
const all = await first.evaluate(() => globalThis.names)
const waiting = all.filter((name, i) =>
  only.length > 0 ? only.some((part) => name.includes(part)) : i % 2 === 0,
)
const found = []
const costs = []
const work = async (_, i) => {
  const page = i === 0 ? first : await studio.openPage()
  for (let name = waiting.shift(); name; name = waiting.shift()) {
    await page.evaluate((one) => globalThis.begin(one), name)
    console.error(name)
    let quiet = 0
    for (let at = 0; at < LOOKS_FOR && quiet < QUIET; at += every) {
      const seen = await page.evaluate(
        ([count, which]) => globalThis.look(count, which),
        [every, ways],
      )
      quiet = seen.length > ways.length ? 0 : quiet + 1
      for (const one of seen)
        found.push({ fight: name, room: name.split("-")[2], at, ...one })
      if (hasCost && at === every) {
        const some = await page.evaluate(
          ([which, times]) => globalThis.cost(which, times),
          [ways, FRAMES],
        )
        costs.push(...some.map((one) => ({ fight: name, ...one })))
        break
      }
    }
  }
  await page.context().browser().close()
}
await Promise.all(Array.from({ length: Math.min(PAGES, waiting.length) }, work))
await studio.close()
if (option("json")) await writeFile(option("json"), JSON.stringify(found))

const mean = (list, key) =>
  list.reduce((sum, one) => sum + (one[key] ?? 0), 0) / (list.length || 1)
const row = (name, list) => ({
  name,
  looks: list.length,
  clear: mean(list, "clear").toFixed(2),
  "lost, %": Math.round(
    (list.filter(({ clear }) => clear < LOST).length / (list.length || 1)) *
      100,
  ),
  "as striking, %": (mean(list, "rivals") * 100).toFixed(1),
  lighter: mean(list, "light").toFixed(0),
  "other color": mean(list, "color").toFixed(0),
  "uneven around": mean(list, "uneven").toFixed(0),
  "light around": mean(list, "behind").toFixed(0),
  "under sparks, %": Math.round(mean(list, "covered") * 100),
})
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
const LEAST_LOOKS = 5
const groupsOf = (list, key) =>
  Object.entries(Object.groupBy(list, (one) => one[key]))
    .filter(([, some]) => some.length >= LEAST_LOOKS)
    .map(([name, some]) => row(name, some))
    .sort((a, b) => a.clear - b.clear)

print("What a frame takes", costs)
for (const way of hasCost ? [] : ways) {
  const here = found.filter((one) => one.way === way)
  const foes = here.filter(({ who }) => who !== "the hero")
  const seen = foes.filter(({ isIn }) => isIn)
  const of = (...moods) => seen.filter(({ mood }) => moods.includes(mood))
  print(`The way "${way}"`, [
    row("all foes", seen),
    row("idle", of("idle")),
    row("windup", of("windup")),
    row("strike", of("strike")),
    row("rest", of("rest")),
    row(
      "the hero",
      here.filter(({ who }) => who === "the hero"),
    ),
  ])
  const near = foes.filter(({ isIn, away }) => !isIn && away < 1)
  const warning = near.filter(
    ({ mood }) => mood === "windup" || mood === "strike",
  )
  console.log(
    `\n${near.length} looks at foes just out of the picture, ${warning.length} of them in an attack`,
  )
  print("The ten worst foes", groupsOf(seen, "who").slice(0, 10))
  print("The ten worst rooms", groupsOf(seen, "room").slice(0, 10))
}
