import { type Near, USUAL_NEAR } from "@/src/sim/sight"

/*
 * To compare how near the picture is: `/?debug&near=0` is as far as it was at first, and 3
 * is very near. It is played with the real save, as it changes nothing in it.
 */

const LEVELS = [0, 1, 2, 3] as const

/** How near the address asks for, if it asks. */
export const nearIn = (query: URLSearchParams): Near =>
  (query.has("debug")
    ? LEVELS.find((one) => String(one) === query.get("near"))
    : undefined) ?? USUAL_NEAR
