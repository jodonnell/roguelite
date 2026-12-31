import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { disc, NIGHT } from "./foes/pieces"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { limb } from "./glass/shapes"
import { STAGE_WIDTH } from "./stage"

type GeeseView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (alpha: number) => void
}>

const WHITE = ["#fff6dc", "#fff0e6"]
/** Each has kept a patch of the quilt around its neck. */
const SCARVES = ["#ff8ac4", "#ffc94a", "#3fd0b8", "#a878ff", "#ffa45e"]
const COUNT = 13
/** They are off one after the other. */
const APART = 5
/** Once around the room, and out through the window. */
const FLIGHT_STEPS = 118
/** Where the sun is in the great window, as seen in the room. */
const AWAY = { x: STAGE_WIDTH / 2, y: 560 }

/** It flies to the right, with its neck stretched out. */
const body = (scarf: string): Glass => [
  {
    points: limb([-34, 0, -8, 4, 16, -2, 40, -10, 60, -13], [6, 17, 14, 7, 7]),
    colors: WHITE,
    light: 1.35,
    cut: (x) => Math.floor((x + 40) / 26),
    outer: 5,
  },
  {
    points: [30, -22, 42, -24, 44, 0, 32, 4],
    colors: [scarf],
    light: 1.2,
    outer: 4,
  },
  disc(62, -14, 12, 11, WHITE[0], { light: 1.4, outer: 4 }),
  disc(65, -17, 2.8, 3.2, NIGHT, { light: 0.4, outer: 0 }),
  { points: [71, -18, 88, -12, 71, -8], colors: ["#ffa030"], outer: 3.5 },
]
const wing: Glass = [
  {
    points: [16, 2, -14, 4, -30, -26, -34, -62, -14, -46, 6, -28],
    colors: WHITE,
    light: 1.3,
    cut: (_, y) => Math.floor((y + 70) / 24),
    outer: 5,
  },
]

const createGoose = (i: number) => {
  const wings = [createPart(wing).view, createPart(wing).view]
  const goose = createPart(body(SCARVES[i % SCARVES.length])).view
  const view = new Container({ children: [wings[0], goose, wings[1]] })
  view.visible = false
  return { view, wings }
}

/**
 * The end of the eiderdowager: she is four hundred geese again, or as many of them as
 * can be drawn, and they fly once around the room and out into the evening.
 */
export const createGeeseView = (): GeeseView => {
  preloadGlass([wing, ...SCARVES.map(body)])
  const view = new Container()
  let geese: ReturnType<typeof createGoose>[] = []
  let from = { x: 0, y: 0 }
  let age = 0

  const clear = () => {
    for (const goose of geese) goose.view.destroy({ children: true })
    geese = []
  }

  /** Where one is, from 0 as it hatches to 1 as it is gone into the sun. */
  const placeAt = (part: number, i: number) => {
    const turn = part * Math.PI * 2.1 - Math.PI / 2
    const way = from.x < STAGE_WIDTH / 2 ? 1 : -1
    const wide = 620 * (1 - part * 0.75)
    const aside = Math.sin(i * 2.4) * 46 * (1 - part)
    const ring = {
      x: AWAY.x - way * Math.cos(turn) * wide,
      y: 520 + Math.sin(turn + Math.PI) * 250 * (1 - part) + aside,
    }
    const start = Math.min(1, part / 0.28)
    const end = Math.max(0, (part - 0.6) / 0.4)
    const off = 1 - (1 - start) ** 2
    const x = mix(from.x, ring.x, off)
    const y = mix(from.y, ring.y, off)
    return { x: mix(x, AWAY.x, end * end), y: mix(y, AWAY.y, end * end) }
  }

  return {
    view,
    step(run) {
      age += 1
      for (const event of run.events) {
        if (event.type === "room") clear()
        if (event.type !== "foeFell" || event.kind !== "eiderdowager") continue
        clear()
        from = { x: event.x, y: event.y }
        age = 0
        geese = Array.from({ length: COUNT }, (_, i) => createGoose(i))
        // Those that are off first are farthest away in the end.
        view.addChild(...geese.map((goose) => goose.view).toReversed())
      }
      if (geese.length > 0 && age > FLIGHT_STEPS + COUNT * APART) clear()
    },
    draw(alpha) {
      geese.forEach(({ view: goose, wings }, i) => {
        const part = (age + alpha - i * APART) / FLIGHT_STEPS
        goose.visible = part > 0 && part < 1
        if (!goose.visible) return
        const { x, y } = placeAt(part, i)
        const next = placeAt(part + 0.01, i)
        const size = 0.95 - 0.8 * Math.max(0, (part - 0.35) / 0.65)
        const isBack = next.x < x
        goose.position.set(x, y)
        goose.rotation = Math.atan2(next.y - y, Math.abs(next.x - x)) * 0.7
        if (isBack) goose.rotation *= -1
        goose.scale.set(isBack ? -size : size, size)
        goose.alpha = Math.min(1, (1 - part) * 8)
        const beat = Math.sin((age + alpha) * 0.42 + i * 1.3)
        wings.forEach((one, side) => {
          one.scale.y = beat * (side ? 1 : 0.8) + 0.12
          one.position.set(4 + (side ? 0 : 7), -4)
        })
      })
    },
  }
}
