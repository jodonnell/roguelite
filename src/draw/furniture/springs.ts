import { Container, Graphics } from "pixi.js"
import { airOf } from "@/src/sim/foes/eiderdowagerCourses"
import { isLying } from "@/src/sim/furniture/springs"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { INK } from "../look"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { createLine } from "./herLine"

const DANGER = "#ff3a1e"
/** Each piece of the mattress is so wide, and they fill the hall. */
const WIDE = 150
const HIGH = 42
/** It lies in the floor, right under the lip that one stands on. */
const UNDER = 17
/** How high the pillows go, and how wide they are. */
const RISES = 400
const PILLOW = 64

/** Ticking, with a button that pulls it in. */
const cushion = cutGlass((cut) => {
  cut(box(-WIDE / 2, 0, WIDE, HIGH), {
    colors: ["#e8cfe0", "#8f6fc8", "#ffeccb", "#8f6fc8"],
    light: 0.62,
    cut: strips(0, 19),
    lead: 5,
    inner: 2.6,
  })
  cut(ellipse(0, HIGH / 2, 9, 9, 14), {
    colors: ["#ffcf4a"],
    light: 0.9,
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
    const warning = new Graphics()
    const line = createLine("“I have had the floor sprung.”")
    let time = 0
    let from = 0
    let since = WAVE_STEPS

    /** Stitches up to where a pillow will fly, sewn as she makes up her mind. */
    const warn = (x: number, part: number) => {
      const top = floor - RISES * part
      warning
        .rect(x - PILLOW / 2, top, PILLOW, floor - top)
        .fill({ color: DANGER, alpha: 0.14 })
      for (const [color, width] of [
        [INK, 12],
        [DANGER, 7],
        ["#ffb08a", 2],
      ] as const) {
        for (const side of [-1, 1]) {
          const edge = x + (side * PILLOW) / 2
          for (let y = floor - 74; y - 24 > top; y -= 40) {
            warning.moveTo(edge, y).lineTo(edge, y - 24)
          }
        }
        // It points up.
        warning
          .moveTo(x - 24, top + 16)
          .lineTo(x, top - 8)
          .lineTo(x + 24, top + 16)
        warning.stroke({ color, width, cap: "round", join: "round" })
      }
    }

    return {
      view: new Container({ children: [line.view, ...cushions, warning] }),
      step() {
        time += 1
        since += 1
        line.step()
      },
      told(event) {
        from = event.x
        since = 0
      },
      draw(now, alpha) {
        const age = since + alpha
        for (const one of cushions) {
          const late = age - Math.abs(one.x - from) / WAVE_SPEED
          const isIn = late > 0 && age < WAVE_STEPS
          const wave = isIn
            ? Math.sin(late * 0.42) * Math.max(0, 1 - late / 40) * 13
            : Math.sin(time / 34 + one.x) * 0.6
          one.y = floor + UNDER + Math.max(-6, wave)
          one.scale.y = 1 - wave * 0.012
        }
        warning.clear()
        const her = now.rooms[now.at].foes.find(
          ({ kind }) => kind === "eiderdowager",
        )
        if (her?.attack !== "tuck") return
        if (her.mood !== "windup" && her.mood !== "strike") return
        const isUp = her.mood === "strike"
        const part = isUp ? 1 : Math.min(1, (her.moodSteps + alpha) / 26)
        const lying = now.shots.filter(isLying)
        // Those that lie together fly together.
        const seen: number[] = []
        for (const { x } of lying) {
          if (seen.some((other) => Math.abs(other - x) < 8)) continue
          seen.push(x)
          warn(x, part)
        }
      },
    }
  },
}
