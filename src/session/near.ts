import { type Near, USUAL_NEAR } from "@/src/sim/sight"

/*
 * A nearer picture on trial: `/?debug&near=2`. 1 is a little nearer than it was, 2 is as it
 * is meant, and 3 is very near. It is played with the real save, as it changes nothing in it.
 */

const LEVELS = [0, 1, 2, 3] as const

/** How near the address asks for, if it asks. */
export const nearIn = (query: URLSearchParams): Near =>
  (query.has("debug")
    ? LEVELS.find((one) => String(one) === query.get("near"))
    : undefined) ?? USUAL_NEAR
