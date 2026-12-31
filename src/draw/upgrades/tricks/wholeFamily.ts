import { Container, Graphics } from "pixi.js"
import { smooth } from "@/src/draw/between"
import { drawHero } from "@/src/draw/hero"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { INK } from "@/src/draw/look"
import { heroes, type HeroName } from "@/src/sim/heroes"
import {
  FRAME_LASTS,
  framesOf,
  STEPS_OUT,
} from "@/src/sim/tricks/bought/wholeFamily"
import type { TrickView } from "./look"

const [WIDE, HIGH] = [66, 84]
const NAMES = Object.keys(heroes) as HeroName[]

/** A gilded frame around 0, 0, with nothing but the dark in it. */
const ground: Glass = [
  {
    points: [
      -WIDE,
      -HIGH,
      WIDE,
      -HIGH,
      WIDE + 6,
      0,
      WIDE,
      HIGH,
      -WIDE,
      HIGH,
      -WIDE - 6,
      0,
    ],
    colors: ["#2c2866", "#36327a", "#24205a"],
    light: 0.8,
    outer: 4,
    cut: (x, y) => Math.floor((x * 0.4 + y + 300) / 62),
  },
]
const bar = (points: readonly number[], isBright: boolean) => ({
  points,
  colors: [isBright ? "#ffe07a" : "#ffc23e"],
  light: 1.12,
  outer: 5,
})
const frame: Glass = [
  bar([-78, -98, 78, -98, 60, -78, -60, -78], true),
  bar([-78, 98, 78, 98, 60, 78, -60, 78], false),
  bar([-78, -98, -60, -78, -60, 78, -78, 98], false),
  bar([78, -98, 60, -78, 60, 78, 78, 98], true),
]

const createFrame = (who: number) => {
  const name = NAMES[who % NAMES.length]
  const figure = drawHero(name)
  const mask = new Graphics().rect(-60, -80, 120, 160).fill("#ffffff")
  const inside = new Container({ children: [figure] })
  const view = new Container({
    children: [createPart(ground).view, inside, mask, createPart(frame).view],
  })
  figure.position.set(0, 74)
  return { view, figure, inside, mask }
}

/**
 * They hang over the foe, as on a wall, so that it is still seen what that is up
 * to: from its middle to theirs, in two rows.
 */
const PLACES = [
  { x: -100, y: -240 },
  { x: 60, y: -300 },
  { x: -30, y: -430 },
  { x: 200, y: -220 },
  { x: -250, y: -330 },
  { x: 130, y: -470 },
  { x: -180, y: -500 },
]

export const createWholeFamily = (): TrickView => {
  const before = new Container()
  const shown = new Map<number, ReturnType<typeof createFrame>>()
  return {
    before,
    draw({ run, alpha, over }) {
      const { frames } = framesOf(run)
      for (const { view } of shown.values()) view.visible = false
      for (const { who, x, y, age: steps } of frames) {
        const age = steps + alpha
        if (age < 0) continue
        let one = shown.get(who)
        if (!one) {
          one = createFrame(who)
          shown.set(who, one)
          before.addChild(one.view)
        }
        const { view, figure, inside, mask } = one
        const comes = smooth(age / 9)
        const goes = smooth((FRAME_LASTS - age) / 10)
        view.visible = true
        const place = PLACES[who % PLACES.length]
        const lean = place.x < 0 ? -1 : 1
        view.position.set(x + place.x, y + place.y)
        view.scale.set(comes * goes * 0.85 + 0.001)
        view.rotation = lean * (0.05 + (1 - comes) * 0.5)
        // Whoever is in it draws back, and then leans out of it to strike.
        const back = smooth((age - 9) / 12) * (age < STEPS_OUT - 3 ? 1 : 0)
        const out = smooth((age - STEPS_OUT + 3) / 3) * smooth((46 - age) / 10)
        const isOut = out > 0
        inside.mask = isOut ? null : mask
        mask.visible = !isOut
        figure.scale.x = -lean
        figure.x = lean * (back * 12 - out * 60)
        figure.y = 74 + out * 96
        figure.rotation = lean * (back * 0.14 - out * 0.35)
        if (!isOut || age > STEPS_OUT + 8) continue
        // What it swings is seen as one bright cut across the foe.
        const long = 110 * (1 - (age - STEPS_OUT) / 9)
        over
          .poly([
            x - long * 0.8,
            y - long,
            x + long * 0.12,
            y - 10,
            x + long * 0.8,
            y + long,
            x - long * 0.12,
            y + 10,
          ])
          .fill("#fff6d0")
          .stroke({ color: INK, width: 3 })
      }
    },
  }
}
