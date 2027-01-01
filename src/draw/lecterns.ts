import { atHand } from "@/src/sim/atHand"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Lectern } from "@/src/sim/lecterns"
import { spells } from "@/src/sim/spells"
import type { Room, Run } from "@/src/sim/state"
import { createCalm } from "./calm"
import { createHalo } from "./glass/halo"
import { line } from "./glass/brush"
import type { Glass, Shape } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { limb } from "./glass/shapes"
import { spellLooks } from "./spells"
import { createLinger, turns } from "./turns"
import { textIn, words } from "./words"

type LecternsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** From so near, it says what the spell on it does. */
const READ_WITHIN = 200
const COMES_BY = 0.2
const WORDS_FROM_EDGE = 300
/** How high the spell floats over it, and its words over that. */
const FLOATS_AT = 152
const WORDS_OVER = 84
const GILT = { deep: "#7a3040", high: "#fff0a0", round: 6 }
const WOOD = { deep: "#28104c", high: "#d0a0f0", round: 8 }

const foot = (points: number[]): Shape => ({
  points: limb(points, [5, 5, 6]),
  colors: ["#dca038"],
  light: 1.1,
  outer: 4,
  painted: GILT,
})

/** One half of the open book. */
const leaf = (side: 1 | -1): Shape => ({
  points: [0, -90, 14, -99, 46, -99, 52, -84, 18, -84, 0, -79].map((at, i) =>
    i % 2 ? at : at * side,
  ),
  colors: ["#f0dfb8"],
  light: 1.25,
  outer: 4,
  painted: {
    deep: "#8a5a98",
    high: "#fffdec",
    round: 7,
    strokes: [
      line([side * 14, -92, side * 28, -95, side * 41, -95], 2, {
        strength: 0.6,
      }),
      line([side * 16, -88, side * 28, -90, side * 38, -90], 2, {
        strength: 0.6,
      }),
    ],
  },
})

/** A crooked stand with one foot too many, and an open book on it. */
const stand: Glass = [
  foot([-4, -14, -26, -6, -36, 0]),
  foot([4, -14, 26, -6, 38, 0]),
  foot([0, -14, 5, -6, 4, 0]),
  {
    points: limb([0, -10, -5, -30, 5, -50, 0, -72], [8, 7, 7, 10]),
    colors: ["#6a42a4"],
    light: 1.05,
    outer: 4.5,
    painted: {
      ...WOOD,
      // It has been turned on a lathe, by someone who sneezed.
      strokes: [
        line([-14, -33, -4, -29, 6, -32], 3),
        line([-8, -50, 5, -46, 16, -50], 3),
      ],
    },
  },
  {
    points: [-44, -86, 44, -86, 36, -70, -36, -70],
    colors: ["#7a50b8"],
    isSharp: true,
    light: 1.1,
    outer: 4.5,
    painted: WOOD,
  },
  leaf(-1),
  leaf(1),
]

/** In a room that is this wide. */
const createLectern = (lectern: Lectern, wide: number) => {
  const { held, x, y } = lectern
  const thing = new Container({ x, y })
  const view = new Container({ children: [thing] })
  const picture = createPart(stand).view
  if (!held) {
    // What was on it is gone, and so is the light.
    picture.tint = 0x9a94b0
    thing.addChild(picture)
    return { view, held, lectern, light: null, emblem: null, text: null }
  }
  const { emblem: glass, colors } = spellLooks[held.name]
  const { name, blurb } = spells[held.name]
  const light = new Graphics()
  // It comes out of the book, and gets wider.
  for (const part of [1, 0.7, 0.42]) {
    light
      .poly([
        -34 * part,
        -92,
        34 * part,
        -92,
        74 * part,
        -214,
        -74 * part,
        -214,
      ])
      .fill({ color: colors[0], alpha: 0.2 })
  }
  const halo = createHalo(glass)
  halo.tint = colors[0]
  const emblem = new Container({ children: [halo, createPart(glass).view] })
  thing.addChild(light, picture, emblem)

  const title = words(name, 0, 0, { size: 34, color: "#fff3cf", hasEdge: true })
  const line = words(blurb, 0, 22, {
    size: 25,
    color: "#ffffff",
    wrap: 560,
    hasEdge: true,
  })
  line.anchor.set(0.5, 0)
  const hints = createHints(0, line.y + line.height + 26, 25)
  const key = hints.view
  const text = new Container({ children: [title, line, key] })
  text.position.set(
    Math.max(WORDS_FROM_EDGE, Math.min(wide - WORDS_FROM_EDGE, x)),
    Math.max(40, y - FLOATS_AT - WORDS_OVER - key.y),
  )
  text.alpha = 0
  view.addChild(text)
  return {
    view,
    held,
    lectern,
    light,
    emblem,
    text: { all: text, key, hints },
  }
}
type Shown = ReturnType<typeof createLectern>

/** The spells that wait in a room to be read. Without hands to take them, nothing is told. */
export const createLecternsView = (hands: Hands | null): LecternsView => {
  preloadGlass([stand])
  const view = new Container()
  const calmOf = createCalm()
  const lingers = createLinger()
  let shown: Shown[] = []

  const show = ({ lecterns, grid }: Room) => {
    for (const one of shown) one.view.destroy({ children: true })
    const wide = grid[0].length * CELL
    shown = lecterns.map((one) => createLectern(one, wide))
    for (const one of shown) view.addChild(one.view)
  }

  return {
    view,
    draw(run, alpha) {
      const { hero, step } = run
      const { lecterns } = run.rooms[run.at]
      const isShown =
        lecterns.length === shown.length &&
        lecterns.every(
          (one, i) => one === shown[i].lectern && one.held === shown[i].held,
        )
      if (!isShown) show(run.rooms[run.at])
      const near = atHand(run).lectern
      const time = step + alpha
      const calm = calmOf(run, alpha)
      const first = shown.find(
        ({ lectern: { x, y }, text }) =>
          text && Math.hypot(hero.x - x, hero.y - y) < READ_WITHIN,
      )
      const mayRead = lingers(first?.lectern, step) && calm > 0
      for (const one of shown) {
        const { lectern, light, emblem, text } = one
        if (!light || !emblem) continue
        light.alpha = 0.8 + Math.sin(time * 0.07) * 0.2
        emblem.position.set(0, -FLOATS_AT + Math.sin(time * 0.05) * 6)
        emblem.rotation = Math.sin(time * 0.037) * 0.09
        if (!hands || !text) continue
        const isRead =
          one === first &&
          mayRead &&
          turns.ask("lectern", "find", textIn(text.all))
        text.hints.draw([["take", "Take it"]], hands.device())
        text.key.alpha = near === lectern ? 1 : 0.55
        text.all.alpha += ((isRead ? calm : 0) - text.all.alpha) * COMES_BY
      }
    },
  }
}
