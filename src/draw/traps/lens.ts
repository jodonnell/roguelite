import { Container, Graphics } from "pixi.js"
import { glassOf, HALF } from "@/src/sim/traps/lens"
import { disc } from "../foes/pieces"
import { ellipse } from "../glass/shapes"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { createSpring } from "../spring"
import { drawRope, redHalo, type TrapLook, warningOf, WARM } from "./figure"
import { EDGE, EMBER } from "../danger/hot"
import { drawSteam } from "../danger/tells"

/** The lens from the side of the room, with its handle up. */
const ring: Glass = [
  {
    points: ellipse(0, 0, 62, 62, 26),
    colors: ["#ffcf4a", "#e39a35", "#ffb93a"],
    light: 1.1,
    outer: 5.5,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1) * 12),
  },
  {
    points: ellipse(0, 0, 46, 46, 24),
    colors: ["#bfe8ff", "#9ad4f8", "#d8f4ff", "#a8dcf4"],
    light: 1.2,
    outer: 4,
    cut: (x, y) =>
      Math.hypot(x, y) < 18
        ? 9
        : Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1.06) * 7),
  },
]
/** What it hangs in: a fork, that doesn't turn with it. */
const fork: Glass = [
  {
    points: [
      -11, -104, 11, -104, 13, -80, 60, -58, 80, -20, 80, 8, 66, 8, 64, -16, 48,
      -46, 0, -64, -48, -46, -64, -16, -66, 8, -80, 8, -80, -20, -60, -58, -13,
      -80,
    ],
    colors: ["#b8703a", "#a86432"],
    light: 0.9,
    outer: 5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -40 ? 0 : 2),
  },
  ...[-73, 73].map((x) => disc(x, 0, 13, 13, "#ffcf4a", { outer: 4.5 })),
]

type Light = "wanders" | "warns" | "burns"
const BEAM: Readonly<Record<Light, readonly [string, number]>> = {
  wanders: ["#fff2b8", 0.26],
  warns: ["#ffb648", 0.36],
  burns: ["#ffc860", 0.62],
}

/** So finely the ground is looked for, in pixels. */
const FINE = 4

export const lens: TrapLook = {
  glasses: [ring, fork],
  splinters: ["#d8f4ff", "#9ad4f8", "#ffcf4a"],
  create({ box }, ceiling, isStone) {
    const { x, y } = glassOf({ box })
    const beam = new Graphics()
    const halo = redHalo(ring)
    const glass = new Container({
      children: [halo, createPart(ring).view],
      x,
      y,
    })
    const holder = createPart(fork).view
    const rope = new Graphics()
    const top = ceiling(x, y)
    drawRope(rope, x, top, y - 96)
    rope.visible = top < y - 96
    const tilt = createSpring(0, { stiffness: 0.12, damping: 0.8 })
    let spot = 0
    let floor = box.bottom
    let heat = 0
    return {
      view: new Container({ children: [rope, beam, holder, glass] }),
      draw(trap, aim, time) {
        const warned = warningOf(trap)
        const { mood, moodSteps } = trap
        const isBurning = mood === "strike"
        heat = isBurning ? 1 : warned
        const down = box.bottom - y
        glass.rotation = tilt.step(-Math.atan2(aim, down) * 0.8)
        // Where there is a hill, the light ends on top of that.
        const asideAt = (low: number) => (aim * (low - y)) / down
        floor = box.bottom
        while (floor > y && isStone(x + asideAt(floor), floor - FINE)) {
          floor -= FINE
        }
        const at = asideAt(floor)
        spot = at
        holder.position.set(x, y)
        halo.alpha = isBurning ? 1 : warned * 0.8
        beam.clear()
        if (mood === "rest" && moodSteps > 10) return
        const look: Light = isBurning
          ? "burns"
          : warned > 0
            ? "warns"
            : "wanders"
        const [color, alpha] = BEAM[look]
        const end = HALF * (isBurning ? 1 : 1.7 - warned * 0.7)
        const steady = isBurning ? 1 + Math.sin(time * 2.3) * 0.08 : 1
        // It is cut into panes from side to side, as all light is here.
        const cuts = 3
        for (let i = 0; i < cuts; i += 1) {
          const [a, b] = [i / cuts, (i + 1) / cuts].map((part) => part * 2 - 1)
          const pane = [
            x + a * 42,
            y + 20,
            x + b * 42,
            y + 20,
            x + at + b * end * steady,
            floor,
            x + at + a * end * steady,
            floor,
          ]
          beam.poly(pane).fill({ color, alpha: alpha * (i === 1 ? 1.25 : 1) })
          if (look === "wanders") continue
          beam.poly(pane).stroke({ color: INK, width: 3, alpha: 0.4 })
        }
        if (isBurning) {
          beam
            .poly([
              x - 12,
              y + 20,
              x + 12,
              y + 20,
              x + at + 15,
              floor,
              x + at - 15,
              floor,
            ])
            .fill({ color: "#fff4d0", alpha: 0.9 })
        }
        const edge = [
          [x - 42, y + 20, x + at - end, floor],
          [x + 42, y + 20, x + at + end, floor],
        ]
        for (const line of look === "wanders" ? [] : edge) {
          beam
            .poly(line, false)
            .stroke({ color: EMBER, width: 5, alpha: 0.4 + heat * 0.6 })
        }
        // The floor begins to smoke where it burns.
        if (warned > 0)
          drawSteam(
            beam,
            { x: x + at, top: floor - 170, bottom: floor },
            warned,
            time,
          )
        const pool = 10 + heat * 3
        beam.ellipse(x + at, floor - 3, end + 6, pool)
        beam.fill({
          color: isBurning ? "#fff4d0" : color,
          alpha: 0.5 + heat * 0.4,
        })
        beam.stroke({
          color: look === "wanders" ? "#ffe9a0" : EDGE,
          width: 3,
        })
      },
      lights: () => [
        {
          x: x + spot,
          y: floor - 20,
          reach: 190 + heat * 120,
          color: WARM,
          strength: 0.5 + heat * 0.6,
        },
      ],
    }
  },
}
