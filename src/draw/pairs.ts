import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { isHung, RIM_HANGING } from "@/src/sim/foes/hatboa"
import { chickHeight, PASSES } from "@/src/sim/pairs/doubles"
import { marksOf } from "@/src/sim/pairs/fitting"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Direction } from "@/src/sim/body"
import { placeOf } from "./between"
import { drawDust, drawScraps, drawShadow } from "./danger/tells"
import { NO_LEAD } from "./foes/pieces"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { INK } from "./look"

type PairsView = Readonly<{
  /** It lies behind the two. */
  view: Container
  draw: (run: Run, alpha: number) => void
}>

const DOWN = "#ffe9a0"
const GOLD = "#ffcf4a"

/** What burns on the pages of a book. */
const fire: Glass = [
  {
    points: [
      -34, 4, -40, -14, -28, -30, -24, -14, -12, -44, 0, -20, 8, -58, 20, -22,
      28, -36, 38, -8, 30, 6, 0, 10,
    ],
    colors: ["#ff9a2e", "#ffb93a"],
    light: 1.7,
    outer: NO_LEAD,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: [-18, 4, -18, -10, -8, -24, 2, -10, 8, -30, 18, -8, 16, 5, 0, 8],
    colors: ["#fff6c0"],
    light: 1.8,
    outer: NO_LEAD,
  },
]

type Place = Readonly<{ x: number; y: number }>

/** A strap of gilt leather between two places. */
const drawStrap = (g: Graphics, from: Place, to: Place) => {
  g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ color: INK, width: 13 })
  g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ color: GOLD, width: 6 })
}

/** The shadow of a pot, where it is going to come down. */
const drawTarget = (g: Graphics, at: Place, wide: number, isSure: boolean) =>
  drawShadow(
    g,
    { left: at.x - wide / 2, right: at.x + wide / 2, bottom: at.y },
    isSure ? 1 : 0.6,
  )

const DUSTY = 24
/** Dust that flies ahead of who is about to charge, as far as that. */
const drawAhead = (
  g: Graphics,
  from: Place,
  way: Direction,
  to: number,
  steps: number,
) => {
  const long = Math.abs(to - from.x) - 40
  if (long <= 0) return
  const part = Math.min(1, 0.3 + steps / DUSTY)
  for (const wait of [0, 9])
    drawDust(
      g,
      { x: from.x + way * 40, y: from.y, long },
      way,
      part,
      steps + wait,
    )
}

/** Stars that go round over a head. Those at the back are smaller. */
const drawStars = (g: Graphics, at: Place, wide: number, turn: number) => {
  for (let i = 0; i < 3; i += 1) {
    const way = turn + (i * Math.PI * 2) / 3
    const size = 13 + 3 * Math.sin(way)
    const [x, y] = [at.x + Math.cos(way) * wide, at.y + Math.sin(way) * 9]
    g.star(x, y, 5, size, size * 0.45, way)
      .fill(i ? GOLD : "#fff6c0")
      .stroke({ color: INK, width: 2.5, join: "round" })
  }
}

const TURNS_STEPS = 22
/** A box that a skylight carries turns over, from 1 on its feet to -1, lid down. */
export const hungOf = (foe: Foe) => {
  if (!isHung(foe)) return 1
  const isOver = foe.mood === "strike" || (foe.aimY > 0 && foe.moodSteps > 0)
  return isOver ? -1 : 1 - 2 * Math.min(1, foe.moodSteps / TURNS_STEPS)
}

