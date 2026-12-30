import { INK } from "../look"
import type { FoeLook } from "./look"

/** The books that are bound up in it, from the bottom up. */
const TOMES = [
  { width: 108, height: 32, color: "#8a4f7d" },
  { width: 96, height: 26, color: "#3f7f86" },
  { width: 104, height: 30, color: "#c9713f" },
]
/** How high it stands, and how far the books gape, in each mood. */
const POSE = {
  idle: { legs: 16, gape: 0 },
  windup: { legs: 5, gape: -4 },
  strike: { legs: 26, gape: 9 },
  rest: { legs: 7, gape: 0 },
}

export const omnibus: FoeLook = (g, paint, { mood }) => {
  const { legs, gape } = POSE[mood]
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  for (const x of [-34, 14]) {
    g.roundRect(x, -legs - 6, 20, legs + 6, 6).fill(paint(INK))
  }
  let y = -legs
  TOMES.forEach(({ width, height, color }, i) => {
    const left = -width / 2 + (i === 1 ? 5 : 0)
    // The pages look out in front, and the spine is at its back.
    g.roundRect(left, y - height, width, height, 7)
      .fill(paint(color))
      .stroke(ink)
    g.rect(left + 22, y - height + 7, width - 22, height - 14)
      .fill(paint("#fff3d6"))
      .stroke({ ...ink, width: 3 })
    g.rect(left + 8, y - height + 4, 5, height - 8).fill(paint("#ffd98a"))
    y -= height + gape
  })
  // Its mouth is where two of the books part.
  const mouth = -legs - TOMES[0].height - gape / 2
  for (let x = -6; x < 46; x += 13) {
    g.poly([x, mouth - 5, x + 12, mouth - 5, x + 6, mouth + 9])
      .fill(paint("#ffffff"))
      .stroke({ ...ink, width: 2 })
  }
  // One strap holds it all together, and strains before it leaps.
  const top = y + gape
  g.rect(-24, top - 3, 13, -legs - top + 5)
    .fill(paint("#5a3a2a"))
    .stroke({ ...ink, width: 3 })
  g.roundRect(-29, (top - legs) / 2 - 11, 23, 22, 4)
    .fill(paint("#ffd24d"))
    .stroke({ ...ink, width: 4 })
  const isAngry = mood === "windup" || mood === "strike"
  for (const x of [12, 38]) {
    g.circle(x, top - 4, 12)
      .fill(paint(isAngry ? "#ffb03c" : "#ffffff"))
      .stroke({ ...ink, width: 4 })
    if (mood === "rest") g.rect(x - 10, top - 6, 20, 5).fill(paint(INK))
    else g.circle(x + 4, top - 4, 5).fill(paint(INK))
  }
}
