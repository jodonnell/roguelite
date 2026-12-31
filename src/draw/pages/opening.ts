import { Container, Graphics } from "pixi.js"
import { OPENING, tollsBy } from "@/src/session/opening"
import { cutGlass } from "@/src/draw/furniture/cutGlass"
import { shards } from "@/src/draw/glass/cuts"
import { createPart } from "@/src/draw/glass/part"
import { mix } from "@/src/draw/between"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createCastle, lightAt, nightTint } from "../opening/castle"
import { createCrab } from "../opening/crab"
import { createFamily } from "../opening/family"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { createSurface } from "./surface"
import { createTurner } from "./turner"

const MIDDLE = { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 }

/** The hill that it stands on, and the meadow in front of it. */
const hill = cutGlass((cut) => {
  cut(
    [
      -60, 1140, -60, 860, 240, 836, 480, 836, 640, 806, 960, 796, 1290, 806,
      1440, 836, 1700, 846, 1980, 870, 1980, 1140,
    ],
    {
      colors: ["#4fb06a", "#62bc62", "#42a070", "#78c05c"],
      light: 0.86,
      cut: shards(104, 11),
      isSoft: true,
      lead: 7,
    },
  )
})
const path = cutGlass((cut) => {
  cut([922, 800, 998, 800, 1030, 880, 1120, 1130, 800, 1130, 890, 880], {
    colors: ["#ffdc94", "#f8cc78", "#ffe6b0"],
    light: 1,
    cut: (_, y) => Math.floor(y / 32),
    isSoft: true,
    lead: 6,
  })
})

type Look = Readonly<{ at: number; x: number; y: number; near: number }>
/** Where it is seen from, from when on. In between it moves. */
const LOOKS: readonly Look[] = [
  { at: 0, ...MIDDLE, near: 1 },
  { at: OPENING.climbs, ...MIDDLE, near: 1 },
  { at: OPENING.arrives - 40, x: 1010, y: 450, near: 2.1 },
  { at: OPENING.tolls[0] - 8, x: 960, y: 420, near: 2.4 },
  { at: OPENING.tolls[0] + 16, ...MIDDLE, near: 1 },
  { at: OPENING.rises - 30, ...MIDDLE, near: 1 },
  { at: OPENING.rises + 40, x: 660, y: 800, near: 1.55 },
  { at: OPENING.goes, x: 760, y: 800, near: 1.55 },
  { at: OPENING.shuts - 10, x: 960, y: 740, near: 1.9 },
  { at: OPENING.ends, x: 960, y: 740, near: 2.1 },
]
/** How bright the sky is after each toll. */
const SKIES = [1, 0.7, 0.42, 0.2, 0.06]

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const smooth = (value: number) => {
  const part = clamp(value)
  return part * part * (3 - 2 * part)
}

const lookAt = (steps: number) => {
  const next = LOOKS.findIndex(({ at }) => at > steps)
  if (next < 1) return LOOKS.at(-1)!
  const [a, b] = [LOOKS[next - 1], LOOKS[next]]
  const part = smooth((steps - a.at) / (b.at - a.at))
  return {
    x: mix(a.x, b.x, part),
    y: mix(a.y, b.y, part),
    near: mix(a.near, b.near, part),
  }
}

/** What happened to the castle and to the family, in twenty seconds. */
export const createOpeningPage = (hands: Hands): Page => {
  const surface = createSurface("opening")
  const castle = createCastle(OPENING.tolls)
  const crab = createCrab()
  const family = createFamily()
  const meadow = createPart(hill).view
  const way = createPart(path).view
  const ground = new Container({ children: [meadow, way] })
  const scene = new Container({
    children: [ground, castle.view, crab.view, family.view],
  })
  scene.position.set(MIDDLE.x, MIDDLE.y)
  const dark = new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(INK)
  const hints = createHints(STAGE_WIDTH - 150, STAGE_HEIGHT - 48, 26)
  const view = new Container({
    children: [surface.view, createTurner(hands), scene, dark, hints.view],
  })
  let steps = 0

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter() {},
    draw({ screen }, { seconds, shown }) {
      if (screen.name === "opening") ({ steps } = screen)
      const { tolls, hides, goes, shuts, ends } = OPENING
      const count = tollsBy(steps)
      const glow = surface.glow()
      if (glow) {
        const from = castle.bell
        glow.turn("sky", SKIES[count], { from, speed: 2400, flash: 0.2 })
        glow.turn("clouds", SKIES[count], { from, speed: 2400 })
        glow.turn("stars", count > 2 ? 1 : 0, { from, speed: 600, flash: 0.6 })
      }
      const light = lightAt(steps, tolls)
      const look = lookAt(steps)
      const last = tolls[count - 1] ?? -Infinity
      const shake = hands.comfort.shake * Math.max(0, 1 - (steps - last) / 24)
      scene.pivot.set(look.x, look.y)
      scene.scale.set(look.near)
      scene.position.set(
        MIDDLE.x + Math.sin(steps * 2.3) * shake * 9,
        MIDDLE.y + Math.cos(steps * 1.9) * shake * 7,
      )
      // They blink once, before it all begins.
      const isBlinking = Math.abs(steps - hides - 48) < 4
      const eyes = isBlinking ? 0.1 : smooth((steps - hides - 24) / 10)
      const knock = Math.max(0, 1 - Math.abs(steps - hides - 14) / 26)
      const gate = Math.min(
        smooth((steps - goes - 10) / 26),
        1 - smooth((steps - shuts) / 14),
      )
      meadow.tint = nightTint(light)
      // The light from the gate falls on the way to it.
      way.tint = nightTint(Math.max(light, gate * 0.9))
      castle.draw(steps, eyes, gate, knock)
      crab.draw(steps, castle.bell)
      family.draw(steps, light)
      dark.alpha = smooth((steps - shuts - 14) / (ends - shuts - 20))
      hints.draw([["confirm", "Skip"]], hands.device())
      hints.view.alpha = shown * 0.7 * smooth((steps - 60) / 40)
      view.alpha = shown
      surface.draw(seconds, shown, [
        {
          ...castle.bell,
          reach: 900,
          color: [1, 0.86, 0.6],
          strength: 0.4 * light,
        },
      ])
    },
  }
}
