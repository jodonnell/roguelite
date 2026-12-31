import { Container, Graphics } from "pixi.js"
import { HOUSE_HOOK } from "@/src/sim/furniture/ownHouse"
import { mix } from "../between"
import { lostBell } from "../foes/tollcrab"
import { createPart } from "../glass/part"
import { INK } from "../look"
import type { FurnitureLook } from "./figure"

/** So that it fills the box that it hits with. */
const SCALE = 0.62
/** Its rope begins so far over its brim. */
const CROWN = 184 * SCALE
const RUNG_STEPS = 30

/** The bell of the Tollcrab, on its rope, with a glow that tells whose side it is on. */
export const ownHouse: FurnitureLook = {
  glasses: [lostBell],
  create(piece) {
    const rope = new Graphics()
    const glow = new Graphics()
    const bell = createPart(lostBell).view
    const swinging = new Container({ children: [glow, bell] })
    bell.scale.set(SCALE)
    let rung = 0
    return {
      view: new Container({ children: [rope, swinging] }),
      step() {
        rung = Math.max(0, rung - 1)
      },
      told() {
        rung = RUNG_STEPS
      },
      draw(_, alpha) {
        const x = mix(piece.wasX, piece.x, alpha)
        const y = mix(piece.wasY, piece.y, alpha)
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        swinging.position.set(x, y - 6)
        bell.rotation = turn + Math.sin(rung * 0.9) * 0.006 * rung
        const isDanger = piece.state === "swings" || piece.state === "drawn"
        const color = piece.state === "sent" ? "#ffe27a" : "#ff5a3c"
        glow.clear()
        if (isDanger || piece.state === "sent") {
          for (const [reach, part] of [
            [104, 0.12],
            [88, 0.18],
          ]) {
            glow.circle(0, -70, reach).fill({ color, alpha: part })
          }
        }
        rope.clear()
        const top = { x: piece.homeX, y: HOUSE_HOOK }
        for (const [width, paint] of [
          [13, INK],
          [6, "#e0385a"],
        ] as const) {
          rope
            .moveTo(top.x, top.y)
            .lineTo(x + Math.sin(turn) * CROWN, y - Math.cos(turn) * CROWN)
            .stroke({ color: paint, width, cap: "round" })
        }
      },
    }
  },
}
