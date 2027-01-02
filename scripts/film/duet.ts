import { FLOP_AIMS } from "@/src/sim/foes/huffkin"
import { hurtFoe } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { CELL } from "@/src/sim/grid"
import {
  begin,
  get,
  inFight,
  makeUp,
  MIDDLE,
  placeHero,
} from "../../test/sim/foes/duetStage"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

const scene = (
  run: Run,
  steps: number,
  press: (at: number) => Partial<typeof NO_INPUT> = () => ({}),
): Scene => ({
  game: gameOf(run),
  steps,
  step: (_, at) => stepRun(run, { ...NO_INPUT, ...press(at) }),
})

/** He barges at the hero, who jumps, and she is right behind. */
const brawl = () => {
  const run = inFight()
  begin(run, "huffkin", "barge", MIDDLE + 5 * CELL)
  Object.assign(get(run, "treble"), { x: MIDDLE - 4 * CELL, facing: 1 })
  placeHero(run, MIDDLE)
  run.hero.facing = 1
  return scene(run, 290, (at) => ({
    jump: at > 58 && at < 84,
    right: at > 64 && at < 110,
  }))
}

const knockedOver = (kind: "huffkin" | "treble") => () => {
  const run = inFight()
  const foe = begin(run, kind, kind === "huffkin" ? "puffs" : "scale")
  placeHero(run, MIDDLE - 150)
  run.hero.facing = 1
  return scene(run, 190, (at) => {
    if (at === 20) hurtFoe(run, foe, 200, 1, { kind: "swing", isMighty: true })
    return { attack: at > 50 && at < 120 && at % 16 < 3 }
  })
}

/** He throws himself on who stays at her feet, and who steps aside sees him hit her. */
const flop = (isGone: boolean) => () => {
  const run = inFight()
  const foe = begin(run, "huffkin", "flop", MIDDLE - 7 * CELL)
  Object.assign(get(run, "treble"), { x: MIDDLE, facing: -1 })
  placeHero(run, MIDDLE - 2.5 * CELL)
  run.hero.facing = 1
  const isUp = () => foe.mood === "strike" && foe.moodSteps > FLOP_AIMS
  return scene(run, 230, (at) => ({
    attack: !isGone && at % 16 < 3,
    left: isGone && isUp() && foe.attack === "flop",
  }))
}

/** Her notes stand in the floor, and the hero knocks them out as it runs. */
const notes = () => {
  const run = inFight()
  makeUp(run)
  begin(run, "treble", "scale", MIDDLE)
  placeHero(run, MIDDLE - 7 * CELL)
  run.hero.facing = 1
  return scene(run, 330, (at) => ({
    right: at > 150 && at < 200,
    attack: at > 150 && at % 20 < 3,
  }))
}

/** One attack of his, or of both, at a hero that only stands there and can't be hurt. */
const acted =
  (attack: string, steps: number, away = 6 * CELL) =>
  () => {
    const run = inFight()
    const isShared = ["chord", "skylark", "rope", "umbrella"].includes(attack)
    if (isShared) {
      makeUp(run)
      for (const kind of ["huffkin", "treble"] as const)
        Object.assign(get(run, kind), {
          mood: "idle",
          attack: `to ${attack}`,
          moodSteps: 0,
          x: MIDDLE + (kind === "treble" ? 5 * CELL : 0),
        })
    } else begin(run, "huffkin", attack, MIDDLE + away)
    placeHero(run, MIDDLE - (isShared ? 5 * CELL : 0))
    Object.assign(run.hero, { facing: 1, safeSteps: 100_000 })
    return scene(run, steps)
  }

/** What the fight with Huffkin and Dame Treble is made of. */
export const duetFilms: Readonly<Record<string, () => Scene>> = {
  "duet-brawl": brawl,
  "duet-flat-huffkin": knockedOver("huffkin"),
  "duet-flat-treble": knockedOver("treble"),
  "duet-flop": flop(true),
  "duet-flop-hit": flop(false),
  "duet-notes": notes,
  "huffkin-barge": acted("barge", 170),
  "huffkin-puffs": acted("puffs", 220),
  "huffkin-flop": acted("flop", 190),
  "huffkin-chord": acted("chord", 420),
  "huffkin-skylark": acted("skylark", 260),
  "huffkin-rope": acted("rope", 420),
  "huffkin-umbrella": acted("umbrella", 340),
}
