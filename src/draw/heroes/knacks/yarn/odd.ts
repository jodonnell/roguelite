import { Container, type Graphics, type PointData } from "pixi.js"
import type { Thing } from "@/src/sim/finds/find"
import { foeWith } from "@/src/sim/foes/foe"
import type { Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "../../../between"
import { lampEye } from "../../../glass/gaze"
import { createPart } from "../../../glass/part"
import type { Glass } from "../../../glass/paintPart"
import { INK } from "../../../look"
import { BIG_BALL, bigBall, bigThimble } from "./oddGlass"

/*
 * What the finds that only she is offered make of her yarn: a foe in a ball, a thimble
 * on her head as she flies, and wire instead of a thread.
 */

/** Whoever is in the ball looks out of it, and sees stars. */
const dizzyEyes: Glass = [-1, 1].flatMap((side) =>
  lampEye(
    {
      x: side * 17,
      y: 0,
      size: 12,
      color: "#ffd45a",
      high: "#fff6d0",
      inward: side < 0 ? 1 : -1,
      dark: "#2a0f3c",
    },
    "dazed",
  ),
)
export const oddPictures = [bigBall, bigThimble, dizzyEyes]

/** For so many steps it is wound up, and it swells a little as it is done. */
const WINDS = 9
const SMALL_THIMBLE = 0.27
const LARGE_THIMBLE = 0.84
/** So far before her middle it is as she flies: over her head, as a helmet. */
const AHEAD = 104

type Ball = Readonly<{ view: Container; wool: Container; eyes: Container }>

export const createOdd = () => {
  const balls = new Container()
  const seen = new Map<Thing, Ball>()
  const small = createPart(bigThimble).view
  const large = createPart(bigThimble).view
  small.scale.set(SMALL_THIMBLE)
  let grown = 0

  const add = (thing: Thing): Ball => {
    const wool = createPart(bigBall).view
    const eyes = createPart(dizzyEyes).view
    const view = new Container({ children: [wool, eyes] })
    const one = { view, wool, eyes }
    seen.set(thing, one)
    balls.addChild(view)
    return one
  }

  return {
    balls,
    /** It lies on her bag, and as she flies it is before her. */
    small,
    large,
    step(yarn: Yarn) {
      const isFlying = yarn.pull?.kind === "stitch"
      grown += ((isFlying ? 1 : 0) - grown) * 0.35
    },
    draw(run: Run, bag: PointData, alpha: number) {
      const here = run.finds.things.filter(
        ({ find, foe }) => find === "catsHelp" && foeWith(run, foe),
      )
      for (const [thing, { view }] of seen) {
        if (here.includes(thing)) continue
        view.destroy({ children: true })
        seen.delete(thing)
      }
      for (const thing of here) {
        const { view, wool, eyes } = seen.get(thing) ?? add(thing)
        const { x, y } = placeOf(thing, alpha)
        const old = thing.age + alpha
        const part = clamp01(old / WINDS)
        const size = (thing.reach / BIG_BALL) * part
        const over = 1 + 0.16 * Math.sin(part * Math.PI)
        const isRolling = thing.since !== null
        // Shortly before it comes undone, whoever is in it stirs.
        const left = thing.lasts - old
        const stirs = !isRolling && left < 24 ? Math.sin(old * 1.3) * 0.12 : 0
        view.position.set(x, y)
        view.scale.set(size * over)
        const far = isRolling ? x / thing.reach : 0
        wool.rotation = far + (1 - part) * -5 + stirs
        eyes.position.set(0, -6)
        eyes.rotation = isRolling ? far : stirs
      }
      const { hero } = run
      const isWorn = run.finds.has.includes("knightsThimble") && !run.ending
      small.visible = isWorn && grown < 0.4
      small.position.set(bag.x - hero.facing * 3, bag.y - 22)
      small.rotation = -hero.facing * 0.3
      large.visible = isWorn && grown > 0.1
      const { x, y } = placeOf(hero, alpha)
      const way = Math.atan2(hero.vy, hero.vx)
      large.position.set(
        x + Math.cos(way) * AHEAD,
        y - hero.height / 2 + Math.sin(way) * AHEAD,
      )
      large.rotation = way + Math.PI / 2
      large.scale.set(LARGE_THIMBLE * grown)
    },
  }
}

/** Thin, tight and bright, and a gleam runs along it. */
export const drawWire = (
  g: Graphics,
  from: PointData,
  to: PointData,
  time: number,
) => {
  const line = (width: number, color: string, alpha = 1) =>
    g
      .moveTo(from.x, from.y)
      .lineTo(to.x, to.y)
      .stroke({ width, color, alpha, cap: "round" })
  line(26, "#fff2b8", 0.12)
  line(14, "#fff2b8", 0.2)
  line(8, INK)
  line(4, "#ffe9a0")
  const far = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y))
  const at = (part: number) => ({
    x: from.x + (to.x - from.x) * part,
    y: from.y + (to.y - from.y) * part,
  })
  const [start, end] = [(time * 11) % (far + 160), 90]
  const a = at(clamp01((start - end) / far))
  const b = at(clamp01(start / far))
  g.moveTo(a.x, a.y)
    .lineTo(b.x, b.y)
    .stroke({ width: 5, color: "#ffffff", cap: "round" })
}
