import { Container, Graphics, Rectangle } from "pixi.js"
import { createFindStage } from "@/src/draw/finds/stage"
import type { Stage } from "@/src/draw/stage"
import { findNames, findOf } from "@/src/sim/finds"
import { CELL } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { allGlass, paintAll, type Wanted } from "./glass"
import { createHands } from "./hands"
import { cutOut, type Paper, shoot } from "./paper"
import { emptyHall } from "./runs"

const FRAMES = 9
const SCALE = 0.35

/** What the cards show of each find, frame by frame, each by another hero. */
export const layScenes = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const names = Object.keys(heroes) as HeroName[]
  const show = createFindStage(createHands().comfort)
  let isPainted = false
  for (const [order, find] of findNames.entries()) {
    const hero = findOf(find).only ?? names[order % names.length]
    if (!isMine(order) || !isWanted(`${find} ${hero}`)) continue
    if (!isPainted) {
      await paintAll(
        stage,
        allGlass().map(({ glass }) => glass),
      )
    }
    isPainted = true
    show.show(find, emptyHall(hero))
    const { x, y } = show.middle
    const frame = new Rectangle(x - 6 * CELL, y - 7 * CELL, 12 * CELL, 8 * CELL)
    const apart = Math.floor((show.steps() - 30) / FRAMES)
    for (let i = 0; i < FRAMES; i += 1) {
      for (let step = 0; step < apart; step += 1) show.step()
      show.draw(1)
      const floor = new Graphics().rect(0, y, 3000, 20).fill("#c8a040")
      const what = new Container({ children: [floor, show.view] })
      const { width, height } = frame
      const shot = shoot(stage, what, frame, ["#2a3a7a"])
      const small = cutOut(shot, new Rectangle(0, 0, width, height), SCALE)
      paper.add(order * FRAMES + i, `${find} ${hero} ${(i + 1) * apart}`, small)
      what.removeChild(show.view)
      what.destroy({ children: true })
    }
  }
}
