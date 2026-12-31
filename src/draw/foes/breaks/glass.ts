import type { Break } from "./break"
import { chunk, splint } from "./scraps"

export const glass: Break = {
  cut: [3, 2],
  most: 2,
  scraps: [
    { glass: splint, manner: "clatters", count: 4, size: 0.7 },
    { glass: chunk, manner: "clatters", count: 4, size: 0.7 },
  ],
}
