import { Container } from "pixi.js"
import type { Light } from "@/src/draw/glass/filter"
import { parts } from "@/src/sim/parts"
import type { Page } from "./page"
import { PASSAGE_WORDS, storeyOf } from "./plates/passage"
import { createPortrait } from "./portrait"
import { createSurface } from "./surface"
import { CREAM, fitTo, GOLD, say, SEA } from "./text"

const NUMBERS = ["first", "second", "third", "fourth", "fifth", "sixth"]
const WRAP = PASSAGE_WORDS.w - 60

/** The heir is on the stairs from the one storey to the next for so many seconds. */
const CLIMBS = 1.5
/** Before that, one sees where it was. */
const STARTS = 0.35

const smooth = (part: number) => {
  const at = Math.max(0, Math.min(1, part))
  return at * at * (3 - 2 * at)
}

/** Between two parts of the castle: all of it, cut open, and how far up one is. */
export const createPassagePage = (): Page => {
  const surface = createSurface("passage")
  const { x, y } = PASSAGE_WORDS
  const bare = { isBare: true }
  const count = say("", x, y - 132, { ...bare, size: 32, color: SEA })
  const name = say("", x, y - 62, { ...bare, size: 68, color: GOLD })
  const tale = say("", x, y + 62, {
    ...bare,
    size: 33,
    color: CREAM,
    wrap: WRAP,
  })
  const stand = new Container()
  const content = new Container({ children: [count, name, tale, stand] })
  const view = new Container({ children: [surface.view, content] })

  let portrait: ReturnType<typeof createPortrait> | null = null
  /** The part that one comes into. */
  let to = 0
  let time = 0
  let isLit = false
  let hasArrived = false

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen }) {
      if (screen.name !== "run") return
      const { run } = screen
      to = run.passing === null ? run.part : run.part + 1
      time = 0
      isLit = false
      hasArrived = false
      surface.glow()?.darken()
      for (const child of stand.removeChildren()) {
        child.destroy({ children: true })
      }
      portrait = createPortrait(
        run.heir.hero,
        { width: 150, height: storeyOf(0).high * 0.62, scale: 1 },
        run.gear.worn,
      )
      stand.addChild(portrait.view)
      const part = parts[to]
      count.text = `The ${NUMBERS[to] ?? "next"} part`
      name.text = part.name
      tale.text = part.tale
      fitTo(name, WRAP)
    },
    draw(_game, { seconds, shown }) {
      time += seconds
      const glow = surface.glow()
      const from = storeyOf(to - 1)
      const next = storeyOf(to)
      if (glow && !isLit) {
        isLit = true
        glow.turn("wall", 0.3)
        glow.turn("frame", 0.7)
        glow.turn("night", 0.6)
        glow.turn("roof", 0.5)
        glow.turn("beams", 0.6)
        glow.turn("panel", 0.8)
        for (let part = 0; part < to; part += 1)
          glow.turn(`storey ${part}`, 0.62)
      }
      if (glow && !hasArrived && time > STARTS + CLIMBS * 0.6) {
        hasArrived = true
        glow.turn(`storey ${to}`, 1, {
          from: { x: next.left, y: next.y },
          speed: 1100,
          flash: 0.5,
        })
      }
      const way = smooth((time - STARTS) / CLIMBS)
      const at = {
        x: from.left + 70 + (next.left - from.left + 90) * way,
        y:
          from.y -
          14 +
          (next.y - from.y) * way -
          Math.abs(Math.sin(way * Math.PI * 6)) * 9,
      }
      stand.position.set(at.x, at.y)
      portrait?.fit()
      const words = smooth((time - STARTS) / 0.5)
      content.alpha = shown
      for (const one of [count, name]) one.alpha = words
      tale.alpha = smooth((time - STARTS - 0.4) / 0.5)
      const lights: Light[] = [
        {
          x: at.x,
          y: at.y - 50,
          reach: 260,
          color: [1, 0.86, 0.6],
          strength: 0.8,
        },
      ]
      surface.draw(seconds, shown, lights)
    },
  }
}
