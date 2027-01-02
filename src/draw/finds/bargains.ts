import { Container, Graphics } from "pixi.js"
import type { Thing } from "@/src/sim/finds/find"
import { hasFind } from "@/src/sim/finds/harm"
import { isLeaking } from "@/src/sim/finds/leakyBottle"
import { PAY_STEPS } from "@/src/sim/finds/shopkeepersThumb"
import {
  PARCEL_HIGH,
  PARCEL_WARNS,
  parcelLeft,
  waveBox,
} from "@/src/sim/finds/tickingParcel"
import { SLAM_STEPS } from "@/src/sim/finds/unclesSavings"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf } from "../between"
import { INK } from "../look"
import { createCrowd } from "../things/crowd"
import { lootGlass } from "../things/loot"
import { bottle, warmDrop } from "./leakyBottle"
import { hotParcel, parcel, crest } from "./tickingParcel"
import { purse, PURSE_SIZE } from "./unclesSavings"

/*
 * The finds that are a bargain: what they cost is seen as well as what they give.
 */

type Place = Readonly<{ x: number; y: number }>
type Moment = Readonly<{ run: Run; alpha: number; now: number }>

/** So many coins fly to whoever is hit, one after the other. */
const COINS = 3
const STRING_COLOR = "#ffc84a"
const BOTTLE_SIZE = 0.46
const PARCEL_SIZE = 0.46
/** So many drops are on their way down, for so long each. */
const DROPS = 4
const DROP_STEPS = 30
/** The panes of a wave stand so far apart. */
const APART = 54
const WAVE_FADES = 8

