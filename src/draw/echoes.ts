import {
  type ColorMatrix,
  ColorMatrixFilter,
  Container,
  Graphics,
} from "pixi.js"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { type Book, heardIn, type Line } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { clamp01 } from "./between"
import { createFoeFigure } from "./foes/figure"
import { stenotaph } from "./foes/stenotaph"
import { glassOf } from "./hero"
import { createFigure } from "./heroes/figure"
import type { HeroFigure } from "./look"

/** They are nothing but ink: what has any other color is the hero, or him. */
const createInk = () => {
  const row = (part: number, add: number) => [
    0.35 * part,
    0.45 * part,
    0.2 * part,
    0,
    add,
  ]
  const ink = new ColorMatrixFilter()
  ink.matrix = [
    ...row(0.42, 0.03),
    ...row(0.62, 0.05),
    ...row(1.2, 0.24),
    0,
    0,
    0,
    1,
    0,
  ] as unknown as ColorMatrix
  return ink
}
const GLOW = "#6f86ff"
const SEEN = 0.8
/** Who stands in its own echo has to see itself, and not that. */
const FAINT = 0.2
const APART = 110
/** It comes out of the page, and is gone again, in so many steps. */
const FADES = 16
/** It gets up so long before it does anything, and stands there. */
const GETS_UP = 45

/** Whom one sees of the hero's own echo: it is there before it begins. */
const shownIn = (book: Book): Line | null => {
  const isOf = (line: Line | null) => line?.isTold && !line.his
  if (isOf(book.read)) return book.read
  for (let at = 1; at <= GETS_UP; at += 1) {
    const line = heardIn(book, at)
    if (isOf(line)) return line
  }
  return null
}

type Echoes = Readonly<{
  view: Container
  /** His own is behind him, and behind the hero. */
  far: Container
  step: (run: Run, book: Book | undefined) => void
  draw: (run: Run, book: Book | undefined, alpha: number) => void
}>

/** The echo of the hero, and later that of the Stenotaph, as they do it all once more. */
export const createEchoes = (): Echoes => {
  const heroes = new Container({ filters: [createInk()] })
  const his = new Container({ filters: [createInk()] })
  /** Ink that shines, so that it isn't lost before a dark wall. */
  const glow = new Graphics()
  for (const [reach, alpha] of [
    [1, 0.1],
    [0.78, 0.14],
    [0.56, 0.18],
  ]) {
    glow.ellipse(0, -62, 74 * reach, 98 * reach).fill({ color: GLOW, alpha })
  }
  const view = new Container({ children: [glow, heroes] })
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
  const heardBy = (run: Run, book: Book): Run | null => {
    const line = shownIn(book)
    return line && { ...run, hero: line.hero, events: [], ending: null }
  }
  /** He has to be the same one for his figure from one step to the next. */
  const hisOwn = (book: Book | undefined): Foe | undefined =>
    book?.read?.his?.foe

  return {
    view,
    far: his,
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
        glow.position.set(x, y)
      } else heroes.alpha = shown * SEEN
      glow.visible = heroes.visible
      glow.alpha = heroes.alpha
      const foe = hisOwn(book)
      if (foe && ghost) ghost.draw(foe, alpha)
      const him = foeWith(run, foe?.id)
      const isApart = !foe || !him || Math.abs(him.x - foe.x) > him.width / 2
      his.alpha = ghostly * (isApart ? 0.85 : 0.5)
    },
  }
}
