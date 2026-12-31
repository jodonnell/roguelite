import { Container } from "pixi.js"
import { prizeOf } from "@/src/sim/champions/crown"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { line, ring } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { lootGlass } from "../things/loot"
import { words } from "../words"
import { gilded, GOLD } from "./dress"

/** Something to wear, but nobody knows what: a clasp with an open question on it. */
const clasp: Glass = [
  {
    points: ring(0, -17, 18, 20).slice(0, 32),
    colors: [GOLD],
    light: 1.2,
    outer: 4,
    painted: gilded(),
  },
  {
    points: ring(0, -17, 12, 14).slice(0, 32),
    colors: ["#6a48d0"],
    light: 1.25,
    outer: 2.6,
    painted: {
      deep: "#241070",
      high: "#d8b0ff",
      round: 9,
      strokes: [
        line([-5, -22, -1, -27, 5, -24, 3, -18, 0, -15, 0, -13], 3.4, {
          paint: "#fff6dc",
          width: [3.4],
        }),
        line([0, -8.6, 0.2, -8], 4, { paint: "#fff6dc", width: [4] }),
      ],
    },
  },
]

const GAP = 16
const TALL = 36

/** What a champion will leave, side by side, around 0, 0. */
export const createPrize = (run: Run, foe: Foe): Container => {
  preloadGlass([clasp])
  const { gold, hasCake, hasPiece } = prizeOf(run, foe)
  const row = new Container()
  let x = 0
  const put = (what: Container, wide: number, y: number) => {
    what.position.set(x + wide / 2, y)
    row.addChild(what)
    x += wide + GAP
  }
  put(createPart(lootGlass.coin).view, 28, 0)
  x -= GAP - 6
  const count = words(String(gold), 0, 0, {
    size: 30,
    color: "#ffe08a",
    hasEdge: true,
  })
  put(count, count.width, 0)
  if (hasCake) put(createPart(lootGlass.cake).view, 42, TALL / 2)
  if (hasPiece) put(createPart(clasp).view, 38, TALL / 2)
  for (const one of row.children) one.x -= (x - GAP) / 2
  return row
}
