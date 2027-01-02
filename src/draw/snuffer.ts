import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { CONE, crookAt } from "@/src/sim/foes/insomniarchAttacks"
import { type Vigil, vigilOf } from "@/src/sim/foes/insomniarchEars"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { line, round, spot, wash } from "./glass/brush"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { soften } from "./glass/shapes"
import { INK } from "./look"

const DANGER = "#ff3a1e"
const { half, high } = CONE

/** What one puts out candles with, if they are as large as people. From its rim up. */
const cone: Glass = [
  {
    points: soften([
      -half,
      0,
      -half + 6,
      -18,
      -40,
      -66,
      -20,
      -116,
      -9,
      -high,
      9,
      -high,
      20,
      -116,
      40,
      -66,
      half - 6,
      -18,
      half,
      0,
      0,
      9,
    ]),
    colors: ["#e8a038", "#f6c050"],
    light: 1.28,
    cut: (_, y) => (y > -26 ? 1 : 0),
    outer: 7,
    inner: 3.6,
    painted: {
      deep: "#8a2f5c",
      high: "#fff6c0",
      round: 22,
      hatch: 0.1,
      strokes: [
        line([-34, -60, 0, -52, 34, -60], 3.4),
        line([26, -96, 40, -56, 52, -30], 6, { paint: "light" }),
        wash([-54, -8, 0, 2, 54, -8], 9, 0.4),
        // A moth is engraved on it, as they come to candles too.
        spot(
          [
            0, -84, 15, -96, 18, -80, 4, -74, 0, -70, -4, -74, -18, -80, -15,
            -96,
          ],
          "ink",
          { strength: 0.6 },
        ),
      ],
    },
  },
  {
    points: round(0, -high - 6, 12),
    colors: ["#ffe08a"],
    light: 1.4,
    outer: 5,
    painted: { deep: "#8a2f5c", high: "#fffbe0", round: 6 },
  },
]

const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind, vigil }) => kind === "insomniarch" && vigil)

type Held = Readonly<{ x: number; y: number; turn: number }>

/** Over his shoulder, unless the rules have it somewhere. */
const placeOf = (foe: Foe, { cone: at }: Vigil): Held => {
  const { x, y, facing, attack, mood } = foe
  const along = crookAt(foe)
  if (along !== null)
    return { x: along - facing * 30, y: y - 34, turn: facing * 1.57 }
  if (attack === "crook" && mood !== "idle") {
    return mood === "windup"
      ? { x: x - facing * 120, y: y - 60, turn: -facing * 1.9 }
      : { x: x + facing * 250, y: y - 34, turn: facing * 1.57 }
  }
  if (at) return { ...at, turn: 0 }
  // It has slipped out of his hands, and lies behind him.
  if (attack === "topple" && mood !== "windup")
    return { x: x - facing * 130, y: y - 34, turn: -facing * 1.9 }
  return {
    x: x - facing * 92,
    y: y - 300,
    turn: -facing * 0.66,
  }
}

/** The pole with the snuffer of the Insomniarch, where the rules have it. */
export const createSnufferView = () => {
  const view = new Container()
  const pole = new Graphics()
  const halo = createHalo(cone)
  const bell = new Container({ children: [halo, createPart(cone).view] })
  view.addChild(pole, bell)
  view.visible = false
  let now: Held | null = null
  let was: Held | null = null
  let shakes = 0
  return {
    view,
    step(run: Run) {
      const him = himIn(run)
      if (run.events.some(({ type }) => type === "room") && him)
        preloadGlass([cone])
      if (!him) {
        now = null
        return
      }
      const vigil = vigilOf(him)
      const to = placeOf(him, vigil)
      was = now ?? to
      const isFast = him.mood === "strike"
      const part = !now || isFast ? 1 : 0.24
      const from = now ?? to
      now = {
        x: from.x + (to.x - from.x) * part,
        y: from.y + (to.y - from.y) * part,
        turn: from.turn + (to.turn - from.turn) * (isFast ? 0.5 : 0.24),
      }
      shakes *= 0.86
      const hasLanded = run.events.some(
        (event) => event.type === "antic" && event.what === "snuffs",
      )
      if (hasLanded) shakes = 1
    },
    draw(run: Run, alpha: number) {
      const him = himIn(run)
      view.visible = !!him && !!now && !!was
      if (!him || !now || !was) return
      const x = mix(was.x, now.x, alpha)
      const y = mix(was.y, now.y, alpha)
      const turn = mix(was.turn, now.turn, alpha)
      const isWarning = him.mood === "windup" && him.attack !== "sheep"
      const isHot =
        him.mood === "strike" &&
        (him.attack === "snuff" || him.attack === "crook")
      bell.position.set(x, y)
      bell.rotation = turn + Math.sin(run.step * 1.6) * shakes * 0.07
      bell.scale.set(1 + shakes * 0.09, 1 - shakes * 0.12)
      halo.tint = isWarning || isHot ? DANGER : "#ffcf6a"
      halo.alpha = isHot ? 1 : isWarning ? 0.8 : 0.25
      const top = {
        x: x + Math.sin(turn) * (high + 10),
        y: y - Math.cos(turn) * (high + 10),
      }
      const held = {
        x: mix(him.wasX, him.x, alpha) + him.facing * 34,
        y: mix(him.wasY, him.y, alpha) - 176,
      }
      pole.clear()
      const hand =
        him.attack === "topple" && him.mood !== "windup"
          ? { x: x - Math.sin(turn) * 90, y: y + Math.cos(turn) * 90 }
          : held
      for (const [color, width] of [
        [INK, 17],
        ["#9a6ad0", 8],
        ["#e2c8ff", 2.6],
      ] as const) {
        pole.moveTo(hand.x, hand.y)
        pole.lineTo(top.x, top.y)
        pole.stroke({ color, width, cap: "round" })
      }
    },
  }
}
