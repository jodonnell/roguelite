import { Container } from "pixi.js"
import { airOf } from "@/src/sim/foes/eiderdowagerCourses"
import { isLying } from "@/src/sim/furniture/springs"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { createTitle } from "../moments/lordSays"

/** Each piece of the mattress is so wide, and they fill the hall. */
const WIDE = 150
const HIGH = 42
/** It lies in the floor, right under the lip that one stands on. */
const UNDER = 17
/** How wide a pillow is. */
const PILLOW = 64

/** Ticking, with a button that pulls it in. */
const cushion = cutGlass((cut) => {
  cut(box(-WIDE / 2, 0, WIDE, HIGH), {
    colors: ["#a98fc0", "#7d64a8"],
    light: 0.42,
    cut: strips(0, 38),
    lead: 5,
    inner: 2.6,
  })
  cut(ellipse(0, HIGH / 2, 9, 9, 14), {
    colors: ["#ffcf4a"],
    light: 0.6,
    lead: 4,
  })
})

/** Its wave runs so fast to both sides, and is over after so long. */
const WAVE_SPEED = 34
const WAVE_STEPS = 74

export const springs: FurnitureLook = {
  glasses: [cushion],
  create(_, run) {
    const { floor } = airOf(run.rooms[run.at].grid)
    const count = Math.round((SCREEN_WIDTH - 2 * CELL) / WIDE)
    const cushions = Array.from({ length: count }, (_none, i) => {
      const { view } = createPart(cushion)
      view.position.set(CELL + WIDE * (i + 0.5), floor + UNDER)
      return view
    })
    const line = createTitle("springs")
    let time = 0
    let from = 0
    let since = WAVE_STEPS

    /** How much the floor bulges there, as the springs under a pillow are wound up. */
    const bulgeAt = (x: number, tucks: readonly number[], part: number) => {
      const far = Math.min(Infinity, ...tucks.map((at) => Math.abs(at - x)))
      const near = Math.max(0, 1 - far / (PILLOW * 0.9))
      return near * (16 * part + 5 * part * Math.sin(time * 1.5))
    }

    return {
      view: new Container({ children: [line.view, ...cushions] }),
      step() {
        time += 1
        since += 1
        line.step(run)
      },
      told(event) {
        from = event.x
        since = 0
      },
      draw(now, alpha) {
        const age = since + alpha
        const her = now.rooms[now.at].foes.find(
          ({ kind }) => kind === "eiderdowager",
        )
        const isTucked = her?.attack === "tuck" && her.mood === "windup"
        const part = isTucked ? Math.min(1, (her.moodSteps + alpha) / 26) : 0
        const tucks = isTucked
          ? now.shots.filter(isLying).map(({ x }) => x)
          : []
        for (const one of cushions) {
          const bulge = bulgeAt(one.x, tucks, part)
          const late = age - Math.abs(one.x - from) / WAVE_SPEED
          const isIn = late > 0 && age < WAVE_STEPS
          const wave = isIn
            ? Math.sin(late * 0.42) * Math.max(0, 1 - late / 40) * 13
            : Math.sin(time / 34 + one.x) * 0.6
          one.y = floor + UNDER + Math.max(-6, wave) - bulge
          one.scale.y = 1 - wave * 0.012 + bulge * 0.02
        }
      },
    }
  },
}
