/*
 * Finds out which hits come from out of the picture, in the fights of a middling player in
 * rooms of all five parts. Nothing is drawn, so it is quick.
 *
 *   npm run far                     all rooms, about a minute
 *   npm run far 3- haste            only those with one of these in their name: a "haste" looks at nothing
 *
 * After `--`, `--json=file` keeps it all.
 */
import { once } from "node:events"
import { writeFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"
import { build } from "vite"

const words = process.argv.slice(2)
const only = words.filter((word) => !word.startsWith("--"))
const json = words.find((word) => word.startsWith("--json="))?.slice(7)
/** Seen for a shorter time than this, a third of a second, it can't be answered. */
const SOON = 20

const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
const outDir = `${root}/node_modules/.cache/far`
await build({
  root,
  logLevel: "error",
  build: { ssr: "scripts/film/farHits.ts", outDir, emptyOutDir: false },
})
const worker = `${outDir}/farHits.js`
const all = await new Promise((done) => {
  new Worker(worker, { workerData: "names" }).once("message", done)
})
const waiting = all.filter(
  (name) =>
    !name.startsWith("lord") &&
    (only.length === 0 || only.some((part) => name.includes(part))),
)
const fights = []
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    const thread = new Worker(worker)
    for (let name = waiting.shift(); name; name = waiting.shift()) {
      thread.postMessage(name)
      const [fight] = await once(thread, "message")
      fights.push(fight)
    }
    await thread.terminate()
  }),
)
fights.sort((a, b) => a.name.localeCompare(b.name))
if (json) writeFileSync(json, JSON.stringify(fights))

const hits = fights.flatMap(({ name, hits }) =>
  hits.map((hit) => ({ ...hit, part: name[0] })),
)
const begun = fights.flatMap((fight) => fight.begun)
const isOut = ({ known }) => known === 0
const isSoon = ({ known }) => known > 0 && known < SOON
const tell = (title, groups) => {
  console.log(
    `\n${title}\n| | hits | out of it | in it under ${SOON} steps | under a second | of these, marked at the edge | begun out of it |`,
  )
  for (const [name, list] of Object.entries(groups).toSorted(
    ([, a], [, b]) => b.length - a.length,
  ))
    console.log(
      `| ${name} | ${list.length} | ${list.filter(isOut).length} | ${list.filter(isSoon).length} | ${list.filter(({ known }) => known < 60).length} | ${list.filter(({ known, isMarked }) => known < 60 && isMarked).length} | ${list.filter(({ sawBegin }) => !sawBegin).length} |`,
    )
}
const steps = fights.reduce((sum, one) => sum + one.steps, 0)
console.log(`${fights.length} fights, ${Math.round(steps / 3600)} minutes`)
tell("All hits", { all: hits })
tell(
  "By part",
  Object.groupBy(hits, ({ part }) => part),
)
tell(
  "By what hit, where that was too late to see",
  Object.fromEntries(
    Object.entries(
      Object.groupBy(hits, ({ kind, by }) => (by ? `${kind} of ${by}` : kind)),
    ).filter(([, list]) =>
      list.some(({ known, sawBegin }) => known < 60 || !sawBegin),
    ),
  ),
)
console.log("\nBegun out of the picture")
for (const what of ["windup", "strike", "shot"]) {
  const list = begun.filter((one) => one.what === what)
  const out = list.filter(({ isSeen }) => !isSeen)
  const kinds = Object.entries(Object.groupBy(out, ({ kind }) => kind))
    .toSorted(([, a], [, b]) => b.length - a.length)
    .map(([kind, some]) => `${kind} ${some.length}`)
  console.log(`${what}: ${out.length} of ${list.length}: ${kinds.join(", ")}`)
}
