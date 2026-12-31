import { Container, Graphics, Sprite, Texture } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { isWon } from "@/src/sim/room"
import type { Side } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import { castleSeed, moodOf } from "./glass/castle"
import { chevron } from "./glass/doors"
import { castleLight } from "./glass/nightfall"
import { moods } from "./moods"
import { looksOf } from "./parts"
import { isLocked, type OpenWay, openWays } from "./ways"

/*
 * Light falls out of every way out into the room, with arrows in it that drift to
 * where it leads. It is quiet while there is a fight, and for a room that was seen.
 */

/** How far the light goes into the room, and how much wider it gets. */
const LONG = 430
/** Beside a door there may be a way down, with arrows of its own. */
const ASIDE_PART = 0.72
const WIDENS = 1.5
const BRIGHT = { new: 0.5, seen: 0.26 }
/** What is left of that while there are foes, which have to be brighter. */
const IN_FIGHT = 0.55
const COMES_BY = 0.06
/** When gates rise, the light bursts out for so many steps. */
const SWELL_STEPS = 80
const SWELL = 1.4

const ARROWS = 3
const ARROW_STEPS = 170
/** How far into the room the first arrow is seen. */
const ARROW_FROM = 210

/** How the light is turned that goes up from a way through the floor. */
const TURN: Record<Side, number> = {
  bottom: 0,
  left: Math.PI / 2,
  top: Math.PI,
  right: -Math.PI / 2,
}

let shaft: Texture | null = null
/** Light that comes from below, and gets wider and weaker. */
const shaftTexture = () => {
  if (shaft) return shaft
  const canvas = document.createElement("canvas")
  canvas.width = 96
  canvas.height = 128
  const context = canvas.getContext("2d")
  if (context) {
    const { width, height } = canvas
    const pixels = context.createImageData(width, height)
    for (let y = 0; y < height; y += 1) {
      const far = 1 - (y + 0.5) / height
      const half = (1 + (WIDENS - 1) * far) / WIDENS
      for (let x = 0; x < width; x += 1) {
        const aside = Math.abs((x + 0.5) / width - 0.5) * 2
        const side = Math.max(0, Math.min(1, (half - aside) / 0.2))
        const i = (y * width + x) * 4
        pixels.data.fill(255, i, i + 3)
        pixels.data[i + 3] = 255 * side * side * (1 - far) ** 1.7
      }
    }
    context.putImageData(pixels, 0, 0)
  }
  shaft = Texture.from(canvas)
  return shaft
}

type Exit = Readonly<{
  way: OpenWay
  view: Container
  arrows: readonly Graphics[]
  /** How far into the room they begin. */
  from: number
}>

const createExit = (way: OpenWay, color: string): Exit => {
  const { side, box } = way
  const { left, right, top, bottom } = box
  const isAside = side === "left" || side === "right"
  const part = isAside ? ASIDE_PART : 1
  const wide = isAside ? bottom - top : right - left
  const view = new Container({ rotation: TURN[side], blendMode: "add" })
  // It begins at the inner edge. Over a way down there are platforms, and light
  // falls through those.
  view.position.set(
    side === "left" ? right : side === "right" ? left : (left + right) / 2,
    side === "top" ? bottom : side === "bottom" ? top : (top + bottom) / 2,
  )
  const light = new Sprite({ texture: shaftTexture(), tint: color })
  light.anchor.set(0.5, 1)
  light.setSize(wide * WIDENS, LONG * part)
  const half = Math.min(58, wide * 0.3)
  const arrows = Array.from({ length: ARROWS }, () => {
    const points = chevron(0, half, half * 0.42, 15).flatMap(([y, x]) => [
      x,
      -y,
    ])
    return new Graphics().poly(points).fill(color)
  })
  view.addChild(light, ...arrows)
  return { way, view, arrows, from: ARROW_FROM * part }
}

export const createExitsView = () => {
  const view = new Container()
  let room: Room | null = null
  let exits: Exit[] = []
  let part = 0
  let swell = 0
  let time = 0
  let wasOpen = true

  const enter = (run: Run) => {
    for (const exit of exits) exit.view.destroy({ children: true })
    const seed = castleSeed(run)
    // The great door of a lord says by itself what it is.
    const lords = run.lordDoors.map(({ room, to }) =>
      room === run.at ? to : -1,
    )
    const ways = openWays(run).filter(
      ({ to }) => to === null || !lords.includes(to),
    )
    exits = ways.map((way) =>
      createExit(
        way,
        way.to === null
          ? looksOf(run.part + 1).light[0]
          : moods[moodOf(run, seed, way.to)].way[1],
      ),
    )
    if (exits.length > 0) view.addChild(...exits.map((exit) => exit.view))
  }

  return {
    view,
    step(run: Run) {
      const here = run.rooms[run.at]
      const isOpen = !isLocked(here) && (!run.way || run.way.isOpen)
      if (here !== room || isOpen !== wasOpen) {
        const isOpened = here === room && isOpen
        room = here
        wasOpen = isOpen
        enter(run)
        part = 0
        swell = isOpened ? 1 : 0
      }
      if (run.freeze > 0) return
      time += 1
      swell = Math.max(0, swell - 1 / SWELL_STEPS)
      const goal = isWon(here) ? 1 : IN_FIGHT
      part += (goal - part) * COMES_BY
      const breath = 1 + 0.12 * Math.sin(time / 38)
      const bright = part * (1 + swell * SWELL) * breath * castleLight(run)
      for (const { way, view: one, arrows, from } of exits) {
        one.alpha = bright * (way.isVisited ? BRIGHT.seen : BRIGHT.new)
        arrows.forEach((arrow, i) => {
          const along = (time / ARROW_STEPS + i / ARROWS) % 1
          arrow.y = -CELL * 0.4 - from * (1 - along)
          arrow.alpha = Math.sin(along * Math.PI) * 0.95
        })
      }
    },
  }
}
