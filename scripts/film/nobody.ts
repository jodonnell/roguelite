import type { HeroName } from "@/src/sim/heroes"
import { setMood } from "@/src/sim/foes/foe"
import { setHollow } from "@/src/sim/foes/nobodyMind"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { begin, facingHim, him, lampOf } from "../../test/sim/foes/underTheBed"
import { atBoss, play } from "../../test/sim/play"
import { gameOf, type Scene } from "./stage"

/** His coat is large, and is to be painted before he is seen. */
const PAINT_MS = 9000

type Moment = Readonly<{
  attack: string
  cracks?: number
  hero?: HeroName
  /** Where he is, whoever he looks at, and the lamp. */
  x?: number
  at?: number
  lamp?: number
  steps?: number
  hand?: 0 | 1
  stage?: (run: Run) => void
  keys?: (run: Run) => Partial<Input>
}>

/** He does this to somebody who stands there and can't be hurt. */
const moment =
  ({
    attack,
    cracks = 0,
    hero = "bellguard",
    x = 1180,
    at = 800,
    lamp = 980,
    steps = 170,
    hand = x > at ? 0 : 1,
    stage,
    keys = () => ({}),
  }: Moment) =>
  (): Scene => {
    const run = facingHim(cracks, hero)
    const { y } = him(run)
    Object.assign(him(run), { x, wasX: x, vx: 0 })
    setHollow(him(run), {
      hands: [
        { x: x - 150, y: y - 205 },
        { x: x + 150, y: y - 205 },
      ],
    })
    Object.assign(run.hero, { x: at, y, vx: 0, vy: 0, facing: 1 })
    if (cracks === 0) Object.assign(lampOf(run), { x: lamp, vx: 0 })
    setHollow(him(run), { unseen: 0 })
    him(run).attack = "ready"
    setMood(him(run), "idle")
    him(run).moodSteps = -30
    stage?.(run)
    play(run, {}, 10)
    return {
      game: gameOf(run),
      steps,
      paints: PAINT_MS,
      step(_, now) {
        if (now === 20 && attack) {
          begin(run, attack, hand)
          if (cracks === 1 && attack !== "fetch")
            setHollow(him(run), { hand: 1 })
          if (attack === "slap") setHollow(him(run), { left: 1 })
        }
        if (!run.ending) Object.assign(run.hero, { safeSteps: 2 })
        stepRun(run, { ...NO_INPUT, ...keys(run) })
      },
    }
  }

/** The lord whom nobody speaks of: each thing that he does, by itself. */
export const nobodyFilms: Readonly<Record<string, () => Scene>> = {
  "hollow-slap": moment({ attack: "slap" }),
  "hollow-slap-held": moment({ attack: "slap", cracks: 1 }),
  "hollow-slap-bright": moment({ attack: "slap", cracks: 2 }),
  "hollow-sweep": moment({ attack: "sweep", hand: 1 }),
  "hollow-sweep-bright": moment({ attack: "sweep", cracks: 2, hand: 1 }),
  "hollow-clap": moment({ attack: "clap", cracks: 2, x: 960 }),
  "hollow-shove": moment({
    attack: "shove",
    x: 1420,
    at: 640,
    lamp: 1130,
    hand: 1,
  }),
  "hollow-fetch": moment({
    attack: "fetch",
    cracks: 1,
    stage: (run) =>
      Object.assign(lampOf(run), { state: "loose", x: 800, y: 840, vx: 0 }),
    at: 500,
  }),
  "hollow-stands": moment({
    attack: "",
    cracks: 2,
    steps: 400,
    stage(run) {
      him(run).moodSteps = -9000
    },
  }),
  // Whoever runs past him has him walk, turn and pant.
  "hollow-walks": moment({
    attack: "clap",
    cracks: 2,
    steps: 420,
    at: 700,
    keys: (run) => ({
      right: run.step % 240 < 110,
      left: run.step % 240 > 150,
    }),
  }),
  "hollow-caught": moment({
    attack: "",
    steps: 190,
    stage(run) {
      him(run).moodSteps = -9000
      setHollow(him(run), { unseen: 1000 })
    },
  }),
  "hollow-takes": moment({
    attack: "",
    steps: 150,
    stage(run) {
      him(run).health *= 0.6
    },
  }),
  "hollow-swallows": moment({
    attack: "",
    cracks: 1,
    steps: 150,
    stage(run) {
      him(run).health *= 0.3
    },
  }),
  "hollow-wakes": () => {
    const run = atBoss("underTheBed")
    return {
      game: gameOf(run),
      steps: 290,
      step: () => stepRun(run, NO_INPUT),
    }
  },
  "hollow-ends": moment({
    attack: "",
    cracks: 2,
    steps: 420,
    stage(run) {
      him(run).health = 1
      him(run).moodSteps = -900
      run.hero.x = him(run).x - 130
    },
    keys: (run) => ({ attack: run.step % 20 < 3 }),
  }),
}
