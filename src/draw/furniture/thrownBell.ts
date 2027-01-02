import { Container, Graphics } from "pixi.js"
import { mix } from "../between"
import { guestWindow, loop } from "../foes/tollcrabGuest"
import { lostBell, TOLLCRAB_SCALE, WINDOW_AT } from "../foes/tollcrab"
import { createPart } from "../glass/part"
import type { FurnitureLook } from "./figure"

/** It rocks for so long after it has come down. */
const ROCKS = 40
/** How wide its shadow is, as it is what hits. */
const HALF = 108
/** The light of its own window falls around that. */
const RIM = "#ffc04a"

/** The bell of the Tollcrab with its window lit, as it comes to fetch somebody. */
export const thrownBell: FurnitureLook = {
  glasses: [lostBell, guestWindow, loop],
  create(piece) {
    const shadow = new Graphics()
    const bell = createPart(lostBell).view
    const window = createPart(guestWindow).view
    window.position.set(WINDOW_AT.x, WINDOW_AT.y)
    window.scale.set(WINDOW_AT.size)
    const top = createPart(loop).view
    top.position.set(0, -176)
    const house = new Container({ children: [top, bell, window] })
    house.scale.set(TOLLCRAB_SCALE)
    return {
      view: new Container({ children: [shadow, house] }),
      draw(_, alpha) {
        const { state, steps, homeY, vx } = piece
        const x = mix(piece.wasX, piece.x, alpha)
        const y = mix(piece.wasY, piece.y, alpha)
        const time = steps + alpha
        house.visible = state !== "aims"
        house.position.set(x, y - 6)
        // It is upright again by the time that it is down.
        const spin = (Math.sign(vx) || 1) * 0.5
        house.rotation =
          state === "flies"
            ? Math.sin(Math.min(1, time / 50) * Math.PI) * spin
            : Math.sin(time * 0.42) * 0.09 * Math.max(0, 1 - time / ROCKS)
        shadow.clear()
        if (state === "lies") return
        const at = state === "aims" ? x : piece.homeX
        const beat = 0.5 + 0.5 * Math.sin(time * 0.35)
        const near = state === "flies" ? 1 : 0.7 + beat * 0.3
        shadow
          .ellipse(at, homeY - 3, HALF, 15)
          .fill({ color: "#1c0a24", alpha: 0.75 * near })
          .stroke({ color: RIM, width: 7, alpha: near })
      },
      lights: () =>
        piece.state === "aims"
          ? []
          : [
              {
                x: piece.x,
                y: piece.y - 50,
                reach: 240,
                color: [1, 0.78, 0.35],
                strength: 0.8,
              },
            ],
    }
  },
}
