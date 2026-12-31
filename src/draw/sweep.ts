import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { isSwept, SWEEP } from "@/src/sim/sweep"
import { mix, placeOf } from "./between"
import { cutGlass } from "./furniture/cutGlass"
import { fan, strips } from "./glass/cuts"
import { createPart, preloadGlass } from "./glass/part"
import { box, ellipse, limb } from "./glass/shapes"

/*
 * A brush on two legs that keeps the castle clean, with a dustpan larger than
 * itself. It sweeps up the first who falls, and throws it out over its shoulder.
 */

const WOOD = ["#f0b058", "#e8a04c", "#f8c070"]
const HAIR = ["#fff0cc", "#f4dca8", "#ffe8b8"]
const TIN = ["#58c0c8", "#48b0bc", "#70d0d4"]
const NIGHT = "#1b1238"

const foot = cutGlass((cut) => {
  cut(box(-6, -20, 12, 16), { colors: ["#c88040"], light: 1, lead: 4 })
  cut(ellipse(5, -5, 16, 8, 14), { colors: ["#b06cc8"], light: 1.1, lead: 5 })
})
const trunk = cutGlass((cut) => {
  // The handle is what is left of its hair.
  cut(limb([-14, -104, -34, -134, -62, -150], [15, 11, 14]), {
    colors: WOOD,
    light: 1.1,
    isSoft: true,
    cut: strips(0.9, 24),
    lead: 6,
  })
  cut(
    [-38, -62, 40, -62, 50, -14, 32, -20, 16, -12, 0, -19, -18, -12, -48, -16],
    {
      colors: HAIR,
      light: 1.2,
      cut: strips(Math.PI / 2 - 0.06, 13),
      lead: 6,
      inner: 2.6,
    },
  )
  cut(
    [
      -46, -66, -44, -102, -26, -116, 30, -116, 48, -100, 48, -66, 30, -56, -30,
      -56,
    ],
    {
      colors: WOOD,
      light: 1.2,
      isSoft: true,
      cut: strips(0.08, 26),
      lead: 6,
    },
  )
  for (const [x, wide] of [
    [6, 12],
    [34, 11],
  ]) {
    cut(ellipse(x, -88, wide, 14, 16), {
      colors: [EYE_LIGHT],
      light: 1.45,
      lead: 4,
    })
    cut(ellipse(x + 4, -86, 4.5, 6, 10), {
      colors: [NIGHT],
      light: 0.3,
      lead: 1,
    })
  }
  cut(ellipse(24, -70, 9, 7, 12), { colors: ["#ff9ab8"], light: 1.2, lead: 4 })
})
/** They meet in the middle, as it has just been here. */
const brows = cutGlass((cut) => {
  cut(limb([-8, -110, 8, -106, 19, -99], [5, 7, 5]), {
    colors: HAIR,
    light: 1.2,
    lead: 4,
  })
  cut(limb([25, -100, 35, -107, 48, -110], [5, 6, 4]), {
    colors: HAIR,
    light: 1.2,
    lead: 4,
  })
})
/** From the hand at 0, 0, with its floor under whatever lies to the right. */
const pan = cutGlass((cut) => {
  cut(limb([-34, 2, 26, 8], [9, 9]), {
    colors: WOOD,
    light: 1.1,
    cut: strips(0, 24),
    lead: 5,
  })
  // Its high back, and the side that is seen
  cut([14, -46, 58, -58, 78, -20, 152, 4, 164, 28, 22, 30], {
    colors: TIN,
    light: 1.15,
    cut: strips(0.2, 34),
    lead: 6,
  })
  cut([16, 18, 156, 18, 166, 30, 20, 32], {
    colors: ["#e8f8f0", "#c8ecec"],
    light: 1.2,
    cut: strips(0, 46),
    lead: 5,
  })
})
const puff = cutGlass((cut) => {
  cut(ellipse(0, 0, 17, 14, 14), {
    colors: ["#cdbfe6", "#e0d4f2"],
    light: 0.9,
    cut: fan(0, 0, 4),
    lead: 4,
  })
})
const star = cutGlass((cut) => {
  const points = Array.from({ length: 8 }, (_, i) => {
    const far = i % 2 ? 9 : 46
    const turn = (i / 8) * Math.PI * 2
    return [Math.sin(turn) * far, -Math.cos(turn) * far]
  }).flat()
  cut(points, {
    colors: ["#fff6d0", "#ffe89a"],
    light: 1.6,
    lead: 2,
    inner: 1,
    cut: fan(0, 0, 8),
  })
})
const glasses = [foot, trunk, brows, pan, puff, star]

