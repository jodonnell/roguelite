import type { Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Paint } from "../look"

/**
 * Draws a foe that faces right, with the middle of its feet at 0, 0. It is drawn
 * anew when its mood or its attack changes, so it may have a pose for each.
 */
export type FoeLook = (g: Graphics, paint: Paint, foe: Foe) => void
