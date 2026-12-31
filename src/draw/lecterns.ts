import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { type Lectern, lecternNear } from "@/src/sim/lecterns"
import { spells } from "@/src/sim/spells"
import type { Room, Run } from "@/src/sim/state"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { limb } from "./glass/shapes"
import { spellLooks } from "./spells"
import { words } from "./words"

type LecternsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** From so near, it says what the spell on it does. */
const READ_WITHIN = 330
const WORDS_FROM_EDGE = 300
/** How high the spell floats over it, and its words over that. */
const FLOATS_AT = 152
const WORDS_OVER = 84
const WOOD = ["#8a5ac4", "#7448ac", "#9c70d8"]
const PAGES = ["#fff6df", "#ffe9bb"]
const GOLD = ["#ffcf4a", "#ffe08a"]

/** A crooked stand with one foot too many, and an open book on it. */
const stand: Glass = [
  {
    points: limb([-4, -14, -26, -6, -36, 0], [5, 5, 6]),
    colors: GOLD,
    light: 1.15,
    outer: 4,
  },
  {
    points: limb([4, -14, 26, -6, 38, 0], [5, 5, 6]),
    colors: GOLD,
    light: 1.15,
    outer: 4,
  },
  {
    points: limb([0, -14, 5, -6, 4, 0], [5, 5, 6]),
    colors: GOLD,
    light: 1.15,
    outer: 4,
  },
  {
    points: limb([0, -10, -5, -30, 5, -50, 0, -72], [8, 7, 7, 10]),
    colors: WOOD,
    light: 1.05,
    outer: 4.5,
    cut: (_, y) => Math.floor((y + 100) / 21),
  },
  {
    points: [-44, -86, 44, -86, 36, -70, -36, -70],
    colors: WOOD,
    isSharp: true,
    light: 1.1,
    outer: 4.5,
    cut: (x) => Math.floor((x + 100) / 29),
  },
  {
    points: [0, -90, -14, -99, -46, -99, -52, -84, -18, -84, 0, -79],
    colors: PAGES,
    light: 1.35,
    outer: 4,
    cut: (x) => (x < -26 ? 1 : 0),
  },
  {
    points: [0, -90, 14, -99, 46, -99, 52, -84, 18, -84, 0, -79],
    colors: PAGES,
    light: 1.35,
    outer: 4,
    cut: (x) => (x > 26 ? 1 : 0),
  },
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
  const key = words("Up: take it", 0, line.y + line.height + 18, {
    size: 25,
    color: "#ffd45a",
    hasEdge: true,
  })
  const text = new Container({ children: [title, line, key] })
  text.position.set(
    Math.max(WORDS_FROM_EDGE, Math.min(wide - WORDS_FROM_EDGE, x)),
    Math.max(40, y - FLOATS_AT - WORDS_OVER - key.y),
  )
  view.addChild(text)
  return { view, held, lectern, light, emblem, text: { all: text, line, key } }
}
type Shown = ReturnType<typeof createLectern>

/** The spells that wait in a room to be read. */
export const createLecternsView = (): LecternsView => {
  preloadGlass([stand])
  const view = new Container()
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
      const near = lecternNear(run)
      const time = step + alpha
      for (const { lectern, light, emblem, text } of shown) {
        if (!light || !emblem || !text) continue
        const isRead =
          Math.hypot(hero.x - lectern.x, hero.y - lectern.y) < READ_WITHIN
        light.alpha = 0.8 + Math.sin(time * 0.07) * 0.2
        emblem.position.set(0, -FLOATS_AT + Math.sin(time * 0.05) * 6)
        emblem.rotation = Math.sin(time * 0.037) * 0.09
        text.line.visible = text.key.visible = isRead
        text.key.alpha = near === lectern ? 1 : 0.55
        // From afar, its name is right over it.
        text.all.pivot.y = isRead ? 0 : -(text.key.y - 10)
        text.all.alpha = isRead ? 1 : 0.85
      }
    },
  }
}
