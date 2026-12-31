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
const FIGHT_ALPHA = 0.75

/** Writes the name of a room across the picture, the first time one is in it. */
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
  const view = new Container({ children: [name, tale], y: Y, visible: false })
  let seen = new Set<RoomName>()
  let shown: Run | null = null
  let steps = Infinity

  return {
    view,
    step(run: Run) {
      if (run !== shown) seen = new Set()
      shown = run
      const { template } = run.castle.rooms[run.at]
      const isHere = run.events.some(({ type }) => type === "room")
      if (isHere) steps = Infinity
      if (!seen.has(template)) {
        seen.add(template)
        const said: RoomTemplate = rooms[template]
        if (said.name) {
          name.text = said.name
          tale.text = said.tale ?? ""
          steps = 0
        }
      }
      steps += 1
      view.visible = steps < COMES + STAYS + GOES && !run.ending
      if (!view.visible) return
      const come = Math.min(1, steps / COMES)
      const go = Math.min(1, (COMES + STAYS + GOES - steps) / GOES)
      const isFight = run.rooms[run.at].foes.length > 0
      view.alpha = come * go * (isFight ? FIGHT_ALPHA : 1)
      // The letters draw together, and the tale follows a little later.
      name.scale.x = 1 + 0.12 * (1 - come) ** 2
      tale.alpha = Math.max(0, Math.min(1, (steps - COMES * 0.7) / COMES))
      view.y = Y - 14 * (1 - go)
    },
  }
}
