import { Container, Graphics } from "pixi.js"
import { BONE_LONG, boneAt, BONES } from "@/src/sim/furniture/whaleTail"
import { mix } from "../between"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { INK } from "../look"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const BONE = ["#d8d0b8", "#c8c0a8", "#e4dcc4"]

/** One bone of a whale's back. It ends at 0, and its top is where one stands. */
const vertebra: Glass = [
  {
    points: [
      -BONE_LONG + 6,
      12,
      -8,
      12,
      -14,
      28,
      -4,
      46,
      -20,
      50,
      -30,
      34,
      -44,
      72,
      -54,
      34,
      -BONE_LONG + 14,
      50,
      -BONE_LONG + 2,
      44,
      -BONE_LONG + 12,
      28,
    ],
    colors: BONE,
    isSharp: true,
    light: 0.7,
    outer: 5,
    cut: (x) => (x < -BONE_LONG / 2 ? 0 : 1),
  },
  lip(-BONE_LONG, 0),
]
const fluke: Glass = [
  {
    points: [
      -14, 6, 36, -24, 104, -40, 154, -20, 108, 2, 80, 20, 112, 48, 148, 80, 92,
      82, 30, 48, -14, 34,
    ],
    colors: BONE,
    light: 0.72,
    outer: 5.5,
    cut: (x, y) => Math.floor(x / 34) + (y > 20 ? 9 : 0),
  },
]
/** How high up the rope is tied. */
const ROPE = 330

export const whaleTail: FurnitureLook = {
  glasses: [vertebra, fluke],
  create(piece) {
    const rope = new Graphics()
    const bones = Array.from({ length: BONES }, () => createPart(vertebra).view)
    const end = createPart(fluke).view
    const view = new Container({ children: [rope, end, ...bones] })
    const tied = boneAt(piece, BONES - 2, 0)
    return {
      view,
      draw(_, alpha) {
        const isCreaking = piece.state === "creaks"
        const turn =
          mix(piece.wasTurn, piece.turn, alpha) +
          (isCreaking ? Math.sin(piece.steps * 2) * 0.006 : 0)
        bones.forEach((one, bone) => {
          const at = boneAt(piece, bone, turn)
          one.position.set(at.x, at.y)
          one.rotation = at.turn
          // Each is a little smaller than the one before.
          one.scale.y = 1 - bone * 0.045
        })
        const last = boneAt(piece, BONES - 1, turn)
        end.position.set(last.x, last.y)
        end.rotation = last.turn
        const held = boneAt(piece, BONES - 2, turn)
        const isCut = piece.state !== ""
        // What is left of it hangs down from the beam.
        const down = isCut ? tied.y - ROPE * 0.62 : held.y + 10
        rope.clear()
        for (const [width, color] of [
          [12, INK],
          [5, "#c9963a"],
        ] as const) {
          rope
            .moveTo(tied.x, tied.y - ROPE)
            .lineTo(isCut ? tied.x : held.x, down)
            .stroke({ color, width, cap: "round" })
        }
      },
    }
  },
}
