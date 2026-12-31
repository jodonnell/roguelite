import { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Book } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { clamp01 } from "./between"
import { createFoeFigure } from "./foes/figure"
import { stenotaph } from "./foes/stenotaph"
import { glassOf } from "./hero"
import { createFigure } from "./heroes/figure"
import type { HeroFigure } from "./look"

/** They are all of ink. */
const INKED = 0x8fa4ff
const SEEN = 0.74
/** Who stands in its own echo has to see itself, and not that. */
const FAINT = 0.2
const APART = 110
/** It comes out of the page, and is gone again, in so many steps. */
const FADES = 16

type Echoes = Readonly<{
  view: Container
  step: (run: Run, book: Book | undefined) => void
  draw: (run: Run, book: Book | undefined, alpha: number) => void
}>

/** The echo of the hero, and later that of the Stenotaph, as they do it all once more. */
export const createEchoes = (): Echoes => {
  const view = new Container()
  const heroes = new Container({ tint: INKED })
  const his = new Container({ tint: INKED })
  view.addChild(his, heroes)
  let figure: HeroFigure | null = null
  let isOf: Pick<Run, "weapon"> & { worn: unknown } = {
    weapon: null,
    worn: null,
  }
  let ghost: ReturnType<typeof createFoeFigure> | null = null
  let shown = 0
  let ghostly = 0

  const figureOf = (run: Run) => {
    const { worn } = run.gear
    if (figure && isOf.weapon === run.weapon && isOf.worn === worn) {
      return figure
    }
    figure?.view.destroy({ children: true })
    figure = createFigure(glassOf(run))
    isOf = { weapon: run.weapon, worn }
    heroes.addChild(figure.view)
    return figure
  }
  const ghostOf = () => {
    if (ghost) return ghost
    ghost = createFoeFigure(stenotaph, 1)
    his.addChild(ghost.view)
    return ghost
  }
  /** The same run, but it is the echo that is the hero of it. */
  const heardBy = (run: Run, book: Book): Run | null =>
    book.read && { ...run, hero: book.read.hero, events: [], ending: null }
  /** He has to be the same one for his figure from one step to the next. */
  const hisOwn = (book: Book | undefined): Foe | undefined =>
    book?.read?.his?.foe

  return {
    view,
    step(run, book) {
      const heard = book && !run.ending ? heardBy(run, book) : null
      if (heard) figureOf(run).step(heard)
      const foe = hisOwn(book)
      if (foe && !run.ending) ghostOf().step(foe, false)
      shown = clamp01(shown + (heard ? 1 : -1) / FADES)
      ghostly = clamp01(ghostly + (foe && !run.ending ? 1 : -1) / FADES)
    },
    draw(run, book, alpha) {
      heroes.visible = shown > 0
      his.visible = ghostly > 0
      const heard = book && heardBy(run, book)
      if (heard && figure) {
        figure.draw(heard, alpha)
        const { x, y } = heard.hero
        const far = Math.hypot(x - run.hero.x, y - run.hero.y) / APART
        heroes.alpha = shown * (FAINT + (SEEN - FAINT) * clamp01(far - 0.2))
      } else heroes.alpha = shown * SEEN
      const foe = hisOwn(book)
      if (foe && ghost) ghost.draw(foe, alpha)
      his.alpha = ghostly * 0.6
    },
  }
}
