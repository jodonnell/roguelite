import { Container, type PointData } from "pixi.js"
import {
  asideAt,
  FLOORS,
  SHOULDERS,
  type Tall,
  WALLS,
} from "@/src/sim/foes/tallboyarBody"
import { CELL } from "@/src/sim/grid"
import { mix, smooth } from "../between"
import { createPart, createRibbon } from "../glass/part"
import type { Beat } from "./beat"
import { CHEST_HALVES, HALF_SIZE, MIDDLE } from "./chest"
import { createMitten } from "./mitten"
import { cuff, sleeve } from "./sleeve"

/*
 * As he leans over, his other hand holds on to the wall, and its sleeve is drawn like the
 * string of a bow. When it lets go, he snaps back.
 */

const GRIPS_AFTER = 13
const LETS_GO_FOR = 7
const PIECES = 8
/** How high up the hand is in each storey. */
const HIGH = [FLOORS[0] - 7 * CELL, FLOORS[1] - 6 * CELL, SHOULDERS - CELL]
const USUAL_LONG = 190

export const createBrace = () => {
  const mitten = createMitten(1)
  const end = createPart(cuff).view
  const hand = new Container({ children: [mitten.view, end] })
  const points: PointData[] = Array.from({ length: PIECES + 1 }, (_, i) => ({
    x: i,
    y: 0,
  }))
  const cloth = createRibbon(sleeve, points).view
  const view = new Container({ children: [cloth, hand] })
  let time = 0
  return {
    view,
    step() {
      time += 1
    },
    draw(tall: Tall, beat: Beat, alpha: number) {
      const isLeaning =
        beat.attack === "leans" &&
        (beat.mood === "windup" ||
          (beat.mood === "strike" && beat.steps < LETS_GO_FOR))
      view.visible = isLeaning
      if (!isLeaning) return
      const side = tall.which === 0 ? 1 : -1
      const y = HIGH[tall.storey]
      const half = CHEST_HALVES[Math.min(1, tall.storey)]
      const body = MIDDLE + side * (half - 22) + asideAt(tall, y)
      const wall = WALLS[side > 0 ? 1 : 0] - side * 66
      const steps = beat.steps + alpha
      const isGone = beat.mood === "strike"
      const there = isGone
        ? 1 - smooth(steps / LETS_GO_FOR)
        : smooth(steps / GRIPS_AFTER)
      // It slips, bit by bit, until only the tips of its fingers hold.
      const slips = isGone ? 1 : beat.holds
      const shake = Math.sin(time * 2.1) * 2.4 * slips
      const at = mix(body, wall, there) - side * slips * 26 + shake
      hand.position.set(at, y - 8 * slips)
      // It is drawn to the left, and holds on to what is beyond it.
      hand.scale.set(-side * 0.92, 0.92)
      const grip = there * (1 - slips * 0.72)
      mitten.hold({
        turn: 0.22 - 0.16 * slips,
        fingers: isGone ? 0.5 : mix(0.5, -0.5, grip),
        tip: isGone ? 0.4 : mix(0.1, -1.05, grip) - slips * 0.5,
        thumb: isGone ? -0.9 : mix(-0.8, 0.1, grip),
        light: 0.5 * beat.holds,
      })
      end.scale.set(0.9)
      end.position.set(30, 4)
      const from = at - side * 52
      const wide = Math.max(10, Math.abs(from - body))
      const thick = Math.max(0.55, Math.min(1.25, (USUAL_LONG / wide) ** 0.6))
      cloth.scale.set(HALF_SIZE, HALF_SIZE * thick)
      // The tighter it is, the faster it hums.
      const hums = Math.sin(time * 1.7) * 5 * slips
      points.forEach((point, i) => {
        const along = i / PIECES
        const sags = Math.sin(along * Math.PI)
        point.x = mix(from, body, along) / HALF_SIZE
        point.y = (y + sags * (hums + 22 * (1 - there))) / (HALF_SIZE * thick)
      })
    },
  }
}
