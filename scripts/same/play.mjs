/*
 * Plays games in the copy of the code that lies in `root`, with the bots of that copy, and
 * tells what became of each. Started by `same.mjs`, with that copy's own `load.ts`.
 */
import { createHash } from "node:crypto"
import { pathToFileURL } from "node:url"
import { parentPort, workerData } from "node:worker_threads"
import { canon } from "../rename/canon.mjs"

const load = (path) => import(pathToFileURL(`${workerData.root}/${path}`).href)
const { begin } = await load("test/tester/tryRun.ts")
const { HANDS } = await load("test/tester/hands.ts")
const { atBoss } = await load("test/sim/play.ts")
const { enterRoom } = await load("src/sim/doors.ts")
const { rooms } = await load("src/sim/rooms/index.ts")
const { stepRun } = await load("src/sim/run.ts")
const { writeDown } = await load("src/sim/writeDown.ts")

/** All of the state is looked at this often, and what happens in each step. */
const EACH = 120
/** For how long a run is stepped on after its end, as the game does. */
const AFTER_END = 120
const STURDY = 1e5

/** Begins one, and tells how to play it on. */
const startOf = ({ kind, seed, hands, lord }) => {
  if (kind !== "lord") {
    const { start, step, goOn, keeper } = begin({ seed, hands })
    return { run: start(), step, goOn, keeper }
  }
  const run = atBoss(lord, { seed, stats: { health: STURDY } })
  const keeper = { random: seed }
  return { run, step: stepRun, goOn: (same) => same, keeper }
}

const play = (job) => {
  const { step, goOn, keeper, run: first } = startOf(job)
  const hash = createHash("sha1")
  const marks = []
  const seen = new Set()
  let run = first
  let hands = HANDS[job.hands](keeper, run)
  // On a tour, the hero is put into one room after another.
  const halls =
    job.kind === "tour"
      ? run.castle.rooms.flatMap(({ exits }, room) =>
          exits.length > 0 ? [{ room, door: exits[0].door }] : [],
        )
      : []
  const steps = job.kind === "tour" ? halls.length * job.steps : job.steps
  for (let i = 0; i < steps && run.endingSteps < AFTER_END; i += 1) {
    if (job.kind === "tour") {
      if (i % job.steps === 0) {
        const { room, door } = halls[i / job.steps]
        enterRoom(run, room, door)
      }
      run.hero.health = run.stats.health
    }
    const input = hands(run)
    step(run, input)
    hash.update(canon(JSON.stringify([input, run.events])))
    const { template } = run.castle.rooms[run.at]
    seen.add(`room ${template}`)
    for (const { kind } of run.rooms[run.at].foes) seen.add(`foe ${kind}`)
    for (const { kind } of run.rooms[run.at].pieces)
      seen.add(`furniture ${kind}`)
    if (i % EACH === EACH - 1 || i === steps - 1) {
      marks.push(
        hash
          .update(canon(writeDown(run)))
          .copy()
          .digest("hex"),
      )
    }
    const next = goOn(run)
    if (next === run) continue
    // The tour is of one castle.
    if (job.kind === "tour") break
    run = next
    hands = HANDS[job.hands](keeper, run)
  }
  marks.push(hash.update(canon(writeDown(run))).digest("hex"))
  return { marks, seen: [...seen], steps: run.step }
}

parentPort.on("message", (job) => {
  if (job === "lords") {
    const names = Object.keys(rooms)
    parentPort.postMessage(names.filter((name) => rooms[name].kind === "boss"))
    return
  }
  try {
    parentPort.postMessage(play(job))
  } catch (error) {
    // If it breaks in both, that is the same too, but it is told.
    parentPort.postMessage({
      marks: [String(error)],
      seen: [],
      broke: `${error.stack}`,
    })
  }
})
