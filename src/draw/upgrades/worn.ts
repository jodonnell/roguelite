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

const HONEY = "#ffb01e"
const HONEY_LIGHT = "#ffe08a"
const STEAM = "#fff4e0"
/** The edge of a weapon catches the light this often. */
const GLINT_EVERY = 110
const GLINT_STEPS = 16
/** How high the wisps of steam rise. */
const STEAM_HIGH = 62
const WISPS = 3
const SQUARE = 26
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
    const part = (now % GLINT_EVERY) / GLINT_STEPS
    if (part >= 1) return
    const along = Math.min(1, part * 1.6)
    const x = hand.x + (tip.x - hand.x) * along
    const y = hand.y + (tip.y - hand.y) * along
    const size = (9 + level * 2) * Math.sin(part * Math.PI)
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
      .fill("#8a4a9a")
      .stroke({ color: INK, width: 4, join: "round" })
    under
      .moveTo(at.x - size * 0.5, at.y - size * 0.9)
      .lineTo(at.x + size * 0.5, at.y - size * 0.9)
      .stroke({ color: "#ffd45a", width: 4, cap: "round" })
  }

  /** What is kept of the honey runs down from the weapon: the head stays free. */
  const honeyThimble: Wears = ({ run, now, spots: { hand, tip } }) => {
    const { honey } = run.hero
    if (honey === 0) return
    const full = honey / Math.max(1, run.stats.honeyKept)
    for (const [i, long] of [13, 24, 16, 20].entries()) {
      const along = 0.08 + i * 0.13
      // Side by side, also when it points straight up
      const x = hand.x + (tip.x - hand.x) * along + (i - 1.5) * 5
      const y = hand.y + (tip.y - hand.y) * along * 0.6
      const down = long * (0.35 + 0.65 * full) + Math.sin(now * 0.06 + i) * 2
      over
        .moveTo(x, y)
        .lineTo(x, y + down)
        .stroke({ color: HONEY, width: 7, cap: "round" })
      over.circle(x - 1, y + 3, 1.8).fill(HONEY_LIGHT)
    }
  }

  /** The squares that have been hopped, one over the other under the feet. */
  const hopscotch: Wears = ({ run, x, y, now }) => {
    const { hops } = run.hero
    for (let i = 0; i < hops; i += 1) {
      const at = {
        x: x + Math.sin(now * 0.05 - i * 0.7) * 5,
        y: y + 24 + i * (SQUARE + 5),
      }
      const isFull = hops >= run.stats.mostHops
      under.rect(at.x - SQUARE / 2, at.y - SQUARE / 2, SQUARE, SQUARE).stroke({
        color: isFull ? "#ffe08a" : "#ffffff",
        width: 4,
        alpha: 0.85 - i * 0.1,
        join: "round",
      })
    }
  }

  /** In the order in which they lie over each other. */
  const wears = {
    deepPurse,
    hopscotch,
    porridge,
    honeyThimble,
    nimbleWrists,
    whetstone,
  }

  /** Honey holds a foe at its feet, in threads that get thinner. */
  const drawSticky = (run: Run, alpha: number, now: number) => {
    for (const foe of run.rooms[run.at].foes) {
      if (!foe.isSticky) continue
      const { x, y } = placeOf(foe, alpha)
      const wide = foe.width * 0.75
      const left = Math.min(1, foe.heldSteps / 20)
      over
        .ellipse(x, y - 2, wide * (0.6 + 0.4 * left), 9)
        .fill({ color: HONEY, alpha: 0.9 })
        .stroke({ color: INK, width: 3 })
      for (const side of [-0.7, -0.25, 0.3, 0.75]) {
        const high = foe.height * (0.35 + 0.2 * Math.abs(Math.sin(side * 9)))
        const from = x + side * wide
        over
          .moveTo(from, y - 4)
          .quadraticCurveTo(
            from - side * wide * 0.5,
            y - high * 0.4,
            from - side * wide * 0.4 + Math.sin(now * 0.3 + side * 5) * 2,
            y - high,
          )
          .stroke({ color: HONEY, width: 2 + 5 * left, cap: "round" })
      }
      over.ellipse(x - wide * 0.3, y - 5, wide * 0.18, 2).fill(HONEY_LIGHT)
    }
  }

  return {
    behind: under,
    before: over,
    draw(run, alpha, spots) {
      under.clear()
      over.clear()
      const now = run.step + alpha
      drawSticky(run, alpha, now)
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
