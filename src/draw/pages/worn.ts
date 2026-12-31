import { Container, Graphics } from "pixi.js"
import { SET_COLORS } from "@/src/draw/gear/colors"
import { createFramed } from "@/src/draw/gear/framed"
import { badgeOf } from "@/src/draw/gear/index"
import { createPart } from "@/src/draw/glass/part"
import { countOf, setNames, sets, WHOLE, type Worn } from "@/src/sim/gear"
import { SLOTS } from "@/src/sim/gear/piece"
import { say } from "./text"

const BEAD = 74
/** Where the first bead is on the rim, and how far apart they are. */
const FIRST_TURN = Math.PI * 0.86
const TURN = -0.46

/** What is worn, as beads on the rim of a round window. */
export const createBeads = (
  worn: Worn,
  { x, y, radius }: Readonly<{ x: number; y: number; radius: number }>,
): Container => {
  const items = SLOTS.flatMap((slot) => worn[slot] ?? [])
  const beads = items.map((item, i) => {
    const turn = FIRST_TURN + TURN * i
    const picture = createFramed(item, BEAD)
    const back = new Graphics().circle(0, 0, BEAD * 0.42).fill("#1f2358")
    const bead = new Container({ children: [back, picture] })
    bead.position.set(x + Math.cos(turn) * radius, y + Math.sin(turn) * radius)
    return bead
  })
  return new Container({ children: beads })
}

/** How much of each set is worn, in one line. With more than two, signs must do. */
export const createSetsLine = (worn: Worn, left: number, y: number) => {
  const view = new Container()
  const counted = setNames
    .map((set) => ({ set, count: countOf(worn, set) }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
  let x = left + 14
  for (const { set, count } of counted) {
    const [bright, pale] = SET_COLORS[set]
    const badge = createPart(badgeOf(set)).view
    badge.scale.set(0.19)
    badge.position.set(x, y)
    view.addChild(badge)
    x += 26
    if (counted.length <= 2) {
      const name = say(sets[set].name, x, y, {
        size: 25,
        color: pale,
        isBare: true,
      })
      name.anchor.set(0, 0.5)
      view.addChild(name)
      x += name.width + 10
    }
    const pips = new Graphics()
    for (let i = 0; i < WHOLE; i += 1) {
      const at = x + 8 + i * 21
      pips.poly([at, y - 8, at + 8, y, at, y + 8, at - 8, y])
      pips.fill(i < count ? bright : "#141336")
      pips.stroke({ color: i < count ? bright : "#55539a", width: 2.5 })
    }
    view.addChild(pips)
    x += WHOLE * 21 + 34
  }
  return view
}
