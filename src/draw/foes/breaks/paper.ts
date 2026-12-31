import type { Break } from "./break"
import { page } from "./scraps"

/** The binding goes, and the pages are free. */
export const paper: Break = {
  cut: [1, 2],
  scraps: [
    {
      glass: page,
      manner: "flutters",
      count: 9,
      size: 0.9,
      colors: ["#fff8e4", "#ffe6b0", "#fffdf4"],
    },
  ],
}
