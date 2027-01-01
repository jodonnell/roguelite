/*
 * Tells whether the game still plays the same as on main: the same games from the same
 * seeds, with every event and all of the state. This is for whoever tidies the rules or
 * makes them faster. It takes a minute or two on four cores, and half of
 * that from the second time on, as what the other commit plays is kept.
 *
 *   npm run same                 as on origin/main
 *   npm run same HEAD            as in the last commit, for what isn't committed yet
 *   npm run same HEAD 5          with five times as many games
 *
 * There are runs with all kinds of hands, a fight with each lord, and tours that put the
 * hero into every room of a castle. Each copy plays with its own bots: if those have
 * changed and the games differ, it may be the bots and not the rules.
 */
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { availableParallelism, tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { Worker } from "node:worker_threads"

const began = Date.now()
const words = process.argv.slice(2)
const times = Number(words.find((word) => /^\d+$/.test(word)) ?? 1)
const base = words.find((word) => !/^\d+$/.test(word)) ?? "origin/main"
const root = fileURLToPath(new URL("..", import.meta.url))

const git = (...args) =>
  execFileSync("git", args, { cwd: root, maxBuffer: 2 ** 30 })

const away = mkdtempSync(join(tmpdir(), "same-"))
process.on("exit", () => rmSync(away, { recursive: true, force: true }))
const commit = git("rev-parse", "--verify", `${base}^{commit}`)
  .toString()
  .trim()
const packed = git("archive", commit, "src", "test", "package.json")
execFileSync("tar", ["-x", "-C", away], { input: packed })
symlinkSync(join(root, "node_modules"), join(away, "node_modules"))

const PLAYER = new URL("same/play.mjs", import.meta.url)
const workerIn = (place) =>
  new Worker(PLAYER, {
    workerData: { root: place },
    execArgv: [
      "--import",
      pathToFileURL(join(place, "test/setup/load.ts")).href,
    ],
  }).on("error", (error) => {
    throw error
  })
const ask = (worker, job) =>
  new Promise((done) => {
    worker.once("message", done)
    worker.postMessage(job)
  })

const first = workerIn(away)
const LORDS = await ask(first, "lords")
await first.terminate()

const count = (most) => Array.from({ length: most * times }, (_, i) => i + 1)
const jobs = [
  ...count(6).map((seed) => ({
    kind: "run",
    hands: "expert",
    seed,
    steps: 1200,
  })),
  ...["random", "mashing", "wandering"].flatMap((hands) =>
    count(12).map((seed) => ({ kind: "run", hands, seed, steps: 2400 })),
  ),
  ...count(1).flatMap((seed) =>
    LORDS.map((lord) => ({
      kind: "lord",
      hands: "mashing",
      lord,
      seed,
      steps: 1800,
    })),
  ),
  ...count(18).map((seed) => ({
    kind: "tour",
    hands: "mashing",
    seed,
    steps: 200,
  })),
]

const cores = availableParallelism()
/** Has as many workers as there are cores play all of them in this copy. */
const playAll = async (place) => {
  const results = []
  let next = 0
  const work = async () => {
    const worker = workerIn(place)
    while (next < jobs.length) {
      const job = next
      next += 1
      results[job] = await ask(worker, jobs[job])
    }
    await worker.terminate()
  }
  await Promise.all(Array.from({ length: cores }, work))
  return results
}

/** What a commit plays doesn't change, so it is only played once. */
const playBase = async () => {
  const mark = createHash("sha1")
    .update(commit + JSON.stringify(jobs))
    .update(readFileSync(PLAYER))
    .digest("hex")
  const folder = join(root, "node_modules/.cache/same")
  const kept = join(folder, `${mark}.json`)
  if (existsSync(kept)) return JSON.parse(readFileSync(kept, "utf8"))
  const results = await playAll(away)
  mkdirSync(folder, { recursive: true })
  writeFileSync(kept, JSON.stringify(results))
  return results
}

const before = await playBase()
const now = await playAll(root)

let differ = 0
for (const [i, { kind, hands, seed, lord }] of jobs.entries()) {
  const [a, b] = [before[i].marks, now[i].marks]
  const name = `${kind} ${lord ?? hands} ${seed}`
  if (now[i].broke) console.log(`${name} breaks: ${now[i].broke}`)
  const at = b.findIndex((mark, j) => mark !== a[j])
  if (at < 0 && a.length === b.length) continue
  differ += 1
  const when = at < 0 ? b.length : at
  console.log(
    `${name} differs, between steps ${when * 120} and ${(when + 1) * 120}`,
  )
}
const seen = new Set(now.flatMap((one) => one.seen))
const met = ["room", "foe", "furniture"].map(
  (what) =>
    `${[...seen].filter((one) => one.startsWith(`${what} `)).length} kinds of ${what}`,
)
const steps = now.reduce((sum, one) => sum + (one.steps ?? 0), 0)
console.log(
  `${jobs.length - differ} of ${jobs.length} games are the same as in ${base} (${commit.slice(0, 8)}), ${steps} steps, with ${met.join(", ")}. ${Math.round((Date.now() - began) / 1000)} s`,
)
process.exit(differ > 0 || now.some(({ broke }) => broke) ? 1 : 0)
