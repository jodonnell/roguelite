import { Container } from "pixi.js"
import { isWon } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "./stage"
import { turns } from "./turns"
import { words } from "./words"

type Named = Readonly<{ name?: string; tale?: string }>

const COMES = 26
const STAYS = 130
const GOES = 44
const Y = 236
/** The last foe is first seen to fall, and its doors to open. */
const AFTER_FIGHT = 56
/** Behind the gates of a hoard, that is told before. */
const AFTER_SIEGE = 124
/** So long it waits for its turn. Whoever has gone on by then knows the place. */
const WAITS = 200

/**
 * Tells where the hero is, once the room is won, or if it was never held. It is
 * written across the picture, behind all that moves. In a fight nobody would read it.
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

  /** The rooms that have been named. */
  let told = new Set<RoomName>()
  let shown: Run | null = null
  let at = -1
  /** For how long there has been nobody to fight, and the name is there. */
  let peace = Infinity
  let steps = Infinity
  let said = ""

  /** With its tale, or without that if there were many words just now. */
  const begin = ({ name: called = "", tale: line = "" }: Named) => {
    for (const more of [line, ""]) {
      if (!turns.ask("room", "place", `${called} ${more}`)) continue
      said = `${called} ${more}`
      name.text = called
      tale.text = more
      steps = 0
      return true
    }
    return false
  }

  const show = (run: Run) => {
    steps += 1
    const lasts = COMES + STAYS + GOES
    const isOn = steps < lasts && !run.ending && !run.folk.talk
    // Whoever has something better to say has it go.
    if (isOn && !turns.ask("room", "place", said)) {
      steps = Math.max(steps, lasts - GOES)
    }
    view.visible = isOn
    if (!isOn) return
    const come = Math.min(1, steps / COMES)
    const go = Math.min(1, (lasts - steps) / GOES)
    view.alpha = come * go
    // The letters draw together, and the tale follows a little later.
    name.scale.x = 1 + 0.12 * (1 - come) ** 2
    tale.alpha = Math.max(0, Math.min(1, (steps - COMES * 0.7) / COMES))
    lines.y = Y - 14 * (1 - go)
  }

  return {
    view,
    isShown: () => view.visible,
    step(run: Run) {
      const isNew = run !== shown
      if (isNew) told = new Set()
      shown = run
      const room = run.rooms[run.at]
      const { template } = run.castle.rooms[run.at]
      const place: RoomTemplate = rooms[template]
      // Where one learns by looking, nothing is in front of what is to be seen.
      const isNamed = !!place.name && place.kind !== "first"
      const isFight = !isWon(room)
      if (isNew || run.at !== at) {
        steps = Infinity
      }
      if ((isNew || run.at !== at) && !isFight) peace = AFTER_FIGHT - COMES
      // Where the hero sets out. On the way from part to part, the page tells it.
      if (isNew && run.began === 0 && run.gone > 0) {
        // The room itself may tell its own name some other time.
        begin(parts[run.part])
        told.add(template)
      }
      at = run.at
      // It doesn’t come while somebody talks.
      if (isFight) peace = 0
      else if (!run.folk.talk) peace += 1
      const wait = room.siege ? AFTER_SIEGE : AFTER_FIGHT
      const isDue = !isFight && peace > wait && peace < wait + WAITS
      if (isDue && isNamed && !told.has(template) && begin(place)) {
        told.add(template)
      }
      show(run)
    },
    /** Holds it in its place, from wherever the world is seen. */
    draw(world: Container) {
      view.position.set(-world.x / world.scale.x, -world.y / world.scale.y)
      view.scale.set(1 / world.scale.x)
    },
  }
}
