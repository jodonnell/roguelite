import { Container, Graphics } from "pixi.js"
import {
  BEAM_LONG,
  BEAM_WIDE,
  beamOf,
  LAMP_HIGH,
} from "@/src/sim/furniture/lighthouse"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { arch, box, ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const PLUM = ["#7a4a8a", "#6a4280", "#8a5698"]
const BRASS = ["#e8b04a", "#cf963a"]
const COLORS = ["#ffe9a8", "#ffd890", "#ffc8d8", "#c8e0ff", "#ffe9a8"]

/** The house of the lamp stands on 0. */
const house = cutGlass((cut) => {
  cut(box(-66, -14, 132, 14), { colors: BRASS, light: 0.8, cut: strips(0, 33) })
  cut(arch(0, -14, 104, 104), {
    colors: ["#ffe9a8", "#ffd890", "#ffe0b8", "#fff2c8"],
    light: 0.9,
    cut: fan(0, -LAMP_HIGH, 10, [26]),
    lead: 6,
  })
  cut([-68, -100, 0, -150, 68, -100, 54, -90, -54, -90], {
    colors: PLUM,
    light: 0.72,
    cut: fan(0, -170, 9),
    lead: 6,
  })
  cut(ellipse(0, -156, 11, 11, 14), { colors: BRASS, light: 0.95 })
})
/** Its flame is a moth of glass, that sleeps while nobody hits it. */
const flame = cutGlass((cut) => {
  cut([-24, 0, -8, -10, 0, -34, 8, -10, 24, 0, 8, 10, 0, 26, -8, 10], {
    colors: ["#ffffff", "#fff4c8"],
    light: 1.4,
    cut: fan(0, 0, 4),
    lead: 4,
  })
})

export const lighthouse: FurnitureLook = {
  glasses: [house, flame],
  create(piece) {
    const beam = new Graphics({ blendMode: "add" })
    const lamp = createPart(house).view
    const fire = createPart(flame).view
    const at = { x: piece.x, y: piece.y - LAMP_HIGH }
    lamp.position.set(piece.x, piece.y)
    fire.position.set(at.x, at.y)
    let shines = 0
    let time = 0
    return {
      view: new Container({ children: [lamp, fire] }),
      // Light lies over what it falls on.
      front: beam,
      step() {
        time += 1
        shines += ((piece.state === "shines" ? 1 : 0) - shines) * 0.1
      },
      draw() {
        const beat = 1 + 0.06 * Math.sin(time / 7)
        fire.scale.set((0.55 + shines * 0.7) * beat)
        fire.rotation = shines * time * 0.03
        beam.clear()
        if (shines < 0.02) return
        const turn = beamOf(piece)
        // Its light went through colored glass, and is in stripes of that.
        COLORS.forEach((color, i) => {
          const from = turn + BEAM_WIDE * ((i / COLORS.length) * 2 - 1)
          const to = turn + BEAM_WIDE * (((i + 1) / COLORS.length) * 2 - 1)
          const end = (angle: number, far: number) => [
            at.x - Math.cos(angle) * far,
            at.y + Math.sin(angle) * far,
          ]
          for (const [far, alpha] of [
            [BEAM_LONG * 0.35, 0.09],
            [BEAM_LONG * 0.7, 0.08],
            [BEAM_LONG, 0.07],
          ]) {
            beam
              .poly([at.x, at.y, ...end(from, far), ...end(to, far)])
              .fill({ color, alpha: alpha * shines })
          }
        })
      },
      lights: () => {
        const turn = beamOf(piece)
        return [
          {
            ...at,
            reach: 330 + shines * 260,
            color: [1, 0.85, 0.55],
            strength: 0.5 + shines * 0.7,
          },
          {
            x: at.x - Math.cos(turn) * BEAM_LONG * 0.45,
            y: at.y + Math.sin(turn) * BEAM_LONG * 0.45,
            reach: 700,
            color: [1, 0.85, 0.6],
            strength: shines * 0.7,
          },
        ]
      },
    }
  },
}