/** From out of the picture it takes so many hops to get here. */
const FROM = 1150
const HOPS = 6
const HOP_HEIGHT = 54
/** It stands so far from who it sweeps up, whose middle is over the pan then. */
const STANDS_OFF = 172
/** It is drawn this much larger than it was cut. */
const SIZE = 1.35
const HAND = { x: 30, y: -36 }
/** How the pan is carried, over the shoulder. */
const CARRIED = -2.15
const PATS = 3
const DUSTS = 7

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const smooth = (value: number) => {
  const part = clamp(value)
  return part * part * (3 - 2 * part)
}
/** How far a part of it has got. */
const partOf = (time: number, from: number, to: number) =>
  clamp((time - from) / (to - from))

type Pose = Readonly<{
  /** Seen from its own feet, before it is turned around. */
  x: number
  up: number
  lean: number
  squash: number
  step: number
  pan: number
  panDown: number
}>

const poseAt = (time: number): Pose => {
  const { comes, pats, scoops, flings, leaves, ends } = SWEEP
  const still = {
    x: 0,
    up: 0,
    lean: 0,
    squash: 0,
    step: 0,
    pan: CARRIED,
    panDown: 0,
  }
  const hop = (part: number, count: number) => {
    const at = (part * count) % 1
    const air = Math.sin(at * Math.PI)
    return {
      up: air * HOP_HEIGHT,
      squash: at < 0.14 ? 0.2 * (1 - at / 0.14) : -0.08 * air,
      lean: 0.16 - at * 0.26,
      step: air,
      pan: CARRIED + Math.sin(part * count * Math.PI * 2) * 0.16,
    }
  }
  if (time < pats) {
    const part = partOf(time, comes, pats - 12)
    return part < 1
      ? { ...still, ...hop(part, HOPS), x: -(1 - part) * FROM }
      : // It takes a good look, and is not surprised.
        { ...still, lean: 0.14 * smooth((time - pats + 12) / 8) }
  }
  if (time < scoops) {
    const beat = ((time - pats) / (scoops - pats)) * PATS
    const pat = Math.sin((beat % 1) * Math.PI)
    return { ...still, x: pat * 46, lean: 0.1 + pat * 0.34, up: pat * 10 }
  }
  if (time < flings) {
    const down = smooth(partOf(time, scoops, scoops + 14))
    const lift = smooth(partOf(time, scoops + 22, flings - 8))
    const strain = lift * Math.sin(time * 1.5) * 0.015
    return {
      ...still,
      lean: 0.12 * down + 0.16 * lift + strain,
      squash: 0.16 * lift,
      pan: mix(CARRIED, 0, down) + 0.1 * lift + strain,
      panDown: down * (1 - lift * 0.5),
    }
  }
  if (time < leaves) {
    const thrown = 1 - (1 - partOf(time, flings, flings + 9)) ** 3
    // Then it dusts itself off.
    const rubs = partOf(time, flings + 28, leaves)
    const rub = rubs > 0 && rubs < 1 ? Math.sin(rubs * Math.PI * 7) : 0
    return {
      ...still,
      lean:
        mix(0.28, -0.42, thrown) * (1 - smooth((time - flings - 14) / 12)) +
        rub * 0.09,
      squash: -0.14 * Math.sin(thrown * Math.PI),
      up: 26 * Math.sin(partOf(time, flings, flings + 18) * Math.PI),
      pan:
        mix(0.1, CARRIED - 0.5, thrown) +
        0.5 * smooth((time - flings - 14) / 14),
    }
  }
  const part = partOf(time, leaves, ends + 24)
  return { ...still, ...hop(part, HOPS), x: -part * FROM }
}

type Flight = Readonly<{ x: number; y: number; turn: number; size: number }>

/** Where the fallen hero is, seen from where it fell. The sweeper looks to the right. */
const flightAt = (time: number): Flight | null => {
  const { pats, scoops, flings } = SWEEP
  if (time < scoops) {
    if (time < pats) return { x: 0, y: 0, turn: 0, size: 1 }
    const beat = ((time - pats) / (scoops - pats)) * PATS
    const bounce = Math.sin(clamp((beat % 1) * 1.6 - 0.6) * Math.PI)
    return { x: 0, y: -bounce * 24, turn: bounce * 0.12, size: 1 }
  }
  if (time < flings) {
    const under = smooth(partOf(time, scoops + 4, scoops + 14))
    const lift = smooth(partOf(time, scoops + 22, flings - 8))
    return { x: 0, y: -14 * under - 14 * lift, turn: 0, size: 1 }
  }
  const part = partOf(time, flings, flings + 50)
  if (part >= 1) return null
  return {
    x: -940 * part,
    y: -28 - 1500 * part * (1 - part * 0.55),
    turn: -part * Math.PI * 5,
    size: 1 - 0.86 * part ** 1.4,
  }
}

