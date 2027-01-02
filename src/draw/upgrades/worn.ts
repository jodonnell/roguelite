import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { seenOf } from "../gear/seen"
import { INK, type Spots } from "../look"

type WornView = Readonly<{
  behind: Container
  before: Container
  draw: (run: Run, alpha: number, spots: Spots) => void
}>

type Moment = Readonly<{
  run: Run
  /** Where the feet of the hero are now. */
  x: number
  y: number
  now: number
  spots: Spots
}>
type Wears = (moment: Moment, level: number) => void

const STEAM = "#fff4e0"
/** The edge of a weapon catches the light this often, and more so with each whetstone. */
const GLINT_EVERY = 120
const GLINT_STEPS = 16
/** How high the wisps of steam rise. */
const STEAM_HIGH = 62
const WISPS = 3
/** What is there at all times, and so only if it is among the finest. */
const HANGS: readonly string[] = ["deepPurse", "nimbleWrists"]

/** What the family bought, where it is seen on the hero, and on foes. */
export const createWornView = (): WornView => {
  const under = new Graphics()
  const over = new Graphics()

  /** There is a skin on it, and steam over it, for as long as the hero is full. */
  const porridge: Wears = ({ run, now, spots: { crown } }, level) => {
    if (run.hero.health < run.stats.health) return
    const wide = level >= 4 ? 4.5 : 3.2
    for (let i = 0; i < WISPS; i += 1) {
      const part = (now / 70 + i / WISPS) % 1
      const from = crown.y - 8 - part * STEAM_HIGH
      const x = crown.x + (i - 1) * 15 + Math.sin(now * 0.05 + i * 2) * 5
      over
        .moveTo(x, from)
        .bezierCurveTo(x + 11, from - 8, x - 11, from - 18, x + 3, from - 27)
        .stroke({
          color: STEAM,
          width: wide,
          alpha: 0.72 * Math.sin(part * Math.PI),
          cap: "round",
        })
    }
  }

  /** Light runs over the edge, and ends in a star at its tip. */
  const whetstone: Wears = ({ now, spots: { hand, tip } }, level) => {
    const part = (now % (GLINT_EVERY / level)) / GLINT_STEPS
    if (part >= 1) return
    const along = Math.min(1, part * 1.6)
    const x = hand.x + (tip.x - hand.x) * along
    const y = hand.y + (tip.y - hand.y) * along
    const size = (13 + level * 4) * Math.sin(part * Math.PI)
    over.star(x, y, 4, size, size * 0.22, now * 0.02).fill("#ffffff")
  }

  /** A ribbon at the wrist, and one more with each level. */
  const nimbleWrists: Wears = ({ run, now, spots: { hand } }, level) => {
    const { facing, vx, vy } = run.hero
    for (let i = 0; i < level; i += 1) {
      const wave = Math.sin(now * 0.16 + i * 1.7) * 7
      const back = -facing * (15 + Math.abs(vx) * 2.4)
      const down = 17 + i * 9 - vy * 1.6 - Math.abs(vx)
      for (const [width, color] of [
        [8, INK],
        [4.5, ["#ff6a9a", "#ffd45a", "#8ff0d0"][i % 3]],
      ] as const) {
        over
          .moveTo(hand.x, hand.y)
          .quadraticCurveTo(
            hand.x + back * 0.5,
            hand.y + down * 0.3 + wave,
            hand.x + back,
            hand.y + down - wave,
          )
          .stroke({ color, width, cap: "round" })
      }
    }
  }

  /** It hangs at the belt, and is the rounder the more there is in it. */
  const deepPurse: Wears = ({ run, x, y, now }, level) => {
    const { facing, vx } = run.hero
    const size = 10 + level * 1.2 + Math.min(7, run.gold / 45)
    const at = {
      x: x - facing * 25 + Math.sin(now * 0.12) * Math.min(4, Math.abs(vx)),
      y: y - 36,
    }
    under
      .poly([
        at.x - size * 0.7,
        at.y - size * 1.5,
        at.x + size * 0.7,
        at.y - size * 1.5,
        at.x + size * 0.3,
        at.y - size * 0.8,
        at.x - size * 0.3,
        at.y - size * 0.8,
      ])
      .circle(at.x, at.y, size)
      .fill("#4fa05a")
      .stroke({ color: INK, width: 4, join: "round" })
    under
      .moveTo(at.x - size * 0.5, at.y - size * 0.9)
      .lineTo(at.x + size * 0.5, at.y - size * 0.9)
      .stroke({ color: "#ffd45a", width: 4, cap: "round" })
  }

  /** It flies behind in a dash. With the second, its other end does as well. */
  const swallowRibbon: Wears = ({ run, now, spots: { back } }, level) => {
    const { facing, vx, move } = run.hero
    if (move !== "dash") return
    const behind = -(Math.sign(vx) || facing)
    for (let end = 0; end < level; end += 1) {
      const way = end ? 1 : -1
      const wave = Math.sin(now * 0.7 + end * 2) * 12
      const from = { x: back.x, y: back.y - 26 + 20 * end }
      for (const [width, color] of [
        [17, INK],
        [10, end ? "#bfe8ff" : "#4fb4ff"],
      ] as const) {
        under
          .moveTo(from.x, from.y)
          .bezierCurveTo(
            from.x + behind * 70,
            from.y + way * 22 + wave,
            from.x + behind * 140,
            from.y - way * 18 - wave,
            from.x + behind * 210,
            from.y + way * 16 + wave,
          )
          .stroke({ color, width, cap: "round" })
      }
    }
  }

  /** In the order in which they lie over each other. */
  const wears = {
    swallowRibbon,
    deepPurse,
    porridge,
    nimbleWrists,
    whetstone,
  }

  /** Honey holds a foe at its feet, in threads that get thinner. */
  return {
    behind: under,
    before: over,
    draw(run, alpha, spots) {
      under.clear()
      over.clear()
      const now = run.step + alpha
      if (run.ending) return
      const { x, y } = placeOf(run.hero, alpha)
      const seen: ReadonlySet<string> = seenOf(run.gear.worn, run.levels)
      for (const [name, wear] of Object.entries(wears)) {
        if (HANGS.includes(name) && !seen.has(name)) continue
        const level = run.levels[name as keyof typeof wears] ?? 0
        if (level > 0) wear({ run, x, y, now, spots }, level)
      }
    },
  }
}
