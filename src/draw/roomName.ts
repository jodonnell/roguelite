import { isWon } from "@/src/sim/room"
import { Container } from "pixi.js"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "./stage"
import { words } from "./words"

const COMES = 26
const STAYS = 130
const GOES = 44
const Y = 236
/** While there is something to fight, it gives way to that. */
const FIGHT_ALPHA = 0.85

/**
 * Writes the name of a room across the picture, the first time one is in it. It hangs
 * in the world, behind all that moves, but stays where it is on the screen.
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
  let seen = new Set<RoomName>()
  let shown: Run | null = null
  let steps = Infinity

  return {
    view,
    isShown: () => view.visible,
    step(run: Run) {
      if (run !== shown) seen = new Set()
      shown = run
      const { template } = run.castle.rooms[run.at]
      const isHere = run.events.some(({ type }) => type === "room")
      if (isHere) steps = Infinity
      if (!seen.has(template)) {
        seen.add(template)
        const said: RoomTemplate = rooms[template]
        // Where one learns by looking, nothing is in front of what is to be seen.
        if (said.name && said.kind !== "first") {
          name.text = said.name
          tale.text = said.tale ?? ""
          steps = 0
        }
      }
      steps += 1
      view.visible =
        steps < COMES + STAYS + GOES && !run.ending && !run.folk.talk
      if (!view.visible) return
      const come = Math.min(1, steps / COMES)
      const go = Math.min(1, (COMES + STAYS + GOES - steps) / GOES)
      const isFight = !isWon(run.rooms[run.at])
      view.alpha = come * go * (isFight ? FIGHT_ALPHA : 1)
      // The letters draw together, and the tale follows a little later.
      name.scale.x = 1 + 0.12 * (1 - come) ** 2
      tale.alpha = Math.max(0, Math.min(1, (steps - COMES * 0.7) / COMES))
      lines.y = Y - 14 * (1 - go)
    },
    /** Holds it in its place, from wherever the world is seen. */
    draw(world: Container) {
      view.position.set(-world.x / world.scale.x, -world.y / world.scale.y)
      view.scale.set(1 / world.scale.x)
    },
  }
}
