import type { PointData } from "pixi.js"

/** Brings something softly to a place. After a second it is there. */
export const follow = (what: PointData, to: PointData, seconds: number) => {
  const part = seconds >= 1 ? 1 : 1 - Math.exp(-seconds * 13)
  what.x += (to.x - what.x) * part
  what.y += (to.y - what.y) * part
}