/** Shows how the first who falls is swept out. It moves the view of the hero. */
export const createSweepView = (hero: Container) => {
  const feet = [createPart(foot).view, createPart(foot).view]
  const body = new Container()
  const tray = createPart(pan).view
  const face = createPart(brows).view
  body.addChild(createPart(trunk).view, face)
  const whisk = new Container({ children: [...feet, body, tray] })
  const dusts = Array.from({ length: DUSTS }, () => createPart(puff).view)
  const twinkle = createPart(star).view
  const view = new Container({ children: [...dusts, whisk, twinkle] })
  view.visible = false
  let isAhead = false
  let isMoved = false

  const letGo = () => {
    if (!isMoved) return
    isMoved = false
    hero.position.set(0, 0)
    hero.pivot.set(0, 0)
    hero.rotation = 0
    hero.scale.set(1)
    hero.visible = true
  }

  /** The dust of whatever happened in the last steps. */
  const drawDust = (time: number, x: number, y: number, side: number) => {
    const since = [SWEEP.pats + 9, SWEEP.pats + 26, SWEEP.scoops - 8]
      .concat(SWEEP.flings)
      .map((from) => (time - from) / 24)
      .find((part) => part >= 0 && part < 1)
    dusts.forEach((dust, i) => {
      dust.visible = since !== undefined
      if (since === undefined) return
      const way = (i / (DUSTS - 1) - 0.5) * 2
      const far = 1 - (1 - since) ** 2
      dust.position.set(
        x + side * way * 130 * far,
        y - 10 - (1 - Math.abs(way)) * 70 * far,
      )
      dust.scale.set((1 + since * 1.6) * (1 - since * 0.5))
      dust.alpha = 1 - since
    })
  }

  return {
    view,
    draw(run: Run, alpha: number) {
      // It is painted ahead, so that nobody waits for it.
      if (run.gone === 0 && !isAhead) {
        isAhead = true
        preloadGlass(glasses)
      }
      const time = run.endingSteps + alpha
      view.visible = isSwept(run) && time >= SWEEP.comes
      if (!view.visible) {
        letGo()
        return
      }
      const { x, y } = placeOf(run.hero, alpha)
      const wide = run.rooms[run.at].grid[0].length * CELL
      // It comes from where there is more room, and throws that way too.
      const side = x < wide / 2 ? -1 : 1
      const pose = poseAt(time)
      whisk.scale.set(side * SIZE, SIZE)
      whisk.position.set(x + side * (pose.x - STANDS_OFF), y - pose.up)
      body.rotation = pose.lean
      body.scale.set(1 + pose.squash, 1 - pose.squash)
      face.y = time > SWEEP.pats - 12 && time < SWEEP.scoops ? -5 : 0
      feet.forEach((one, i) => {
        one.position.set(i ? 20 : -18, 0)
        one.rotation = pose.step * (i ? -0.7 : 0.7)
      })
      tray.position.set(HAND.x + pose.lean * 30, HAND.y + pose.panDown * 12)
      tray.rotation = pose.pan
      // Over its shoulder, the pan is behind its face.
      const isInUse = time > SWEEP.scoops + 4 && time < SWEEP.flings + 4
      whisk.setChildIndex(tray, isInUse ? whisk.children.length - 1 : 0)
      drawDust(time, x, y, side)

      const flight = flightAt(time)
      isMoved = true
      hero.visible = flight !== null
      const twinkles = partOf(time, SWEEP.flings + 48, SWEEP.flings + 76)
      twinkle.visible = twinkles > 0 && twinkles < 1
      twinkle.position.set(x - side * 940, y - 28 - 675)
      twinkle.scale.set(Math.sin(twinkles * Math.PI) * 2.6)
      twinkle.rotation = twinkles * 1.4
      if (!flight) return
      hero.pivot.set(x, y - 34)
      hero.position.set(x + side * flight.x, y - 34 + flight.y)
      hero.rotation = side * flight.turn
      hero.scale.set(flight.size)
    },
  }
}
