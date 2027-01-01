import { Container, Graphics, type PointData } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { RIBBON } from "@/src/sim/wild/ribbon"
import { mix, placeOf } from "../between"
import { INK } from "../look"

const CREAM = "#fff3d0"
const LILAC = "#b9a0f0"
const LINKS = 14

/** A ribbon from one place to another, that hangs the lower the more of it there is. */
const drawRibbon = (
  line: Graphics,
  from: PointData,
  to: PointData,
  time: number,
) => {
  const far = Math.hypot(to.x - from.x, to.y - from.y)
  const slack = Math.max(0, 1 - far / RIBBON)
  const at = (part: number) => {
    const sag = Math.sin(part * Math.PI)
    return {
      x: mix(from.x, to.x, part),
      y:
        mix(from.y, to.y, part) +
        sag * (slack * 90 + Math.sin(time / 9 + part * 7) * (2 + slack * 7)),
    }
  }
  const points = Array.from({ length: LINKS + 1 }, (_, i) => at(i / LINKS))
  for (const [width, color] of [
    [15, INK],
    [8.5, CREAM],
  ] as const) {
    line.moveTo(points[0].x, points[0].y)
    for (const { x, y } of points.slice(1)) line.lineTo(x, y)
    line.stroke({ width, color, join: "round", cap: "round" })
  }
  // Every other piece of it shows its other side.
  for (let i = 1; i < LINKS; i += 2) {
    line.moveTo(points[i].x, points[i].y)
    line.lineTo(points[i + 1].x, points[i + 1].y)
  }
  line.stroke({ width: 8.5, color: LILAC, cap: "butt" })
}

/** The bow by which one knows it among the others. */
const createBow = () =>
  new Graphics()
    .poly([-4, 4, -15, 32, -5, 28, 2, 34, 4, 6])
    .poly([4, 4, 17, 30, 8, 29, 2, 35, -3, 6])
    .fill(LILAC)
    .stroke({ color: INK, width: 4.5, join: "round" })
    .poly([0, 0, -14, -17, -34, -15, -37, 0, -32, 15, -13, 15])
    .poly([0, 0, 14, -17, 34, -15, 37, 0, 32, 15, 13, 15])
    .fill(CREAM)
    .stroke({ color: INK, width: 5, join: "round" })
    .poly([-9, -8, 9, -8, 10, 8, -10, 8])
    .fill(LILAC)
    .stroke({ color: INK, width: 4.5, join: "round" })

/** The white flag of one that has had enough. */
const drawFlag = (flag: Graphics, time: number) => {
  const wave = (x: number) => Math.sin(time / 6 - x / 14) * (3 + x / 12)
  flag.clear()
  flag.moveTo(0, 0).lineTo(0, -84).stroke({ color: INK, width: 10 })
  flag.moveTo(0, -2).lineTo(0, -82).stroke({ color: "#c98a4a", width: 4.5 })
  const top = [0, 15, 30, 45, 60].map((x) => [x + 2, -82 + wave(x)])
  const low = [60, 45, 30, 15, 0].map((x) => [x + 2, -44 + wave(x)])
  flag.poly([...top, ...low].flat()).fill("#fff8e6")
  flag.stroke({ color: INK, width: 5, join: "round" })
}

export const createRibbonView = () => {
  const line = new Graphics()
  const trail = new Graphics()
  const bow = createBow()
  const flag = new Graphics()
  const view = new Container({ children: [trail, line, bow, flag] })
  let past: PointData[] = []

  const topOf = (foe: Foe, alpha: number) => {
    const { x, y } = placeOf(foe, alpha)
    return { x, y: y - foe.height }
  }

  return {
    view,
    step({ wild, freeze }: Run) {
      const { tied } = wild ?? {}
      if (!tied || !wild?.flungSteps) past = []
      else if (freeze === 0) {
        past = [...past.slice(-9), { x: tied.x, y: tied.y - tied.height / 2 }]
      }
    },
    draw(run: Run, alpha: number) {
      const { wild, hero, step } = run
      view.visible = wild?.name === "ribbon" && !run.ending
      if (!wild || !view.visible) return
      const { tied, kneeling } = wild
      const time = step + alpha
      flag.visible = !!kneeling
      if (kneeling) {
        const { x, y } = topOf(kneeling, alpha)
        drawFlag(flag, time)
        flag.position.set(x + 8, y + 22)
      }
      line.clear()
      trail.clear()
      const isThere = !!tied && run.rooms[run.at].foes.includes(tied)
      bow.visible = isThere
      if (!tied || !isThere) return
      const at = topOf(tied, alpha)
      bow.position.set(at.x, at.y - 2)
      bow.rotation = Math.sin(time / 13) * 0.09 + tied.vx * 0.012
      const own = placeOf(hero, alpha)
      const hand = { x: own.x + hero.facing * 12, y: own.y - 62 }
      drawRibbon(line, hand, { x: at.x, y: at.y + 4 }, time)
      // It is a comet for as long as it flies.
      past.slice(1).forEach((to, i) => {
        const from = past[i]
        trail.moveTo(from.x, from.y).lineTo(to.x, to.y)
        trail.stroke({
          color: i % 2 ? LILAC : CREAM,
          width: ((i + 2) / past.length) * tied.height * 0.55,
          alpha: 0.14 + i * 0.045,
          cap: "round",
        })
      })
    },
  }
}
