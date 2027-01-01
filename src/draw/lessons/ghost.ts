import { Container, Graphics } from "pixi.js"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/ringers"
import { createHero } from "@/src/sim/hero"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { layCake } from "@/src/sim/loot"
import { createRoom } from "@/src/sim/room"
import { readPicture } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import { createKnack } from "@/src/sim/knack"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { createFoeFigure } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import type { FurnitureFigure } from "../furniture/figure"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { furnitureLooks } from "../furniture/index"
import { goldLip, lip } from "../furniture/lip"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { createFigure } from "../heroes/figure"
import type { HeroFigure } from "../look"
import { createThingsView } from "../things"
import { glassOf } from "../hero"
import type { Lesson } from "./lesson"
import { NARROW } from "./window"

/** So long it takes to come and to go at the ends of its round. */
const FADE_STEPS = 9
/** How large the room in it is, next to the one that it hangs in. */
const SMALL = 0.72
/** The health over its head, where that is what it is about. */
const BAR = { wide: 130, high: 22, up: 58, rim: 6 }
/** So far over the sill is its floor. */
export const OVER_SILL = 14

/** The edges on all that can be stood on, which say as in the game what is solid. */
export const floorsOf = ({ grid }: Run["rooms"][number]): Glass => {
  const shapes: Glass[number][] = []
  const kindAt = (column: number, row: number) => {
    const cell = cellAt(grid, column, row)
    if (column >= grid[row].length) return null
    if (cell === "platform") return lip
    const isTop = cell === "solid" && cellAt(grid, column, row - 1) !== "solid"
    return isTop ? goldLip : null
  }
  grid.forEach((cells, row) => {
    let from = 0
    for (let column = 1; column <= cells.length; column += 1) {
      const kind = kindAt(from, row)
      if (kindAt(column, row) === kind) continue
      if (kind) shapes.push(kind(from * CELL, column * CELL, row * CELL))
      from = column
    }
  })
  return shapes
}

/** The room of a lesson, as it is before anything has been done in it. */
const roomOf = ({ picture, furniture }: Lesson) => {
  const plan = readPicture(picture)
  const start = plan.marks.find(({ mark }) => mark === "@")
  const room = createRoom(plan, [], 1, furniture)
  return { room, start }
}

/** Has it begin hurt, if there is a cake to eat. */
const hunger = (run: Run, { cake, picture }: Lesson) => {
  if (!cake) return
  const floor = picture.trim().split("\n").length - 1
  run.hero.health = run.stats.health * cake.health
  layCake(run, run.at, (cake.column + 0.5) * CELL, floor * CELL)
}

const createStageOf = (lesson: Lesson): Run => {
  const stats = statsOf(FIRST_RINGER, {})
  const run = startRun({
    random: 1,
    ringer: FIRST_RINGER,
    stats,
    color: 1,
    gone: 0,
  })
  run.rooms[run.at] = roomOf(lesson).room
  hunger(run, lesson)
  return run
}

/** The middle of the furniture, for whoever stands on it. */
const topOf = (run: Run) => {
  const [piece] = run.rooms[run.at].pieces
  const { ledges }: FurnitureKind = allFurniture()[piece.kind]
  const [top] = ledges?.(piece, run) ?? []
  return { x: piece.x, y: top?.y ?? piece.y }
}

/** What is held in each step of it. */
export const inputsOf = (beats: Lesson["beats"]): readonly Input[] =>
  beats.flatMap(([steps, ...keys]) => {
    const held = Object.assign(
      { ...NO_INPUT },
      ...keys.map((key) => ({ [key]: true })),
    )
    return Array.from({ length: steps }, () => held as Input)
  })

/** How much health whoever shows a lesson has, over its head. */
const createHealth = () => {
  const view = new Graphics()
  return {
    view,
    draw({ hero, stats }: Run, alpha: number) {
      const { x } = placeOf(hero, alpha)
      const { wide, high, up, rim } = BAR
      const part = Math.min(1, hero.health / stats.health)
      view.clear()
      view.rect(-wide / 2 - rim, -rim, wide + rim * 2, high + rim * 2)
      view.fill("#c89a3c")
      view.rect(-wide / 2, 0, wide, high).fill("#1c1a40")
      view.rect(-wide / 2, 0, wide * part, high).fill("#f03044")
      view.position.set(x, hero.y - hero.height - up)
    },
  }
}

/** Somebody who shows a lesson, by the same rules as those of the game. */
export const createGhost = (lesson: Lesson) => {
  const run = createStageOf(lesson)
  const things = createThingsView()
  const behind = new Container()
  const actors = new Container()
  const health = lesson.cake && createHealth()
  const view = new Container({
    children: [
      createPart(floorsOf(run.rooms[run.at])).view,
      behind,
      things.view,
      actors,
      ...(health ? [health.view] : []),
    ],
  })
  const high = lesson.picture.trim().split("\n").length * CELL
  const { size = SMALL } = lesson
  view.scale.set(size)
  view.position.set(-NARROW / 2, (CELL - high) * size - OVER_SILL)
  const beats = inputsOf(lesson.beats)
  let at = 0
  let hero: HeroFigure | null = null
  let pieces: FurnitureFigure[] = []
  let foes: { foe: Foe; figure: ReturnType<typeof createFoeFigure> }[] = []

  const begin = () => {
    at = 0
    for (const child of [...behind.children, ...actors.children]) {
      child.destroy({ children: true })
    }
    const { room, start } = roomOf(lesson)
    run.rooms[run.at] = room
    const { x, y } = start ?? topOf(run)
    run.stats = run.hero.knack ? statsOf(FIRST_RINGER, {}) : run.stats
    run.random = 1
    run.hero = createHero(
      x,
      y,
      run.stats,
      createKnack(FIRST_RINGER.hero, run.stats),
    )
    run.hero.isGrounded = true
    hunger(run, lesson)
    run.events = []
    hero = createFigure(glassOf(run))
    actors.addChild(hero.view)
    pieces = room.pieces.map((one) => furnitureLooks[one.kind].create(one, run))
    foes = room.foes.map((foe) => {
      foe.facing = -1
      return { foe, figure: createFoeFigure(foeGlasses[foe.kind], 1) }
    })
    for (const one of pieces) behind.addChild(one.view)
    for (const { figure } of foes) actors.addChild(figure.view)
  }
  begin()

  return {
    view,
    /** What is pressed at the moment. */
    held: () => beats[at] ?? NO_INPUT,
    step() {
      at += 1
      if (at >= beats.length) begin()
      stepRun(run, beats[at])
      hero?.step(run)
      for (const { foe, figure } of foes) figure.step(foe, run.freeze > 0)
      for (const one of pieces) one.step?.(run)
      for (const event of run.events) {
        if (event.type === "furniture") {
          for (const one of pieces) one.told?.(event, run)
        }
      }
      const left = beats.length - at
      view.alpha = Math.min(1, at / FADE_STEPS, left / FADE_STEPS)
    },
    draw(alpha: number) {
      hero?.draw(run, alpha)
      health?.draw(run, alpha)
      things.draw(run, alpha)
      for (const { foe, figure } of foes) figure.draw(foe, alpha)
      for (const one of pieces) one.draw(run, alpha)
    },
  }
}
