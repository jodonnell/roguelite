import { Container } from "pixi.js"
import { placeOf } from "@/src/draw/between"
import { pane } from "@/src/draw/finds/look"
import { alongLines, line, ring, spot, wash } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { ellipse } from "@/src/draw/glass/shapes"
import { createSpring } from "@/src/draw/spring"
import { countOf, WHOLE } from "@/src/sim/gear"
import { BALL_REACH } from "@/src/sim/gear/powers/skittleAlley"
import type { Run } from "@/src/sim/state"
import { ringOf } from "../look"

/* The ball that somebody in all of the Skittle Alley is while it dashes. */

const GREENS = ["#4a9a5c", "#7cc86c", "#3f8a78"]
const painted = { deep: "#1f4a6e", high: "#e6f6a8", round: 40, hatch: 0.08 }
const inside: Glass = [
  pane(ellipse(0, 0, BALL_REACH - 8), GREENS, {
    light: 1.3,
    outer: 4,
    cut: alongLines([-90, 34, 0, 10, 90, 30], [-90, -34, 0, -12, 90, -40]),
    painted: {
      ...painted,
      strokes: [
        wash([-46, 20, -10, 50, 34, 40], 16, 0.4),
        ...[
          [-14, -34],
          [12, -44],
          [14, -22],
        ].map(([x, y]) => spot(ring(x, y, 8), "ink")),
      ],
    },
  }),
]
/** What of it is seen in front of the hero too, all the way around. */
const rim: Glass = [
  pane(ringOf(0, 0, BALL_REACH - 7, 7), GREENS, {
    light: 1.45,
    outer: 6,
    cut: fan(0, 0, 7),
    painted: {
      ...painted,
      round: 6,
      strokes: [line(ring(0, 0, 69, 69, 0.3, 2.2), 4, { paint: "light" })],
    },
  }),
]
export const ballGlass = [inside, rim]

export const createBallView = () => {
  const behind = createPart(inside).view
  const before = createPart(rim).view
  const back = new Container({ children: [behind] })
  const front = new Container({ children: [before] })
  const grown = createSpring(0, { stiffness: 0.4, damping: 0.6 })
  let turn = 0
  return {
    back,
    front,
    step(run: Run) {
      const { hero, gear } = run
      const isBall =
        hero.move === "dash" && countOf(gear.worn, "skittleAlley") >= WHOLE
      if (isBall && grown.now() < 0.5) grown.set(0.7)
      grown.step(isBall ? 1 : 0)
      turn += hero.vx / BALL_REACH
    },
    draw(run: Run, alpha: number) {
      const size = Math.max(0, grown.now())
      const isSeen = size > 0.12 && !run.ending
      // It is there all the time, unseen, so that its glass is painted before it rolls.
      const isWorn = countOf(run.gear.worn, "skittleAlley") >= WHOLE
      const { x, y } = placeOf(run.hero, alpha)
      // It is ahead of the hero by a step, as in the rules. They lean out of it else.
      const ahead = run.hero.move === "dash" ? run.hero.vx : 0
      for (const view of [back, front]) {
        view.visible = isSeen || isWorn
        view.position.set(x + ahead, y - BALL_REACH * size)
        view.scale.set(size)
        view.alpha = isSeen ? Math.min(1, size * 1.4) : 0
      }
      for (const part of [behind, before]) part.rotation = turn
    },
  }
}
