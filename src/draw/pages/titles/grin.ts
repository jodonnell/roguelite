import { Container } from "pixi.js"
import { smoothFrom } from "@/src/draw/between"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { ellipse } from "@/src/draw/glass/shapes"
import { EYES, MEADOW } from "../plates/titles/grin"
import type { PictureTitle } from "./picture"

const PUPIL = 56
const pupil: Glass = [
  {
    points: ellipse(0, 0, PUPIL, PUPIL * 1.12, 32),
    colors: ["#2a1846", "#331c50"],
    light: 0.6,
    cut: (x, y) => (x + y * 0.4 < 0 ? 0 : 1),
    outer: 8,
    painted: { deep: "#140a2a", high: "#6a3a8e", round: 26 },
  },
  {
    points: ellipse(18, -24, 13, 15, 20),
    colors: ["#fff3c4"],
    light: 1.5,
    outer: 0,
  },
]
/** How far an eye turns. */
const MOST = { x: 62, y: 44 }

const HERO = { x: 330, y: MEADOW + 72, size: 1.4 }
/** It blinks this often, in seconds, and its eyes are out for so long. */
const BLINK = { every: 6.4, long: 0.2, first: 2.6 }
/** For the last part of each while it looks at whoever has come. */
const GLANCE = { every: 9, long: 2.6 }

/** The castle has a face: it looks at what one chooses, and grins its own name. */
export const grin: PictureTitle = {
  place: { x: 960, y: 972, side: "middle", most: 1000 },
  create(heroOf) {
    const pupils = EYES.map(({ x, y }) => {
      const { view } = createPart(pupil)
      view.position.set(x, y)
      return view
    })
    const hero = heroOf(0)
    hero.position.set(HERO.x, HERO.y)
    hero.scale.set(HERO.size)
    const view = new Container({ children: [...pupils, hero] })
    const look = { x: 0, y: 0 }
    let isAwake = false
    let isBlinking = false
    return {
      view,
      draw({ time, seconds, glow, chosen }) {
        if (!isAwake) {
          isAwake = true
          glow.turn("eyes", 1, { flash: 0.5 })
          glow.turn("mouth", 0.7, { from: { x: 260, y: 640 }, speed: 900 })
          glow.turn("lip", 0.8, { from: { x: 260, y: 640 }, speed: 900 })
          const from = { x: 120, y: 640 }
          glow.turn("name", 1, { from, speed: 760, flash: 0.9 })
          glow.turn("face", 1, { from: { x: 960, y: 640 }, speed: 420 })
          glow.turn("sky", 0.9, { from: { x: 960, y: 640 }, speed: 420 })
          glow.turn("meadow", 0.8, { from: { x: 960, y: 640 }, speed: 420 })
        }
        const since = time - BLINK.first
        const isShut = since > 0 && since % BLINK.every < BLINK.long
        if (isShut !== isBlinking) {
          isBlinking = isShut
          glow.turn("eyes", isShut ? 0.1 : 1)
          // With each blink some light runs over its teeth.
          if (isShut) {
            glow.flash("name", { from: { x: 120, y: 640 }, speed: 700 })
          }
        }
        const isGlancing = time % GLANCE.every > GLANCE.every - GLANCE.long
        const aim = isGlancing ? HERO : chosen
        const keep = Math.exp(-seconds * 5)
        pupils.forEach((one, i) => {
          const eye = EYES[i]
          // Both look the same way, as they belong to one face.
          if (i === 0) {
            const x = Math.max(-1, Math.min(1, (aim.x - 960) / 420))
            const y = Math.max(-1, Math.min(1, (aim.y - eye.y) / 560))
            look.x = look.x * keep + x * MOST.x * (1 - keep)
            look.y = look.y * keep + y * MOST.y * (1 - keep)
          }
          one.position.set(eye.x + look.x, eye.y + look.y)
          one.alpha = smoothFrom(0, 0.4, time) * (isShut ? 0.35 : 1)
        })
        const glowing = 0.55 + 0.15 * Math.sin(time * 1.3)
        return [
          {
            x: 960,
            y: 740,
            reach: 900,
            color: [1, 0.62, 0.36],
            strength: glowing,
          },
          {
            x: HERO.x + 40,
            y: HERO.y - 60,
            reach: 420,
            color: [1, 0.8, 0.5],
            strength: 0.6,
          },
          ...EYES.map(({ x, y }) => ({
            x: x + look.x * 2,
            y: y + 120,
            reach: 420,
            color: [1, 0.75, 0.4] as const,
            strength: isShut ? 0 : 0.35,
          })),
        ]
      },
    }
  },
}
