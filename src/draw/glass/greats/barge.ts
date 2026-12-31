import { type Cut } from "../cuts"
import { box, ellipse, type Points } from "../shapes"
import type { CutGreat } from "./great"

const WOOD = ["#7a4a3c", "#8a5440", "#6c4038", "#84503a"]
const RIBS = ["#5a3a4c", "#664252"]
const DIM = { light: 0.46, unlit: 0.62, inner: 2.6, lead: 5 }

/**
 * A barge with a round belly and a proud nose, propped up where there is no water
 * any more. Its deck is at a third of its height.
 */
export const barge: CutGreat = ({ cut, width, height }) => {
  const deck = height * 0.36
  const keel = height * 0.93
  const deep = keel - deck
  /** How far its side has come in from the end, at each part of its height. */
  const sideAt = (part: number) => width * 0.2 * part ** 2.4
  const steps = Array.from({ length: 13 }, (_, i) => i / 12)
  const hull: Points = [
    ...steps.flatMap((part) => [sideAt(part) + 30, deck + deep * part]),
    ...steps
      .toReversed()
      .flatMap((part) => [width - 30 - sideAt(part), deck + deep * part]),
  ]
  // The props that hold it
  for (const at of [0.2, 0.36, 0.64, 0.8]) {
    const lean = (at - 0.5) * 150
    const x = width * at
    cut(
      [
        x - 13,
        keel - 130,
        x + 13,
        keel - 130,
        x + lean + 15,
        height,
        x + lean - 15,
        height,
      ],
      { ...DIM, colors: RIBS },
    )
  }
  /** Planks bend up to both ends, and each is of several pieces. */
  const planks: Cut = (x, y) => {
    const aside = Math.abs(x / width - 0.5) * 2
    const row = Math.floor((y + aside ** 2.5 * 90 - deck) / 58) + 4
    return row * 40 + Math.floor((x + (row % 3) * 90) / 270)
  }
  cut(hull, { ...DIM, colors: WOOD, cut: planks, lead: 8 })
  for (const at of [0.27, 0.42, 0.58, 0.73]) {
    const x = width * at
    const y = deck + deep * 0.36
    cut(ellipse(x, y, 40, 40, 24), { ...DIM, colors: ["#9a7038"], lead: 5 })
    cut(ellipse(x, y, 27, 27, 24), {
      ...DIM,
      colors: ["#3f8ca0", "#357a94"],
      light: 0.62,
      cut: (px, py) => Number(px > x) + 2 * Number(py > y),
    })
  }
  // The nose curls up over the bow, and a lantern has gone out at the stern.
  cut(
    [
      width - 60,
      deck + 60,
      width - 20,
      deck - 30,
      width - 26,
      deck - 120,
      width - 70,
      deck - 150,
      width - 104,
      deck - 110,
      width - 84,
      deck - 84,
      width - 62,
      deck - 96,
      width - 64,
      deck - 40,
      width - 130,
      deck + 10,
    ],
    {
      ...DIM,
      colors: ["#4a7c8c", "#568a94"],
      light: 0.5,
      isSoft: true,
      cut: (_, y) => Math.floor(y / 52) + 9,
    },
  )
  cut(box(26, deck - 130, 14, 140), { ...DIM, colors: RIBS })
  cut([4, deck - 160, 62, deck - 160, 52, deck - 104, 14, deck - 104], {
    ...DIM,
    colors: ["#8c7a3c", "#a08844"],
    cut: (x) => Math.floor(x / 22),
  })
  cut(box(10, deck - 4, width - 20, 26), {
    ...DIM,
    colors: ["#4a7c8c", "#568a94", "#40707e"],
    light: 0.52,
    cut: (x) => Math.floor(x / 132),
  })
}
