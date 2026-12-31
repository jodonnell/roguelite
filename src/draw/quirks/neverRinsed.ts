import { Container, Graphics } from "pixi.js"
import type { Bubble } from "@/src/sim/quirks/neverRinsed"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import { line } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { createSquash } from "../squash"
import type { QuirkLook } from "./look"

const SIZE = 40
const SOAP = ["#a8f4ec", "#f0c8ff", "#fff2c0"]

const [THIN, WIDE] = [30, 41]
/** One pane of the skin, from one turn to another. */
const rim = (from: number, to: number, color: string): Shape => {
  const steps = 7
  const arc = (radius: number, isBack: boolean) =>
    Array.from({ length: steps }, (_, i) => {
      const part = (isBack ? steps - 1 - i : i) / (steps - 1)
      const turn = from + (to - from) * part
      return [Math.cos(turn) * radius, Math.sin(turn) * radius]
    }).flat()
  return {
    points: [...arc(WIDE, false), ...arc(THIN, true)],
    colors: [color],
    isSharp: true,
    outer: 3,
    light: 1.3,
    painted: { deep: "#8a7ae0", high: "#fffbe0", round: 5, depth: 0.5 },
  }
}
/** Only its skin is glass, in the colors of soap. The room is seen in its middle. */
const bubble: Glass = [
  rim(-0.4, 1.1, "#6ae8cc"),
  rim(1.1, 2.3, "#ff9ad8"),
  rim(2.3, 3.7, "#a08cff"),
  rim(3.7, 4.8, "#6ad0ff"),
  rim(4.8, 5.9, "#ffe27a"),
]
const shine: Glass = [
  {
    points: [6, -25, 17, -20, 24, -9, 17, -12, 8, -17],
    colors: ["#ffffff"],
    light: 1.5,
    outer: 0,
  },
  disc(-15, 17, 4, 3, "#ffffff", { light: 1.4, outer: 0 }),
]
/** What it has caught, and what is left of its bad temper. */
const caught: Glass = [
  {
    points: [-15, 3, -11, -10, 2, -15, 14, -7, 13, 8, 2, 15, -10, 12],
    colors: ["#6a4aa0"],
    outer: 3.5,
    painted: {
      deep: "#2c1c5a",
      high: "#b89af0",
      round: 9,
      strokes: [
        line([-8, -2, -3, 1], 3, { paint: "#ffd98a", strength: 1 }),
        line([3, 1, 8, -2], 3, { paint: "#ffd98a", strength: 1 }),
      ],
    },
  },
]

const createBubble = () => {
  const film = new Graphics()
    .circle(0, 0, THIN + 3)
    .fill({ color: "#b8f0ff", alpha: 0.16 })
  const inside = createPart(caught).view
  inside.visible = false
  inside.scale.set(1.3)
  const squash = createSquash()
  squash.hit(-0.5)
  return {
    view: new Container({
      children: [film, inside, createPart(bubble).view, createPart(shine).view],
    }),
    squash,
    inside,
    held: false,
  }
}

export const neverRinsed: QuirkLook = ({ burst, shout, ring: open }) => {
  preloadGlass([bubble, shine, caught])
  const before = new Container()
  const shown = new Map<number, ReturnType<typeof createBubble>>()
  let last: readonly Bubble[] = []
  let room = -1

  const pop = ({ x, y, radius, holds }: Bubble) => {
    open({ x, y }, radius * 1.3, SOAP, 12)
    burst(
      { x, y },
      { count: 4, colors: SOAP, speed: 3, size: 11, gravity: 0.12, life: 20 },
    )
    if (holds) shout("plip", { x, y: y - radius }, { size: 24 })
  }

  return {
    before,
    step({ odd, at, freeze }) {
      const bubbles = odd.bubbles ?? []
      if (at === room) {
        for (const one of last) if (!bubbles.includes(one)) pop(one)
      }
      room = at
      last = bubbles
      const ids = new Set(bubbles.map(({ id }) => id))
      for (const [id, { view }] of shown) {
        if (ids.has(id)) continue
        view.destroy({ children: true })
        shown.delete(id)
      }
      for (const { id, holds } of bubbles) {
        let one = shown.get(id)
        if (!one) {
          one = createBubble()
          before.addChild(one.view)
          shown.set(id, one)
        }
        if (holds && !one.held) {
          one.held = true
          one.squash.hit(0.45)
        }
        if (freeze === 0) one.squash.step()
      }
    },
    draw({ odd }, alpha, _, time) {
      for (const one of odd.bubbles ?? []) {
        const { id, radius, age, holds } = one
        const part = shown.get(id)
        if (!part) continue
        const { x, y } = placeOf(one, alpha)
        const wobble = Math.sin(time * 0.16 + id) * 0.04
        const tall = part.squash.scale() + wobble
        // It grows as it is blown.
        const size = (radius / SIZE) * Math.min(1, 0.35 + age * 0.08)
        part.view.position.set(x, y)
        part.view.scale.set((size * (holds ? 1.2 : 1)) / tall, size * tall)
        part.inside.visible = !!holds
        part.inside.rotation = time * 0.09
      }
    },
  }
}
