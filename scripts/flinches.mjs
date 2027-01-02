/*
 * Tells whether all monsters still take a blow as they did in another commit: each is held
 * in each of its moods, and fights, and is struck lightly and hard, and falls. All of its
 * parts have to be where they were, in every step. It needs no browser.
 *
 *   npm run flinches                    as on origin/main
 *   npm run flinches HEAD               as in the last commit
 *   npm run flinches HEAD dingle        only this one
 */
import { execFileSync, spawn } from "node:child_process"
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

/** What nobody can see, in pixels, in turns or in parts of a size. */
const UNSEEN = 2e-3
/** So many numbers for each step: see `play.mjs`. */
const EACH = 12
/** For each copy. */
const SHARES = 2

const began = Date.now()
const [base = "origin/main", only = ""] = process.argv.slice(2)
const root = fileURLToPath(new URL("..", import.meta.url))
const player = fileURLToPath(new URL("flinches/play.mjs", import.meta.url))

const away = mkdtempSync(join(tmpdir(), "flinches-"))
process.on("exit", () => rmSync(away, { recursive: true, force: true }))
const before = join(away, "before")
mkdirSync(before)
const packed = execFileSync(
  "git",
  ["archive", base, "src", "test", "assets", "package.json"],
  { cwd: root, maxBuffer: 2 ** 30 },
)
execFileSync("tar", ["-x", "-C", before], { input: packed })
symlinkSync(join(root, "node_modules"), join(before, "node_modules"))

const playIn = (place, name, share) =>
  new Promise((done, fail) => {
    const out = join(away, `${name}-${share}`)
    const load = pathToFileURL(join(place, "test/setup/load.ts")).href
    const words = ["--import", load, player, place, out, share, SHARES, only]
    spawn(process.execPath, words.map(String), { stdio: "inherit" }).on(
      "exit",
      (code) => {
        if (code) return fail(new Error(`${name} can't be played`))
        const { buffer, byteOffset, length } = readFileSync(`${out}.bin`)
        const numbers = new Float32Array(
          buffer.slice(byteOffset, byteOffset + length),
        )
        const told = JSON.parse(readFileSync(`${out}.json`, "utf8"))
        done(
          told.map(({ from, to, ...rest }) => ({
            ...rest,
            numbers: numbers.subarray(from, to),
          })),
        )
      },
    )
  })
const playAll = async (place, name) => {
  const shares = Array.from({ length: SHARES }, (_, i) =>
    playIn(place, name, i),
  )
  return new Map(
    (await Promise.all(shares)).flat().map((one) => [one.name, one]),
  )
}
const [was, is] = await Promise.all([
  playAll(before, "before"),
  playAll(root, "now"),
])

let differ = 0
let steps = 0
for (const name of new Set([...was.keys(), ...is.keys()])) {
  const [a, b] = [was.get(name), is.get(name)]
  steps += (b?.numbers.length ?? 0) / EACH
  if (b?.broke && !a?.broke) console.log(`${name} breaks: ${b.broke}`)
  if (!a || !b) {
    differ += 1
    console.log(`${name} is ${a ? "gone" : "new"}`)
    continue
  }
  let at = -1
  let most = 0
  b.numbers.forEach((value, i) => {
    // What has no edges has them at infinity.
    if (Object.is(value, a.numbers[i])) return
    const off = Math.abs(value - a.numbers[i])
    if (off <= UNSEEN * Math.max(1, Math.abs(value) / 100)) return
    if (at < 0) at = i
    most = Math.max(most, off)
  })
  if (at < 0 && a.numbers.length === b.numbers.length) continue
  differ += 1
  const step = Math.floor(at / EACH)
  console.log(`${name} differs from step ${step} on, by ${most.toFixed(3)}`)
}
console.log(
  `${is.size - differ} of ${is.size} are as in ${base}, ${steps} steps. ${Math.round((Date.now() - began) / 1000)} s`,
)
process.exit(differ > 0 ? 1 : 0)
