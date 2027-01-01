import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "../between"
import { disc, NIGHT } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/** They are the tall windows beside the great one: how far from the middle, and how high. */
const ASIDE = 672
const HIGH = 356
const SIZE = 60
/** It blinks so seldom, and that quickly. */
const BLINKS_EVERY = 260
const BLINK_STEPS = 8
/** How long it takes to nod off, once it is quiet. */
const NODS_FROM = 26
const SLEEPS_FROM = 56
/** How far the pupils go. */
const LOOKS = 24

/** A lid of dark glass, from the top of the eye down to here. */
const lidOf = (down: number): Glass[number] => {
  const points: number[] = []
  for (let i = 0; i <= 10; i += 1) {
    const turn = Math.PI * (1 + i / 10)
    points.push(Math.cos(turn) * (SIZE + 5), Math.sin(turn) * (SIZE + 5))
  }
  points.push(SIZE * 0.5, down, -SIZE * 0.5, down)
  return { points, colors: ["#4a3a80"], light: 0.7, outer: 6 }
}
/** Lamps in the dark, as all eyes are, but dimmer than whoever one fights. */
const BALL: Glass = [
  {
    ...disc(0, 0, SIZE, SIZE, "#e0a040", { light: 0.8, outer: 7 }),
    painted: {
      deep: "#8a4a30",
      high: "#ffd880",
      relief: 0.5,
    },
  },
]
const PUPIL: Glass = [
  disc(0, 0, 25, 30, NIGHT, { light: 0.4, outer: 3 }),
  disc(-8, -11, 7, 8, "#fff8dc", { light: 1, outer: 0 }),
]
const OPEN: Glass = [lidOf(-SIZE * 0.62)]
const TIRED: Glass = [lidOf(4)]
const LASHES = Array.from({ length: 9 }, (_, i) => Math.PI * (0.12 + i * 0.095))
const SHUT: Glass = [
  disc(0, 0, SIZE, SIZE, "#6a58a8", { light: 0.9, outer: 7 }),
  {
    points: [
      ...LASHES.flatMap((turn) => [Math.cos(turn) * 46, Math.sin(turn) * 30]),
      ...LASHES.toReversed().flatMap((turn) => [
        Math.cos(turn) * 46,
        Math.sin(turn) * 40,
      ]),
    ],
    colors: ["#ffe9a0"],
    light: 1,
    outer: 3,
  },
]
export const eyesOfCastle = [BALL, PUPIL, OPEN, TIRED, SHUT]

/**
 * The castle lies awake, and looks on. It has had to listen to all of this every night,
 * and only shuts its eyes when nobody reads to it any more.
 */
export const createCastleEyes = (fold: number) => {
  const both = [-1, 1].map((side) => {
    const [ball, pupil, open, tired, shut] = eyesOfCastle.map(
      (glass) => createPart(glass).view,
    )
    const view = new Container({
      children: [ball, pupil, open, tired, shut],
      position: { x: fold + side * ASIDE, y: HIGH },
    })
    return { view, ball, pupil, open, tired, shut }
  })
  const view = new Container({ children: both.map((eye) => eye.view) })
  let looksAt = { x: 0, y: 0 }
  return {
    view,
    /** `quiet` is for how many steps he has been still. */
    draw(run: Run, quiet: number) {
      const isAsleep = quiet > SLEEPS_FROM
      const isShut = isAsleep || run.step % BLINKS_EVERY < BLINK_STEPS
      const isTired = quiet > NODS_FROM
      const awake = 1 - smooth(quiet / SLEEPS_FROM)
      const { x, y } = run.hero
      looksAt = {
        x: mix(looksAt.x, x, 0.12),
        y: mix(looksAt.y, y - 60, 0.12),
      }
      for (const eye of both) {
        eye.ball.visible = !isShut
        eye.pupil.visible = !isShut
        eye.open.visible = !isShut && !isTired
        eye.tired.visible = !isShut && isTired
        eye.shut.visible = isShut
        const [toX, toY] = [looksAt.x - eye.view.x, looksAt.y - eye.view.y]
        const far = Math.max(1, Math.hypot(toX, toY))
        const part = clamp01(far / 200) * LOOKS * awake
        eye.pupil.position.set((toX / far) * part, (toY / far) * part)
      }
      view.alpha = 0.85
      view.tint = quiet > 0 ? "#ffffff" : "#a890a8"
    },
  }
}
