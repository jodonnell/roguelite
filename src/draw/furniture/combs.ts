import { Container, Graphics } from "pixi.js"
import type { FurnitureName } from "@/src/sim/furniture"
import type { Ledge } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { ledgesOf } from "@/src/sim/stepFurniture"
import { combNow, LIP_TOP, slimEdge } from "../glass/edges"

/*
 * The slim comb of ice on furniture that holds the hero and has none in its own
 * picture. It lies where the rules have the ledge, goes wherever that goes, and is gone
 * once it holds nobody.
 */

const BARE: ReadonlySet<string> = new Set<FurnitureName>([
  "airFerry",
  "awning",
  "bud",
  "chandelier",
  "cheese",
  "chimneyPot",
  "countingBeads",
  "diary",
  "doorstop",
  "greatButton",
  "lastingHour",
  "looseSlab",
  "modelCastle",
  "mothShelf",
  "oldVane",
  "quiltBreath",
  "restlessLid",
  "rose",
  "seesaw",
  "smokingChimney",
  "spool",
  "suds",
  "tableForTwo",
  "towerClock",
  "turnpole",
  "typeKey",
  "warmBed",
])

/** What the ice of a ledge looks like while there is a fight, for that of furniture. */
const IN_FIGHT = [0.66, 0.74, 0.78]
const mixTint = (part: number) =>
  IN_FIGHT.reduce(
    (tint, left) => tint * 256 + Math.round(255 * (1 - (1 - left) * part)),
    0,
  )
/** What is as narrow as this is no ledge yet. */
const NARROWEST = 8

type Comb = { view: Graphics; wide: number; was: Ledge; now: Ledge }

const paint = ({ view }: Comb, wide: number) => {
  const points = [...slimEdge(0, wide, LIP_TOP)]
  view
    .clear()
    .poly(points)
    .stroke({ color: "#0d0a1c", width: 8, join: "round" })
    .poly(points)
    .fill(combNow())
}

const between = (from: number, to: number, part: number) =>
  from + (to - from) * part

export const createCombs = () => {
  const view = new Container()
  const combs = new Map<string, Comb>()

  const add = (key: string, now: Ledge) => {
    const comb = { view: new Graphics(), wide: 0, was: now, now }
    // They have too many corners for Pixi to draw them with all else by itself.
    comb.view.context.batchMode = "batch"
    view.addChild(comb.view)
    combs.set(key, comb)
    return comb
  }

  return {
    view,
    /** In a fight they are no brighter than the ledges of the room. */
    hold(part: number) {
      view.tint = mixTint(Math.min(1, part))
    },
    enter() {
      for (const comb of combs.values()) comb.view.destroy()
      combs.clear()
    },
    step(run: Run) {
      for (const { piece, which, left, right, y } of ledgesOf(run)) {
        if (!BARE.has(piece.kind)) continue
        // Nobody is to see it before somebody has stood on it: that is its secret.
        if (piece.kind === "mothShelf" && piece.state === "") continue
        const key = `${piece.id} ${which}`
        const now = { left, right, y }
        const comb = combs.get(key) ?? add(key, now)
        comb.was = Math.abs(comb.now.y - y) < CELL ? comb.now : now
        comb.now = now
      }
    },
    draw(alpha: number) {
      for (const comb of combs.values()) {
        const { was, now } = comb
        const left = between(was.left, now.left, alpha)
        const wide = Math.round(between(was.right, now.right, alpha) - left)
        comb.view.visible = wide > NARROWEST
        comb.view.position.set(left, between(was.y, now.y, alpha))
        if (!comb.view.visible || wide === comb.wide) continue
        comb.wide = wide
        paint(comb, wide)
      }
    },
  }
}
