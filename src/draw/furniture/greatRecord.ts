import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { createEchoes } from "../echoes"
import { createWords } from "../inkWords"
import type { FurnitureLook } from "./figure"
import { createPages } from "./recordPages"

/**
 * All that is heard of the great record: the echoes of whoever fights before it, and
 * where their blows are going to be. The book itself is the window of the hall.
 */
export const greatRecord: FurnitureLook = {
  glasses: [],
  create(piece, run) {
    const pages = createPages(run)
    const echoes = createEchoes()
    const words = createWords()
    const front = new Container({ children: [echoes.view, words.view] })
    return {
      view: pages.view,
      front,
      step(now: Run) {
        echoes.step(now, piece.book)
        words.step(now, piece.book)
      },
      draw(now, alpha) {
        pages.draw(now, alpha)
        echoes.draw(now, piece.book, alpha)
        words.draw(now, piece.book, alpha)
      },
    }
  },
}
