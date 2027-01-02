import type { Box, Direction } from "@/src/sim/body"
import { cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import { loudestIn, setVigil, sideOf, vigilOf } from "./insomniarchEars"
import { FORM_STEPS, FORMS } from "./insomniarchForms"
import { sendSheep, snuffClocks, throwAlarm } from "./insomniarchNight"

type Attack = Readonly<{
  windupSteps: number
  /** What he does while he winds up, with the part of it that is over. */
  warn: (foe: Foe, run: Run, part: number) => void
  /** Does a step of it, and tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  restSteps: number
}>

export const antic = (foe: Foe, run: Run, what: string, x = foe.x) => {
  const y = foe.y - foe.height
  run.events.push({ type: "antic", foe: "insomniarch", what, x, y })
}

/** The snuffer is a brass cone as large as a hero. */
export const CONE = { half: 66, high: 150 }
const HANGS = 410
const FALLS = 9
const SNUFF_STRIKE = 13
/** From then on it goes where it goes, whatever he hears. */
const IS_SET = 0.52
/** It hangs on a pole, so he stands between so near and so far of it. */
const POLE = { near: 2.1 * CELL, far: 3.3 * CELL }
const STRIDE = 12

/** The long crook goes along the floor on one side of him. */
const CROOK = { from: -0.6 * CELL, to: 5.6 * CELL, half: 52, high: 62 }
const CROOK_STEPS = 32

const SHEEP_EVERY = 46
const SHEEP_RUN = 4.8 * CELL
const COUNT = [2, 2, 3]

const edgesOf = ({ rooms, at }: Run) => ({
  left: 2.2 * CELL,
  right: (rooms[at].grid[0].length - 2.2) * CELL,
})

/** Goes there on his bare feet, but never into a wall. */
export const walkTo = (foe: Foe, run: Run, x: number, speed: number) => {
  const { left, right } = edgesOf(run)
  foe.vx = clamp(clamp(x, left, right) - foe.x, -speed, speed)
  foe.vy = 0
}

/** He goes after what is loudest, until he has made up his mind. */
const followNoise = (foe: Foe, run: Run, part: number) => {
  if (part <= IS_SET) foe.aimX = loudestIn(run)
}

const standBy = (foe: Foe, run: Run, near: number, far: number) => {
  const side = sideOf(foe, foe.aimX)
  const away = Math.abs(foe.aimX - foe.x)
  const wanted = clamp(away, near, far)
  foe.facing = side
  // With a wall at his back he goes to the other side of it.
  const to = foe.aimX - side * wanted
  const { left, right } = edgesOf(run)
  const isIn = to >= left && to <= right
  walkTo(foe, run, isIn ? to : foe.aimX + side * wanted, STRIDE)
}

const snuff: Attack = {
  windupSteps: 74,
  warn(foe, run, part) {
    const { cone, isHoppedOn } = vigilOf(foe)
    if (isHoppedOn) {
      foe.vx = 0
      foe.aimX = foe.x
    } else {
      followNoise(foe, run, part)
      standBy(foe, run, POLE.near, POLE.far)
    }
    const from = cone ?? { x: foe.x, y: foe.y - HANGS }
    const x = from.x + (foe.aimX - from.x) * (part > IS_SET ? 0.5 : 0.22)
    setVigil(foe, { cone: { x, y: foe.y - HANGS } })
  },
  strike(foe, run) {
    foe.vx = 0
    const down = Math.min(1, foe.moodSteps / FALLS)
    const y = foe.y - HANGS * (1 - down * down)
    setVigil(foe, { cone: { x: foe.aimX, y } })
    if (foe.moodSteps === FALLS) {
      const { x, y } = { x: foe.aimX, y: foe.y }
      run.events.push({ type: "antic", foe: foe.kind, what: "snuffs", x, y })
      snuffClocks(run, x - CONE.half * 1.5, x + CONE.half * 1.5)
    }
    return foe.moodSteps >= SNUFF_STRIKE
  },
  restSteps: 34,
}

const crook: Attack = {
  windupSteps: 70,
  warn(foe, run, part) {
    followNoise(foe, run, part)
    standBy(foe, run, 1.6 * CELL, 3 * CELL)
  },
  strike(foe) {
    foe.vx = 0
    return foe.moodSteps >= CROOK_STEPS
  },
  restSteps: 30,
}

/** They come from so far that one can see them, past him if the hero is right there. */
const sendOne = (foe: Foe, run: Run) => {
  const { hero } = run
  const way: Direction = hero.x < foe.x ? -1 : 1
  const { left, right } = edgesOf(run)
  const from = Math.min(way * foe.x, way * hero.x - SHEEP_RUN) * way
  sendSheep(run, clamp(from, left, right), foe.y, way)
}

const sheep: Attack = {
  windupSteps: 62,
  warn(foe) {
    foe.vx = 0
  },
  strike(foe, run) {
    foe.vx = 0
    const { sent } = vigilOf(foe)
    const all = COUNT[foe.cracks]
    if (foe.moodSteps % SHEEP_EVERY === 1 && sent < all) {
      sendOne(foe, run)
      setVigil(foe, { sent: sent + 1 })
    }
    return foe.moodSteps >= all * SHEEP_EVERY
  },
  restSteps: 20,
}

/** One comes down on the hero, and one where many would run to. */
const ASIDE = [0, 3.2 * CELL]
const clocks: Attack = {
  windupSteps: 70,
  warn(foe) {
    foe.vx = 0
  },
  strike(foe, run) {
    foe.vx = 0
    const which = (foe.moodSteps - 1) / 9
    if (which in ASIDE) {
      const side = sideOf(foe, run.hero.x)
      const { left, right } = edgesOf(run)
      const x = clamp(run.hero.x + side * ASIDE[which], left, right)
      const from = { x: foe.x + side * 40, y: foe.y - 190 }
      throwAlarm(run, from, { x, y: foe.y })
    }
    return foe.moodSteps >= 16
  },
  restSteps: 26,
}

/** He has turned for the last time, and sways on the spot. */
const SWAYS_FROM = 0.3
const TOPPLES = 15
/** So long he is, from his feet to his cap. */
const LENGTH = 420
/** Where along him it hurts to be under him, and half as thick as he is. */
const ALONG = [0.2, 0.44, 0.72, 1]
const THICK = 72
/** His middle is so high as he lies there. */
const HIGH = 106
/** He leans back so far before he comes down. */
const LEANS = -0.32
/** It hurts to be under him from here on, and never to be behind him. */
const IS_COMING = 0.35

/** He is so tired that he falls over, with all his length. */
const topple: Attack = {
  windupSteps: 84,
  warn(foe, run, part) {
    foe.vx = 0
    if (part < SWAYS_FROM) foe.facing = sideOf(foe, loudestIn(run))
  },
  strike(foe, run) {
    foe.vx = 0
    if (foe.moodSteps < TOPPLES) return false
    const x = foe.x + foe.facing * LENGTH * 0.6
    run.events.push({
      type: "antic",
      foe: foe.kind,
      what: "falls",
      x,
      y: foe.y,
    })
    return true
  },
  restSteps: 110,
}
/** And so long it takes him to get up again. */
const GETS_UP = 16
/** He lies on his face. */
export const isFlat = ({ attack, mood, moodSteps }: Foe) =>
  attack === "topple" &&
  mood === "rest" &&
  moodSteps < topple.restSteps - GETS_UP

/** What of him comes down, or lies there. */
const lengthOf = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps } = foe
  const since =
    mood === "strike"
      ? moodSteps / TOPPLES
      : (topple.restSteps - moodSteps) / GETS_UP
  // He falls faster and faster, and is up again quickly.
  const part = mood === "strike" ? since * (0.22 + 0.78 * since) : since ** 3
  const down = clamp(part, 0, 1)
  const turn =
    mood === "strike"
      ? LEANS + down * (Math.PI / 2 - LEANS)
      : (down * Math.PI) / 2
  return ALONG.map((along) => {
    const x = foe.x + foe.facing * sinOf(turn) * LENGTH * along
    const y = foe.y - HIGH - cosOf(turn) * LENGTH * along
    const box = {
      left: x - THICK,
      right: x + THICK,
      top: y - THICK,
      bottom: y + THICK,
    }
    return { box, hurts: mood === "strike" && turn > IS_COMING }
  })
}

