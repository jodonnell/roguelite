import { Container } from "pixi.js"
import { line } from "@/src/draw/glass/brush"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { box } from "@/src/draw/glass/shapes"
import { createSpring } from "@/src/draw/spring"
import { findLooks } from "@/src/draw/finds/index"
import type { FindName } from "@/src/sim/finds"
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

/** Low enough to see what is in it. */
const FRONT = 40

const chest: Glass = [
  {
    points: box(-68, -FRONT, 136, FRONT),
    colors: LEATHER,
    isSharp: true,
    light: 1,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + 200) / 45),
    painted: {
      ...HIDE,
      strokes: [line([-60, -8, 60, -8], 2.6, { strength: 0.6 })],
    },
  },
  strap(-50, -FRONT, FRONT),
  strap(35, -FRONT, FRONT),
  {
    points: [-11, -43, 11, -43, 11, -25, 0, -18, -11, -25],
    colors: ["#ffd45a"],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: {
      ...BRASS,
      strokes: [line([0, -37, 0, -29], 4.5, { paint: "#43204e" })],
    },
  },
]
/** Its hinge is at 0, 0, at the left end of the trunk. */
const lid: Glass = [
  {
    points: [0, 0, 0, -18, 10, -32, 126, -32, 136, -18, 136, 0],
    colors: LEATHER,
    isSharp: true,
    light: 1.05,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + 200) / 45),
    painted: HIDE,
  },
  strap(18, -32, 32),
  strap(103, -32, 32),
]

const LEANS = 1.85
/** What was chosen floats out of it for so many steps, so high. */
const RISE_STEPS = 80
const RISES = 128

/** The trunk stands by the hero until it has gone, and claps shut once it is empty. */
export const createPackedTrunk = (): TrickView => {
  const top = createPart(lid).view
  top.position.set(-68, -FRONT)
  const behind = new Container({ children: [top, createPart(chest).view] })
  const open = createSpring(1, { stiffness: 0.2, damping: 0.62 })
  const before = new Container()
  let last = -1
  let wasFull = false
  let stood: object | null = null
  /** The step in which something came out of it. */
  let outAt = -RISE_STEPS
  const letOut = (names: readonly FindName[], step: number) => {
    for (const old of before.removeChildren()) old.destroy({ children: true })
    names.forEach((name, i) => {
      const one = createPart(findLooks[name].emblem).view
      one.x = (i - (names.length - 1) / 2) * 76
      before.addChild(one)
    })
    outAt = step
  }
  return {
    behind,
    before,
    draw({ run, alpha }, level) {
      const up = (run.step + alpha - outAt) / RISE_STEPS
      const { place } = trunkOf(run)
      behind.visible = place?.room === run.at
      before.visible = behind.visible && up >= 0 && up < 1
      if (!place || !behind.visible) {
        wasFull = false
        return
      }
      if (stood !== place) {
        stood = place
        // Its lid opens away from the hero.
        behind.scale.x = place.x > run.hero.x ? -1 : 1
      }
      const isFull = run.finds.bundles.some(
        ({ x, room }) => room === place.room && x === place.x,
      )
      if (run.step !== last) {
        last = run.step
        if (wasFull && !isFull) {
          letOut(run.finds.has.slice(-level), run.step)
        }
        wasFull = isFull
        // It claps shut once they are out.
        open.step(isFull || (up >= 0 && up < 0.4) ? 1 : 0)
      }
      const eased = 1 - (1 - Math.min(1, Math.max(0, up))) ** 3
      before.position.set(place.x, place.y - 30 - RISES * eased)
      before.scale.set(0.2 + 0.42 * eased)
      before.alpha = Math.min(1, (1 - up) * 5)
      behind.position.set(place.x, place.y)
      // Open, it leans back over the end of the trunk.
      top.rotation = -LEANS * open.now()
    },
  }
}
