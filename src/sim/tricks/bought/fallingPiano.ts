import { boxOf, overlaps } from "@/src/sim/body"
import { hit, mightOf } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { show } from "@/src/sim/tricks/around"
import { holdFast } from "@/src/sim/tricks/honey"
import { at, memoryOf, type Trick } from "./trick"

/** From how high it has to be, in cells. */
export const PIANO_FROM = [5, 4, 3]
/** Nobody has a second piano ready. */
const REST_STEPS = 200
export const PIANO_ASIDE = 190
const PIANO_HIGH = 170
const DAMAGE = [4.5, 5, 6]
/** For how long it is seen to fall apart. */
export const PIANO_LASTS = 50
const NOTES = [1, 2, 3]
const NOTE = { size: 44, speed: 12, up: 4, part: 0.8, lasts: 75 }
const CHORD = { reach: 420, steps: 80 }

export const pianoOf = memoryOf("fallingPiano", () => ({
  /** How high the hero was since it left the ground. */
  top: null as number | null,
  rests: 0,
  piano: null as { x: number; y: number; at: number } | null,
}))

/** Whether it would come down with the hero from as high as this. */
export const isHighEnough = (run: Run, level: number) => {
  const { top, rests } = pianoOf(run)
  const { y } = run.hero
  return (
    top !== null && run.step >= rests && y - top >= at(level, PIANO_FROM) * CELL
  )
}

const play = (run: Run, level: number) => {
  const { x, y } = run.hero
  for (const way of [-1, 1]) {
    for (let i = 0; i < at(level, NOTES); i += 1) {
      launch(run, {
        look: "note",
        isFriendly: true,
        isLight: true,
        seeks: true,
        size: NOTE.size,
        damage: mightOf(run) * NOTE.part,
        gravity: 0,
        x: x + way * PIANO_ASIDE * 0.6,
        y: y - 40 - i * 40,
        vx: way * (NOTE.speed - i * 2),
        vy: -i * NOTE.up,
        lasts: NOTE.lasts,
      })
    }
  }
}

export const fallingPiano: Trick = {
  step(run, level) {
    const { hero } = run
    const memory = pianoOf(run)
    if (!hero.isGrounded) {
      memory.top = Math.min(memory.top ?? hero.y, hero.y)
      return
    }
    const lands = hero.hasSlammed && isHighEnough(run, level)
    memory.top = null
    if (!lands) return
    const { x, y } = hero
    memory.piano = { x, y, at: run.step }
    memory.rests = run.step + REST_STEPS
    show(run, "fallingPiano", "lands", hero, PIANO_ASIDE)
    const box = {
      left: x - PIANO_ASIDE,
      right: x + PIANO_ASIDE,
      top: y - PIANO_HIGH,
      bottom: y,
    }
    for (const foe of [...run.rooms[run.at].foes]) {
      if (overlaps(box, boxOf(foe))) {
        hit(run, foe, mightOf(run) * at(level, DAMAGE), x)
      }
    }
    play(run, level)
    if (level < 3) return
    for (const foe of run.rooms[run.at].foes) {
      if (Math.hypot(foe.x - x, foe.y - y) < CHORD.reach)
        holdFast(foe, CHORD.steps)
    }
  },
}