/** So many steps before the blow comes his last sign, which is always the same. */
export const LAST_SIGN = 11
export const ATTACKS: Readonly<Record<string, Attack>> = {
  snuff,
  crook,
  sheep,
  clocks,
  topple,
}

/** How far the crook has gone along the floor, if it does. */
export const crookAt = ({ x, facing, attack, mood, moodSteps }: Foe) => {
  if (attack !== "crook" || mood !== "strike") return null
  const part = Math.min(1, moodSteps / CROOK_STEPS)
  return x + facing * (CROOK.from + (CROOK.to - CROOK.from) * part)
}

/** And where it comes to rest. */
export const crookEndsAt = ({ x, facing }: Foe) => x + facing * CROOK.to

/** What of him is above this can be hit wherever he bends, leans or stretches it. */
const ABOVE = 170
const formOf = (foe: Foe): Box => {
  const { x, y, facing, mood, attack, moodSteps } = foe
  const forms = FORMS[`${mood} ${attack}`] ?? FORMS.idle
  const at = clamp(moodSteps / FORM_STEPS, 0, forms.length - 1)
  const [from, to] = [forms[Math.floor(at)], forms[Math.ceil(at)]]
  const [behind, ahead, above] = from.map(
    (value, i) => value + (to[i] - value) * (at % 1),
  )
  return {
    left: x - (facing > 0 ? behind : ahead),
    right: x + (facing > 0 ? ahead : behind),
    top: y - above,
    bottom: y - Math.min(ABOVE, above / 2),
  }
}

/** What he has beside his body: his head, the snuffer as it falls, or the crook. */
export const partsOf = (foe: Foe): readonly Part[] => {
  const { attack, mood } = foe
  const parts: Part[] = [{ box: formOf(foe), hurts: false }]
  if (attack === "topple" && mood !== "windup")
    return [...lengthOf(foe), ...parts]
  const { cone } = vigilOf(foe)
  if (foe.attack === "snuff" && foe.mood === "strike" && cone) {
    const { x, y } = cone
    const box = {
      left: x - CONE.half,
      right: x + CONE.half,
      top: y - CONE.high,
      bottom: y,
    }
    parts.push({ box, hurts: true, isHard: true })
  }
  const at = crookAt(foe)
  if (at !== null) {
    const box = {
      left: at - CROOK.half,
      right: at + CROOK.half,
      top: foe.y - CROOK.high,
      bottom: foe.y,
    }
    parts.push({ box, hurts: true, isHard: true })
  }
  return parts
}
