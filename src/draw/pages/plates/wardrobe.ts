import { SET_COLORS } from "@/src/draw/gear/colors"
import { fan, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, type Points } from "@/src/draw/glass/shapes"
import { GO_PLACE } from "@/src/session/feathers"
import {
  CABINET,
  HEN_PLACE,
  PEGS,
  placeInCabinet,
  placeOfPiece,
} from "@/src/session/wardrobe"
import { pieceNames, setNames } from "@/src/sim/gear"
import { MOST_PEGS } from "@/src/sim/gear/wardrobe"
import { SLOTS } from "@/src/sim/gear/piece"
import type { On, Plate } from "./plate"
import { cutFrame, cutPanel, cutWall } from "./wall"

const { x: LEFT, y: TOP, width: CELL, height: SHELF } = CABINET
const WIDE = CELL * setNames.length
const HIGH = SHELF * SLOTS.length
/** How much wood there is between two compartments. */
const BOARD = 9
const FOOT = TOP + HIGH + 176
/** The signs of the sets are over their columns. */
const CROWN = 92

const WOOD = ["#7a4a2c", "#8a5632", "#6c4028", "#94603a"]
const wood = {
  colors: WOOD,
  light: 0.6,
  unlit: 0.55,
  inner: 2.4,
}

/** The house of a cabinet: a pediment, two posts and a plinth on round feet. */
const cutCabinet = (on: On) => {
  const cut = on("wood")
  const right = LEFT + WIDE
  for (const x of [LEFT + 90, right - 90]) {
    cut(ellipse(x, FOOT + 6, 44, 26, 24), { ...wood, cut: strips(0, 30) })
  }
  const outline: Points = [
    LEFT - 34,
    FOOT,
    LEFT - 34,
    TOP - CROWN,
    LEFT + WIDE / 2 - 210,
    TOP - CROWN - 14,
    LEFT + WIDE / 2,
    TOP - CROWN - 70,
    LEFT + WIDE / 2 + 210,
    TOP - CROWN - 14,
    right + 34,
    TOP - CROWN,
    right + 34,
    FOOT,
  ]
  cut(outline, { ...wood, cut: strips(0, 47), lead: 9 })
  // Its two mouldings catch the light.
  for (const y of [TOP - CROWN - 6, TOP + HIGH + 4]) {
    on("gilt")(box(LEFT - 48, y, WIDE + 96, 15), {
      colors: ["#ffd564", "#f5ae32", "#ffe08a", "#ffc23e"],
      light: 0.95,
      unlit: 0.45,
      cut: strips(0, 62),
      lead: 5,
      inner: 3,
    })
  }
  // The rail for the pegs.
  on("rail")(
    box(PEGS.x - 78, PEGS.y - 52, PEGS.apart * (MOST_PEGS - 1) + 156, 104),
    {
      colors: ["#2a2c70", "#31347c", "#262a66"],
      light: 0.56,
      unlit: 0.55,
      cut: strips(0, PEGS.apart),
      even: 0.8,
      lead: 6,
    },
  )
  for (let peg = 0; peg < MOST_PEGS; peg += 1) {
    on(`peg ${peg}`)(ellipse(PEGS.x + peg * PEGS.apart, PEGS.y, 43, 43, 28), {
      colors: ["#4a4c9c", "#5658aa"],
      light: 0.8,
      unlit: 0.3,
      cut: fan(PEGS.x + peg * PEGS.apart, PEGS.y, 7),
      lead: 5,
      inner: 1.8,
    })
  }
}

const cellOf = (x: number, y: number) =>
  arch(x, y + SHELF / 2 - BOARD / 2, CELL - BOARD, SHELF - BOARD)

const cutCompartments = (on: On) => {
  setNames.forEach((set, column) => {
    const [bright, , deep] = SET_COLORS[set]
    const { x } = placeInCabinet(column, 0)
    on(`${set} sign`)(box(x - CELL / 2 + 8, TOP - CROWN + 16, CELL - 16, 66), {
      colors: [deep, bright],
      light: 0.62,
      unlit: 0.2,
      cut: strips(0.4, 34),
      even: 0.6,
      lead: 6,
    })
  })
  const taken = new Set<string>()
  for (const name of pieceNames) {
    const { x, y } = placeOfPiece(name)
    taken.add(`${x} ${y}`)
    const column = Math.floor((x - LEFT) / CELL)
    const [bright, , deep] = SET_COLORS[setNames[column]]
    on(`${name} cell`)(cellOf(x, y), {
      colors: [deep, bright, deep],
      light: 0.72,
      unlit: 0.13,
      cut: fan(x, y + 8, 9, [36]),
      lead: 6,
      inner: 2,
    })
  }
  // Nothing of a set is worn here: a little drawer with a knob.
  setNames.forEach((_, column) => {
    SLOTS.forEach((_slot, shelf) => {
      const { x, y } = placeInCabinet(column, shelf)
      if (taken.has(`${x} ${y}`)) return
      const drawer = box(x - CELL / 2 + 14, y - SHELF / 2 + 24, CELL - 28, 90)
      on("wood")(drawer, {
        ...wood,
        light: 0.72,
        cut: fan(x, y, 4),
        lead: 5,
      })
      on("gilt")(ellipse(x, y, 12, 12, 16), {
        colors: ["#ffd564"],
        light: 0.95,
        unlit: 0.5,
        lead: 5,
      })
    })
  })
}

/** The way into the castle, where it is on the hen's page. */
const cutDoor = (on: On) => {
  const { x, y } = GO_PLACE
  const door = arch(x, y + 90, 440, 188)
  cutFrame(on, "door", arch(x, y + 106, 474, 224))
  on("door")(door, {
    colors: ["#e88a2e", "#f59f3e", "#d8702e", "#ffb450"],
    light: 0.8,
    unlit: 0.36,
    cut: fan(x, y + 130, 22, [150]),
  })
}

/** The way back: an egg of hers. */
const cutEgg = (on: On) => {
  const { x, y } = HEN_PLACE
  on("hen")(
    [
      x,
      y - 52,
      x + 30,
      y - 26,
      x + 41,
      y + 10,
      x + 26,
      y + 42,
      x,
      y + 50,
      x - 26,
      y + 42,
      x - 41,
      y + 10,
      x - 30,
      y - 26,
    ],
    {
      colors: ["#e8d6b8", "#fff2d8", "#d8c4a4"],
      light: 0.9,
      unlit: 0.4,
      cut: fan(x - 8, y - 8, 5),
      isSoft: true,
      lead: 6,
    },
  )
}

/** A cabinet with a place for all there is to wear. */
export const wardrobePlate: Plate = {
  sun: { x: 740, y: -700 },
  draw(on) {
    cutWall(on, ["#2c2260", "#33286e", "#2a2a70", "#3a2a68"])
    cutCabinet(on)
    cutCompartments(on)
    cutEgg(on)
    cutPanel(on, "panel", arch(GO_PLACE.x, 806, 440, 664))
    cutDoor(on)
  },
}
