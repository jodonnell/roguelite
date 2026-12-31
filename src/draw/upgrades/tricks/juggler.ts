import { Container } from "pixi.js"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { ellipse } from "@/src/draw/glass/shapes"
import { ballsOf, type Way } from "@/src/sim/tricks/bought/juggler"
import type { TrickView } from "./look"

/** Each way to hit has a color of its own. */
const COLORS: Readonly<Record<Way, readonly string[]>> = {
  swing: ["#ffd45a", "#fff8d0"],
  plunge: ["#7ac0ff", "#d4ecff"],
  knack: ["#f48ae0", "#ffd0f4"],
  shot: ["#8ce89a", "#dcffe0"],
}
const ball = (colors: readonly string[]): Glass => [
  {
    points: ellipse(0, 0, 21, 21, 20),
    colors,
    light: 1.15,
    outer: 4.5,
    cut: (x, y) => (Math.abs(x + y * 0.4) < 6 ? 1 : 0),
  },
]
/** How long one ball is in the air, how high and how wide it goes. */
const AROUND = 54
const [HIGH, WIDE] = [84, 46]

export const createJuggler = (): TrickView => {
  const before = new Container()
  const balls = Object.entries(COLORS).map(([way, colors]) => {
    const { view } = createPart(ball(colors))
    before.addChild(view)
    return { way: way as Way, view }
  })
  return {
    before,
    draw({ run, now, x, y }) {
      const { up, until } = ballsOf(run)
      // Shortly before they drop, they blink.
      const isBlinking = until - now < 50 && Math.floor(now / 5) % 2 === 0
      for (const { way, view } of balls) {
        const place = up.indexOf(way)
        view.visible = place >= 0
        if (place < 0) continue
        const part = (now / AROUND + place / up.length) % 1
        view.position.set(
          x + Math.cos(part * Math.PI * 2) * WIDE,
          y - 128 - Math.abs(Math.sin(part * Math.PI)) * HIGH,
        )
        view.rotation = now * 0.12
        view.alpha = isBlinking ? 0.45 : 1
      }
    },
  }
}
