import { Container } from "pixi.js"
import { isWon } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"
import { words } from "./words"

const COMES = 26
const STAYS = 130
const GOES = 44
const Y = 236
/** The last foe is first seen to fall, and its doors to open. */
const AFTER_FIGHT = 56
/** Behind the gates of a hoard, that is told before. */
const AFTER_SIEGE = 124
/** Off the finds, the bar of a boss and what a storyteller says. */
const SMALL = { x: STAGE_WIDTH - 36, y: STAGE_HEIGHT - 38 }
const SMALL_COMES = 14
const SMALL_STAYS = 170
const SMALL_GOES = 12

const BLOWS: readonly string[] = ["foeHit", "clang", "wardBroke", "heroHurt"]

/**
 * Tells where the hero is. While there is somebody to fight, the name of the room
 * is small and in a corner, and goes at the first blow. Once the room is won, or
 * if it was never held, it is written across the picture, behind all that moves.
 */
export const createRoomName = () => {
  const name = words("", STAGE_WIDTH / 2, 0, {
    size: 92,
    color: "#ffe6a0",
    hasEdge: true,
  })
  name.style.letterSpacing = 3
  const tale = words("", STAGE_WIDTH / 2, 74, {
    size: 38,
    color: "#e6dcff",
    hasEdge: true,
  })
  const lines = new Container({ children: [name, tale], y: Y })
  const view = new Container({ children: [lines], visible: false })
  const small = words("", SMALL.x, SMALL.y, {
    size: 34,
    color: "#ffe6a0",
    hasEdge: true,
  })
  small.anchor.set(1, 0.5)
  small.visible = false

  /** The rooms that have been named in small, and in large. */
  let met = new Set<RoomName>()
  let told = new Set<RoomName>()
  let shown: Run | null = null
  let at = -1
  /** For how long there has been nobody to fight, and the great name is there. */
  let peace = Infinity
  let steps = Infinity
  let smallSteps = Infinity

  const showGreat = (run: Run) => {
    steps += 1
    view.visible = steps < COMES + STAYS + GOES && !run.ending && !run.folk.talk
    if (!view.visible) return
    const come = Math.min(1, steps / COMES)
    const go = Math.min(1, (COMES + STAYS + GOES - steps) / GOES)
    view.alpha = come * go
    // The letters draw together, and the tale follows a little later.
    name.scale.x = 1 + 0.12 * (1 - come) ** 2
    tale.alpha = Math.max(0, Math.min(1, (steps - COMES * 0.7) / COMES))
    lines.y = Y - 14 * (1 - go)
  }
  const showSmall = (run: Run, isFight: boolean) => {
    const hasBlow = run.events.some(({ type }) => BLOWS.includes(type))
    const goes = SMALL_COMES + SMALL_STAYS
    smallSteps += 1
    if (hasBlow || !isFight) smallSteps = Math.max(smallSteps, goes)
    small.visible =
      smallSteps < goes + SMALL_GOES && !run.ending && !run.folk.talk
    const go = (goes + SMALL_GOES - smallSteps) / SMALL_GOES
    small.alpha = Math.max(0, Math.min(1, smallSteps / SMALL_COMES, go))
  }

  return {
    view,
    isShown: () => view.visible,
    small,
    step(run: Run) {
      const isNew = run !== shown
      if (isNew) {
        met = new Set()
        told = new Set()
      }
      shown = run
      const room = run.rooms[run.at]
      const { template } = run.castle.rooms[run.at]
      const said: RoomTemplate = rooms[template]
      // Where one learns by looking, nothing is in front of what is to be seen.
      const isNamed = !!said.name && said.kind !== "first"
      const isFight = !isWon(room)
      if (isNew || run.at !== at) {
        steps = Infinity
        smallSteps = Infinity
        peace = Infinity
      }
      // Where the hero sets out. On the way from part to part, the page tells it.
      if (isNew && run.began === 0 && run.gone > 0) {
        const part = parts[run.part]
        name.text = part.name
        tale.text = part.tale
        steps = 0
      }
      at = run.at
      // It doesn’t come while somebody talks.
      if (isFight) peace = 0
      else if (!run.folk.talk) peace += 1
      if (isFight && isNamed && !met.has(template)) {
        met.add(template)
        small.text = said.name ?? ""
        smallSteps = 0
      }
      const wait = room.siege ? AFTER_SIEGE : AFTER_FIGHT
      if (!isFight && isNamed && peace > wait && !told.has(template)) {
        told.add(template)
        name.text = said.name ?? ""
        tale.text = said.tale ?? ""
        steps = 0
      }
      showGreat(run)
      showSmall(run, isFight)
    },
    /** Holds it in its place, from wherever the world is seen. */
    draw(world: Container) {
      view.position.set(-world.x / world.scale.x, -world.y / world.scale.y)
      view.scale.set(1 / world.scale.x)
    },
  }
}
