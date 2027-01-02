/*
 * Finds out for how long of each fight no foe is in sight, in all rooms of all parts, with the
 * bot that plays like a player. Nothing is drawn.
 *
 *   npm run sight                          six castles of each part
 *   npm run sight -- --castles=20 longShelves   more of them, and only this room
 *
 * `--json=file` keeps it all, `--part=1` is about the second part alone, and `--built=folder`
 * plays what was built there before, to compare.
 */
import { once } from "node:events"
import { writeFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"
import { build } from "vite"

const words = process.argv.slice(2)
const only = words.filter((word) => !word.startsWith("--"))
const given = (name) =>
  words.find((word) => word.startsWith(`--${name}=`))?.slice(name.length + 3)
const castles = Number(given("castles") ?? 6)
const json = given("json")
const part = given("part")

const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
const outDir = given("built") ?? `${root}/node_modules/.cache/sight`
if (!given("built"))
  await build({
    root,
    logLevel: "error",
    build: { ssr: "scripts/sight/fights.ts", outDir, emptyOutDir: false },
  })

const waiting = Array.from({ length: castles }, (_, seed) =>
  [0, 1, 2, 3, 4]
    .filter((one) => part === undefined || one === Number(part))
    .map((one) => ({ part: one, seed, only })),
).flat()
const fights = []
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    const thread = new Worker(`${outDir}/fights.js`)
    for (let job = waiting.shift(); job; job = waiting.shift()) {
      thread.postMessage(job)
      const [some] = await once(thread, "message")
      fights.push(...some)
    }
    await thread.terminate()
  }),
)
fights.sort((a, b) => a.part - b.part || a.seed - b.seed)
if (json) writeFileSync(json, JSON.stringify(fights))

const sum = (list, what) => list.reduce((all, one) => all + one[what], 0)
const seconds = (steps) => (steps / 60).toFixed(1)
const share = (list) =>
  `${((100 * sum(list, "unseen")) / Math.max(1, sum(list, "steps"))).toFixed(0)} %`
/** The same from the first sight on, as until then it is no fight. */
const shareLater = (list) =>
  `${((100 * (sum(list, "unseen") - sum(list, "first"))) / Math.max(1, sum(list, "steps") - sum(list, "first"))).toFixed(0)} %`
const tell = (title, groups) => {
  console.log(
    `\n${title}\n| | fights | not won | seconds | nobody in sight | share | once seen | longer than 1.5 s | longest | hits | seen at once |`,
  )
  for (const [name, list] of Object.entries(groups).toSorted(
    ([, a], [, b]) =>
      sum(b, "unseen") / sum(b, "steps") - sum(a, "unseen") / sum(a, "steps"),
  )) {
    const each = (what) => seconds(sum(list, what) / list.length)
    console.log(
      `| ${name} | ${list.length} | ${list.filter((one) => !one.isWon).length} | ${each("steps")} | ${each("unseen")} | ${share(list)} | ${shareLater(list)} | ${each("searched")} | ${seconds(Math.max(...list.map(({ longest }) => longest)))} | ${(sum(list, "hits") / list.length).toFixed(1)} | ${(sum(list, "together") / sum(list, "steps")).toFixed(2)} |`,
    )
  }
}
tell("All", { all: fights })
tell(
  "By part",
  Object.groupBy(fights, ({ part: one }) => one),
)
tell(
  "By room",
  Object.groupBy(fights, ({ room }) => room),
)
const sumUp = (what) => {
  const all = {}
  for (const fight of fights)
    for (const [name, steps] of Object.entries(fight[what]))
      all[name] = (all[name] ?? 0) + steps
  return Object.entries(all)
    .toSorted(([, a], [, b]) => b - a)
    .map(([name, steps]) => `${name} ${seconds(steps)}`)
    .join(", ")
}
console.log(`\nSeconds, by why the nearest wasn't there: ${sumUp("why")}`)
console.log(`\nAnd by who that was: ${sumUp("kinds")}`)
