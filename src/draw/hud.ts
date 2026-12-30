import { Container, Graphics } from "pixi.js"
import type { Castle } from "@/src/sim/castle"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { Side } from "@/src/sim/rooms/template"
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

/** The rooms that were seen, and the way on from them. */
const drawMap = (g: Graphics, { castle, rooms, at }: Run) => {
  g.clear()
  const isVisited = (room: number) => rooms[room].isVisited
  const exitsOf = ({ rooms: placed }: Castle, room: number) =>
    Object.entries(placed[room].exits) as [Side, number][]
  const isKnown = (room: number) =>
    isVisited(room) || exitsOf(castle, room).some(([, next]) => isVisited(next))
  const known = castle.rooms.flatMap((_, room) => (isKnown(room) ? [room] : []))
  const { width, height, gap } = MAP_CELL
  const right = Math.max(...known.map((room) => castle.rooms[room].column))
  const top = Math.min(...known.map((room) => castle.rooms[room].row))
  const placeOf = (room: number) => ({
    x:
      STAGE_WIDTH -
      34 -
      width -
      (right - castle.rooms[room].column) * (width + gap),
    y: 30 + (castle.rooms[room].row - top) * (height + gap),
  })
  for (const room of known) {
    const from = placeOf(room)
    for (const [side, next] of exitsOf(castle, room)) {
      if ((side !== "right" && side !== "bottom") || !isKnown(next)) continue
      if (!isVisited(room) && !isVisited(next)) continue
      const to = placeOf(next)
      g.moveTo(from.x + width / 2, from.y + height / 2)
        .lineTo(to.x + width / 2, to.y + height / 2)
        .stroke({ color: "#f0dfb4", width: 8 })
    }
  }
  for (const room of known) {
    const { x, y } = placeOf(room)
    const { color } = rooms[room]
    g.roundRect(x, y, width, height, 5)
    if (!isVisited(room)) {
      g.fill("#3a3142").stroke({ color: "#f0dfb4", width: 2 })
      continue
    }
    g.fill(color >= 1 ? "#f0c24f" : "#a09aa6").stroke({ color: INK, width: 3 })
    if (room === at) {
      g.circle(x + width / 2, y + height / 2, 8)
        .fill("#d8453a")
        .stroke({ color: "#ffffff", width: 3 })
    }
  }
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
      if (mapKey !== `${key} ${run.at}`) drawMap(map, run)
      mapKey = `${key} ${run.at}`
    },
  }
}
