import type { QuirkName } from "@/src/sim/quirks"
import { dropPresent } from "@/src/sim/quirks/birthday"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { launch } from "@/src/sim/shots"
import { createFoe } from "@/src/sim/stepFoes"
import { CELL } from "@/src/sim/grid"
import { inRoom, type Scene } from "./stage"

/** Each new quirk on a floor with much room, so that one sees what it does. */
type Shown = Readonly<{
  hero?: HeroName
  room?: RoomName
  foes?: readonly (readonly [FoeName, number])[]
  press: (at: number) => Partial<Input>
  after?: (at: number, run: Run) => void
  steps: number
}>

const shown: Partial<Record<QuirkName, Shown>> = {
  brassBand: {
    foes: [["candleback", 9]],
    press: (at) => ({
      right: at > 30 && at < 90,
      jump: at > 55 && at < 70,
      attack: at > 90 && at % 34 < 3,
    }),
    steps: 260,
  },
  birthday: {
    foes: [
      ["puddlewick", 11],
      ["candleback", 12],
    ],
    // It strikes the one that goes bang over to them, and unwraps the other.
    press: (at) => ({ attack: at > 25 && at < 28, left: at > 100 && at < 125 }),
    after(at, run) {
      const { hero, odd } = run
      if (at !== 1) return
      odd.presents = []
      dropPresent(run, hero.x + 130, hero.y - 60, 20, "bang")
      dropPresent(run, hero.x - 230, hero.y - 60, 20, "gold")
    },
    steps: 190,
  },
  neverUnpacked: {
    foes: [
      ["candleback", 5],
      ["puddlewick", 7],
      ["biter", -5],
    ],
    press: (at) => ({
      right: at > 10 && at < 46,
      attack: at > 110 && at < 113,
    }),
    steps: 200,
  },
  giantSteps: {
    foes: [
      ["candleback", 6],
      ["biter", 4],
      ["puddlewick", 8],
    ],
    press: (at) => ({
      right: (at > 8 && at < 30) || (at > 75 && at < 105),
      jump: (at > 30 && at < 44) || (at > 100 && at < 112),
      left: at > 125 && at < 160,
    }),
    steps: 200,
  },
  neverRinsed: {
    foes: [["puddlewick", 8]],
    press: (at) => ({ attack: at > 10 && at % 40 < 3 }),
    after(at, run) {
      if (at % 40 !== 25 || at < 40) return
      launch(run, {
        look: "blot",
        damage: 5,
        gravity: 0,
        size: 26,
        x: run.hero.x + 420,
        y: run.hero.y - 60,
        vx: -9,
        vy: 0,
      })
    },
    steps: 200,
  },
}

const sceneOf = (quirk: QuirkName, one: Shown) => (): Scene =>
  inRoom({
    hero: one.hero,
    room: one.room,
    press: one.press,
    after: one.after,
    steps: one.steps,
    stage(run) {
      run.ringer = { ...run.ringer, quirk }
      const here = run.rooms[run.at]
      here.pieces = []
      here.foes = (one.foes ?? []).map(([kind, away], i) =>
        createFoe(kind, 50 + i, run.hero.x + away * CELL, run.hero.y),
      )
    },
  })

export const quirkScenes: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    Object.entries(shown).map(([name, one]) => [
      `quirk-${name}`,
      sceneOf(name as QuirkName, one),
    ]),
  )
