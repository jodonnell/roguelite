import { middleOf } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { isSwept } from "@/src/sim/sweep"
import { chance } from "../between"
import { GOLD, WHITE } from "../effects/look"
import type { Tools } from "../effects/show"

/*
 * A light leaves a hero that has fallen, and goes up through the dark. The next of the
 * family is lit by it: it comes down into the ringer as this one enters the castle.
 */

/** The step of the ending in which it leaves, once the hero's own glass goes out. */
const LEAVES = 40
const RISES = 6.5
const COLOR = GOLD[1]

/** The step of a run in which it is first seen, and in which it gets there. */
const COMES = 4
const LANDS = 28
const FROM = { x: -170, y: -560 }

const showLeaving = (run: Run, { glint, glow, ring }: Tools) => {
  const steps = run.endingSteps - LEAVES
  if (steps < 0) return
  const { x, y } = middleOf(run.hero)
  if (steps === 0) {
    ring({ x, y }, 64, [COLOR, WHITE], 30)
    glow({ x, y }, 130, COLOR, 34)
  }
  // Slowly at first, as if it looked back.
  const up = RISES * steps * Math.min(1, steps / 30)
  const at = { x: x + Math.sin(steps * 0.1) * 24, y: y - up }
  glint(at, 1.5, COLOR)
  // It lights what it passes.
  if (steps % 4 === 0) glow(at, 110, COLOR, 12)
  if (steps % 5 === 0) {
    glint({ x: at.x + chance(-14, 14), y: at.y + chance(16, 50) }, 0.4, GOLD[0])
  }
}

const showComing = (run: Run, tools: Tools) => {
  const { step } = run
  if (step < COMES || step > LANDS) return
  const { glint, glow, ring, burst } = tools
  const { x, y } = middleOf(run.hero)
  const part = (step - COMES) / (LANDS - COMES)
  // It falls faster and faster, and swings in from the side.
  const left = 1 - part ** 1.7
  const aside = FROM.x * Math.sin(left * Math.PI * 0.8)
  glint({ x: x + aside, y: y + FROM.y * left }, 1.3, COLOR)
  if (step < LANDS) return
  glow({ x, y }, 260, COLOR, 30)
  for (const [reach, life] of [
    [90, 16],
    [190, 28],
  ]) {
    ring({ x, y }, reach, [COLOR, WHITE, GOLD[0]], life)
  }
  const sparks = { colors: GOLD, vy: -5, speed: 6, size: 18, gravity: 0.12 }
  burst({ x, y }, { count: 12, life: 46, inFront: 4, ...sparks })
}

export const showSoul = (run: Run, tools: Tools) => {
  if (run.ending === "fallen" && !isSwept(run)) showLeaving(run, tools)
  else if (!run.ending) showComing(run, tools)
}
