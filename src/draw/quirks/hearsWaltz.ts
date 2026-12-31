import { Container } from "pixi.js"
import { BEAT_STEPS, beatAt } from "@/src/sim/quirks/hearsWaltz"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import type { QuirkLook } from "./look"

/** A small bell that hangs from 0, 0. */
const bell = (colors: readonly string[], light: number): Glass => [
  disc(0, 31, 4.5, 5, colors[0], { light, outer: 3 }),
  {
    points: [-16, 28, -12, 16, -9, 4, 0, -3, 9, 4, 12, 16, 16, 28, 0, 31],
    colors,
    light,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]
const quiet = bell(["#5f73b8", "#7185cc"], 0.9)
const ringing = bell(["#bcd6ff", "#e4f0ff"], 1.4)
const greatQuiet = bell(["#b8873a", "#c9964a"], 0.9)
const greatRinging = bell(["#ffe27a", "#fff2b8"], 1.6)

/** They hang from a bent twig with a leaf at each end. */
const twig: Glass = [
  {
    points: [-86, 9, -48, -3, 0, -7, 48, -3, 86, 9, 48, 3, 0, 0, -48, 3],
    colors: ["#8a5fc0", "#9f74d6"],
    outer: 3.5,
    light: 1.05,
    cut: (x) => Math.floor((x + 90) / 45),
  },
  {
    points: [-82, 7, -96, -6, -110, -1, -98, 11],
    colors: ["#6cc46a"],
    outer: 3,
    light: 1.2,
  },
  {
    points: [82, 7, 96, -6, 110, -1, 98, 11],
    colors: ["#6cc46a"],
    outer: 3,
    light: 1.2,
  },
]
const PLACES = [-60, -8, 54] as const
const OVER = 32
/** They stay on the screen. */
const HIGHEST = 26

export const hearsWaltz: QuirkLook = ({ ring, burst }) => {
  const bells = PLACES.map((x, i) => {
    const isThree = i === 2
    const halo = createHalo(isThree ? greatRinging : ringing)
    halo.tint = isThree ? "#ffd45a" : "#8fb0ff"
    const lit = new Container({
      children: [halo, createPart(isThree ? greatRinging : ringing).view],
    })
    const dark = createPart(isThree ? greatQuiet : quiet).view
    const view = new Container({ children: [dark, lit] })
    view.x = x
    view.scale.set(isThree ? 1.4 : 1)
    return { view, lit }
  })
  const before = new Container({
    children: [...bells.map(({ view }) => view), createPart(twig).view],
  })

  return {
    before,
    step({ hero, step, events }) {
      const isOnThree = beatAt(step).beat === 2
      for (const event of events) {
        if (event.type !== "foeHit" || !isOnThree) continue
        ring(event, 130, ["#ffe27a", "#fff2b8"])
        burst(event, {
          count: 8,
          colors: ["#ffe27a", "#ffffff"],
          vx: hero.facing * 6,
          vy: -6,
          speed: 7,
        })
      }
    },
    draw({ hero, step, ending }, alpha, { crown }) {
      const { x, y } = placeOf(hero, alpha)
      const { beat, passed } = beatAt(step)
      const part = passed / BEAT_STEPS
      before.visible = ending !== "fallen"
      before.position.set(
        x,
        Math.max(HIGHEST, Math.min(crown.y - 34, y - 190) - OVER),
      )
      bells.forEach(({ view, lit }, i) => {
        const isOn = i === beat
        // It is lit for as long as the beat counts, and swings out after it.
        const last = (beat - i + 3) % 3
        const since = last + part
        view.rotation = Math.sin(since * 7) * 0.42 * Math.exp(-since * 1.5)
        view.y = isOn ? Math.exp(-part * 5) * 7 : 0
        lit.alpha = isOn ? Math.min(1, passed / 3, (1 - part) * 5) : 0
      })
    },
  }
}
