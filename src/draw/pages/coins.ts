import { clamp01 } from "@/src/draw/between"

/** So many coins lie in a heap that has this much of all. */
export const coinsIn = (gold: number, all: number) =>
  1 + Math.round(clamp01(gold / Math.max(1, all)) * 8)
