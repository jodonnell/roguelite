import { Container } from "pixi.js"
import type { Opening } from "@/src/sim/foes/opening"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { starOf } from "../glass/shapes"
import { createLight } from "../glass/spill"
import { say } from "../pages/text"

/*
 * The one sign for a lord that lies open, the same for all of them and for the hunter: a
 * warm light from behind it, and large stars that circle over its head. Each star stands
 * for the same bit of time, and they go out one after the other, so one sees it run out.
 */

/** Warm, and wider than the thin pale edge of the hero. */
export const OPEN_LIGHT = "#ffc24a"
const STAR_LIGHT = "#fff0b0"
/** For so many steps each star stands. */
const STAR_STEPS = 22
const MOST_STARS = 5
const STAR_REACH = 34
const COMES = 0.3
const GOES = 0.2
const TURNS = 0.055
/** How high over its head they circle, and how flat. */
const OVER = 34
const FLAT = 0.24
/** No higher than this on the screen, or the name of the lord would hide them. */
const HIGHEST = 130

const star: Glass = [
  {
    points: starOf(0, 0, STAR_REACH, STAR_REACH * 0.54, 5),
    colors: ["#ffe27a", "#fff6cc", "#ffd24a"],
    isSharp: true,
    light: 1.9,
    outer: 4,
    inner: 1.5,
    cut: fan(0, 0, 5),
  },
]

/** Where it is now, and how large. */
type Place = Readonly<{
  x: number
  y: number
  top: number
  width: number
  height: number
}>

/** How brightly each star shines with so many steps left: 1, or less for the last one. */
const starsFor = (left: number): number[] =>
  Array.from({ length: MOST_STARS }, (_, i) =>
    Math.max(0, Math.min(1, left / STAR_STEPS - i)),
  ).filter((part) => part > 0)

export const preloadOpenSign = () => preloadGlass([star])

export const createOpenSign = () => {
  const light = createLight(OPEN_LIGHT, 1, 1)
  const stars = Array.from({ length: MOST_STARS }, () => {
    const halo = createHalo(star, 16)
    halo.tint = STAR_LIGHT
    return new Container({ children: [halo, createPart(star).view] })
  })
  const word = say("Now!", 0, 0, { size: 62, color: "#fff2b8" })
  const behind = new Container({ children: [light], visible: false })
  const over = new Container({ children: [...stars, word], visible: false })
  let shown = 0
  let before = 0
  let time = 0
  let shining: readonly number[] = []
  let high: number | null = null

  return {
    /** Lies behind all of the lord. */
    behind,
    /** Lies over it. */
    over,
    /** How much of the sign is there, from 0 to 1. */
    part: () => shown,
    step(opening: Opening | null) {
      time += 1
      before = shown
      shown = opening ? Math.min(1, shown + COMES) : Math.max(0, shown - GOES)
      shining = opening ? starsFor(opening.left) : []
    },
    draw(
      { x, y, top, width, height }: Place,
      alpha: number,
      isTaught: boolean,
    ) {
      const part = mix(before, shown, alpha)
      behind.visible = over.visible = part > 0
      if (part === 0) {
        high = null
        return
      }
      // As wide as it is high at least, as one that stands narrow may lie there long.
      light.setSize(Math.max(width * 3, height * 2.4), height * 3)
      light.position.set(x, y - height * 0.5)
      light.alpha = part * 0.8
      // It heaves as it breathes, and the stars are to stay where they are.
      high = high === null ? top : mix(high, top, 0.08)
      const middle = Math.max(HIGHEST, high - OVER)
      const reach = Math.max(70, Math.min(135, width * 0.5))
      stars.forEach((one, i) => {
        const size = shining[i] ?? 0
        one.visible = size > 0
        const turn = time * TURNS + (i * Math.PI * 2) / MOST_STARS
        const near = Math.sin(turn)
        one.position.set(
          x + Math.cos(turn) * reach,
          middle + near * reach * FLAT,
        )
        one.scale.set((0.35 + 0.65 * size) * (1 + near * 0.18) * part)
        one.rotation = Math.sin(time * 0.05 + i) * 0.25
        one.zIndex = near
      })
      word.visible = isTaught
      // Over what it may say itself, and still on the screen.
      word.position.set(x, Math.max(HIGHEST - 30, middle - 150))
      word.scale.set(1 + Math.sin(time * 0.16) * 0.05)
    },
  }
}
