import type { Place } from "./place"
import { quietFloor } from "./quietFloor"

/** By the number of the part. */
export const places: Readonly<Record<number, Place>> = {
  1: quietFloor,
}
