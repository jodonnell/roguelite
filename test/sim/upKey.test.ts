import { describe, expect, it } from "vitest"
import { freshSpell } from "@/src/sim/conjure"
import { createPiece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { waysHomeOf, wayHomeIn } from "@/src/sim/homeward"
import { heroes } from "@/src/sim/heroes"
import { type Input, UP_HEARS_STEPS } from "@/src/sim/input"
import { placeKin } from "@/src/sim/kin"
import { LANDS, PULL_STEPS } from "@/src/sim/kin/relief"
import { lordDoorIn } from "@/src/sim/lordDoors"
import type { Run } from "@/src/sim/state"
import { comeInto, newRun, play, runIn } from "./play"
import { EMPTY } from "./spells/cast"

/*
 * Up takes, opens and looks, and up with a blow strikes up. Nothing is taken by a blow.
 */

type Thing = Readonly<{
  /** The hero stands before it, and nobody else is there. */
  before: () => Run
  isDone: (run: Run) => boolean
  /** For how long up is held for it, if a press isn't enough. */
  held?: number
}>

const standAt = (run: Run, x: number, y: number) => {
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, vx: 0, vy: 0 })
  run.hero.isGrounded = true
  play(run, {}, 3)
  return run
}

const things: Record<string, Thing> = {
  "the spell on a lectern": {
    before() {
      const run = runIn(EMPTY)
      const { x, y } = run.hero
      const held = freshSpell("springCabbage")
      run.rooms[run.at].lecterns = [{ held, x: x + 20, y }]
      return run
    },
    isDone: ({ spell }) => spell !== null,
  },
  "a bundle": {
    before() {
      const run = runIn(EMPTY)
      const { x, y } = run.hero
      run.finds.bundles.push({ room: run.at, x: x + 20, y, age: 900 })
      return run
    },
    isDone: ({ finds }) => finds.offer !== null,
  },
  "the way home": {
    before() {
      const run = newRun({ seed: 1 })
      const [{ room }] = waysHomeOf(run)
      comeInto(run, room)
      Object.assign(run.rooms[room], { foes: [], siege: null, traps: [] })
      const way = wayHomeIn(run)
      if (!way) throw new Error("There is no way home here")
      return standAt(run, way.x + 30, way.y)
    },
    isDone: ({ homeward }) => homeward.ride !== null,
  },
  "the door of a lord": {
    before() {
      const run = newRun({ part: 1 })
      const { castle } = run
      run.at = castle.rooms[castle.boss].exits[0].to
      Object.assign(run.rooms[run.at], { foes: [], siege: null, traps: [] })
      const door = lordDoorIn(run)
      if (!door) throw new Error("There is no great door here")
      const { box, side } = door
      const x = side === "left" ? box.right + 2 * CELL : box.left - 2 * CELL
      return standAt(run, x, box.bottom)
    },
    isDone: (run) => lordDoorIn(run)?.state !== "shut",
  },
  "somebody on a rope": {
    before() {
      const run = newRun({ seed: 3 })
      const heir = {
        name: "Ada",
        hero: "grandmother",
        quirk: "storyteller",
      } as const
      placeKin(run, { name: "relief", waiting: [], ready: [heir] })
      Object.assign(run.rooms[run.at], { foes: [], lecterns: [] })
      run.hero.isGrounded = true
      return run
    },
    isDone: ({ heir }) => heir.name === "Ada",
    held: PULL_STEPS + LANDS + 20,
  },
  "a cold hearth": {
    before() {
      const run = runIn(EMPTY)
      const { x, y } = run.hero
      run.rooms[run.at].pieces.push(createPiece("coldHearth", 900, x, y))
      return run
    },
    // It draws up whoever looks for long.
    isDone: (run) =>
      run.rooms[run.at].pieces.some(({ turn, id }) => id === 900 && turn > 0),
    held: 20,
  },
}

const LONG = 90
/** Plays on, and says whether it happened at any time. */
const does = (
  { isDone }: Thing,
  run: Run,
  ...presses: readonly (readonly [Partial<Input>, number])[]
) => {
  let done = false
  const watch = () => (done ||= isDone(run))
  for (const [keys, steps] of [...presses, [{}, LONG] as const]) {
    play(run, keys, steps, watch)
  }
  return done || isDone(run)
}

const up = { up: true }
const upAnd = (key: keyof Input) => ({ up: true, [key]: true })

describe.each(Object.entries(things))("up before %s", (_, thing) => {
  it("does what it is for", () => {
    expect(does(thing, thing.before(), [up, thing.held ?? 1])).toBe(true)
  })

  it("hears who hammers on the key, while that goes on", () => {
    if (thing.held) return
    const run = thing.before()
    let done = false
    for (let i = 0; i < 20 && !done; i += 1) {
      play(run, i % 2 === 0 ? up : {}, 1)
      done = thing.isDone(run)
    }
    expect(done).toBe(true)
  })

  it("does nothing else when it is pressed with a blow, however long it is held", () => {
    for (const key of ["attack", "spell", "conjure"] as const) {
      expect(does(thing, thing.before(), [upAnd(key), 3])).toBe(false)
      expect(does(thing, thing.before(), [upAnd(key), 3], [up, LONG])).toBe(
        false,
      )
    }
  })

  it("does nothing else when one of the two comes a little sooner", () => {
    for (let early = 1; early <= UP_HEARS_STEPS; early += 1) {
      const first = [
        [up, early],
        [upAnd("attack"), 3],
        [up, LONG],
      ] as const
      expect(does(thing, thing.before(), ...first)).toBe(false)
      const late = [
        [{ attack: true }, early],
        [upAnd("attack"), 3],
        [up, LONG],
      ] as const
      expect(does(thing, thing.before(), ...late)).toBe(false)
    }
  })

  it("does it again once up has been let go after a blow", () => {
    const run = thing.before()
    const blow = [
      [upAnd("attack"), 3],
      [up, 20],
      [{}, 30],
      [up, thing.held ?? 1],
    ] as const
    expect(does(thing, run, ...blow)).toBe(true)
  })

  it("is never done by any hero who strikes up again and again", () => {
    for (const hero of Object.values(heroes)) {
      const run = thing.before()
      if (run.heir.hero !== "bellguard" && run.kin) continue
      run.stats = { ...run.stats, ownAttack: hero.stats.ownAttack }
      const blows = Array.from(
        { length: 6 },
        () =>
          [
            [upAnd("attack"), 4],
            [up, 14],
          ] as const,
      ).flat()
      expect(does(thing, run, ...blows)).toBe(false)
    }
  })
})
