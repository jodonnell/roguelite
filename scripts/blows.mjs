/*
 * Lays the moment of a hit of every hero and weapon side by side, on three sizes of foe.
 *
 *   npm run blows                 all of them, about 5 minutes
 *   npm run blows magpie plunge   only those that have one of these in their name
 *
 * After `--`, `--after=0,3,9` says how many steps after the hit it is looked at, and `--foe=biter`
 * that only this foe is hit. `--clip=130` films so many steps of each instead. They land in
 * node_modules/.cache/blows, or in the folder that OUT names: a picture of each, and `all.jpg`.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { openStudio } from "./film/studio.mjs"

const words = process.argv.slice(2)
const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
const out = process.env.OUT ?? `${root}/node_modules/.cache/blows`
const only = words.filter((word) => !word.startsWith("--"))
const after = (
  words.find((word) => word.startsWith("--after="))?.slice(8) ?? "0,4,10"
)
  .split(",")
  .map(Number)
const clip = Number(words.find((word) => word.startsWith("--clip="))?.slice(7))
const PAGES = 3
const COLUMNS = 3

const studio = await openStudio({
  root,
  out,
  page: "scripts/film/blows.html",
  size: clip ? { width: 960, height: 540 } : { width: 1920, height: 1080 },
})
const first = await studio.openPage()
const { names, all } = await first.evaluate(() => ({
  names: globalThis.names,
  all: globalThis.foes,
}))
const foe = words.find((word) => word.startsWith("--foe="))?.slice(6)
const foes = all.filter((kind) => !foe || kind === foe)
const waiting = names.filter(
  (name) => only.length === 0 || only.some((part) => name.includes(part)),
)
const chosen = [...waiting]
const rows = {}
const work = async (_, i) => {
  const page = i === 0 ? first : await studio.openPage()
  for (let name = waiting.shift(); name; name = waiting.shift()) {
    if (clip) {
      await page.evaluate(
        ([one, on]) => globalThis.play(one, on),
        [name, foes[0]],
      )
      const folder = `${out}/${name.replace(" ", "-")}`
      await studio.shoot({ page, folder, steps: clip, every: 2 })
      console.log(`${folder}.mp4`)
      continue
    }
    rows[name] = []
    for (const kind of foes) {
      const pictures = await page.evaluate(
        ([one, on, steps]) => globalThis.begin(one, on, steps),
        [name, kind, after],
      )
      rows[name].push(...pictures)
    }
    console.log(name, rows[name].every(Boolean) ? "" : "has no hit")
  }
  if (i > 0) await page.context().browser().close()
}
await Promise.all(Array.from({ length: PAGES }, work))

if (clip) {
  await first.context().browser().close()
  await studio.close()
  process.exit()
}

/** Each in a row of its own: a name, and then the steps on each foe. */
const data = await first.evaluate(
  async ([all, columns]) => {
    const [wide, high, title] = [150, 130, 22]
    const count = all[0][1].length
    const canvas = document.createElement("canvas")
    const lines = Math.ceil(all.length / columns)
    canvas.width = columns * (count * wide + 12)
    canvas.height = lines * (high + title)
    const context = canvas.getContext("2d")
    context.fillStyle = "#120b20"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.font = "16px sans-serif"
    context.fillStyle = "#ffffff"
    for (const [i, [name, pictures]] of all.entries()) {
      const x = Math.floor(i / lines) * (count * wide + 12)
      const y = (i % lines) * (high + title)
      context.fillText(name, x + 4, y + 16)
      for (const [k, source] of pictures.entries()) {
        if (!source) continue
        const image = new Image()
        image.src = source
        await image.decode()
        context.drawImage(image, x + k * wide, y + title, wide - 2, high)
      }
    }
    return canvas.toDataURL("image/jpeg", 0.9)
  },
  [chosen.map((name) => [name, rows[name]]), COLUMNS],
)
await mkdir(out, { recursive: true })
await writeFile(`${out}/all.jpg`, Buffer.from(data.split(",")[1], "base64"))
for (const [name, pictures] of Object.entries(rows))
  for (const [k, one] of pictures.entries())
    if (one)
      await writeFile(
        `${out}/${name.replace(" ", "-")}-${foes[Math.floor(k / after.length)]}-${after[k % after.length]}.png`,
        Buffer.from(one.split(",")[1], "base64"),
      )
await first.context().browser().close()
await studio.close()
console.log(`${out}/all.jpg`)
