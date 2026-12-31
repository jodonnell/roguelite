import { Container, Graphics } from "pixi.js"
import {
  LATE_STEPS,
  RISING_STEPS,
  STRIKING_STEPS,
} from "@/src/sim/spells/afraidOfItsShadow"
import type { Foe } from "@/src/sim/foes/foe"
import type { Conjured } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "../between"
import { glassOf } from "../champions/glassOf"
import { createFoeFigure, type FoeFigure } from "../foes/figure"
import { wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { soften } from "../glass/shapes"
import { popIn, type SpellLook } from "./look"

const NIGHT = "#5a48c8"
const PALE = "#cbbcff"

/** Somebody small, and what gets up behind. */
const emblem: Glass = [
  {
    points: soften([
      -30, 36, -34, 8, -26, -24, 0, -41, 26, -26, 36, 4, 30, 36, 8, 31, -10, 31,
    ]),
    colors: ["#5f4ad0"],
    light: 1.05,
    outer: 4.6,
    painted: {
      deep: "#24125e",
      high: "#cbbcff",
      round: 18,
      strokes: [wash([10, -30, 25, -12, 29, 12], 5, 0.8, "light")],
    },
  },
  ...[-10, 13].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -13,
        size: 8,
        color: "#e8deff",
        high: "#ffffff",
        inward: i === 0 ? 1 : -1,
        dark: "#1a0c44",
      },
      "angry",
    ),
  ),
  {
    points: soften([-20, 41, -23, 22, -10, 12, 6, 13, 16, 24, 14, 41]),
    colors: ["#f2b45a"],
    light: 1.3,
    outer: 4,
    painted: { deep: "#a04a5a", high: "#fff2b8", round: 11 },
  },
  ...[-9, 5].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: 25,
        size: 5,
        color: "#ffe28a",
        high: "#fffbe0",
        inward: i === 0 ? 1 : -1,
        dark: "#3a1838",
      },
      "wide",
    ),
  ),
]

/** So much larger than its owner is what gets up. */
const LOOMS = 1.12
const SEEN = 0.92

/** How far it stands before its owner: it draws back, and is upon it. */
const awayOf = ({ look, width }: Conjured, time: number) => {
  const stands = width * 0.75 + 26
  if (look !== "striking") return stands
  if (time < LATE_STEPS) {
    const part = time / LATE_STEPS
    // It is there in the step in which it hits.
    return part < 0.5
      ? stands + 26 * smooth(part * 2)
      : mix(stands + 26, width * 0.18, (part * 2 - 1) ** 2)
  }
  const back = smooth(
    (time - LATE_STEPS - 5) / (STRIKING_STEPS - LATE_STEPS - 5),
  )
  return mix(width * 0.18, stands, back)
}

/** Its owner, as the shadow copies it: turned round, and always at 0, 0. */
const copyOf = (foe: Foe, { look, facing }: Conjured): Foe => {
  const isStriking = look === "striking"
  const gone = foe.x - foe.wasX
  return {
    ...foe,
    x: 0,
    y: 0,
    wasX: gone,
    wasY: foe.wasY - foe.y,
    facing,
    mood: isStriking ? "strike" : foe.mood,
    stunSteps: 0,
  }
}

export const afraidOfItsShadow: SpellLook = {
  emblem,
  colors: ["#7a64ee", PALE, "#4a34b0"],
  light: [0.6, 0.45, 1],
  pictures: [],
  create() {
    const pool = new Graphics()
    const place = new Container()
    const view = new Container({ children: [pool, place] })
    let figure: FoeFigure | null = null
    let last = -1

    const goOn = (thing: Conjured, run: Run): FoeFigure | null => {
      const { foes } = run.rooms[run.at]
      const foe = foes.find(({ id }) => id === thing.foe)
      if (!foe) return figure
      const copy = copyOf(foe, thing)
      if (!figure) {
        figure = createFoeFigure(glassOf(foe), foe.id)
        figure.view.tint = NIGHT
        place.addChild(figure.view)
      }
      if (run.step !== last) {
        last = run.step
        figure.step(copy, run.freeze > 0)
        // What it does is no danger to the hero.
        figure.cool()
      }
      figure.draw({ ...copy, wasX: 0, wasY: 0 }, 1)
      return figure
    }

    return {
      view,
      draw(thing, time, { run }) {
        goOn(thing, run)
        const { look, facing, width } = thing
        const up = look === "shadow" ? clamp01(time / RISING_STEPS) : 1
        // It stands between its owner and whom that looks at.
        const away = -facing * awayOf(thing, time)
        place.position.x = away
        const risen = popIn(time, RISING_STEPS)
        const tall = up < 1 ? Math.max(0.04, risen) : 1
        place.scale.set(LOOMS * mix(1.25, 1, up), LOOMS * tall)
        place.skew.x = (1 - up) * 0.9 * facing
        place.alpha = SEEN * mix(0.6, 1, up)
        // On the floor it still hangs together with its owner.
        const half = width * 0.5
        pool
          .clear()
          .poly([-half, -3, half, -3, away + half, 5, away - half, 5])
          .fill({ color: "#2a1a78", alpha: 0.75 })
          .ellipse(away, 1, half * 1.05, 8)
          .fill({ color: "#2a1a78", alpha: 0.85 })
          .stroke({ color: PALE, width: 2.5, alpha: 0.7 })
      },
    }
  },
}
