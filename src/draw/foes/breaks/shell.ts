import type { Break } from "./break"
import { drop, puddle } from "./scraps"

const YOLK = "#ffb21e"
const WHITE = "#fff6dc"

/** It cracks wide open, and there is an egg on the floor. */
export const shell: Break = {
  cut: [3, 2],
  body: "clatters",
  scraps: [
    { glass: puddle, manner: "pools", count: 1, size: 0.85, colors: [YOLK] },
    {
      glass: drop,
      manner: "drips",
      count: 5,
      size: 0.7,
      colors: [YOLK, WHITE],
    },
  ],
}
