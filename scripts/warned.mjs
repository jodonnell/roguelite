/*
 * Tells which wind-ups of common foes are lost in a fight: whether the eye is drawn to a
 * foe in the sixth of a second after it began to warn.
 *
 *   npm run warned                 some fights of parts one and two, about a minute
 *   npm run warned fight-3 miller  only fights with one of these in their name
 *   npm run warned full-           the fullest fights, in which a hero brings much along
 *
 * After `--`, `--most=10` is how many wind-ups of a fight are looked at, `--shoot=folder`
 * keeps the two pictures of each, `--json=file` keeps the numbers, `--oomph=2` gives blows
 * more weight (see `src/session/oomph.ts`), and `--root=../other`
 * measures another copy of the game, which has to have this script as well.
 *
 * "Own" is how much the picture changes at the foe. "Rivals" is how many other places of
 * the picture change as much, away from the hero: with more than two of those the warning
 * is "missed". "Red" is how many small pixels at the foe have the red of danger.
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
const USUAL = ["fight-1-toadstools", "fight-1-toothyPassage-g", "fight-2"]
const most = Number(option("most", 10))
const shoot = option("shoot")
const PAGES = 3
const USUAL_FIGHTS = 6
/** A fight is at its fullest in its first fifteen seconds. */
const LOOKS_FOR = 900
const MANY_RIVALS = 2

if (shoot) await mkdir(shoot, { recursive: true })
const studio = await openStudio({
  root,
  out: `${root}/node_modules/.cache/warned`,
  page: `scripts/film/warned.html?oomph=${option("oomph", "0")}`,
  size: { width: 640, height: 360 },
})
const first = await studio.openPage()
const all = await first.evaluate(() => globalThis.names)
const has = (parts) => all.filter((name) => parts.some((p) => name.includes(p)))
const waiting = only.length > 0 ? has(only) : has(USUAL).slice(0, USUAL_FIGHTS)
const found = []
const work = async (_, i) => {
  const page = i === 0 ? first : await studio.openPage()
  for (let name = waiting.shift(); name; name = waiting.shift()) {
    const onsets = await page.evaluate(
      ([one, steps]) => globalThis.onsets(one, steps),
      [name, LOOKS_FOR],
    )
    await page.evaluate((one) => globalThis.begin(one), name)
    let at = 0
    let looked = 0
    for (const onset of onsets) {
      // Those that begin while another is looked at are left out.
      if (looked >= most || onset.step - 1 < at) continue
      const seen = await page.evaluate(
        ([one, from, keeps]) => globalThis.look(one, from, keeps),
        [onset, at, !!shoot],
      )
      at = onset.step - 1 + 10
      if (!seen) continue
      looked += 1
      const { pictures = [], ...rest } = seen
      found.push({ fight: name, ...rest })
      for (const [which, data] of pictures.entries())
        await writeFile(
          `${shoot}/${name}-${onset.step}-${onset.kind}-${which}.jpg`,
          Buffer.from(data.split(",")[1], "base64"),
        )
    }
    console.error(`${name}: ${onsets.length} wind-ups near the hero`)
  }
  await page.context().browser().close()
}
await Promise.all(Array.from({ length: Math.min(PAGES, waiting.length) }, work))
await studio.close()
if (option("json")) await writeFile(option("json"), JSON.stringify(found))

const mean = (list, key) =>
  list.reduce((sum, one) => sum + one[key], 0) / (list.length || 1)
const row = (name, list) => ({
  name,
  "wind-ups": list.length,
  "missed, %": Math.round(
    (list.filter(({ rivals }) => rivals > MANY_RIVALS).length /
      (list.length || 1)) *
      100,
  ),
  own: mean(list, "own").toFixed(1),
  "most elsewhere": mean(list, "most").toFixed(1),
  rivals: mean(list, "rivals").toFixed(1),
  red: mean(list, "red").toFixed(0),
  "red elsewhere": mean(list, "redElsewhere").toFixed(0),
})
const seen = found.filter((one) => "own" in one)
console.table([
  row("all", seen),
  ...Object.entries(Object.groupBy(seen, ({ kind }) => kind))
    .map(([name, list]) => row(name, list))
    .sort((a, b) => a.own - b.own),
])
console.log(
  `${found.filter(({ isOff }) => isOff).length} were broken off at once, and ${found.filter(({ isOut }) => isOut).length} out of the picture`,
)
