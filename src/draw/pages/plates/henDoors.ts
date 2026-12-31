import { fan } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, limb, type Points } from "@/src/draw/glass/shapes"
import { DOOR_PLACES, HEN_DOORS, type HenDoor } from "@/src/session/doors"
import type { On } from "./plate"
import { cutFrame } from "./wall"

/** How large the doors are, with their frames. */
const HIGH = 158
const WIDE = 130

export const henDoorOutline = (door: HenDoor): Points => {
  const { x, y } = DOOR_PLACES[door]
  return arch(x, y + HIGH / 2, WIDE, HIGH)
}

const GLASS: Readonly<Record<HenDoor, readonly string[]>> = {
  wardrobe: ["#8a4aa8", "#9c58b4", "#7a3f9c"],
  gate: ["#2a6f9a", "#2f80a4", "#276090"],
}

/** A coat on its hanger. */
const cutCoat = (on: On, x: number, y: number) => {
  const cut = on("wardrobe", { x, y, scale: 1 })
  cut(limb([0, -36, 9, -46, 0, -54, -8, -47], [3, 3]), {
    colors: ["#ffd564"],
    light: 1,
    unlit: 0.5,
    lead: 4,
  })
  cut(
    [
      0, -36, 20, -28, 38, -2, 28, 10, 19, 2, 24, 46, -24, 46, -19, 2, -28, 10,
      -38, -2, -20, -28,
    ],
    {
      colors: ["#ffc25a", "#f5a53a"],
      light: 1.05,
      unlit: 0.5,
      cut: (px) => (px < 0 ? 0 : 1),
      isSoft: true,
      lead: 6,
    },
  )
  for (const button of [-8, 10, 28]) {
    cut(ellipse(8, button, 4, 4, 10), {
      colors: ["#8a3f5c"],
      light: 0.9,
      unlit: 0.6,
      lead: 2,
    })
  }
}

/** A candle that burns. */
const cutCandle = (on: On, x: number, y: number) => {
  const cut = on("gate", { x, y, scale: 1 })
  cut([0, -56, 14, -32, 10, -16, 0, -11, -10, -16, -14, -32], {
    colors: ["#ffb52e", "#ffe27a"],
    light: 1.2,
    unlit: 0.5,
    cut: (_, py) => (py < -28 ? 0 : 1),
    isSoft: true,
    lead: 5,
  })
  cut([-14, -4, -6, -8, 14, -4, 15, 38, -15, 38], {
    colors: ["#fff2d8", "#f0dcb8"],
    light: 1,
    unlit: 0.5,
    cut: (px) => (px < 3 ? 0 : 1),
    lead: 6,
  })
  cut(box(-28, 36, 56, 11), {
    colors: ["#e8953a"],
    light: 0.95,
    unlit: 0.5,
    lead: 5,
  })
}

/** Two small doors in the wall over the way into the castle. */
export const cutHenDoors = (on: On) => {
  for (const door of HEN_DOORS) {
    const { x, y } = DOOR_PLACES[door]
    cutFrame(on, door, henDoorOutline(door), 60)
    on(door)(arch(x, y + HIGH / 2 - 12, WIDE - 26, HIGH - 26), {
      colors: GLASS[door],
      light: 0.8,
      unlit: 0.36,
      cut: fan(x, y + 40, 12),
      lead: 5,
    })
  }
  cutCoat(on, DOOR_PLACES.wardrobe.x, DOOR_PLACES.wardrobe.y + 6)
  cutCandle(on, DOOR_PLACES.gate.x, DOOR_PLACES.gate.y + 8)
}
