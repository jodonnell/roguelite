import { mkdir } from "node:fs/promises"
import { openStudio } from "../film/studio.mjs"

const option = (name, usual) =>
  process.argv.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ??
  usual

/** Films a part of a run, or takes pictures of single steps of it. */
export const shoot = async ({ root, replay, name, deed, steps }) => {
  const isFilm = deed === "film"
  const isGood = (step) =>
    Number.isInteger(step) && step >= 1 && step <= replay.length
  const all = isFilm ? steps : steps.toSorted((a, b) => a - b)
  if (
    !all.length ||
    !all.every(isGood) ||
    (isFilm && (all.length !== 2 || all[0] >= all[1]))
  ) {
    console.error(
      `Say ${isFilm ? "from which step to which" : "which steps"}, from 1 to ${replay.length}.`,
    )
    process.exitCode = 1
    return
  }
  const out = process.env.OUT ?? `${root}node_modules/.cache/replay`
  const [width, height] = option("size", "960x540").split("x").map(Number)
  const every = Number(option("every", 1))
  const studio = await openStudio({
    root,
    out,
    page: "scripts/replay/index.html",
    size: { width, height },
  })
  try {
    await mkdir(out, { recursive: true })
    const page = await studio.openPage()
    const [from, to] = all
    await page.evaluate(
      ([run, step]) => globalThis.begin(run, step),
      [replay, from - 1],
    )
    if (isFilm) {
      const folder = `${out}/${name}-${from}-${to}`
      await studio.shoot({ page, folder, steps: to - from + 1, every })
      console.log(`${folder}.mp4, and its pictures in the folder of that name`)
    } else {
      let at = from - 1
      for (const step of all) {
        const file = `${out}/${name}-${step}.jpg`
        await studio.picture({ page, file, steps: step - at })
        at = step
        console.log(file)
      }
    }
    await page.context().browser().close()
  } finally {
    await studio.close()
  }
}
