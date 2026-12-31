import { Container } from "pixi.js"
import { DRUM_HEIGHT, DRUM_WIDTH } from "@/src/sim/furniture/drum"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { createSpring } from "../spring"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = DRUM_WIDTH / 2
const H = DRUM_HEIGHT
const SHELL = ["#3f7cc0", "#356eb2", "#4a8acc", "#3a74b8"]
const HOOP = ["#e8b04a", "#d89c3a", "#f0c060"]
const ROPE = ["#fff0c8", "#f0dca8"]
const TURNS = 6

/** It stands on 0, 0. */
const shell = cutGlass((cut) => {
  cut([-W + 8, -H + 20, W - 8, -H + 20, W - 12, -8, -W + 12, -8], {
    colors: SHELL,
    light: 0.72,
    cut: strips(0, 34),
    lead: 6,
  })
  const wide = (W * 2 - 32) / TURNS
  const zigzag = Array.from({ length: TURNS + 1 }, (_, i) => [
    -W + 16 + i * wide,
    i % 2 ? -26 : -H + 34,
  ]).flat()
  cut(limb(zigzag, [5]), {
    colors: ROPE,
    light: 0.9,
    lead: 4,
    cut: strips(0, wide),
  })
  cut(box(-W + 4, -22, W * 2 - 8, 20), {
    colors: HOOP,
    light: 0.78,
    cut: strips(0, 40),
    lead: 6,
  })
})
/** The hoop around the skin, and the skin, whose top is at 0. */
const skin = cutGlass((cut) => {
  cut(box(-W, 10, W * 2, 20), {
    colors: HOOP,
    light: 0.84,
    cut: strips(0, 40),
    lead: 6,
  })
})
const top = [...skin, lip(-W, W)]
/** Rings in the air over it, when it sounds. */
const wave = cutGlass((cut) => {
  cut(
    [
      ...ellipse(0, 0, 100, 16, 30),
      ...ellipse(0, 0, 100, 16, 30).slice(0, 2),
      ...ellipse(0, 0, 84, 10, 30).slice(0, 2),
      ...ellipse(0, 0, 84, 10, 30)
        .reduce<number[][]>(
          (pairs, value, i, all) =>
            i % 2 ? pairs : [[value, all[i + 1]], ...pairs],
          [],
        )
        .flat(),
    ],
    { colors: ["#fff0c8"], light: 1.2, lead: 2 },
  )
})
const WAVE_STEPS = 26

/** A drum that sounds when somebody comes down on it. */
export const drum: FurnitureLook = {
  glasses: [shell, top, wave],
  create(piece) {
    const body = createPart(shell).view
    const head = createPart(top).view
    const waves = [0, 1, 2].map(() => createPart(wave).view)
    const view = new Container({
      x: piece.x,
      y: piece.y,
      children: [body, head, ...waves],
    })
    const dent = createSpring(0, { stiffness: 0.34, damping: 0.84 })
    let booms = 999
    let time = 0
    return {
      view,
      step() {
        time += 1
        booms += 1
        dent.step(0)
      },
      told({ what }) {
        dent.kick(what === "booms" ? 15 : 4)
        if (what === "booms") booms = 0
      },
      draw(_, alpha) {
        const now = dent.now()
        // Now and then it hums a little by itself, so that one looks at it.
        const hum = Math.max(0, Math.sin(time / 40) - 0.8) * 5
        head.position.set(0, -H + now + Math.sin(time * 1.2) * hum * 0.8)
        body.scale.set(1 + now * 0.004, 1 - now * 0.004)
        waves.forEach((one, i) => {
          const age = booms + alpha - i * 5
          one.visible = age > 0 && age < WAVE_STEPS
          const part = age / WAVE_STEPS
          one.position.set(0, -H - 14 - part * 150)
          one.scale.set(0.8 + part * 1.1)
          one.alpha = 1 - part
        })
      },
    }
  },
}
