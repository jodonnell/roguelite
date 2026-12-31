import { Container } from "pixi.js"
import { floorUnder } from "@/src/sim/foes/stenotaphMind"
import { clerkIn } from "@/src/sim/furniture/greatRecord"
import { foldOf } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { createEchoes } from "../echoes"
import { daisy } from "../foes/stenotaph"
import { createIdeas } from "../inkIdeas"
import { createWords } from "../inkWords"
import type { FurnitureLook } from "./figure"
import { createOldLords } from "../oldLords"
import { createCastleEyes, eyesOfCastle } from "./castleEyes"
import { createLastPage } from "./lastPage"
import { createPages } from "./recordPages"

/** Where the lamp of the window is in the hall. */
const LAMP = 342
const floorIn = ({ rooms, at }: Run) => {
  const { grid } = rooms[at]
  return floorUnder(grid, foldOf({ rooms, at } as Run), 500)
}

/**
 * All that is heard of the great record: the echoes of whoever fights before it, and
 * where their blows are going to be. The book itself is the window of the hall.
 */
export const greatRecord: FurnitureLook = {
  glasses: [daisy, ...eyesOfCastle],
  create(piece, run) {
    const fold = foldOf(run)
    const pages = createPages(run)
    const lastPage = createLastPage()
    const echoes = createEchoes()
    const words = createWords()
    const lords = createOldLords()
    const ideas = createIdeas(fold, words)
    const eyes = createCastleEyes(foldOf(run))
    let quiet = 0
    /** How bright the lamp over the book is. It flares up as he looks up. */
    let lamp = 0.35
    let lastSeen: { x: number; y: number } | null = null
    return {
      view: new Container({
        children: [eyes.view, pages.view, lastPage.view, ideas.far, echoes.far],
      }),
      between: echoes.view,
      front: new Container({
        children: [lords.view, words.view, ideas.view],
      }),
      step(now: Run) {
        lamp += (0.35 - lamp) * 0.03
        for (const event of now.events) {
          if (event.type === "antic" && event.what === "looks up") lamp = 1.5
          if (event.type === "crack") lamp = 1.2
        }
        // Nothing here goes on while a blow is felt, so it can't wait to be told.
        const him = clerkIn(now)
        if (him) lastSeen = { x: him.x, y: floorIn(now) }
        else if (lastSeen) {
          lastPage.begin(now, lastSeen.x, lastSeen.y)
          lastSeen = null
        }
        quiet = him ? 0 : quiet + 1
        lords.step(now, him)
        lastPage.step()
        echoes.step(now, piece.book)
        ideas.step(now, him)
        words.step(now, piece.book)
      },
      draw(now, alpha) {
        pages.draw(now, alpha)
        lastPage.draw(alpha)
        eyes.draw(now, quiet)
        lords.draw(now, clerkIn(now), alpha)
        echoes.draw(now, piece.book, alpha)
        words.draw(now, piece.book, alpha)
        ideas.draw(now, clerkIn(now), alpha)
      },
      lights: () => [
        { x: fold, y: LAMP, reach: 760, color: [1, 0.8, 0.46], strength: lamp },
      ],
    }
  },
}
