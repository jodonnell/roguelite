import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { disc } from "./foes/pieces"
import { bricks, strips } from "./glass/cuts"
import { castleLight } from "./glass/nightfall"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { INK } from "./look"
import { STAGE_WIDTH } from "./stage"

type LaundryView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: () => void
}>

/** While there are foes, only they are bright. */
const FIGHT_LIGHT = 0.36
const LIGHT_SPEED = 0.02

const peg = (x: number) =>
  disc(x, 0, 5, 9, "#ffc94a", { light: 1.2, outer: 3.5 })

/** All of it hangs from its 0, 0. */
const sheet: Glass = [
  {
    points: [
      -52, 2, 52, 2, 56, 96, 34, 106, 10, 97, -14, 107, -36, 98, -56, 104,
    ],
    colors: ["#ffd6e8", "#d8ccff", "#fff0d0"],
    cut: strips(0, 27),
    outer: 5,
  },
  peg(-46),
  peg(46),
]
const nightshirt: Glass = [
  {
    points: [
      -20, 2, 20, 2, 52, 22, 40, 44, 26, 36, 38, 118, 14, 126, -12, 119, -38,
      124, -26, 36, -40, 44, -52, 22,
    ],
    colors: ["#8fd8ff", "#a8b8ff"],
    cut: strips(0.12, 24),
    outer: 5,
  },
  disc(0, 34, 4, 4, "#ffc94a", { light: 1.3, outer: 2 }),
  disc(0, 56, 4, 4, "#ffc94a", { light: 1.3, outer: 2 }),
  peg(-16),
  peg(16),
]
/** Nobody knows whose that one is. */
const stocking: Glass = [
  {
    points: [
      -13, 2, 13, 2, 11, 60, 13, 128, 34, 140, 36, 154, 22, 162, -8, 158, -16,
      140, -11, 60,
    ],
    colors: ["#3fd0b8", "#fff0d0"],
    cut: strips(Math.PI / 2, 19),
    outer: 5,
  },
  peg(0),
]
const pillowcase: Glass = [
  {
    points: [-34, 2, 34, 2, 36, 68, 0, 74, -36, 68],
    colors: ["#ffb868", "#ffd890", "#ff9ccc"],
    cut: bricks(30, 24, 0.1),
    outer: 5,
  },
  peg(-29),
  peg(29),
]

const SAG = 30
/** Two lines, high up where nobody stands. */
const LINES = [
  {
    from: { x: 66, y: 196 },
    to: { x: 476, y: 182 },
    hung: [
      { glass: stocking, at: 0.12 },
      { glass: sheet, at: 0.38 },
      { glass: pillowcase, at: 0.7 },
    ],
  },
  {
    from: { x: STAGE_WIDTH - 476, y: 176 },
    to: { x: STAGE_WIDTH - 66, y: 204 },
    hung: [
      { glass: pillowcase, at: 0.16 },
      { glass: nightshirt, at: 0.5 },
      { glass: stocking, at: 0.85 },
    ],
  },
]
/** So near something that flies past blows it about. */
const NEAR = 330

/**
 * The washing that hangs in the drying loft. It dances in the wind of whoever flies
 * past, and nobody can touch it.
 */
export const createLaundryView = (): LaundryView => {
  preloadGlass([sheet, nightshirt, stocking, pillowcase])
  const view = new Container()
  view.visible = false
  let light = FIGHT_LIGHT
  let time = 0

  const hung = LINES.flatMap(({ from, to, hung: all }) => {
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + SAG * 2 }
    const bend = (g: Graphics) =>
      g.moveTo(from.x, from.y).quadraticCurveTo(middle.x, middle.y, to.x, to.y)
    view.addChild(
      bend(bend(new Graphics()).stroke({ color: INK, width: 9 })).stroke({
        color: "#c99a55",
        width: 4,
      }),
    )
    return all.map(({ glass, at }) => {
      const { view: piece } = createPart(glass)
      const place = (a: number, b: number, c: number) =>
        a * (1 - at) ** 2 + 2 * b * at * (1 - at) + c * at ** 2
      piece.position.set(
        place(from.x, middle.x, to.x),
        place(from.y, middle.y, to.y) + 3,
      )
      view.addChild(piece)
      return { piece, turn: 0, speed: 0 }
    })
  })

  return {
    view,
    step(run) {
      const { foes } = run.rooms[run.at]
      view.visible = run.castle.rooms[run.at].template === "dryingLoft"
      if (!view.visible || run.freeze > 0) return
      time += 1
      const wanted = (foes.length > 0 ? FIGHT_LIGHT : 1) * castleLight(run)
      if (run.events.some(({ type }) => type === "room")) light = wanted
      light += (wanted - light) * LIGHT_SPEED
      hung.forEach((one, i) => {
        const { x, y } = one.piece
        let blow = Math.sin(time / 47 + i * 1.9) * 0.0011
        for (const foe of foes) {
          const far = Math.hypot(foe.x - x, foe.y - foe.height / 2 - y - 60)
          blow -= Math.max(0, 1 - far / NEAR) * foe.vx * 0.0011
        }
        one.speed = (one.speed + blow - one.turn * 0.012) * 0.965
        one.turn = Math.max(-0.8, Math.min(0.8, one.turn + one.speed))
      })
    },
    draw() {
      if (!view.visible) return
      view.tint = Math.round(255 * light) * 0x10101
      for (const { piece, turn } of hung) piece.rotation = turn
    },
  }
}
