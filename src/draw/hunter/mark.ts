import { Container } from "pixi.js"
import { nearingOf } from "@/src/sim/hunter/nearing"
import type { Run } from "@/src/sim/state"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"

/** Its head, as small as a room of the map: two great ears, and two eyes. */
const headWith = (eyes: string): Glass => [
  {
    points: [
      -8, -4, -17, -19, -19, 0, -13, 9, 0, 16, 13, 9, 19, 0, 17, -19, 8, -4,
    ],
    colors: ["#b078e8", "#8a4ac8"],
    isSharp: true,
    light: 1.3,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  ...[-1, 1].map((way) => ({
    points: [2.5, 3, 10, -2, 9.5, 4, 5, 6].map((at, i) =>
      i % 2 ? at : at * way,
    ),
    colors: [eyes],
    isSharp: true,
    light: 1.8,
    outer: 1.6,
  })),
]

/** The mark of the hunter on the map. Its eyes are red as soon as it is after one. */
export const createHunterMark = () => {
  const calm = createPart(headWith("#ffd45a")).view
  const angry = createPart(headWith("#ff4a30")).view
  const view = new Container({ children: [calm, angry] })
  return {
    view,
    /** Which room it is to be drawn in, if anybody knows. */
    step(run: Run): number | null {
      const isNear = nearingOf(run) !== null
      const isHunting = run.hunter?.mood === "hunts"
      view.visible = isNear
      calm.visible = !isHunting
      angry.visible = isHunting
      view.scale.set(isHunting ? 1.1 + 0.14 * Math.sin(run.step / 7) : 0.95)
      return isNear ? (run.hunter?.room ?? null) : null
    },
  }
}
