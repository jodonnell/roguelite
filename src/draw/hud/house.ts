import type { Graphics } from "pixi.js"

const LEAD = "#120e24"

/** Home, as a house with a light in its door. 0, 0 is its middle. */
export const drawHouse = (g: Graphics) => {
  g.poly([-15, 0, 0, -14, 15, 0, 11, 0, 11, 14, -11, 14, -11, 0])
    .fill("#8f86cf")
    .stroke({ color: LEAD, width: 5, join: "round", alignment: 0 })
  g.rect(-4, 3, 8, 11).fill("#ffe9a8")
}
