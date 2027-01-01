import { availableParallelism } from "node:os"
import { Worker } from "node:worker_threads"
import { farFrom, habitNames, habitsOf } from "../../test/bot/habits.ts"
import { LEVELS } from "../../test/bot/bot.ts"
import { waysFolder } from "../botWays.mjs"

/*
 * Prints how somebody plays, beside how bots do from the same starts, and which knobs of
 * the bot `player` would bring it nearer. Only numbers are told, and nothing is written.
 */

/** Each start is played by the bot so often. */
const GAMES = 3
/** Each knob is tried at so many times what it is now. */
const TRIES = [0.5, 1.6]
const WHOLE = ["reaction", "thinksEvery"]
const TRIED = [
  ...WHOLE,
  "goesOn",
  "slips",
  "overlooks",
  "misjudges",
  "care",
  "dares",
  "staysOff",
  "missesBehind",
  "newHands",
]

const createPool = () => {
  const count = Math.max(1, availableParallelism() - 1)
  const workers = Array.from({ length: count }, () =>
    new Worker(new URL("habitsWorker.mjs", import.meta.url)).on(
      "error",
      (error) => {
        throw error
      },
    ),
  )
  const playAll = async (jobs) => {
    const results = []
    let next = 0
    const work = async (worker) => {
      while (next < jobs.length) {
        const at = next
        next += 1
        results[at] = await new Promise((resolve) => {
          worker.once("message", resolve)
          worker.postMessage(jobs[at])
        })
      }
    }
    await Promise.all(workers.map(work))
    return results
  }
  return { playAll, close: () => workers.forEach((one) => one.terminate()) }
}

const PARTS = /that|without|hit while|hit from|iron|far from|near an/
const show = (name, value) =>
  !Number.isFinite(value)
    ? "-"
    : PARTS.test(name)
      ? `${Math.round(value * 100)}%`
      : value.toFixed(1)

const printTable = (rows) => {
  const wide = rows[0].map((_, i) => Math.max(...rows.map((r) => r[i].length)))
  const line = (row) => row.map((cell, i) => cell.padEnd(wide[i])).join("  ")
  console.log(rows.map(line).join("\n"))
}

const knobOf = (name) => LEVELS.player[name] ?? LEVELS.player.learns[name]
/** `player` with another value for one knob. */
const turned = (name, value) => {
  const { learns } = LEVELS.player
  return name in learns
    ? { learns: { ...learns, [name]: value } }
    : { [name]: value }
}

/**
 * `wanted` are the levels to compare it with. `isSame` tells of a run whether the rules
 * are those that it was played with.
 */
export const compareHabits = async (root, replays, wanted, isSame) => {
  process.env.BOT_WAYS = waysFolder(root)
  const pool = createPool()
  const all = replays.toSorted((a, b) => a.at - b.at)
  const watched = await pool.playAll(all.map((replay) => ({ replay })))
  const isLeft = watched.map((tally) => typeof tally === "object")
  const used = all.flatMap((replay, i) => {
    if (!isLeft[i]) return []
    const hadHero = all
      .slice(0, i)
      .filter(({ result }) => result.hero === replay.result.hero).length
    return [{ replay, hadHero, tally: watched[i] }]
  })
  const others = used.filter(({ replay }) => !isSame(replay)).length
  const isAll = used.length === all.length
  const why = "The others were played by other rules, and go astray by these."
  console.log(
    `${used.length} of ${all.length} runs are counted.${isAll ? "" : ` ${why}`}`,
  )
  if (others > 0) {
    console.log(
      `${others} of them are of another version too, but go the same way to their end.`,
    )
  }
  if (used.length === 0) return pool.close()

  const jobsFor = (level, knobs) =>
    used.flatMap(({ replay, hadHero }, i) =>
      Array.from({ length: GAMES }, (_, game) => {
        const random = 1000 + i * 31 + game * 7919
        return { replay, level, knobs, random, hadHero }
      }),
    )
  const levels = wanted.length > 0 ? wanted : Object.keys(LEVELS)
  const tries = TRIED.flatMap((name) =>
    TRIES.map((times) => {
      const value = knobOf(name) * times
      return { name, value: WHOLE.includes(name) ? Math.round(value) : value }
    }),
  )
  // All at once, so that no worker waits.
  const sets = [
    ...levels.map((level) => jobsFor(level)),
    ...tries.map(({ name, value }) => jobsFor("player", turned(name, value))),
  ]
  const played = await pool.playAll(sets.flat())
  pool.close()
  const size = used.length * GAMES
  const found = sets.map((_, i) =>
    habitsOf(played.slice(i * size, (i + 1) * size)),
  )
  const its = habitsOf(used.map(({ tally }) => tally))
  const fars = found.map((habits) => farFrom(habits, its))

  console.log(`\nThe same starts, ${GAMES} games of each bot from each:\n`)
  printTable([
    ["", "the player", ...levels],
    ...habitNames.map((name) => [
      name,
      show(name, its[name]),
      ...levels.map((_, i) => show(name, found[i][name])),
    ]),
    [
      "how far from the player",
      "0",
      ...levels.map((_, i) => fars[i].toFixed(2)),
    ],
  ])

  const at = levels.indexOf("player")
  if (at < 0) return
  const now = fars[at]
  console.log(
    "\nKnobs of `player`, each turned by itself. Less than 0.03 nearer is chance:\n",
  )
  printTable([
    ["knob", "now", "better", "then so far from the player"],
    ...TRIED.map((name) => {
      const [best] = tries
        .flatMap((one, i) =>
          one.name === name ? [{ ...one, far: fars[levels.length + i] }] : [],
        )
        .sort((a, b) => a.far - b.far)
      const isBetter = best.far < now
      return [
        name,
        String(+knobOf(name).toFixed(3)),
        isBetter ? String(+best.value.toFixed(3)) : "as it is",
        (isBetter ? best.far : now).toFixed(2),
      ]
    }),
  ])
}
