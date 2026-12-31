import { Container, type PointData } from "pixi.js"
import type { FindName } from "@/src/sim/finds"
import { findLooks } from "../finds/index"
import { createPart } from "../glass/part"

/** A small picture of the find that did something. */
type Pop = { picture: Container; age: number; steps: number }
const POP_SIZE = 0.42
const POP_OVER = 78
const POP_RISES = 34

/** The pictures of finds that have just done something. */
export const createPops = () => {
  const view = new Container()
  let pops: Pop[] = []

  return {
    view,
    add({ x, y }: PointData, name: FindName) {
      const { emblem, pops: steps } = findLooks[name]
      if (!steps) return
      const picture = createPart(emblem).view
      // Over whoever it happens to, so that nobody is hidden by it.
      picture.position.set(x, y - POP_OVER)
      picture.scale.set(0)
      view.addChild(picture)
      pops.push({ picture, age: 0, steps })
    },
    step() {
      for (const one of pops) {
        one.age += 1
        const part = one.age / one.steps
        // It springs up, hangs there, and shrinks away.
        const grown = Math.min(1, one.age / 7)
        const over = 1 + 0.5 * Math.sin(grown * Math.PI)
        const left = Math.min(1, (one.steps - one.age) / 8)
        one.picture.scale.set(POP_SIZE * grown * over * left)
        one.picture.y -= (POP_RISES / one.steps) * 2 * (1 - part)
        one.picture.rotation = Math.sin(one.age * 0.5) * 0.14 * (1 - part)
        if (one.age >= one.steps) one.picture.destroy()
      }
      pops = pops.filter(({ age, steps }) => age < steps)
    },
    clear() {
      for (const { picture } of pops) picture.destroy()
      pops = []
    },
  }
}
