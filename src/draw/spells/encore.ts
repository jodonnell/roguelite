import { Container, Graphics } from "pixi.js"
import { INK } from "../look"
import { drawArc } from "../glass/arcs"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { glowing, popIn, type SpellLook, type ThingView } from "./look"

const TEAL = ["#2fe0cf", "#a8fff2", "#16b8b0", "#ffffff"]
/** This is how the rules have it. */
const ECHO_AFTER = 26
const ECHO_STEPS = 12
const LASTS = 300

/** A white glove that points up, its palm to the right. */
const gloveAt = (x: number, y: number, way: 1 | -1, size: number): Shape[] => {
  const put = (points: readonly number[]) =>
    points.map((value, i) =>
      i % 2 ? value * size + y : value * size * way + x,
    )
  const finger = (points: readonly number[]): Shape => ({
    points: put(limb(points, [5, 5, 4])),
    colors: ["#ffffff"],
    light: 1.3,
    outer: 3,
  })
  return [
    finger([4, -2, 14, -10, 18, -20]),
    finger([-10, -8, -15, -24, -16, -34]),
    finger([-3, -10, -5, -28, -4, -40]),
    finger([4, -10, 5, -26, 7, -37]),
    {
      points: put([-14, -12, -4, -16, 8, -12, 11, 4, 8, 14, -10, 14, -15, 2]),
      colors: ["#ffffff", "#d8fff8"],
      light: 1.3,
      outer: 3.4,
      cut: (px) => ((px - x) * way < -2 ? 1 : 0),
    },
    {
      points: put([-14, 11, 11, 11, 13, 22, -16, 22]),
      colors: ["#2fe0cf"],
      light: 1.3,
      outer: 3.4,
      isSharp: true,
    },
  ]
}
const emblem: Glass = [
  ...gloveAt(-19, 14, 1, 1.05),
  ...gloveAt(19, 14, -1, 1.05),
]
const left: Glass = gloveAt(0, 0, 1, 0.9)
const right: Glass = gloveAt(0, 0, -1, 0.9)

/** A blow goes round a point so far over the ground. */
const MIDDLE = -58
/** They clap for so long at each blow. */
const CLAP_STEPS = 24

/** How far an echo is on its way to its blow, and then through that. */
const partsOf = (time: number) => ({
  waited: Math.min(1, time / ECHO_AFTER),
  cut: Math.max(0, (time - ECHO_AFTER) / ECHO_STEPS),
  isCut: time >= ECHO_AFTER,
})

/** An echo of what went straight: panes in a row, as long as it was. */
const createThrust = (): ThingView => {
  const view = new Graphics()
  return {
    view,
    draw({ width, height, facing }, time) {
      view.clear()
      const { waited, cut, isCut } = partsOf(time)
      const isUpright = height > width
      const [long, thin] = isUpright ? [height, width] : [width, height]
      const count = Math.max(3, Math.round(long / 46))
      const each = long / count
      const aside = (thin / 2) * (isCut ? 0.8 * (1 - 0.6 * cut) : 0.25)
      const shown = isCut ? count : Math.ceil(count * waited)
      for (let i = 0; i < shown; i += 1) {
        const from = i * each + each * 0.1
        const to = (i + 1) * each - each * 0.1
        // Each is a chevron that points the way the blow went.
        const tip = Math.min(each * 0.35, aside)
        const points = [
          [from, -aside],
          [to - tip, -aside],
          [to, 0],
          [to - tip, aside],
          [from, aside],
          [from + tip * 0.8, 0],
        ].flatMap(([along, across]) =>
          isUpright
            ? [across, -along]
            : [facing * (along - long / 2), across - height / 2],
        )
        const alpha = isCut ? 1 - cut ** 2 : 0.3 + 0.45 * waited
        view
          .poly(points)
          .fill({ color: TEAL[i % TEAL.length], alpha })
          .stroke({ color: INK, width: isCut ? 3.5 : 2, join: "round", alpha })
      }
    },
  }
}

export const encore: SpellLook = {
  emblem,
  colors: TEAL,
  light: [0.3, 1, 0.9],
  pictures: [left, right],
  create({ look, height }) {
    if (look === "thrust" || look === "stamp") return createThrust()
    if (look === "echo") {
      const blow = new Graphics()
      const high = height + MIDDLE
      return {
        view: blow,
        draw({ reach, facing, width }, time) {
          blow.clear()
          // First it waits there, and fills up; then it cuts, and goes out.
          const { waited, cut, isCut } = partsOf(time)
          const ahead = facing > 0 ? 0 : Math.PI
          // As high and as low as it hits.
          const up = Math.min(1.2, Math.asin(Math.min(1, high / reach)))
          const down = Math.min(1.2, Math.asin(Math.min(1, -MIDDLE / reach)))
          const from = ahead - up * facing
          const to = ahead + down * facing
          const thick = isCut ? 0.42 * (1 - cut * 0.7) : 0.16
          const arc = {
            // The box goes from a little behind the hero to where it reaches.
            x: facing * (width / 2 - reach),
            y: MIDDLE,
            inner: reach * (1 - thick),
            outer: reach,
            from,
            to: from + (to - from) * (isCut ? 1 : 0.25 + 0.75 * waited),
            count: 7,
            filled: isCut ? 1 - cut * 0.6 : 0.55,
            colors: TEAL,
            alpha: isCut ? 1 - cut ** 2 : 0.3 + 0.45 * waited,
            lead: isCut ? 3.5 : 2,
          }
          drawArc(blow, arc)
          // A great blow goes to both sides at once.
          if (width > reach * 1.5) {
            const [start, end] = [Math.PI - arc.from, Math.PI - arc.to]
            drawArc(blow, { ...arc, from: start, to: end })
          }
        },
      }
    }
    const hands = [glowing(left, "#a8fff2", 12), glowing(right, "#a8fff2", 12)]
    let blows = 0
    let since = 1000
    let last = 0
    return {
      view: new Container({ children: hands }),
      draw({ count }, time) {
        since = count === blows ? since + Math.max(0, time - last) : 0
        blows = count
        last = time
        const clap =
          since < CLAP_STEPS ? Math.abs(Math.cos((since / 8) * Math.PI)) : 1
        const ending = Math.min(1, (LASTS - time) / 18)
        const big = 0.72 * popIn(time, 9) * Math.max(0, ending)
        hands.forEach((hand, i) => {
          const way = i ? 1 : -1
          hand.position.set(
            way * (13 + 26 * clap),
            -height - 44 + Math.sin(time * 0.1 + i) * 4,
          )
          hand.rotation = way * (0.1 + 0.3 * clap)
          // They blink when it is nearly over.
          hand.alpha = LASTS - time < 70 && time % 16 > 9 ? 0.45 : 1
          hand.scale.set(big)
        })
      },
    }
  },
}
