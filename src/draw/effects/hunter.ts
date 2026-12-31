import type { Shows } from "./show"

const GILT = "#ffd45a"
const PLUM = "#8a4aa8"

/** The hunter comes and goes, and one day it is beaten. */
export const hunter: Pick<Shows, "hunter"> = {
  hunter({ what, x, y }, { burst }) {
    if (what === "leaves" || what === "comes") {
      burst({ x, y }, { count: 10, colors: [PLUM, GILT], speed: 5, size: 16 })
    }
    if (what === "beaten") {
      burst({ x, y }, { count: 40, colors: [GILT, PLUM], speed: 13, size: 26 })
    }
  },
}