export const createBargains = () => {
  const under = new Graphics()
  const small = createCrowd([
    bottle,
    warmDrop,
    parcel,
    hotParcel,
    crest,
    purse,
    lootGlass.coin,
  ])

  const pays = (
    { foe: id, age }: Thing,
    from: Place,
    { run, alpha }: Moment,
  ) => {
    const foe = foeWith(run, id)
    const at = foe ? placeOf(foe, alpha) : null
    const to = {
      x: at?.x ?? from.x + run.hero.facing * 110,
      y: (at?.y ?? from.y) - (foe?.height ?? 0) / 2,
    }
    for (let i = 0; i < COINS; i += 1) {
      const part = clamp01((age + alpha - i * 3) / (PAY_STEPS - 6))
      if (part === 0 || part === 1) continue
      small.put(lootGlass.coin, {
        x: mix(from.x, to.x, part),
        y: mix(from.y, to.y, part) - Math.sin(part * Math.PI) * (150 + i * 26),
        wide: 1.5 * Math.cos(part * 9 + i),
        high: 1.5,
      })
    }
  }

  const drags = (thing: Thing, at: Place, { run, alpha }: Moment) => {
    const { hero } = run
    const hand = placeOf(hero, alpha)
    const from = { x: hand.x, y: hand.y - hero.height * 0.42 }
    const size = thing.reach / PURSE_SIZE
    const [x, y] = [from.x - at.x, from.y - at.y]
    const far = Math.hypot(x, y) || 1
    const isThrown = thing.since !== null
    const part =
      thing.since === null
        ? 0
        : clamp01((thing.age + alpha - thing.since) / SLAM_STEPS)
    // Its neck is where the string pulls, and it sits flat if nothing does.
    const lean = Math.atan2(x, -y)
    const pulls = isThrown ? 1 : clamp01((far - 90) / 60)
    const angle = isThrown ? lean : Math.max(-0.7, Math.min(0.7, lean)) * pulls
    const neck = 44 * size
    const to = {
      x: at.x + Math.sin(angle) * neck,
      y: at.y - Math.cos(angle) * neck,
    }
    for (const [width, color] of [
      [9, INK],
      [4, STRING_COLOR],
    ] as const) {
      under
        .moveTo(from.x, from.y)
        .quadraticCurveTo(
          (from.x + to.x) / 2,
          (from.y + to.y) / 2 + (isThrown ? 0 : 34 * (1 - pulls)),
          to.x,
          to.y,
        )
        .stroke({ color, width, cap: "round" })
    }
    // It gets longer as it comes down.
    const fast = part > 0.45 ? 0.16 : 0
    small.put(purse, {
      ...at,
      angle,
      wide: size * (1 - fast),
      high: size * (1 + fast),
    })
  }

  /** It runs along the floor, as far and as high as it hits. */
  const runsAlong = (wave: Thing, { run, alpha }: Moment) => {
    const { left, right, bottom } = waveBox(run, wave)
    const fade = clamp01((wave.lasts - wave.age - alpha) / WAVE_FADES)
    for (const [end, way] of [
      [right, 1],
      [left, -1],
    ] as const) {
      const far = Math.abs(end - wave.x)
      for (let away = 24; away <= far; away += APART) {
        // The front of it is the highest.
        const late = clamp01(1 - (far - away) / 230)
        const high = (PARCEL_HIGH / 100) * (0.3 + 0.7 * late) * fade
        small.put(crest, {
          x: wave.x + way * away,
          y: bottom + 3,
          wide: way * (0.7 + 0.35 * late),
          high,
          alpha: fade,
        })
      }
    }
  }

  const drawParcel = ({ run, alpha, now }: Moment) => {
    const { hero } = run
    const { x, y } = placeOf(hero, alpha)
    const left = parcelLeft(run) - alpha
    const warns = clamp01((PARCEL_WARNS - left) / PARCEL_WARNS)
    // It beats faster and faster.
    const beat = warns > 0 ? Math.abs(Math.sin(warns ** 1.6 * 22)) : 0
    const size = PARCEL_SIZE * (1 + 0.45 * warns + 0.16 * beat)
    const at = { x: x - hero.facing * 46, y: y - hero.height * 0.8 }
    if (warns > 0) {
      for (const far of [74, 50]) {
        under
          .circle(at.x, at.y, far * (0.7 + 0.5 * warns))
          .fill({ color: "#ffab2e", alpha: 0.16 + 0.12 * beat })
      }
    }
    small.put(warns > 0 && beat > 0.35 ? hotParcel : parcel, {
      ...at,
      angle: -hero.facing * 0.14 + Math.sin(now * 1.3) * 0.12 * warns,
      wide: size,
      high: size,
    })
  }

  const drawBottle = ({ run, alpha, now }: Moment) => {
    const { hero } = run
    const place = placeOf(hero, alpha)
    const at = {
      x: place.x - hero.facing * 54,
      y: place.y - hero.height * 0.36,
    }
    const leaks = isLeaking(run)
    if (leaks) {
      for (let i = 0; i < DROPS; i += 1) {
        const part = (now / DROP_STEPS + i / DROPS) % 1
        small.put(warmDrop, {
          x: at.x - hero.facing * (14 + part * 44),
          y: mix(at.y + 10, place.y - 8, part) - Math.sin(part * Math.PI) * 26,
          angle: hero.facing * (1.9 - part * 1.6),
          wide: 1.25,
          high: 1.25,
          alpha: clamp01((1 - part) * 6),
        })
      }
    }
    // It gets thin as it runs out.
    const thin = leaks ? 0.8 + 0.06 * Math.sin(now * 0.4) : 1
    small.put(bottle, {
      ...at,
      angle: hero.facing * 0.2,
      wide: BOTTLE_SIZE * thin,
      high: BOTTLE_SIZE,
    })
  }

  return {
    view: new Container({ children: [under, small.view] }),
    draw(moment: Moment) {
      under.clear()
      const { run, alpha } = moment
      for (const thing of run.finds.things) {
        const at = placeOf(thing, alpha)
        if (thing.find === "shopkeepersThumb") pays(thing, at, moment)
        else if (thing.find === "unclesSavings") drags(thing, at, moment)
        else if (thing.find === "tickingParcel") runsAlong(thing, moment)
      }
      if (!run.ending) {
        if (hasFind(run, "leakyBottle")) drawBottle(moment)
        if (hasFind(run, "tickingParcel")) drawParcel(moment)
      }
      small.finish()
    },
  }
}
