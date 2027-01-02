/*
 * Films the great moments of a run, one picture for each step of the game, to look at
 * them frame by frame.
 *
 *   npm run film                        all scenes of scripts/film/scenes.ts
 *   npm run film last hurt              only those that have this in their name
 *
 * After `--`, `--calm` films them without shaking and with fewer flashes, `--size=1280x720`
 * sets how large, `--foes=off` chooses how foes stand out (see `src/draw/clear.ts`),
 * `--sound` gives the clips what is heard in them,
 * `--oomph=2` gives blows more weight (see `src/session/oomph.ts`),
 * `--near=2` films with a nearer picture (see `src/session/near.ts`),
 * and `--rules=2` beside it plays as if it were so near, to see one fight from near and far,
 * `--zoom=1.25` films from so much nearer, `--every=2` takes only each second step, and `--root=../other` films
 * another copy of the game, to compare them.
 * They land in node_modules/.cache/film, or in the folder that OUT names: a clip of each,
 * and a folder with its pictures.
 */
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { openStudio } from "./film/studio.mjs"

const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const root = resolve(
  option("root", fileURLToPath(new URL("..", import.meta.url))),
)
const out = process.env.OUT ?? `${root}/node_modules/.cache/film`
const only = words.filter((word) => !word.startsWith("--"))
const every = Number(option("every", 1))
/** Each paints with all it can get, so more of them are no faster. */
const PAGES = 2
const isHeard = words.includes("--sound")
const isCalm = words.includes("--calm")
const [width, height] = option("size", "960x540").split("x").map(Number)

const studio = await openStudio({
  root,
  out,
  page: `scripts/film/index.html?foes=${option("foes", "")}&zoom=${option("zoom", "1.2")}&oomph=${option("oomph", "0")}&near=${option("near", "")}&rules=${option("rules", option("near", ""))}`,
  size: { width, height },
})

try {
  const first = await studio.openPage()
  const all = await first.evaluate(() => globalThis.names)
  const waiting = all.filter(
    (name) => only.length === 0 || only.some((part) => name.includes(part)),
  )
  const work = async (_, i) => {
    const page = i === 0 ? first : await studio.openPage()
    for (let name = waiting.shift(); name; name = waiting.shift()) {
      const began = Date.now()
      const steps = await page.evaluate(
        ([scene, calm]) => globalThis.begin(scene, calm),
        [name, isCalm],
      )
      const folder = `${out}/${name}${isCalm ? "-calm" : ""}`
      await studio.shoot({ page, folder, steps, every })
      if (isHeard) {
        const sides = await page.evaluate((one) => globalThis.hear(one), name)
        await studio.sing({ folder, sides })
      }
      console.log(folder, `${Math.round((Date.now() - began) / 1000)} s`)
    }
    await page.context().browser().close()
  }
  await Promise.all(
    Array.from({ length: Math.min(PAGES, waiting.length) }, work),
  )
} finally {
  await studio.close()
}
