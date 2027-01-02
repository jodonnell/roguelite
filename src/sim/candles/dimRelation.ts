import type { Candle } from "./candle"

/** It changes nothing but what is seen: see `src/draw/candles/dark.ts`. */
export const dimRelation: Candle = {
  name: "The Dim View",
  rule: "The castle is dark. Only you and dead enemies give light.",
  riches: 0.05,
  flame: "#a9b8ff",
}
