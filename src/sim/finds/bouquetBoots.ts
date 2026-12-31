import { middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, type Grid, isStoneAt } from "@/src/sim/grid"
import { CROWDED, isRootedAt } from "@/src/sim/heroes/knacks/foxglove"
import type { Flower } from "@/src/sim/heroes/knacks/garden/flower"
import type { Run } from "@/src/sim/state"
import type { Find } from "./find"

/** How far a flower gets in a step, about a third as far as the witch. */
const PACE = 3
/** It laces them up first. */
const LACES = 24
const SEES = 1300
/** One that is shut stops so far before its foe, where a light goes through it first. */
const BEFORE = 80
/** Near enough. */
const THERE = 6
/** It climbs so far up or down with each unit that it goes on. */
const CLIMBS = [0, 1, -1, 2, -2, 3, -3, 4, -4]

type Root = Pick<Flower, "x" | "y" | "upX" | "upY">

const isSpiky = (grid: Grid, { x, y, upX, upY }: Root) =>
  cellAt(
    grid,
    Math.floor((x + upX * 4) / CELL),
    Math.floor((y + upY * 4) / CELL),
  ) === "spikes"

/** Where it comes to with a step along what it grows on, or null at an edge. */
const stepAlong = (grid: Grid, flower: Flower, by: number): Root | null => {
  const { upX, upY } = flower
  const [x, y] = upX ? [flower.x, flower.y + by] : [flower.x + by, flower.y]
  for (const up of CLIMBS) {
    const root = { x: x + upX * up, y: y + upY * up, upX, upY }
    const isIn = isStoneAt(grid, root.x + upX, root.y + upY)
    if (!isIn && isRootedAt(grid, root))
      return isSpiky(grid, root) ? null : root
  }
  return null
}

/** How far it has to go to a foe, along what it grows on. */
const wayTo = (run: Run, flower: Flower, foe: Foe): number => {
  const at = middleOf(foe)
  const { hero } = run
  if (flower.upX) return at.y - flower.y
  // An open one wants to get hold of it.
  const before = flower.isOpen ? 0 : hero.x < foe.x ? -BEFORE : BEFORE
  return at.x + before - flower.x
}

const walk = (
  run: Run,
  flower: Flower,
  others: readonly Flower[],
  foe: Foe,
) => {
  const way = wayTo(run, flower, foe)
  if (Math.abs(way) <= THERE) return
  const { grid } = run.rooms[run.at]
  const to = stepAlong(grid, flower, Math.sign(way) * PACE)
  if (!to) return
  const far = (from: Root, other: Flower) =>
    Math.hypot(from.x - other.x, from.y - other.y)
  // They pass each other, but don't come to stand on one spot.
  const isCrowded =
    Math.abs(way) < CROWDED * 2 &&
    others.some(
      (other) =>
        other !== flower &&
        far(to, other) < CROWDED &&
        far(to, other) < far(flower, other),
    )
  if (!isCrowded) Object.assign(flower, to)
}

export const bouquetBoots: Find = {
  name: "Boots for a Bouquet",
  line: "Hand-sewn, all left ones. Flowers are too polite to mention it.",
  does: "Your flowers walk to enemies.",
  more: "Open ones grab whoever they reach.",
  theme: "helpers",
  hero: "foxglove",
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "foxglove") return
    const { flowers } = knack
    const taken = new Set<number>()
    for (const flower of flowers) {
      if (flower.foe !== null || flower.on || flower.steps < LACES) continue
      const far = (foe: Foe) =>
        Math.hypot(foe.x - flower.x, foe.y - flower.y) +
        // Each takes one that no other goes to, if there is one.
        (taken.has(foe.id) ? SEES : 0)
      const [foe] = run.rooms[run.at].foes
        .filter((one) => !one.isCopy && far(one) < SEES * 2)
        .sort((a, b) => far(a) - far(b))
      if (!foe) continue
      taken.add(foe.id)
      walk(run, flower, flowers, foe)
    }
  },
}
