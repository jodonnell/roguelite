import type { Candle } from "./candle"

/** It changes nothing but what is seen: see `src/draw/candles/dark.ts`. */
export const dimRelation: Candle = {
  name: "The Dim Relation",
  rule: "The castle is dark. You see by your own light, and by dead enemies.",
  riches: 0.05,
  flame: "#a9b8ff",
}
