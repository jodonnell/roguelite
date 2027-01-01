import { Container, Graphics, Rectangle } from "pixi.js"
import type { Light } from "@/src/draw/glass/filter"
import { createPart } from "@/src/draw/glass/part"
import { INK } from "@/src/draw/look"
import {
  DOOR_PLACES,
  HEN_DOORS,
  type HenDoor,
  openDoors,
} from "@/src/session/doors"
import type { Legacy } from "@/src/sim/legacy"
import { newsAt } from "@/src/sim/news"
import { doorGlass, henDoorOutline } from "./hen/doors"
import { createNewsStar } from "./newsStar"
import { CREAM, GOLD, say, SEA } from "./text"

const NAMES: Readonly<Record<HenDoor, string>> = {
  wardrobe: "Wardrobe",
  gate: "Gate",
}
const TOLD: Readonly<Record<HenDoor, string>> = {
  wardrobe:
    "Blueprints that came home are made here, for gold. Whatever is made stays in the family.",
  gate: "It leads straight into any part whose lord has fallen before.",
}

/** One that is neither chosen nor has news. */
const DIM = 0x8d8ba8

/** What the panel says of a door. */
export const tellDoor = (
  panel: Container,
  legacy: Legacy,
  door: HenDoor,
  { x, width }: Readonly<{ x: number; width: number }>,
) => {
  const bare = { isBare: true, wrap: width - 40 }
  const isNew = newsAt(legacy, door).length > 0
  panel.addChild(
    say(`The ${NAMES[door].toLowerCase()}`, x, 400, {
      ...bare,
      size: 44,
      color: GOLD,
    }),
    say(TOLD[door], x, 500, { ...bare, size: 28 }),
    say(isNew ? "There is something new" : "", x, 620, {
      ...bare,
      size: 28,
      color: SEA,
    }),
  )
}

/**
 * The doors to the wardrobe and to the gate, each from the day on which it opens. One
 * glows while there is news behind it.
 */
export const createHenDoors = (
  point: (door: HenDoor | null) => void,
  press: (door: HenDoor) => void,
) => {
  const doors = HEN_DOORS.map((door) => {
    const { x, y } = DOOR_PLACES[door]
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    target.hitArea = new Rectangle(x - 65, y - 79, 130, 180)
    target.on("pointerover", () => point(door))
    target.on("pointerout", () => point(null))
    target.on("pointertap", () => press(door))
    const glass = createPart(doorGlass[door]).view
    glass.position.set(x, y)
    const ring = new Graphics().poly([...henDoorOutline(door)])
    ring.stroke({ color: INK, width: 14, join: "round" })
    ring.poly([...henDoorOutline(door)])
    ring.stroke({ color: "#fffbe8", width: 6, join: "round" })
    const label = say(NAMES[door], x, y + 92, { size: 27 })
    const star = createNewsStar()
    star.view.position.set(x + 52, y - 62)
    const view = new Container({
      children: [glass, target, ring, label, star.view],
    })
    return { door, view, glass, ring, label, star, isNew: false }
  })
  let key = ""
  return {
    view: new Container({ children: doors.map(({ view }) => view) }),
    draw(legacy: Legacy, chosen: string, time: number) {
      const { gear, gold, deepest, wins, brightest, looked } = legacy
      const now = JSON.stringify([
        [gear, gold, looked],
        [deepest, wins, brightest],
      ])
      const hasChanged = now !== key
      key = now
      for (const one of doors) {
        const { door, view, glass, ring, label, star } = one
        view.visible = openDoors(legacy).includes(door)
        if (hasChanged) one.isNew = newsAt(legacy, door).length > 0
        ring.visible = door === chosen
        label.style.fill = door === chosen ? "#fffbe8" : CREAM
        star.draw(one.isNew, time)
        glass.tint = one.isNew || ring.visible ? 0xffffff : DIM
      }
    },
    /** What is new shines, and beats a little. */
    lights: (time: number): Light[] =>
      doors
        .filter(({ view, isNew }) => view.visible && isNew)
        .map(({ door }) => ({
          ...DOOR_PLACES[door],
          reach: 210,
          color: [1, 0.85, 0.5],
          strength: 0.8 + 0.35 * Math.sin(time * 4.4),
        })),
  }
}
