import type { QuirkName } from "@/src/sim/quirks"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { CELL } from "@/src/sim/grid"
import { inRoom, type Scene } from "./scenes"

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
}

const sceneOf = (quirk: QuirkName, one: Shown) => (): Scene =>
  inRoom({
    hero: one.hero,
    room: one.room,
    press: one.press,
    after: one.after,
    steps: one.steps,
    stage(run) {
      run.heir = { ...run.heir, quirk }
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
