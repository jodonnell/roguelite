import { Container } from "pixi.js"
import { box, limb } from "@/src/draw/glass/shapes"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import {
  isHighEnough,
  PIANO_ASIDE,
  PIANO_LASTS,
  pianoOf,
} from "@/src/sim/tricks/bought/fallingPiano"
import type { TrickView } from "./look"

const WOOD = ["#5a3eb0", "#6c4ec6", "#4c3498", "#7a5cd2"]
const A = PIANO_ASIDE

/** It stands on its feet at 0, 0, with its lid open and its keys to the left. */
const body: Glass = [
  {
    points: limb([-A + 40, -70, -A + 34, 0], [15, 9]),
    colors: ["#4c3498"],
    light: 0.9,
    outer: 5,
  },
  {
    points: limb([A - 46, -70, A - 40, 0], [15, 9]),
    colors: ["#4c3498"],
    light: 0.9,
    outer: 5,
  },
  {
    points: [-A, -112, A - 20, -112, A, -98, A - 4, -58, -A, -58],
    colors: WOOD,
    light: 1,
    outer: 6,
    inner: 3,
    cut: (x, y) => Math.floor((x + y * 0.4 + 400) / 86),
  },
  {
    points: box(-A - 8, -88, 178, 32),
    colors: ["#fffbe8", "#efe6fa"],
    light: 1.25,
    outer: 5,
    cut: (x) => Math.floor((x + 400) / 22),
  },
  ...[-178, -156, -112, -90, -68, -44].map((x) => ({
    points: box(x, -88, 11, 18),
    colors: ["#1c1440"],
    light: 0.4,
    outer: 1.5,
  })),
]
const lid: Glass = [
  {
    points: [0, 0, 40, -58, 150, -88, 286, -84, 318, -52, 330, 0],
    colors: ["#8a6ae0", "#7a5cd2", "#6c4ec6"],
    light: 1.1,
    outer: 6,
    inner: 3,
    cut: (x, y) => Math.floor((x - y * 0.6) / 104),
  },
]

export const createFallingPiano = (): TrickView => {
  const { view: base } = createPart(body)
  const { view: top } = createPart(lid)
  top.position.set(-A + 40, -108)
  const whole = new Container({ children: [top, base] })
  const behind = new Container({ children: [whole] })
  return {
    behind,
    draw({ run, x, y, now }, level) {
      const { piano } = pianoOf(run)
      const since = piano ? now - piano.at : Infinity
      const { hero } = run
      const comes =
        hero.move === "plunge" && !hero.isGrounded && isHighEnough(run, level)
      behind.visible = comes || since < PIANO_LASTS
      whole.alpha = 1
      if (comes) {
        // It is overhead already, and just as fast.
        whole.position.set(x, y - 128)
        whole.rotation = Math.sin(now * 0.4) * 0.03
        whole.scale.set(0.96, 1.05)
        top.rotation = -0.2
        return
      }
      if (!piano || since >= PIANO_LASTS) return
      const shaken = Math.exp(-since / 4)
      whole.position.set(piano.x, piano.y)
      whole.rotation = Math.sin(since * 1.4) * 0.05 * shaken
      whole.scale.set(1 + 0.12 * shaken, 1 - 0.3 * shaken)
      // The lid jumps, and claps shut.
      top.rotation =
        -0.5 * Math.abs(Math.sin(since * 0.22)) * Math.exp(-since / 16)
      whole.alpha = Math.min(1, (PIANO_LASTS - since) / 14)
    },
  }
}
