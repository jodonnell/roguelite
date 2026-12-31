import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { door as doorGlass, DOOR_UNDER } from "./heroes/doorward"
import { oval } from "./heroes/faces"

type DoorView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** A lamp over the door for each turn of the key. */
const lamp: Glass = [
  { points: oval(0, 0, 11), colors: ["#fff2b8"], light: 1.9, outer: 4 },
]
const LAMPS = 5
/** Along the arch, from the middle of the door at the height of its spring. */
const LAMPS_AT = { y: -134, across: 54, up: 54 }
const SCALE = 0.7
const POP_STEPS = 8

/** The door that somebody has set down, as long as it stands there. */
export const createDoorView = (): DoorView => {
  preloadGlass([lamp])
  const halo = createHalo(doorGlass)
  halo.tint = "#8affdc"
  const upright = new Container({
    children: [new Container({ children: [halo] }), createPart(doorGlass).view],
  })
  upright.rotation = -Math.PI / 2
  upright.y = -DOOR_UNDER
  const lamps = Array.from({ length: LAMPS }, (_, i) => {
    const one = new Container({
      children: [createHalo(lamp, 16), createPart(lamp).view],
    })
    const turn = Math.PI * (1 - (i + 0.5) / LAMPS)
    one.position.set(
      Math.cos(turn) * LAMPS_AT.across,
      LAMPS_AT.y - Math.sin(turn) * LAMPS_AT.up,
    )
    one.children[0].tint = "#ffd45a"
    return one
  })
  const view = new Container({ children: [upright, ...lamps] })
  view.visible = false

  return {
    view,
    draw({ door, step }, alpha) {
      view.visible = door !== null
      if (!door) return
      const { x, y, turns } = door
      const age = door.age + alpha
      const time = step + alpha
      const wound = turns / LAMPS
      view.position.set(x, y)
      // Whatever is behind it wants out, more and more.
      view.rotation = Math.sin(time * 0.9) * 0.022 * wound ** 1.5
      const pop = Math.max(0, 1 - age / POP_STEPS)
      view.scale.set(SCALE * (1 + pop * 0.22), SCALE * (1 - pop * 0.2))
      halo.alpha = 0.3 + wound * 0.45 + Math.sin(time * 0.11) * 0.1
      lamps.forEach((one, i) => {
        one.visible = i < turns
      })
    },
  }
}
