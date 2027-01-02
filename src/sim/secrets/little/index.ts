import { BIRDS } from "@/src/sim/furniture/stillBird"
import { LAST_STEP } from "@/src/sim/furniture/lostSteps"
import { MOST_THREAD, PURSE_HIGH } from "@/src/sim/furniture/hungPurse"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import type { Place } from "@/src/sim/secrets/places"
import type { Site } from "@/src/sim/secrets/secret"
import type { LittleName } from "./names"

type LittleSecret = Readonly<{
  /** By what one notices it, and what is to be done, in plain words. */
  sign: string
  answer: string
  /** So many cells of even floor to each side, and of air over all of them. */
  aside: number
  over: number
  /** What else there is about it at this place, or null if it is no good there. */
  more?: (
    site: Site,
    grid: Grid,
    place: Place,
  ) => Partial<Pick<Piece, "length" | "vx">> | null
}>

const cellOf = ({ x, y }: Place) => ({
  column: Math.floor(x / CELL),
  row: Math.round(y / CELL),
})

/** To which side there is a wall, as high as a door, right behind the last step. */
const wallBeside = (grid: Grid, place: Place) => {
  const { column, row } = cellOf(place)
  const way = [1, -1].find((side) =>
    [1, 2, 3].every(
      (up) => cellAt(grid, column + side * LAST_STEP, row - up) === "solid",
    ),
  )
  return way ? { vx: way } : null
}

/** How many cells of air there are, or null where nothing can hang. */
const threadOver = (grid: Grid, place: Place) => {
  const { column, row } = cellOf(place)
  let length = 0
  while (row - length > 0 && cellAt(grid, column, row - length - 1) === "empty")
    length += 1
  const isHeld = cellAt(grid, column, row - length - 1) === "solid"
  const isLong = length * CELL > PURSE_HIGH + CELL
  return isHeld && isLong && length <= MOST_THREAD && row > length
    ? { length }
    : null
}

export const littleSecrets: Readonly<Record<LittleName, LittleSecret>> = {
  lumpyMat: {
    sign: "A doormat lies where there is no door, and something moves under it.",
    answer: "Kneel on it.",
    aside: 1,
    over: 3,
  },
  mothWick: {
    sign: "A candle is out, and a moth sits on its wick and waits.",
    answer: "Strike the candle, and it burns.",
    aside: 1,
    over: 4,
  },
  lostSteps: {
    sign: "Wet footprints go straight into a wall. Only half of the last one is seen.",
    answer: "Strike the wall there.",
    aside: LAST_STEP - 1,
    over: 3,
    more: (_, grid, place) => wallBeside(grid, place),
  },
  hungPurse: {
    sign: "A purse hangs on a thread from the ceiling.",
    answer: "Jump, and strike it off.",
    aside: 1,
    over: 5,
    more: (_, grid, place) => threadOver(grid, place),
  },
  stillBird: {
    sign: "Three birds sit in a row. Two fly off as one comes near, and one doesn't.",
    answer: "Strike the one that stays: it is made of tin.",
    aside: 2,
    over: 4,
    more: ({ keeper }) => ({ length: draw(keeper, BIRDS) }),
  },
  smallPrint: {
    sign: "A large star on the wall, as in a book, and a small one on the floor nearby.",
    answer: "Stand still at the small one, and read.",
    aside: 3,
    over: 5,
    more: ({ keeper }) => ({ vx: draw(keeper, 2) ? 1 : -1 }),
  },
  pushyBooks: {
    sign: "One book sticks out of its row.",
    answer: "Push it in with a blow. Another comes out: three times in all.",
    aside: 2,
    over: 4,
  },
  restlessLid: {
    sign: "The lid of a basket is lifted from inside, and somebody peeps out.",
    answer: "Jump onto the lid, twice.",
    aside: 1,
    over: 6,
  },
}
