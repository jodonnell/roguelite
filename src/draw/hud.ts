import { Container, Graphics } from "pixi.js"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { type Screen, screenAt, wayOf } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { INK } from "./look"
import { STAGE_WIDTH } from "./stage"
import { words } from "./words"

type Hud = Readonly<{ view: Container; draw: (run: Run) => void }>

const HEALTH_WIDTH = 380
const BOSS_WIDTH = 900
const MAP_CELL = { width: 40, height: 26, gap: 8 }
/** How fast the pale part of a bar follows, so that the loss is seen. */
const FOLLOW = 0.06

const drawBar = (
  g: Graphics,
  [x, y, width, height]: readonly [number, number, number, number],
  part: number,
  before: number,
  color: string,
) => {
  g.roundRect(x - 6, y - 6, width + 12, height + 12, 10).fill(INK)
  g.rect(x, y, width, height).fill("#51465c")
  g.rect(x, y, width * Math.max(0, before), height).fill("#ffe9c9")
  g.rect(x, y, width * Math.max(0, part), height).fill(color)
}

/** The rooms that were seen, as large as they are, and the way on from them. */
const drawMap = (g: Graphics, { castle, rooms, at, hero }: Run) => {
  g.clear()
  const isVisited = (room: number) => rooms[room].isVisited
  const isKnown = (room: number) =>
    isVisited(room) || castle.rooms[room].exits.some(({ to }) => isVisited(to))
  const known = castle.rooms.flatMap((_, room) => (isKnown(room) ? [room] : []))
  const { width, height, gap } = MAP_CELL
  const placesOf = (room: number) =>
    rooms[room].screens.map(({ column, row }) => ({
      column: castle.rooms[room].column + column,
      row: castle.rooms[room].row + row,
    }))
  const places = known.flatMap(placesOf)
  const right = Math.max(...places.map(({ column }) => column))
  const top = Math.min(...places.map(({ row }) => row))
  const cornerOf = ({ column, row }: Screen) => ({
    x: STAGE_WIDTH - 34 - width - (right - column) * (width + gap),
    y: 30 + (row - top) * (height + gap),
  })
  for (const room of known) {
    castle.rooms[room].exits.forEach(({ to }, i) => {
      if (!isKnown(to) || (!isVisited(room) && !isVisited(to))) return
      const { side, screen } = rooms[room].doors[i]
      const { x, y } = cornerOf({
        column: castle.rooms[room].column + screen.column,
        row: castle.rooms[room].row + screen.row,
      })
      const [aside, down] = wayOf(side)
      const middle = { x: x + width / 2, y: y + height / 2 }
      // Each of the two rooms has its half of the way.
      g.moveTo(middle.x, middle.y)
        .lineTo(
          middle.x + (aside * (width + gap)) / 2,
          middle.y + (down * (height + gap)) / 2,
        )
        .stroke({ color: "#f0dfb4", width: 8 })
    })
  }
  for (const room of known) {
    const own = placesOf(room)
    /** All of a room as one shape, so much larger to each side. */
    const lay = (more: number, color: string) => {
      for (const { column, row } of own) {
        const { x, y } = cornerOf({ column, row })
        const has = (aside: number, down: number) =>
          own.some(
            (one) => one.column === column + aside && one.row === row + down,
          )
        const wide = width + (has(1, 0) ? gap : 0)
        const high = height + (has(0, 1) ? gap : 0)
        g.roundRect(x - more, y - more, wide + 2 * more, height + 2 * more, 5)
        g.roundRect(x - more, y - more, width + 2 * more, high + 2 * more, 5)
        if (has(1, 0) && has(0, 1) && has(1, 1)) {
          g.rect(x + width - 5, y + height - 5, gap + 10, gap + 10)
        }
      }
      g.fill(color)
    }
    const { color } = rooms[room]
    lay(2, isVisited(room) ? INK : "#f0dfb4")
    lay(0, !isVisited(room) ? "#3a3142" : color >= 1 ? "#f0c24f" : "#a09aa6")
    if (room !== at) continue
    const { x, y } = cornerOf(placeOnMap(castle.rooms[at], hero))
    g.circle(x + width / 2, y + height / 2, 8)
      .fill("#d8453a")
      .stroke({ color: "#ffffff", width: 3 })
  }
}

/** The place on the map of the screen that the hero is in. */
const placeOnMap = (
  { column, row }: Screen,
  { x, y, height }: Run["hero"],
): Screen => {
  const at = screenAt(x, y - height / 2)
  return { column: column + at.column, row: row + at.row }
}

export const createHud = (): Hud => {
  const bars = new Graphics()
  const map = new Graphics()
  const light = { hasEdge: true, color: "#fff8e4" }
  const name = words("", 34, 26, { ...light, size: 28 })
  const health = words("", 34 + HEALTH_WIDTH / 2, 80, { ...light, size: 24 })
  const gold = words("", 78, 128, { ...light, size: 38 })
  const boss = words("", STAGE_WIDTH / 2, 968, { ...light, size: 32 })
  name.anchor.set(0, 0.5)
  gold.anchor.set(0, 0.5)
  let healthBefore = 1
  let bossBefore = 1
  let mapKey = ""

  return {
    view: new Container({ children: [bars, map, name, health, gold, boss] }),
    draw(run) {
      const { hero, stats, heir } = run
      const part = hero.health / stats.health
      healthBefore = Math.max(
        part,
        healthBefore + (part - healthBefore) * FOLLOW,
      )
      bars.clear()
      drawBar(bars, [34, 62, HEALTH_WIDTH, 34], part, healthBefore, "#d8453a")
      bars.circle(52, 128, 17).fill("#ffd24d").stroke({ color: INK, width: 4 })
      name.text = heir.name
      health.text = `${Math.ceil(hero.health)} / ${stats.health}`
      gold.text = String(run.gold)
      if (stats.fireflies > 0) {
        const ready = 1 - hero.spellRest / stats.fireflyRest
        bars.circle(230, 128, 20).fill(INK)
        bars
          .circle(230, 128, 16 * ready)
          .fill(ready < 1 ? "#7f9150" : "#e6ff9c")
      }

      const isBoss = (kind: FoeKind) => !!kind.isBoss
      const lord = run.rooms[run.at].foes.find(({ kind }) => isBoss(foes[kind]))
      boss.visible = !!lord
      if (lord) {
        const { name: title, health: most } = foes[lord.kind]
        const left = lord.health / most
        bossBefore = Math.max(left, bossBefore + (left - bossBefore) * FOLLOW)
        const place = [
          (STAGE_WIDTH - BOSS_WIDTH) / 2,
          1006,
          BOSS_WIDTH,
          28,
        ] as const
        drawBar(bars, place, left, bossBefore, "#e08a3a")
        boss.text = title
      } else bossBefore = 1

      const key = run.rooms
        .map(({ isVisited, color }) => (isVisited ? color : ""))
        .join()
      const { column, row } = placeOnMap(run.castle.rooms[run.at], hero)
      const newKey = `${key} ${run.at} ${column} ${row}`
      if (mapKey !== newKey) drawMap(map, run)
      mapKey = newKey
    },
  }
}
