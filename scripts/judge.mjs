/*
 * Judges the lords of the castle by what bots find out in fights with them. The words
 * are from docs/design/bosses.md.
 *
 *   npm run judge                       all lords, with each of their ideas
 *   npm run judge organLoft plain       only this one, as it comes first
 *   npm run judge weighHouse far 2      only by staying away, and twice as many fights
 *   npm run judge heroes                the same, hero by hero
 *   npm run judge arrivals              how much gold families have spent as they get there
 *
 * `spent` is what a family has spent when it first stands before that lord.
 */
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"
import { build } from "vite"

const root = fileURLToPath(new URL("..", import.meta.url))
const outDir = `${root}node_modules/.cache/judge`
const words = process.argv.slice(2)
const HEROES =
  "angler beekeeper bellguard doorward foxglove grandmother magpie miller warhorse".split(
    " ",
  )
const LORDS = {
  bellChamber: { spent: 1000, ideas: ["guest", "echo"] },
  organLoft: { spent: 2500, ideas: ["rope", "umbrella"] },
  dryingLoft: { spent: 4000, ideas: ["elastic", "springs"] },
  weighHouse: { spent: 6000, ideas: ["bowls", "plumb"] },
  recordHall: { spent: 8000, ideas: ["stop", "stays"] },
}
const WAYS = ["decent", "far", "mashing"]
const FIGHTS = 4 * Number(words.find((word) => Number(word) > 0) ?? 1)

const asked = (all) => {
  const some = all.filter((one) => words.includes(one))
  return some.length > 0 ? some : all
}

await build({
  root,
  logLevel: "error",
  build: { ssr: "test/bot/worker.ts", outDir, emptyOutDir: true },
})
// Kept by the bots for as long as this runs.
process.env.BOT_WAYS = `${outDir}/ways`
const workers = Array.from({ length: availableParallelism() }, () =>
  new Worker(`${outDir}/worker.js`).on("error", (error) => {
    throw error
  }),
)
const playAll = async (jobs) => {
  const results = []
  let next = 0
  const work = async (worker) => {
    while (next < jobs.length) {
      const at = next
      next += 1
      results[at] = await new Promise((done) => {
        worker.once("message", done)
        worker.postMessage(jobs[at])
      })
    }
  }
  await Promise.all(workers.map(work))
  return results
}

const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length
const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1]
const percent = (part) => `${Math.round(part * 100)}%`
const wins = (list) => percent(mean(list.map(({ isWon }) => (isWon ? 1 : 0))))
const seconds = (list) => (list.length > 0 ? middle(list).toFixed(0) : "-")

const print = (rows) => {
  const heads = Object.keys(rows[0])
  console.log(`| ${heads.join(" | ")} |`)
  console.log(`| ${heads.map(() => "---").join(" | ")} |`)
  for (const row of rows)
    console.log(`| ${heads.map((head) => row[head]).join(" | ")} |`)
}

if (words.includes("arrivals")) {
  const jobs = Array.from({ length: 2 * FIGHTS }, (_, i) => {
    return { kind: "arrivals", seed: 100 + i * 7919 }
  })
  const families = await playAll(jobs)
  print(
    Object.keys(LORDS).map((boss, at) => {
      const spent = families.map((one) => one[at]).filter((one) => one !== null)
      return { boss, families: spent.length, "spent, middle": middle(spent) }
    }),
  )
} else {
  const cases = asked(Object.keys(LORDS)).flatMap((boss) =>
    asked(["plain", ...LORDS[boss].ideas]).map((idea) => ({ boss, idea })),
  )
  const rows = []
  for (const { boss, idea } of cases) {
    const jobs = asked(WAYS).flatMap((way) =>
      asked(HEROES).flatMap((hero) =>
        Array.from({ length: FIGHTS }, (_, i) => ({
          kind: "judge",
          boss,
          idea: idea === "plain" ? null : idea,
          hero,
          way,
          seed: 1000 + i * 7919,
          spent: LORDS[boss].spent,
        })),
      ),
    )
    const fights = (await playAll(jobs)).map((one, i) => ({
      ...jobs[i],
      ...one,
    }))
    const row = { lord: boss, idea }
    const by = (way) => fights.filter((one) => one.way === way)
    if (by("decent").length > 0) {
      const list = by("decent")
      Object.assign(row, {
        won: wins(list),
        seconds: seconds(list.filter((o) => o.isWon).map((o) => o.seconds)),
        hits: mean(list.map(({ hits }) => hits)).toFixed(1),
        open: percent(mean(list.map(({ open }) => open))),
        "longest shut": mean(list.map((o) => o.longestShut)).toFixed(1),
        "longest dry": mean(list.map((o) => o.longestDry)).toFixed(1),
      })
    }
    for (const way of ["far", "mashing"]) {
      const list = by(way)
      if (list.length === 0) continue
      row[`${way}: won`] = wins(list)
      row[`${way}: lord loses`] = percent(1 - mean(list.map((o) => o.left)))
    }
    rows.push(row)
    if (words.includes("heroes")) {
      print(
        asked(HEROES).map((hero) => {
          const his = { hero }
          for (const way of asked(WAYS)) {
            const list = by(way).filter((one) => one.hero === hero)
            const won = list.filter((o) => o.isWon).map((o) => o.seconds)
            his[way] = wins(list)
            his[`${way} s`] = seconds(won)
            his[`${way} dry`] = mean(list.map((o) => o.longestDry)).toFixed(1)
          }
          return his
        }),
      )
      console.log(`(${boss}, ${idea})\n`)
    }
  }
  print(rows)
}
for (const worker of workers) await worker.terminate()
