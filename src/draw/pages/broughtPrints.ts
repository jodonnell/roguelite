import { Container, Graphics } from "pixi.js"
import type { Print } from "@/src/sim/gear/arms"
import { PRICES } from "@/src/sim/gear/wardrobe"
import { nameOfPrint } from "../gear/tells"
import { clamp01, smooth } from "../between"
import { printOf } from "../gear/blueprint"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { createRays } from "../moments/rays"
import { BLUES } from "../gear/colors"
import { INK } from "@/src/draw/look"
import { CREAM } from "./text"

/*
 * The blueprints that an heir had, beside it in its window. Those that came home hang
 * there in their light. The others go dark, and sink, and are struck out like the gold.
 */

/** Where they hang, from where the heir stands. The first is the newest. */
const PLACES = [
  { x: -182, y: -92 },
  { x: 182, y: -92 },
  { x: -150, y: -236 },
  { x: 150, y: -236 },
] as const
const SIZE = 0.5
/** When the first gets there, and how much later each other one does. */
const COMES = 0.35
const APART = 0.3
const LASTS = 0.45
/** So long a lost one is still seen as it was. */
const HELD = 0.4
const SINKS = 26

/** What is still missing for the one that is the nearest to being made, if it is home. */
const tellNext = (prints: readonly Print[], gold: number) => {
  const least = Math.min(...prints.map(({ tier }) => PRICES[tier]))
  return least <= gold
    ? `${least} gold, and it is made`
    : `${least - gold} gold short`
}

/** What became of them, in one line, or null if there was none. */
export const tellPrints = (
  prints: readonly Print[],
  isHome: boolean,
  gold: number,
) => {
  const [first, ...more] = prints
  if (!first) return null
  const isOne = more.length === 0
  const what = isOne
    ? `The blueprint of the ${nameOfPrint(first)}`
    : `${prints.length} blueprints`
  if (!isHome) return `${what} ${isOne ? "is" : "are"} lost`
  return isOne
    ? `${nameOfPrint(first)}: ${tellNext(prints, gold)}`
    : `${what} are home. For one: ${tellNext(prints, gold)}`
}

export const createBroughtPrints = (
  prints: readonly Print[],
  isHome: boolean,
) => {
  const all = prints
    .slice(-PLACES.length)
    .reverse()
    .map((item, i) => {
      const glass = printOf(item)
      const rays = createRays(BLUES[1])
      rays.view.visible = isHome
      const halo = createHalo(glass, 34)
      halo.tint = BLUES[0]
      const sheet = new Container({
        children: [halo, createPart(glass).view],
      })
      const strike = new Graphics()
        .moveTo(-46, 27)
        .lineTo(46, -27)
        .stroke({ color: INK, width: 14, cap: "round" })
        .moveTo(-46, 27)
        .lineTo(46, -27)
        .stroke({ color: CREAM, width: 5, cap: "round" })
      const view = new Container({
        ...PLACES[i],
        children: [rays.view, sheet, strike],
      })
      return { view, rays, halo, sheet, strike, at: COMES + i * APART }
    })
  let age = 0
  return {
    view: new Container({ children: all.map(({ view }) => view) }),
    draw(seconds: number) {
      age += seconds
      for (const [i, one] of all.entries()) {
        const { view, rays, halo, sheet, strike, at } = one
        const since = age - at
        const sways = 0.045 * Math.sin(age * 1.7 + i * 2)
        if (isHome) {
          // It is hung up: a little too large at first.
          const part = clamp01(since / LASTS)
          const swell = 1 + 0.35 * Math.sin(part * Math.PI) * (1 - part)
          view.visible = since > 0
          sheet.scale.set(SIZE * smooth(part * 1.6) * swell)
          sheet.rotation = sways
          halo.alpha = 0.6 + 0.3 * Math.sin(age * 2.6 + i)
          strike.visible = false
          rays.draw(age, 84, Math.max(0, 1 - since / 2.2) * 0.9)
          continue
        }
        const gone = smooth((since - HELD) / 0.6)
        sheet.scale.set(SIZE)
        sheet.rotation = sways + gone * (i % 2 ? 0.16 : -0.16)
        sheet.y = gone * SINKS
        // It stays whole: what the stroke lies on has to be seen.
        sheet.tint = gone > 0.5 ? "#8088a8" : "#ffffff"
        halo.alpha = 0.7 * (1 - gone)
        strike.y = sheet.y
        strike.alpha = clamp01((since - HELD - 0.3) * 5)
      }
    },
  }
}
