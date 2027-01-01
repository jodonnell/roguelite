import { setMood } from "@/src/sim/foes/foe"
import { WAKE_STEPS } from "@/src/sim/foes/tallboyar"
import { edgeOf, grabs } from "@/src/sim/foes/tallboyarAttacks"
import { ASLEEP, FLOORS } from "@/src/sim/foes/tallboyarBody"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { atBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** He reaches for somebody on the floor, who knots his sleeve, and is pulled up by it. */
const knots = (hero: HeroName): Scene => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = atBoss("topDrawer", { ringer, stats: heroes[hero].stats })
  const [lord] = run.rooms[run.at].foes
  for (let i = 0; i < WAKE_STEPS + 2; i += 1) stepRun(run, NO_INPUT)
  Object.assign(run.hero, { x: 10 * CELL, y: FLOORS[0], facing: 1 })
  const y = FLOORS[0] - 50
  lord.attack = "grabs"
  lord.tall = {
    ...(lord.tall ?? ASLEEP),
    sleeve: { side: 1, x: edgeOf(1), y, holds: 0 },
  }
  setMood(lord, "windup")
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: grabs.windupSteps + 130,
    step(_, at) {
      const { sleeve } = lord.tall ?? ASLEEP
      const away = sleeve ? sleeve.x - run.hero.x : Infinity
      const isNear = lord.mood === "strike" && away < 330
      const isUp = lord.attack === "gasps" && run.hero.isGrounded
      stepRun(run, {
        ...NO_INPUT,
        attack: isNear || (isUp && at % 14 < 3),
        right: isUp && run.hero.x < 11.4 * CELL,
      })
    },
  }
}

/** The Tallboyar is his own way up. */
export const tallboyarFilms: Readonly<Record<string, () => Scene>> = {
  "tallboyar-knot": () => knots("bellguard"),
}
