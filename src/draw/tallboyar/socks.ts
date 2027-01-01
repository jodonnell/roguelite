import { Container } from "pixi.js"
import { SHOULDERS } from "@/src/sim/foes/tallboyarBody"
import { mix } from "../between"
import { createPart } from "../glass/part"
import { hanging, MIDDLE } from "./chest"

/*
 * As he lets go of all that was put away in him, three hundred years of lost socks fly out
 * and find each other.
 */

const COLORS = [
  "#ffffff",
  "#ffe4a0",
  "#c8f2ff",
  "#f0d4ff",
  "#d4ffdc",
  "#ffdcc8",
]
const LATE = 16
const FLIES_FOR = 74
const DANCES_FOR = 190
const LEAVES_FOR = 40
const SIZE = 1.5

const smooth = (part: number) => part * part * (3 - 2 * part)
const within = (value: number) => Math.max(0, Math.min(1, value))

const createPair = (i: number) => {
  const socks = ([-1, 1] as const).map((side) => {
    const view = createPart(hanging[0]).view
    view.pivot.set(0, 44)
    view.tint = COLORS[i % COLORS.length]
    return { side, view }
  })
  const view = new Container({ children: socks.map((one) => one.view) })
  /** Where the two of them meet: on both sides of his hat and over it, in a bow. */
  const turn = (i + 0.5) / COLORS.length
  const at = {
    x: MIDDLE + (turn - 0.5) * 1420,
    y: SHOULDERS - 420 - Math.sin(turn * Math.PI) * 190,
  }
  return {
    view,
    draw(steps: number) {
      const since = steps - i * LATE
      const flown = within(since / FLIES_FOR)
      const danced = since - FLIES_FOR
      const left = within((danced - DANCES_FOR) / LEAVES_FOR)
      view.visible = since > 0 && left < 1
      if (!view.visible) return
      const part = smooth(flown)
      // They bump into each other, and then they hop about, arm in arm.
      const near = danced > 0 ? 30 + Math.abs(Math.cos(danced * 0.16)) * 12 : 30
      const hop = danced > 0 ? Math.abs(Math.sin(danced * 0.16)) * 34 : 0
      for (const { side, view: sock } of socks) {
        const fromX = MIDDLE + side * (260 + ((i * 197) % 420))
        const fromY = SHOULDERS - 60 + ((i * 83) % 120)
        sock.position.set(
          mix(fromX, at.x + side * near, part),
          mix(fromY, at.y, part) - Math.sin(flown * Math.PI) * 210 - hop,
        )
        sock.rotation =
          side * (1 - part) * 9 +
          (danced > 0 ? Math.sin(danced * 0.16 + side) * 0.16 : 0)
        // The toes of both point at each other.
        sock.scale.set(-side * SIZE, SIZE)
        sock.alpha = Math.min(1, since / 8) * (1 - left)
      }
    },
  }
}

export const createSocks = () => {
  const pairs = COLORS.map((_, i) => createPair(i))
  return {
    view: new Container({ children: pairs.map(({ view }) => view) }),
    /** So many steps after he let go of them, or -1 if he still keeps them. */
    draw(steps: number) {
      for (const pair of pairs) pair.draw(steps)
    },
  }
}
