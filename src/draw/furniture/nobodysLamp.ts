import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { LAMP_REACH, nobodyIn, setHollow } from "@/src/sim/foes/nobodyMind"
import { reachOf } from "@/src/sim/furniture/nobodysLamp"
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import { mix, placeOf, smooth } from "../between"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { createHollowFigure } from "../hollow"
import { words } from "../words"
import type { FurnitureLook } from "./figure"
import { LANTERN } from "./lantern"

const FLAME: readonly [number, number, number] = [1, 0.82, 0.5]
/** The rail is a slat of the bed, so high over the lamp. */
const RAIL = 66

/** The night under the bed, and how much of it is left once he is gone. */
const NIGHT = { color: "#0b0722", alpha: 0.52 }
const RAYS = 14
/** So long the light takes to get into the last corner. */
const DAWNS = 110
const EVERYWHERE = 2300
const LINES = [
  { text: "There is nobody under the bed.", from: 50, until: 190 },
  { text: "It was me all along.", from: 205, until: 390 },
]

export const nobodysLamp: FurnitureLook = {
  glasses: [LANTERN],
  create(piece) {
    const night = new Graphics()
    const pool = new Graphics()
    const cord = new Graphics()
    const halo = createHalo(LANTERN)
    halo.tint = "#ffcf70"
    const body = new Container({ children: [halo, createPart(LANTERN).view] })
    const says = words("", SCREEN_WIDTH / 2, 330, {
      size: 54,
      color: "#fff0c8",
      hasEdge: true,
    })
    const home = new Container()
    const view = new Container({ children: [night, pool, cord, home, says] })
    const between = new Container({ children: [body] })
    let him: Foe | null = null
    let his: ReturnType<typeof createHollowFigure> | null = null
    let age = 0
    let wasReach = LAMP_REACH
    let reach = LAMP_REACH

    /** He stays, and can be seen by anybody. */
    const stay = () => {
      if (!him) return
      age += 1
      const { hands } = him.hollow ?? {}
      Object.assign(him, {
        attack: "home",
        mood: "idle",
        moodSteps: age,
        wasX: him.x,
        wasY: him.y,
      })
      // First he looks at his hands, and then he waves one of them.
      const wave = age > 150 ? Math.sin(age / 7) * 26 : 0
      const wanted = [
        { x: him.x - 92, y: him.y - 176 },
        { x: him.x + 118 + wave, y: him.y - (age > 130 ? 330 : 176) },
      ] as const
      if (hands) {
        const go = (i: 0 | 1) => ({
          x: mix(hands[i].x, wanted[i].x, 0.08),
          y: mix(hands[i].y, wanted[i].y, 0.08),
        })
        setHollow(him, { hands: [go(0), go(1)] })
      }
      setHollow(him, { light: { x: him.x, y: him.y - 180, reach } })
      if (!his) {
        his = createHollowFigure(1)
        home.addChild(his.view)
      }
      his.step(him, false)
    }

    return {
      view,
      between,
      trembling: [body],
      step(now) {
        const foe = nobodyIn(now)
        // What becomes of him is told of the one who stood here last.
        if (foe) him = { ...foe }
        wasReach = reach
        reach = reachOf(piece)
        if (piece.state !== "free") return
        const part = smooth(Math.min(1, age / DAWNS))
        reach = mix(LAMP_REACH, EVERYWHERE, part)
        stay()
      },
      draw(now, alpha) {
        const { x, y } = placeOf(piece, alpha)
        const isFree = piece.state === "free"
        const isIn = piece.state === "inside" || isFree
        const wide = mix(wasReach, reach, alpha)
        body.visible = !isIn
        body.position.set(x, y)
        body.rotation = mix(piece.wasTurn, piece.turn, alpha)
        halo.alpha = 0.7 + 0.12 * Math.sin(now.step * 0.19)
        const dawn = isFree ? smooth(Math.min(1, age / DAWNS)) : 0
        night.clear()
        night
          .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
          .fill({ color: NIGHT.color, alpha: NIGHT.alpha * (1 - dawn) })
        pool.clear()
        if (wide < 900) night.circle(x, y, wide).cut()
        // Panes of light, so that it is seen where it ends.
        const glimmer = 1 - dawn
        for (let i = 0; i < RAYS; i += 1) {
          const from = (i / RAYS) * Math.PI * 2 + now.step * 0.0012
          const to = from + (Math.PI * 2) / RAYS
          pool
            .moveTo(x, y)
            .arc(x, y, wide, from, to)
            .closePath()
            .fill({
              color: i % 2 ? "#ffb44a" : "#ffdc8a",
              alpha: (i % 2 ? 0.13 : 0.19) * glimmer,
            })
        }
        // It is warmest near the flame.
        for (const near of [0.72, 0.42])
          pool
            .circle(x, y, wide * near)
            .fill({ color: "#ffc868", alpha: 0.08 * glimmer })
        pool
          .circle(x, y, wide)
          .stroke({ color: "#ffe6a4", width: 5, alpha: 0.55 * glimmer })
        cord.clear()
        cord.visible = piece.state === ""
        const top = RAIL
        cord
          .moveTo(x - piece.vx * 7, top)
          .quadraticCurveTo(x - piece.vx * 5, (top + y) / 2, x, y - 62)
          .stroke({ color: "#2a1438", width: 9 })
          .moveTo(x - piece.vx * 7, top)
          .quadraticCurveTo(x - piece.vx * 5, (top + y) / 2, x, y - 62)
          .stroke({ color: "#a87c4a", width: 4 })
        if (him && his) his.draw(him, alpha)
        const told = LINES.find(({ from, until }) => age > from && age < until)
        says.text = told?.text ?? ""
        says.alpha = told
          ? Math.min(1, (age - told.from) / 16, (told.until - age) / 16)
          : 0
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y,
          reach: Math.min(1100, reach * 1.5),
          color: FLAME,
          strength: 1.35,
        },
      ],
    }
  },
}
