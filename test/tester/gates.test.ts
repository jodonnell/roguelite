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
 * Goes into the rooms that shut their gates, or where a second group comes, by each of
 * their doors, and fells all who come. For more of them:
 *
 *   SOAK=300 FROM=1000 npx vitest run test/tester/gates
 */
const CASTLES = Number(process.env.SOAK ?? 3)
const FROM = Number(process.env.FROM ?? 1)
const LONGEST = 3 * 60 * 60
const FELLS_EVERY = 90
const STURDY = 1e6
/** What flies is this near to where one can stand. */
const ASIDE = 5 * CELL
const OVER = 4 * CELL

/** Fells all who are there, whatever they hold up against it. */
const fellAll = (run: Run) => {
  for (const foe of run.rooms[run.at].foes) {
    Object.assign(foe, { isWarded: false, safeSteps: 0 })
    hurtFoe(run, foe, STURDY, 1, { isMighty: true })
  }
}

const troublesIn = (seed: number, at: number, door: number): string[] => {
  const run = newRun({ seed, stats: { health: STURDY } })
  const { spots } = waysThrough(run.castle.rooms[at].template, run.heir.hero)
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
    // A second group comes without gates, once the first has fallen.
    const isFight = siege.state === "shut" || siege.gates.length === 0
    if (isFight && step % FELLS_EVERY === 0) fellAll(run)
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
      for (const [at, { template, exits }] of castle.rooms.entries()) {
        if (!rooms[at].siege) continue
        for (const { door } of exits) {
          count += 1
          for (const what of troublesIn(seed, at, door)) {
            found.push(`${template}, seed ${seed}, door ${door}: ${what}`)
          }
        }
      }
    }
    expect(count).toBeGreaterThan(0)
    expect(found).toEqual([])
  },
)
