import { Container } from "pixi.js"
import { line } from "@/src/draw/glass/brush"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { box } from "@/src/draw/glass/shapes"
import { createSpring } from "@/src/draw/spring"
import { trunkOf } from "@/src/sim/tricks/bought/packedTrunk"
import type { TrickView } from "./look"

const LEATHER = ["#8a4f86", "#9c5f98", "#7a4378"]
const HIDE = { deep: "#43204e", high: "#e0a8dc", round: 14 }
const BRASS = { deep: "#a8641e", high: "#fff2b0", round: 5 }
const strap = (x: number, y: number, high: number): Shape => ({
  points: box(x, y, 15, high),
  colors: ["#eab04a"],
  isSharp: true,
  light: 1.1,
  outer: 3.6,
  painted: BRASS,
})

const chest: Glass = [
  {
    points: box(-68, -52, 136, 52),
    colors: LEATHER,
    isSharp: true,
    light: 1,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + 200) / 45),
    painted: {
      ...HIDE,
      strokes: [line([-60, -9, 60, -9], 2.6, { strength: 0.6 })],
    },
  },
  strap(-50, -52, 52),
  strap(35, -52, 52),
  {
    points: [-13, -56, 13, -56, 13, -34, 0, -26, -13, -34],
    colors: ["#ffd45a"],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: {
      ...BRASS,
      strokes: [line([0, -48, 0, -38], 5, { paint: "#43204e" })],
    },
  },
]
/** It turns about its lower edge, which is at 0, 0. */
const lid: Glass = [
  {
    points: [-68, 0, -68, -20, -58, -36, 58, -36, 68, -20, 68, 0],
    colors: LEATHER,
    isSharp: true,
    light: 1.05,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + 200) / 45),
    painted: HIDE,
  },
  strap(-50, -36, 36),
  strap(35, -36, 36),
]

/** The trunk stands by the hero until it has gone, and claps shut once it is empty. */
export const createPackedTrunk = (): TrickView => {
  const top = createPart(lid).view
  top.position.set(0, -52)
  const behind = new Container({ children: [top, createPart(chest).view] })
  const open = createSpring(1, { stiffness: 0.2, damping: 0.62 })
  let last = -1
  return {
    behind,
    draw({ run }) {
      const { place } = trunkOf(run)
      behind.visible = place?.room === run.at
      if (!place || !behind.visible) return
      const isFull = run.finds.bundles.some(
        ({ x, room }) => room === place.room && x === place.x,
      )
      if (run.step !== last) {
        last = run.step
        open.step(isFull ? 1 : 0)
      }
      const now = open.now()
      behind.position.set(place.x, place.y)
      // Open, it stands up behind what is in it.
      top.y = -52 - Math.max(0, now) * 4
      top.scale.y = 1 + now * 0.35
    },
  }
}
