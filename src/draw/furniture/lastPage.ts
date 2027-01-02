import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { foldOf } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { clamp01, mix, smooth } from "../between"
import { createFoeFigure } from "../foes/figure"
import { stenotaph } from "../foes/stenotaph"
import { daisy } from "../foes/stenotaphGlass"
import { createPart } from "../glass/part"
import { drawHero } from "../hero"
import { STAGE_WIDTH } from "../stage"
import { words } from "../words"
import { drawPages } from "./recordPages"

/** What is written about him, a page each. */
const PAGES = ["Here stands\nthe Stenotaph.", "He listened."]
const INK = "#2f3a9c"
/**
 * When the pages are blank, and how long each letter takes. All of it has to be seen
 * before the camera leaves the hall.
 */
const BLANK = 12
const LETTER = 1.2
const PAUSE = 5
/** When those come who are in the book, and how long after each other. */
const COMES = 16
const APART = 4
const VISITORS = Object.keys(heroes) as HeroName[]
/** So far apart they stand, and so far from him. */
const PLACE = 92
const ROOM = 158
const WALL = 110

type Visitor = Readonly<{
  view: Container
  flower: Container
  x: number
  y: number
  from: number
}>

/** The nearest places to him on the floor where somebody can stand. */
const placesBy = (x: number): number[] => {
  const found: number[] = []
  for (let i = 0; found.length < VISITORS.length; i += 1) {
    for (const side of [-1, 1]) {
      const at = x + side * (ROOM + i * PLACE)
      if (at > WALL && at < STAGE_WIDTH - WALL) found.push(at)
    }
  }
  return found.slice(0, VISITORS.length)
}

/**
 * The end of the Stenotaph. For once somebody writes something about him: it goes over
 * both pages of the book, and all who are in it come to stand by him for a while.
 */
export const createLastPage = () => {
  const view = new Container()
  let scene: {
    foe: Foe
    figure: ReturnType<typeof createFoeFigure>
    paper: Graphics
    lines: ReturnType<typeof words>[]
    visitors: Visitor[]
    fold: number
  } | null = null
  let age = 0

  const begin = (run: Run, x: number, y: number) => {
    age = 0
    const fold = foldOf(run)
    const foe = createFoe("stenotaph", 0, x, y)
    foe.attack = "home"
    foe.cracks = 2
    const figure = createFoeFigure(stenotaph, 1)
    const paper = new Graphics()
    const lines = PAGES.map((_, i) =>
      words("", fold + (i === 0 ? -1 : 1) * 172, 560, {
        size: 50,
        color: INK,
        isFixed: true,
      }),
    )
    const visitors = placesBy(x).map((at, i): Visitor => {
      const guest = drawHero(VISITORS[i])
      guest.tint = 0xb4c4ff
      // They all look at him.
      if (at > x) guest.scale.x *= -1
      const flower = createPart(daisy).view
      flower.position.set(mix(x, at, 0.5) + (i % 3) * 9, y + 2)
      flower.scale.set(0.9)
      const from = COMES + i * APART
      return { view: guest, flower, x: at, y, from }
    })
    view.addChild(
      paper,
      ...lines,
      ...visitors.map((one) => one.view),
      figure.view,
      ...visitors.map((one) => one.flower),
    )
    scene = { foe, figure, paper, lines, visitors, fold }
  }

  return {
    view,
    begin,
    step() {
      if (!scene) return
      age += 1
      const { foe, figure } = scene
      Object.assign(foe, { wasX: foe.x, wasY: foe.y, moodSteps: age })
      figure.step(foe, false)
    },
    draw(alpha: number) {
      if (!scene) return
      const { foe, figure, paper, lines, visitors, fold } = scene
      const now = age + alpha
      figure.draw(foe, alpha)
      paper.clear()
      drawPages(paper, fold, clamp01(now / BLANK))
      let from = BLANK
      lines.forEach((line, i) => {
        const text = PAGES[i]
        const count = Math.max(0, Math.floor((now - from) / LETTER))
        line.text = text.slice(0, count)
        from += text.length * LETTER + PAUSE
      })
      for (const one of visitors) {
        const part = smooth((now - one.from) / 16)
        one.view.alpha = part * 0.92
        one.view.position.set(one.x, one.y + (1 - part) * -26)
        const flowers = clamp01((now - one.from - 14) / 10)
        one.flower.visible = flowers > 0
        one.flower.scale.set(0.9 * smooth(flowers))
      }
    },
  }
}
