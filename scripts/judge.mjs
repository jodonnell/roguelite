/*
 * Judges the lords of the castle by what bots find out in fights with them. The words
 * are from docs/design/bosses.md.
 *
 *   npm run judge                       all lords, with each of their ideas
 *   npm run judge organLoft plain       only this one, as it comes first
 *   npm run judge weighHouse far 2      only by staying away, and twice as many fights
 *   npm run judge plain hands           by hands that only bounce, strike or stay away
 *   npm run judge beginner              by a beginner, and how far each got before it fell
 *   npm run judge heroes attacks        the same by hero, and what each attack does
 *   npm run judge dryingLoft spent=2000 with a family that is poorer than most are there
 *
 *   npm run judge memory 4              lords that remember an heir, against themselves
 *
 * `spent` is about what a family has spent when it first gets the better of that lord:
 * 2000 at the first by docs/reports/balance.md, and a guess for the others.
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
  bellChamber: { spent: 2000, ideas: ["guest", "echo"] },
  longTable: { spent: 2000, ideas: [] },
  organLoft: { spent: 3500, ideas: ["rope", "umbrella"] },
  wakingRoom: { spent: 3500, ideas: [] },
  dryingLoft: { spent: 5000, ideas: ["elastic", "springs"] },
  topDrawer: { spent: 5000, ideas: [] },
  weighHouse: { spent: 7000, ideas: ["bowls", "plumb"] },
  longRoofs: { spent: 7000, ideas: [] },
  recordHall: { spent: 10000, ideas: ["stop", "stays"] },
  lastWill: { spent: 10000, ideas: [] },
  underTheBed: { spent: 12000, ideas: [] },
}
const SPENT = Number(
  words.find((word) => word.startsWith("spent="))?.slice("spent=".length),
)
/** Of `test/bot/oneThing.ts`. They should hardly ever win. */
const HANDS = ["bounces", "bouncesHigh", "strikes", "staysAway"]
const LEVELS = ["beginner", "expert"].filter((word) => words.includes(word))
const WAYS = words.includes("hands")
  ? HANDS
  : LEVELS.length > 0
    ? LEVELS
    : ["decent", "far"]
const FIGHTS = 3 * Number(words.find((word) => Number(word) > 0) ?? 1)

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
const of = (list, name, digits = 1) =>
  mean(list.map((one) => one[name])).toFixed(digits)
const seconds = (list) => middle(list.map((one) => one.seconds)).toFixed(0)

const print = (rows) => {
  const heads = Object.keys(rows[0])
  console.log(`| ${heads.join(" | ")} |`)
  console.log(`| ${heads.map(() => "---").join(" | ")} |`)
  for (const row of rows) console.log(`| ${Object.values(row).join(" | ")} |`)
}

/** How long each phase was in the mean, one after the other. */
const phasesOf = (fights) => {
  const most = Math.max(...fights.map(({ phases }) => phases.length))
  return Array.from({ length: most }, (_, i) =>
    mean(fights.map(({ phases }) => phases[i] ?? 0)).toFixed(0),
  ).join(", ")
}

/** What a designer wants to know of these fights. */
const verdictOn = (fights) => {
  const near = fights.filter(({ way }) => way === "decent" || way === LEVELS[0])
  const fallen = near.flatMap(({ fell }) => (fell ? [fell] : []))
  const far = fights.filter(({ way }) => way === "far")
  return {
    ...Object.fromEntries(
      HANDS.flatMap((hands) => {
        const some = fights.filter(({ way }) => way === hands)
        return some.length > 0 ? [[`${hands}: won`, wins(some)]] : []
      }),
    ),
    ...(near.length > 0 && {
      seconds: seconds(near),
      "of each phase": phasesOf(near),
      open: percent(mean(near.map(({ open }) => open))),
      "longest shut": of(near, "longestShut"),
      "longest dry": of(near, "longestDry"),
      "a blow every": of(near, "between"),
      lives: of(near, "lives"),
      won: wins(near),
      "left as one fell":
        fallen.length > 0 ? percent(mean(fallen.map(({ left }) => left))) : "",
    }),
    ...(far.length > 0 && {
      "far: seconds": seconds(far),
      "far: lives": of(far, "lives"),
      "far: won": wins(far),
    }),
  }
}

/** Which attack takes how much of the time, and how often it hits. */
const attacksIn = (fights) => {
  const all = {}
  for (const { attacks } of fights) {
    for (const [name, { steps, hits }] of Object.entries(attacks)) {
      all[name] ??= { steps: 0, hits: 0 }
      all[name].steps += steps
      all[name].hits += hits
    }
  }
  return Object.entries(all).map(([attack, { steps, hits }]) => ({
    attack,
    "seconds in a fight": (steps / 60 / fights.length).toFixed(1),
    "hits in a fight": (hits / fights.length).toFixed(1),
  }))
}

const cases = asked(Object.keys(LORDS)).flatMap((boss) =>
  asked(["plain", ...LORDS[boss].ideas]).map((idea) => ({ boss, idea })),
)
const rows = []
const memories = words.includes("memory") ? [false, true] : [false]
const all = cases.flatMap((one) =>
  memories.map((hasMemory) => ({ ...one, hasMemory })),
)
for (const { boss, idea, hasMemory } of all) {
  const jobs = asked(WAYS).flatMap((way) =>
    asked(HEROES).flatMap((hero) =>
      Array.from({ length: FIGHTS }, (_, i) => ({
        kind: "judge",
        boss,
        idea: idea === "plain" ? null : idea,
        hero,
        hasMemory,
        way,
        seed: 1000 + i * 7919,
        spent: SPENT || LORDS[boss].spent,
      })),
    ),
  )
  const found = await playAll(jobs)
  const fights = found.map((one, i) => ({ ...jobs[i], ...one }))
  rows.push({
    lord: boss,
    idea: hasMemory ? `${idea}, remembers` : idea,
    ...verdictOn(fights),
  })
  if (rows.length === 1) print(rows)
  else console.log(`| ${Object.values(rows.at(-1)).join(" | ")} |`)
  const isOf = (hero) => (one) => one.hero === hero
  if (words.includes("heroes")) {
    console.log()
    print(
      asked(HEROES).map((hero) => {
        return { hero, ...verdictOn(fights.filter(isOf(hero))) }
      }),
    )
    console.log()
  }
  if (words.includes("attacks")) {
    console.log()
    print(attacksIn(fights.filter(({ way }) => way === asked(WAYS)[0])))
    console.log()
  }
}
for (const worker of workers) await worker.terminate()