/** What two foes have between them while they do something together. */
export const createPairsView = (): PairsView => {
  preloadGlass([fire])
  const lines = new Graphics()
  const flames = new Container({
    children: [createHalo(fire), createPart(fire).view],
  })
  flames.children[0].tint = "#ffa92e"
  flames.visible = false
  let time = 0

  const middleOf = (foe: Foe, alpha: number) => {
    const { x, y } = placeOf(foe, alpha)
    return { x, y, top: y - foe.height }
  }

  return {
    view: new Container({ children: [lines, flames] }),
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      lines.clear()
      time += 1
      for (const foe of foes.filter(({ dazedSteps }) => dazedSteps > 0)) {
        const { x, top } = middleOf(foe, alpha)
        drawStars(lines, { x, y: top - 14 }, foe.width * 0.42, time * 0.09)
      }
      flames.visible = false
      const lead = foes.find(({ bond }) => bond?.isLead)
      const mate = foes.find(({ id }) => id === lead?.bond?.mate)
      if (!lead?.bond || !mate) return
      const { pair, beat } = lead.bond
      const [a, b] = [middleOf(lead, alpha), middleOf(mate, alpha)]
      if (pair === "airMail" && beat > 0) {
        const floor = floorUnder(grid, b.x, b.y) ?? run.hero.y
        drawTarget(lines, { x: b.x, y: floor }, mate.width * 1.5, beat > 1)
        if (beat > 2) return
        for (const way of [-1, 1]) {
          const top = { x: a.x + way * 14, y: a.y - 20 }
          drawStrap(lines, top, { x: b.x + way * 26, y: b.top + 12 })
        }
      }
      if (pair === "hungHat" && beat > 0) {
        for (const way of [-1, 1]) {
          const top = { x: a.x + way * 40, y: a.y - 24 }
          drawStrap(lines, top, { x: b.x + way * 34, y: b.top + 14 })
        }
        const floor =
          floorUnder(grid, b.x, Math.max(b.y, run.hero.y - 10)) ?? run.hero.y
        if (beat > 1 && mate.aimY > 0) {
          const far = (floor - (b.y - RIM_HANGING)) / mate.aimY
          const x = b.x + mate.aimX * far
          drawTarget(lines, { x, y: floor }, mate.width * 1.2, beat > 2)
        }
      }
      if (pair === "doubles" && beat > 0) {
        const pass = Math.max(0, beat - 2)
        const [from, to] = pass % 2 === 0 ? [a, b] : [b, a]
        if (pass < PASSES) {
          const y = chickHeight(pass, lead.aimY)
          // Down flies there first, as high as the chick is going to.
          drawScraps(lines, { x: from.x, y }, to.x - from.x, time, DOWN)
        }
      }
      if (pair === "fitting" && beat > 0) {
        for (const [i, x] of marksOf(lead).entries()) {
          if (beat > i + 2) continue
          const isNext = beat > 1 ? i === beat - 2 : i === 0
          drawTarget(lines, { x, y: lead.y }, mate.width * 1.1, isNext)
        }
      }
      if (pair === "pincers" && beat < 2 && lead.mood === "windup") {
        const middle = (a.x + b.x) / 2
        drawAhead(lines, a, lead.facing, middle, lead.moodSteps)
        drawAhead(lines, b, mate.facing, middle, lead.moodSteps)
      }
      // Where she is going to sweep: through the light, or up to the flames.
      if (pair === "lightsOut" && beat > 0 && mate.mood === "windup") {
        drawAhead(lines, b, mate.facing, 2 * a.x - b.x, mate.moodSteps)
      }
      if (pair === "shownOut" && beat > 0 && mate.mood === "windup") {
        drawAhead(lines, b, mate.facing, a.x, mate.moodSteps)
      }
      if (pair === "skittles" && beat === 1) {
        // All along the floor that the pot is about to roll over.
        const end = b.x + mate.facing * 7 * CELL
        drawAhead(lines, b, mate.facing, end, lead.moodSteps)
      }
      if (pair === "borrowedHead" && beat > 0 && beat < 2) {
        // It has a crown of sparks on, so that it is the highest here.
        drawStars(
          lines,
          { x: b.x, y: b.top - 16 },
          mate.width * 0.5,
          time * 0.3,
        )
      }
      if (pair === "seedTime" && beat === 1) {
        const mouth = { x: a.x + lead.facing * 40, y: a.y - lead.height / 2 }
        const way = lead.facing
        // Where the first wave is going to fly: low, over the floor of the hero.
        const low = { x: mouth.x + way * 60, y: run.hero.y }
        drawAhead(lines, low, way, run.hero.x, lead.moodSteps)
      }
      if (pair === "torch" && beat > 0) {
        const flicker = Math.sin(time * 0.6) * 0.12
        const small = beat === 1 ? Math.min(1, lead.moodSteps / 20) : 1
        flames.visible = true
        flames.position.set(a.x - lead.facing * 10, a.top + 30)
        flames.skew.x = lead.vx * 0.05
        flames.scale.set(small * (1.25 - flicker), small * (1.35 + flicker))
      }
    },
  }
}
