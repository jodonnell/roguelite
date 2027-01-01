import { Container, Graphics, type PointData } from "pixi.js"
import { hasteOf } from "@/src/sim/haste"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "./between"
import { heroLooks } from "./heroes"
import { INK } from "./look"

/*
 * How one sees that a hero has wings on its feet, where a room is won: each step leaves
 * a pane of light on the floor, and a scarf flies behind it. Neither is there otherwise.
 */

/** A step is this far from the last, and its light stays for so long. */
const STRIDE = 96
const STAYS = 20
const LIGHT = "#ffe9a8"
/** The scarf goes by where its end has been, so many steps long. */
const LONG = 9
const WIDE = 11
const FLUTTERS = 7

type Tread = { x: number; y: number; tilt: number; age: number; much: number }

export const createHasteView = () => {
  const treads = new Graphics()
  const scarf = new Graphics()
  const back = new Container({ children: [treads, scarf] })
  let seen: Run | null = null
  let at = -1
  let left: Tread[] = []
  let gone = 0
  /** Where its back was in the last steps, the latest first. */
  let trail: PointData[] = []
  let much = 0
  let wasMuch = 0

  const drawTreads = (alpha: number) => {
    treads.clear()
    for (const { x, y, tilt, age, much: strong } of left) {
      const part = Math.max(0, 1 - (age + alpha) / STAYS)
      const half = 20 + 16 * (1 - part)
      const slant = (way: number) => y - tilt * half * way
      // It lies flat on the floor, as a sliver of glass does.
      treads
        .poly([x - half, slant(-1), x, y - 9 * part, x + half, slant(1)])
        .poly([x - half, slant(-1), x, y + 5, x + half, slant(1)])
        .fill({ color: LIGHT, alpha: 0.75 * part * strong })
    }
  }

  const drawScarf = (run: Run, alpha: number, from: PointData) => {
    scarf.clear()
    const now = mix(wasMuch, much, alpha)
    if (now < 0.05 || trail.length < 3) return
    /** Where its back was so many steps ago, seen from where it is now. */
    const offAt = (i: number) => {
      const [spot, before] = [trail[i], trail[i + 1] ?? trail[i]]
      const last = placeOf(run.hero, alpha)
      return {
        x: (mix(before.x, spot.x, alpha) - last.x) * now,
        y: (mix(before.y, spot.y, alpha) - last.y) * now,
      }
    }
    const points = trail.map((_, i) => {
      const part = i / (LONG - 1)
      const wave = Math.sin((run.step + alpha) * 0.55 - i * 0.9)
      const off = offAt(i)
      return {
        x: from.x + off.x,
        y: from.y + off.y + (wave * FLUTTERS + 6) * part,
        half: WIDE * (0.4 + 0.3 * part),
      }
    })
    const upper = points.flatMap((one) => [one.x, one.y - one.half])
    const lower = points
      .toReversed()
      .flatMap((one) => [one.x, one.y + one.half])
    const [main, light] = heroLooks[run.heir.hero].bladeLight
    scarf
      .poly([...upper, ...lower])
      .fill({ color: light ?? main, alpha: Math.min(1, now * 2) })
      .stroke({
        color: INK,
        width: 4,
        join: "round",
        alpha: Math.min(1, now * 2),
      })
  }

  return {
    view: back,
    step(run: Run) {
      const { hero } = run
      if (seen !== run || at !== run.at) {
        seen = run
        at = run.at
        left = []
        trail = []
        gone = 0
      }
      for (const tread of left) tread.age += 1
      left = left.filter(({ age }) => age < STAYS)
      wasMuch = much
      const isFast = hasteOf(hero) > 1
      much = mix(much, isFast ? hero.haste : hero.isGrounded ? 0 : much, 0.25)
      trail.unshift({ x: hero.x, y: hero.y })
      trail = trail.slice(0, LONG)
      if (!isFast || !hero.isGrounded) return
      gone += Math.abs(hero.x - hero.wasX)
      if (gone < STRIDE) return
      gone = 0
      const { x, y, tilt, haste } = hero
      left.push({ x, y, tilt, age: 0, much: haste })
    },
    draw(run: Run, alpha: number, from: PointData) {
      drawTreads(alpha)
      drawScarf(run, alpha, from)
    },
  }
}
