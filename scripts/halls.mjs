/*
 * Has bots fight the fullest halls of real castles, and tells how many foes of each kind
 * fall without having done what they are there for.
 *
 *   npm run halls      three halls of a castle for each part and hero
 *   npm run halls 3    of three castles
 *   npm run halls 3 beekeeper   only as this hero
 *   npm run halls 3 player      by one who is like a real player
 *   npm run halls 1 player strong   with what a player had after two days, in the fullest
 *                               halls and in usual ones
 *   npm run halls 4 player young    the same with a family of the first runs, in part one
 *   npm run halls 3 json=file   and writes all of it down
 *
 * It takes two or three minutes for each castle on four cores.
 */
import { writeFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"
import { build } from "vite"
import { HEROES, PARTS } from "./rules.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const outDir = `${root}node_modules/.cache/halls`
const words = process.argv.slice(2)
const CASTLES = Number(words.find((word) => Number(word) > 0) ?? 1)
/** Fewer of a kind than this tell nothing. */
const LEAST = 8

const family = ["strong", "young"].find((name) => words.includes(name))

const jobs = Array.from({ length: CASTLES }, (_, castle) =>
  Array.from({ length: family === "young" ? 1 : PARTS }, (_, part) =>
    HEROES.map((hero, i) => ({
      kind: "halls",
      part,
      hero,
      level: words.includes("player") ? "player" : "decent",
      family,
      seed: 500 + part * 100 + castle * 7919 + i * 13,
    })).filter(
      ({ hero }) =>
        words.includes(hero) || !HEROES.some((one) => words.includes(one)),
    ),
  ),
).flat(2)

await build({
  root,
  logLevel: "error",
  build: { ssr: "test/bot/worker.ts", outDir, emptyOutDir: true },
})
const halls = []
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    const worker = new Worker(`${outDir}/worker.js`).on("error", (error) => {
      throw error
    })
    for (let job = jobs.pop(); job; job = jobs.pop()) {
      const asked = job
      halls.push(
        ...(await new Promise((done) => {
          worker.once("message", done)
          worker.postMessage(asked)
        })),
      )
    }
    await worker.terminate()
  }),
)

const file = words.find((word) => word.startsWith("json="))?.slice(5)
if (file) writeFileSync(file, JSON.stringify(halls))

const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length
const part = (list, is) =>
  `${Math.round((100 * list.filter(is).length) / list.length)}%`
const isIdle = ({ struck, letGo, hasFallen }) => hasFallen && !struck && !letGo

const foes = halls.flatMap((hall) => hall.foes)
console.log(
  [
    `${halls.length} halls, ${part(halls, ({ isCleared }) => isCleared)} cleared`,
    `${mean(halls.map(({ seconds }) => seconds)).toFixed(1)} s each`,
    `${mean(halls.map(({ lives }) => lives)).toFixed(2)} lives lost`,
    `${part(halls, ({ lives }) => lives === 0)} without a hit`,
    `${foes.length} foes, ${part(foes, isIdle)} fell without having struck`,
  ].join(", "),
)
console.log("\n| hero | cleared | seconds | lives lost | without a hit |")
console.log("| --- | --- | --- | --- | --- |")
for (const [hero, some] of Object.entries(Object.groupBy(halls, ({ hero }) => hero))) {
  const cells = [
    hero,
    part(some, ({ isCleared }) => isCleared),
    mean(some.map(({ seconds }) => seconds)).toFixed(1),
    mean(some.map(({ lives }) => lives)).toFixed(2),
    part(some, ({ lives }) => lives === 0),
  ]
  console.log(`| ${cells.join(" | ")} |`)
}
if (family) {
  const middleOf = (list) => list.toSorted((a, b) => a - b)[list.length >> 1]
  console.log(
    "\n| part | halls | foes | hits by common foes | in the middle | lives lost to them | a hit takes | without a hit |",
  )
  console.log("| --- | --- | --- | --- | --- | --- | --- | --- |")
  const groups = Object.groupBy(
    halls,
    ({ part, isFullest }) => `${part + 1} ${isFullest ? "fullest" : "usual"}`,
  )
  for (const [name, some] of Object.entries(groups).toSorted()) {
    const hits = some.map((hall) => hall.hits)
    const lost = some.map(({ byCommon }) => byCommon)
    const cells = [
      name,
      some.length,
      mean(some.map((hall) => hall.foes.length)).toFixed(1),
      mean(hits).toFixed(2),
      middleOf(hits),
      mean(lost).toFixed(3),
      (mean(lost) / mean(hits)).toFixed(3),
      part(hits, (count) => count === 0),
    ]
    console.log(`| ${cells.join(" | ")} |`)
  }
}
/** Those who are so small fall at one blow. */
const SMALL = new Set(["alphabite", "dingle", "leaflet", "yolkel"])
console.log("\n| part | lives lost | seconds | large ones | wound up | struck |")
console.log("| --- | --- | --- | --- | --- | --- |")
for (const [at, some] of Object.entries(Object.groupBy(halls, ({ part }) => part))) {
  const large = some
    .flatMap((hall) => hall.foes)
    .filter(({ kind, hasFallen }) => hasFallen && !SMALL.has(kind))
  const cells = [
    Number(at) + 1,
    mean(some.map(({ lives }) => lives)).toFixed(3),
    mean(some.map(({ seconds }) => seconds)).toFixed(1),
    large.length,
    part(large, ({ begun }) => begun > 0),
    part(large, ({ struck }) => struck > 0),
  ]
  console.log(`| ${cells.join(" | ")} |`)
}
console.log("\n| foe | met | wound up | struck | never struck | strikes | let go | seconds seen | seconds lived | blows |")
console.log("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
const kinds = Object.entries(Object.groupBy(foes, ({ kind }) => kind))
  .filter(([, some]) => some.length >= LEAST)
  .toSorted(
    ([, a], [, b]) =>
      b.filter(isIdle).length / b.length - a.filter(isIdle).length / a.length,
  )
for (const [kind, some] of kinds) {
  const cells = [
    kind,
    some.length,
    part(some, ({ begun }) => begun > 0),
    part(some, ({ struck }) => struck > 0),
    part(some, isIdle),
    mean(some.map(({ struck }) => struck)).toFixed(2),
    mean(some.map(({ letGo }) => letGo)).toFixed(2),
    mean(some.map(({ seen }) => seen)).toFixed(1),
    mean(some.map(({ lived }) => lived)).toFixed(1),
    mean(some.map(({ blows }) => blows)).toFixed(1),
  ]
  console.log(`| ${cells.join(" | ")} |`)
}
