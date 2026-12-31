import { Container } from "pixi.js"
import {
  BOOK_LONG,
  BOOK_THICK,
  footOf,
  layerOf,
  tippedOf,
} from "@/src/sim/furniture/readingPile"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

/**
 * A book that lies on its side, its spine down along the x axis. It stands with its
 * foot at 0, 0 when it is turned back by a quarter.
 */
const book = (
  cloth: readonly string[],
  mark: string,
  sign: readonly number[],
): Glass => [
  {
    points: box(8, 9, BOOK_LONG - 16, BOOK_THICK - 18),
    colors: ["#e8dcb8", "#d8caa4", "#f0e6c6"],
    isSharp: true,
    light: 0.72,
    outer: 4,
    cut: (_, y) => Math.floor(y / 9),
  },
  {
    points: box(2, BOOK_THICK - 14, BOOK_LONG - 4, 13),
    colors: cloth,
    isSharp: true,
    light: 0.72,
    outer: 5,
    cut: (x) => Math.floor(x / 70),
  },
  {
    points: box(BOOK_LONG - 32, 2, 30, BOOK_THICK - 3),
    colors: cloth,
    isSharp: true,
    light: 0.76,
    outer: 5,
  },
  ...[0.12, 0.72].map((at) => ({
    points: box(BOOK_LONG * at, 13, 26, BOOK_THICK - 27),
    colors: [mark],
    isSharp: true,
    light: 0.85,
    outer: 3.4,
  })),
  {
    points: sign.map((value, i) => value + (i % 2 ? 30 : BOOK_LONG * 0.46)),
    colors: [mark],
    isSharp: true,
    light: 0.95,
    outer: 3.4,
  },
  lip(0, BOOK_LONG),
]
const glasses = [
  book(["#3f6fa8", "#4a7cb4"], "#ffd45a", [0, -12, 14, 0, 0, 12, -14, 0]),
  book(["#4f8a5a", "#5a9866"], "#f0d8a0", [-14, 10, 0, -13, 14, 10]),
  book(["#7a4a94", "#8656a2"], "#8ae0d0", [-15, -8, 15, -8, 9, 9, -9, 9]),
  book(["#a8623a", "#b46e44"], "#ffe6b0", [-6, -13, 6, -13, 6, 13, -6, 13]),
  book(["#2f8a90", "#3a969c"], "#ffb0a0", [-16, 0, 0, -12, 16, 0, 0, 5]),
]

export const readingPile: FurnitureLook = {
  glasses,
  create(piece) {
    const view = new Container()
    // The first is the last to be seen, as it lies on top.
    const books = glasses.map((glass) => createPart(glass).view)
    view.addChild(...books.toReversed())
    return {
      view,
      draw(run, alpha) {
        const late = run.freeze > 0 ? 0 : alpha
        books.forEach((one, i) => {
          const tipped = tippedOf(piece, i, late)
          const isWobbling = piece.state === "fall" && tipped === 0
          const wobble = isWobbling
            ? Math.sin(piece.steps * 0.55 + i) * 0.02 * Math.max(0, 2 - i)
            : 0
          const layer = layerOf(i)
          // It turns about its foot, and settles on those that lie under it.
          one.position.set(
            footOf(piece, i) - BOOK_THICK * (1 - tipped),
            piece.y - (layer + 1) * BOOK_THICK * tipped,
          )
          one.rotation = -(Math.PI / 2) * (1 - tipped) + wobble
        })
      },
    }
  },
}
