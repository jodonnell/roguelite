import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/ringers"
import { startRun } from "@/src/sim/run"
import { createLearning, createMemory } from "./learning"

const LEARNER = {
  lessons: 3,
  dares: 0,
  staysOff: 500,
  missesBehind: 0,
  newHands: 1,
}

/** With a lord, and somebody who gets whatever it has more than an even chance to get. */
const inHall = () => {
  const ringer = { name: "Wren", hero: "miller", quirk: "storyteller" } as const
  const stats = statsOf(ringer, {})
  const run = startRun({ random: 5, ringer, stats, color: 0 })
  const { rooms, boss } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  const [lord] = run.rooms[boss].foes
  Object.assign(lord, { x: run.hero.x + 300, y: run.hero.y })
  const memory = createMemory()
  const learning = createLearning(run, LEARNER, memory, (part) => part > 0.5)
  /** It goes through all of an attack once, and tells whether the rest was read. */
  const attack = () => {
    for (const mood of ["windup", "strike", "rest"] as const) {
      Object.assign(lord, { attack: "toll", mood })
      learning.watch()
    }
    return { reads: learning.reads(lord), staysOff: learning.staysOff() }
  }
  return { run, memory, attack }
}

it("finds out what a pose means by seeing it again and again", () => {
  const { attack } = inHall()
  expect(attack().reads).toBe(false)
  for (let i = 0; i < LEARNER.lessons; i += 1) attack()
  expect(attack().reads).toBe(true)
})

it("keeps away from a lord until it knows when that is open", () => {
  const { attack } = inHall()
  expect(attack().staysOff).toBe(LEARNER.staysOff)
  for (let i = 0; i < LEARNER.lessons; i += 1) attack()
  expect(attack().staysOff).toBeNull()
})

it("makes fewer mistakes with a hero that it has played before", () => {
  const { run, memory } = inHall()
  const clumsiness = () =>
    createLearning(run, LEARNER, memory, () => false).clumsiness
  memory.runs.set("miller", 1)
  const first = clumsiness()
  memory.runs.set("miller", 2)
  expect(clumsiness()).toBeLessThan(first)
})
