import { expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { waysThrough } from "../bot/ways"
import { newRun } from "../sim/play"
import { HANDS } from "./hands"

/*
 * Goes into the rooms that shut their gates, by each of their doors, and fells
 * all who come. For more of them:
 *
 *   SOAK=300 FROM=1000 npx vitest run test/tester/gates
 */
const CASTLES = Number(process.env.SOAK ?? 4)
const FROM = Number(process.env.FROM ?? 1)
const LONGEST = 3 * 60 * 60
const FELLS_EVERY = 90
const STURDY = 1e6
/** What flies is this near to where one can stand. */
const ASIDE = 5 * CELL
const OVER = 4 * CELL

/** Fells all who are there, from both sides in turn, as some have a shield. */
const fellAll = (run: Run, times: number) => {
  for (const foe of run.rooms[run.at].foes) {
    Object.assign(foe, { isWarded: false, safeSteps: 0 })
    hurtFoe(run, foe, STURDY, times % 2 === 0 ? 1 : -1)
  }
}

const troublesIn = (seed: number, at: number, door: number): string[] => {
  const run = newRun({ seed, stats: { health: STURDY } })
  const { spots } = waysThrough(run.castle.rooms[at].template)
  enterRoom(run, at, door)
  const room = run.rooms[at]
  const { siege } = room
  if (!siege) return []
  const hands = HANDS.wandering({ random: seed + 1 })
  const found = new Set<string>()
  const isNear = (x: number, y: number, aside: number, over: number) =>
    spots.some(
      (spot) =>
        Math.abs(spot.x - x) < aside && spot.y > y - 1 && spot.y - y < over,
    )
  let step = 0
  for (; step < LONGEST && siege.state !== "won"; step += 1) {
    stepRun(run, hands(run))
    if (run.at !== at) enterRoom(run, at, door)
    for (const { kind, x, y } of siege.coming) {
      const isReached = kindOf(kind).flies
        ? isNear(x, y, ASIDE, OVER)
        : isNear(x, y, CELL, 1)
      if (!isReached) found.add(`${kind} comes out of reach`)
    }
    if (siege.state === "shut" && step % FELLS_EVERY === 0) {
      fellAll(run, step / FELLS_EVERY)
    }
  }
  if (step >= LONGEST) found.add(`stays ${siege.state}`)
  const hoard = room.props.find(({ kind }) => kind === "hoard")
  if (hoard && !isNear(hoard.x, hoard.y, CELL, 1)) {
    found.add("the hoard is out of reach")
  }
  return [...found]
}

it(
  "opens every gate again, and has nobody come where no hero gets",
  { timeout: 600_000 },
  () => {
    const found: string[] = []
    let count = 0
    for (let seed = FROM; seed < FROM + CASTLES; seed += 1) {
      const { rooms, castle } = newRun({ seed })
      const at = rooms.findIndex(({ siege }) => siege)
      for (const { door } of castle.rooms[at]?.exits ?? []) {
        count += 1
        for (const what of troublesIn(seed, at, door)) {
          found.push(
            `${castle.rooms[at].template}, seed ${seed}, door ${door}: ${what}`,
          )
        }
      }
    }
    expect(count).toBeGreaterThan(0)
    expect(found).toEqual([])
  },
)
