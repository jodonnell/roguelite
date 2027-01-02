import { isStoneAt } from "@/src/sim/grid"
import { rooms, type RoomName } from "@/src/sim/rooms"
import { trapsOf } from "@/src/sim/rooms/template"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { type TrapName, traps } from "@/src/sim/traps"
import { clone } from "@/test/bot/clone"
import { CELL } from "@/src/sim/grid"
import { NO_INPUT } from "@/src/sim/input"
import { inRoom, type Press, type Scene } from "./stage"

/*
 * Each trap in a room that has it, from just before it begins to warn until after it has
 * struck. Somebody stands there for whom it does so: that place is looked for first.
 */

/** What is done there, as some wait for a jump or a blow. */
const WAYS: readonly Press[] = [
  () => ({}),
  (at) => ({ jump: at % 50 < 12 }),
  (at) => ({ attack: at % 80 >= 40 && at % 80 < 43 }),
  (at) => ({ right: at % 120 < 60, left: at % 120 >= 60 }),
]
const WAITS = 300
/** So long one sees it before it warns. */
const BEFORE = 30
const AFTER = 50
const EACH = 3

/** What these do is seen only from near the middle of their large rooms. */
const NEAR: Partial<Record<TrapName, number>> = { mirror: 5, needle: 9 }

const roomOf = (kind: TrapName) =>
  (Object.keys(rooms) as RoomName[]).find((name) =>
    trapsOf(rooms[name]).some((plan) => plan.kind === kind),
  )

const placeIn = (run: Run, column: number, row: number) => {
  const [x, y] = [(column + 0.5) * CELL, row * CELL]
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, vx: 0, vy: 0 })
  run.hero.isGrounded = true
}

/** When the first trap of this kind begins to warn whoever does that, if it ever does. */
const warnsAt = (run: Run, kind: TrapName, press: Press): number | null => {
  const own = clone(run)
  for (let at = 0; at < WAITS; at += 1) {
    stepRun(own, { ...NO_INPUT, ...press(at, own) })
    own.hero.health = own.stats.health
    const { traps: all } = own.rooms[own.at]
    const warns = all.some((one) => one.kind === kind && one.mood === "windup")
    if (own.at !== run.at) return null
    if (warns) return at
  }
  return null
}

const filmOf = (kind: TrapName) => (): Scene => {
  const room = roomOf(kind)
  if (!room) throw new Error(`no room has a ${kind}`)
  const empty = (run: Run) => {
    const here = run.rooms[run.at]
    Object.assign(here, { foes: [], props: [], pieces: [] })
    for (const trap of here.traps) trap.isAsleep = false
  }
  const near = NEAR[kind]
  const plans = trapsOf(rooms[room])
    .filter((plan) => plan.kind === kind)
    .map((plan) => {
      if (!near) return plan
      const [column, row] = plan.far ?? [
        plan.column + Math.floor(plan.columns / 2),
        plan.row + Math.floor(plan.rows / 2),
      ]
      return {
        ...plan,
        column: column - near,
        row: row - near,
        columns: 2 * near,
        rows: 2 * near,
      }
    })
  for (const press of WAYS) {
    for (const { column, row, columns, rows } of plans) {
      for (let y = row + rows; y > row; y -= 3) {
        for (let i = 0; i < columns; i += EACH) {
          const x = column + ((i + Math.floor(columns / 2)) % columns)
          const stage = (run: Run) => {
            empty(run)
            placeIn(run, x, y)
          }
          const steps = { now: 0 }
          const scene = inRoom({
            room,
            column: x,
            floor: y,
            stage(run) {
              stage(run)
              const { grid } = run.rooms[run.at]
              const isFree = [4, CELL, 2 * CELL].every(
                (up) => !isStoneAt(grid, run.hero.x, run.hero.y - up),
              )
              steps.now = isFree ? (warnsAt(run, kind, press) ?? 0) : 0
            },
            press,
            after(_, run) {
              run.hero.health = run.stats.health
            },
          })
          if (steps.now > 0)
            return {
              ...scene,
              skips: Math.max(0, steps.now - BEFORE),
              steps: BEFORE + traps[kind].windup + AFTER,
            }
        }
      }
    }
  }
  // Then it is made to begin.
  return inRoom({
    room,
    column: plans[0].column + Math.floor(plans[0].columns / 2),
    floor: plans[0].row + plans[0].rows,
    stage: empty,
    steps: BEFORE + traps[kind].windup + AFTER,
    after(at, run) {
      run.hero.health = run.stats.health
      const trap = run.rooms[run.at].traps.find((one) => one.kind === kind)
      if (trap && at === BEFORE)
        Object.assign(trap, { mood: "windup", moodSteps: 0 })
    },
  })
}

/** `npm run film trap-` shows all of them. */
export const trapRoomFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    (Object.keys(traps) as TrapName[]).map((kind) => [
      `trap-${kind}`,
      filmOf(kind),
    ]),
  )
