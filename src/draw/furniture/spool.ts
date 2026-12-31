import { Container, Graphics } from "pixi.js"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { ribbonOf, SPOOL_RADIUS } from "@/src/sim/furniture/spool"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const WOOD = ["#c89a6a", "#b4865a", "#d8ac7a"]
const RIBBON = ["#58b8c8", "#48a4b8", "#70ccd4"]
/** How deep the ribbon hangs in its middle, below where it holds a hero. */
const SAG = 9
const WIDE = 20

/** The spool, seen from its end. Its middle is on 0, 0. */
const wheel = cutGlass((cut) => {
  const wide = SPOOL_RADIUS - 3
  cut(ellipse(0, 0, wide, wide, 44), {
    colors: WOOD,
    light: 0.74,
    cut: fan(0, 0, 14),
    lead: 6,
  })
  cut(ellipse(0, 0, wide * 0.76, wide * 0.76, 40), {
    colors: RIBBON,
    light: 0.82,
    cut: fan(0, 0, 7, [wide * 0.34, wide * 0.55]),
    lead: 5,
  })
  for (let i = 0; i < 4; i += 1) {
    const turn = (i / 4) * Math.PI * 2
    const [x, y] = [Math.cos(turn) * wide * 0.92, Math.sin(turn) * wide * 0.92]
    cut(limb([0, 0, x, y], [9, 7]), {
      colors: WOOD,
      light: 0.78,
      cut: strips(turn, 30),
      lead: 4,
    })
  }
  cut(ellipse(0, 0, 15, 15, 16), { colors: WOOD, light: 0.9, lead: 4 })
})

type Spot = Readonly<{ x: number; y: number }>

/** A ribbon of panes, light along its upper edge, which can be stood on. */
const drawRibbon = (
  ribbon: Graphics,
  left: number,
  right: number,
  y: number,
) => {
  ribbon.clear()
  const long = right - left
  const parts = Math.max(1, Math.round(long / 48))
  const at = (i: number): Spot => {
    const part = i / parts
    return { x: left + long * part, y: y + 4 * part * (1 - part) * SAG }
  }
  for (let i = 0; i < parts; i += 1) {
    const [a, b] = [at(i), at(i + 1)]
    ribbon
      .poly([a.x, a.y, b.x, b.y, b.x, b.y + WIDE, a.x, a.y + WIDE])
      .fill([0x48a4b8, 0x58b8c8, 0x3e94aa][i % 3])
      .stroke({ width: 4, color: 0x120c22 })
      .moveTo(a.x, a.y + 3)
      .lineTo(b.x, b.y + 3)
      .stroke({ width: 5, color: 0xffe9a8 })
  }
}

export const spool: FurnitureLook = {
  glasses: [wheel],
  create(piece) {
    const ribbon = new Graphics()
    const roll = createPart(wheel).view
    return {
      view: new Container({ children: [ribbon, roll] }),
      draw(_, blend) {
        const x = piece.wasX + (piece.x - piece.wasX) * blend
        const y = piece.wasY + (piece.y - piece.wasY) * blend
        roll.position.set(x, y - SPOOL_RADIUS)
        roll.rotation = piece.wasTurn + (piece.turn - piece.wasTurn) * blend
        const lies = ribbonOf(piece)
        ribbon.visible = lies.y !== NOWHERE.y && lies.right > lies.left
        if (!ribbon.visible) return
        // It goes on up to the spool, lying on the ground behind the gap.
        drawRibbon(ribbon, lies.left - 6, Math.max(lies.right, x), y)
      },
    }
  },
}
