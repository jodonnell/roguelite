import { SEAM_STEPS, thinnessOf } from "@/src/sim/foes/eiderdowager"
import {
  ATTACKS,
  HONK_STEPS,
  LAST_SIGN,
  PILLOW_STEPS,
} from "@/src/sim/foes/eiderdowagerAttacks"
import type { Foe } from "@/src/sim/foes/foe"
import { smoothFrom } from "../between"
import { addTo, fade, fan, type Shifts, swell } from "./eiderdowagerActs"
import type { FoeGlass } from "./figure"
import { isEnding } from "./lastBreath"

/*
 * What goes on by itself about the Eiderdowager, over her poses: her breath, her wings, how
 * she waddles, what she does to pass the time, and which glass she wears for it.
 */

type Moment = Parameters<NonNullable<FoeGlass["stirs"]>>[0]

const PADS = [0, 1, 2, 3] as const

/** As she wakes, she pulls herself up in so many gulps of air. */
const FILLS = [30, 48, 66] as const
const FILLED = 84
/** Her first honk, by which everybody knows that she is up. */
const SPEAKS = 106

/** Which of her honks comes first, which she aims for. */
export const actsOf = ({ mood, attack, moodSteps, aimY }: Foe): string => {
  if (attack !== "honk" || mood === "rest") return attack
  const hasTurned = mood === "strike" && moodSteps > HONK_STEPS
  return (hasTurned ? -aimY : aimY) > 0 ? "highFirst" : "lowFirst"
}
const isHonk = (attack: string) => attack === "honk" || attack.endsWith("First")
const windupOf = (attack: string) =>
  ATTACKS[isHonk(attack) ? "honk" : attack]?.windupSteps ?? 0

const EMPTIED = ["tuck", "flop", "leak", "beaten", "batted", "unstrung"]
/** When she has pulled herself together again after that. */
const filledAt = (attack: string) =>
  attack === "tuck" ? 54 : (ATTACKS[attack]?.restSteps ?? 0) - 16
const isFilled = (attack: string, steps: number) =>
  attack !== "leak" && steps >= filledAt(attack)

/** In the end she bursts at one step, and lies there at the other. */
export const BURSTS = 38
export const LIES = 84

/** Which shape her quilt has. */
export const quiltOf = (foe: Foe): string => {
  const { mood, attack, moodSteps: steps } = foe
  if (isEnding(foe))
    return steps < 9 ? "idle" : steps < BURSTS ? "ball" : "empty"
  if (attack === "wake") return steps < FILLS[0] ? "empty" : "idle"
  if (attack === "stuffed") return "ball"
  if (mood === "windup") {
    if (attack === "pillows") return steps < 15 ? "idle" : "sack"
    if (attack === "tuck") return steps < 28 ? "idle" : "spread"
    if (attack === "flop") return steps < 21 ? "idle" : "spread"
    if (attack === "leak") return steps < 16 ? "idle" : "ball"
  }
  if (mood === "strike" && (attack === "tuck" || attack === "flop"))
    return "spread"
  if (mood === "strike" && attack === "pillows") return "sack"
  if (mood === "rest" && EMPTIED.includes(attack))
    return isFilled(attack, steps) ? "idle" : "empty"
  return "idle"
}

const RESTING_EYES: Readonly<Record<string, string>> = {
  swoop: "dazed",
  recoil: "dazed",
  unstrung: "dazed",
  beaten: "dazed",
  batted: "dazed",
  leak: "dazed",
  peck: "wide",
  stuffed: "wide",
  tangled: "shut",
}

export const eyesOf = (foe: Foe) => {
  const { mood, attack, moodSteps: steps, turns } = foe
  if (isEnding(foe)) {
    if (steps < BURSTS + 14) return "wide"
    return steps < LIES + 4 ? "tired" : "shut"
  }
  if (mood === "windup") {
    if (steps < 9) return "wide"
    if (attack === "leak" || attack === "recoil") return "wide"
    const left = windupOf(attack) - steps
    // She shuts them for a moment as she bristles, and then they are on the hero.
    if (left <= LAST_SIGN && left > LAST_SIGN - 5) return "shut"
    if (isHonk(attack) && steps < 34) return "shut"
    return steps < 30 ? "sly" : "angry"
  }
  if (mood === "strike") {
    if (attack === "leak" || attack === "recoil") return "wide"
    if (isHonk(attack)) return steps % HONK_STEPS < 24 ? "shut" : "angry"
    return "angry"
  }
  if (mood === "rest") {
    const look = RESTING_EYES[attack]
    const isOver = steps > (ATTACKS[attack]?.restSteps ?? 0) - 18
    if (look) return isOver ? "idle" : look
    if (attack === "tuck" || attack === "flop")
      return steps < 12 ? "shut" : isOver ? "idle" : "dazed"
    return isOver ? "sly" : steps % 46 < 30 ? "tired" : "shut"
  }
  if (attack === "wake") {
    if (steps < 40) return "shut"
    return steps < 66 ? "tired" : steps < SPEAKS ? "idle" : "angry"
  }
  if (attack === "seam") return steps < 40 ? "wide" : "angry"
  return turns % 3 === 2 ? "tired" : turns % 3 === 1 ? "shut" : "sly"
}

/** Her beak shines before it hits, and as long as it does. */
export const beakOf = ({ mood, attack, moodSteps }: Foe) => {
  const isIt = attack === "peck" || isHonk(attack)
  const isAbout = mood === "windup" && moodSteps > windupOf(attack) * 0.5
  return isIt && (isAbout || mood === "strike") ? "lit" : "idle"
}

/** What of her is drawn out behind her, as long as she is that fast. */
export const wakeOf = ({ mood, attack, moodSteps }: Foe) => {
  if (mood !== "strike") return undefined
  if (attack === "tuck" || attack === "flop")
    return moodSteps > 2 ? "fall" : undefined
  const isFast = attack === "swoop" || attack === "recoil" || attack === "leak"
  return isFast && moodSteps > 3 ? "idle" : undefined
}
/** Where a seam has burst, while her quilt is not pulled out flat. */
export const tearOf = (foe: Foe, from: number) => {
  const quilt = quiltOf(foe)
  const isShown = foe.cracks >= from && quilt !== "spread" && quilt !== "empty"
  return isShown ? "idle" : undefined
}
/** It is off with the second seam. */
export const crownOf = ({ cracks }: Foe) => (cracks > 1 ? undefined : "idle")
/** Down only flies as she lands, or bursts. */
export const fluffOf = ({ mood, attack }: Foe) =>
  mood === "rest" || attack === "seam" ? "idle" : undefined

export const sickleOf = ({ mood, attack, moodSteps }: Foe) =>
  mood === "strike" && attack === "peck" && moodSteps > 0 && moodSteps < 5
    ? "idle"
    : undefined

/** With a seam burst she goes on foot, though the rules carry her along the floor. */
const isOnFoot = ({ cracks, isGrounded, vy }: Foe) =>
  isGrounded || (cracks === 1 && Math.abs(vy) < 1.5)

/** How her wings beat in the air, and how far. */
const beatOf = (foe: Foe) => {
  const { mood, attack, cracks, moodSteps } = foe
  if (attack === "wake") {
    const far = smoothFrom(58, 70, moodSteps) * 0.5
    return { speed: 0.3, far }
  }
  if (attack === "seam")
    return { speed: 0.6, far: 0.5 * fade(moodSteps, 0, SEAM_STEPS) }
  if (mood === "idle" && !isOnFoot(foe))
    return { speed: 0.19 + cracks * 0.1, far: 0.5 }
  return { speed: 0.1, far: 0.02 }
}

/** What she does as she makes up her mind, by turns. */
const addHabit = (all: Shifts, { turns, moodSteps: steps }: Foe) => {
  const on = smoothFrom(2, 10, steps) * (1 - smoothFrom(20, 27, steps))
  switch (turns % 3) {
    case 0:
      // She has a look at the hero through her glasses, and thinks little of it.
      addTo(all, {
        pad0: { turn: on * 0.35 },
        head: { turn: -on * 0.1 },
        lorgnette: { x: on * 8, wide: on * 0.16, tall: on * 0.16 },
        farBrow: { y: on * -12 },
      })
      return
    case 1: {
      // She shakes up all her feathers, from her neck down.
      const shakes = Math.sin(steps * 1.4) * on
      addTo(all, {
        quilt: { wide: on * 0.06, tall: on * 0.09, turn: shakes * 0.06 },
        head: { turn: shakes * -0.16 },
        pad1: { turn: shakes * 0.1 },
        tail: { turn: shakes * 0.4 },
        ...fan("near", on * 0.2),
        ...fan("far", on * 0.2),
      })
      return
    }
    default:
      // Her beak goes up, and she sniffs.
      addTo(all, {
        pad0: { turn: on * -0.3 },
        head: { turn: on * -0.42 },
        nearBrow: { y: on * -10 },
        farBrow: { y: on * -10 },
        upperBeak: { turn: Math.sin(steps * 0.9) * on * 0.06 },
      })
  }
}

/** Down flies off her to both sides, as she hits the floor, and sinks. */
const addDown = (all: Shifts, at: number, far: number, size = 1, from = 22) => {
  if (at < 0 || at > 34) return
  const out = 1 - (1 - at / 34) ** 2
  const large = size * (at < 5 ? at / 5 : 1 - ((at - 5) / 29) ** 2)
  ;[-1, 1, -0.55, 0.6].forEach((way, i) => {
    addTo(all, {
      [`fluff${i}`]: {
        x: way * (far * 0.55 + far * out),
        y: -from - Math.sin(out * 2.6) * (i > 1 ? 120 : 54),
        turn: way * out * 2.4,
        wide: large,
        tall: large,
      },
    })
  })
}

/** All that she feels while she winds up, whatever it is for. */
const addTension = (all: Shifts, foe: Foe, time: number) => {
  const { attack, moodSteps: steps } = foe
  const all_ = windupOf(attack)
  const held = smoothFrom(all_ * 0.45, all_, steps)
  const shiver = Math.sin(time * 1.7) * held
  const sign = swell(steps - (all_ - LAST_SIGN), 0, LAST_SIGN - 1)
  addTo(all, {
    quilt: { x: shiver * 2.4, tall: Math.sin(time * 0.2) * 0.012 },
    nearArm: { turn: shiver * 0.035 },
    farArm: { turn: shiver * -0.035 },
    head: { x: shiver * 1.2 },
    // Her crown leaps up just before each blow, and only then.
    crown: { y: sign * -58, turn: sign * 0.3 },
    cap: { tall: sign * 0.16 },
  })
}

const WINDUPS: Readonly<
  Record<string, (all: Shifts, steps: number, time: number) => void>
> = {
  swoop(all, steps, time) {
    const beat = Math.sin(time * 0.5) * 0.16 * (1 - smoothFrom(30, 50, steps))
    addTo(all, { nearArm: { turn: beat }, farArm: { turn: beat } })
  },
  recoil(all, _, time) {
    const claws = Math.sin(time * 0.7)
    addTo(all, {
      nearArm: { turn: claws * 0.4 },
      farArm: { turn: claws * -0.35 },
      nearLeg: { turn: Math.sin(time * 0.9) * 0.7 },
      farLeg: { turn: -Math.sin(time * 0.9) * 0.7 },
      trunk: { x: Math.sin(time * 0.45) * 7 },
    })
  },
  tuck(all, steps, time) {
    const on = smoothFrom(30, 40, steps)
    addRipple(all, time, on)
  },
  flop(all, steps, time) {
    addTo(all, { trunk: { turn: fade(steps, 0, 20) * Math.sin(steps / 5) } })
    addRipple(all, time, smoothFrom(22, 32, steps))
  },
  pillows(all, steps) {
    // She shakes them up, three times.
    const isAt = steps >= 14 && steps < 53
    const shake = isAt ? Math.sin(((steps - 14) / 13) * Math.PI * 2) : 0
    addTo(all, {
      trunk: { y: shake * 15 },
      quilt: { tall: shake * -0.09, wide: shake * 0.07 },
      head: { y: shake * -5 },
    })
  },
  peck(all, steps, time) {
    // She scrapes the floor, and hisses.
    const on = smoothFrom(26, 32, steps) * (1 - smoothFrom(54, 58, steps))
    addTo(all, {
      nearLeg: {
        turn: Math.sin(steps * 0.45) * 0.75 * on,
        y: -Math.max(0, Math.cos(steps * 0.45)) * 12 * on,
      },
      tongue: { x: on * 14, turn: Math.sin(time * 1.3) * 0.14 * on },
    })
  },
  honk(all, steps) {
    addBulge(all, 30 - steps * 0.62, 0.34)
  },
  leak(all, steps, time) {
    for (const gulp of [14, 26, 38]) {
      const on = swell(steps, gulp - 6, gulp + 8)
      addTo(all, {
        quilt: { wide: on * 0.1, tall: on * 0.12 },
        head: { y: on * 9 },
        lowerBeak: { turn: on * 0.3 },
      })
    }
    const tight = smoothFrom(40, 74, steps)
    const jerk = Math.sin(time * 2.1) * tight
    addTo(all, {
      quilt: { turn: jerk * 0.025 },
      nearArm: { turn: jerk * 0.16 },
      farArm: { turn: jerk * -0.16 },
      nearLeg: { turn: jerk * 0.2 },
      farLeg: { turn: jerk * 0.2 },
    })
  },
}

/** Cloth that is held out by its corners is never still. */
function addRipple(all: Shifts, time: number, on: number) {
  const wave = Math.sin(time * 0.21) * on
  const later = Math.sin(time * 0.21 - 1.1) * on
  addTo(all, {
    quilt: { turn: wave * 0.035, tall: later * 0.07 },
    nearArm: { turn: later * 0.15 },
    farArm: { turn: wave * 0.15 },
    nearLeg: { turn: wave * 0.35 },
    farLeg: { turn: later * 0.35 },
    head: { turn: later * 0.05 },
  })
}

/** Something goes along her neck, from its bottom at 0 to her beak at 24. */
function addBulge(all: Shifts, at: number, by: number) {
  // What lies on a pad is as large as that, unless it is made smaller again.
  let below = 1
  for (const i of PADS) {
    const wide = 1 + swell(at, i * 5 - 4, i * 5 + 9) * by
    const own = wide / below - 1
    addTo(all, { [`pad${i}`]: { wide: own, tall: own } })
    below = wide
  }
  addTo(all, { head: { wide: 1 / below - 1, tall: 1 / below - 1 } })
}

const STRIKES: Readonly<Record<string, (all: Shifts, moment: Moment) => void>> =
  {
    swoop(all, { time }) {
      const flutter = Math.sin(time * 1.1) * 0.05
      addTo(all, {
        nearArm: { turn: flutter },
        farArm: { turn: flutter },
      })
    },
    recoil(all, { time }) {
      const flutter = Math.sin(time * 1.3) * 0.2
      addTo(all, {
        nearArm: { turn: flutter },
        farArm: { turn: -flutter },
        nearLeg: { turn: flutter * 2 },
        farLeg: { turn: -flutter * 2 },
        wake: { turn: Math.PI, x: 190 },
      })
    },
    tuck: addFall,
    flop: addFall,
    pillows(all, { foe: { moodSteps } }) {
      const at = moodSteps % PILLOW_STEPS
      const out = swell(at, 0, 12)
      const again = swell(at, 16, PILLOW_STEPS)
      const less = Math.min(3, moodSteps / PILLOW_STEPS)
      addTo(all, {
        trunk: { y: out * 20 - again * 16 },
        quilt: {
          tall: -less * 0.13 - out * 0.16 + again * 0.1,
          wide: out * 0.1,
        },
        nearArm: { turn: out * 0.75 },
        farArm: { turn: -out * 0.75 },
        head: { turn: out * 0.16 },
        ...fan("near", out * 0.2),
        ...fan("far", out * 0.2),
      })
    },
    peck(all, { foe: { moodSteps }, time }) {
      // Her feet slap along under her as fast as they can.
      const run = moodSteps * 0.72
      addTo(all, {
        nearLeg: {
          turn: Math.sin(run) * 1.05,
          y: -Math.max(0, Math.cos(run)) * 18,
        },
        farLeg: {
          turn: -Math.sin(run) * 1.05,
          y: -Math.max(0, -Math.cos(run)) * 18,
        },
        trunk: { y: -Math.abs(Math.sin(run)) * 9 },
        tail: { turn: Math.sin(run * 2) * 0.2 },
        lowerBeak: { turn: Math.sin(time * 1.3) * 0.1 },
      })
    },
    honk(all, { foe: { moodSteps }, time }) {
      const at = moodSteps % HONK_STEPS
      addBulge(all, at * 2.6, 0.55)
      const loud = fade(at, 2, 22)
      addTo(all, {
        head: {
          x: loud * 7 + Math.sin(time * 2.2) * loud * 2.5,
          wide: loud * 0.16,
          tall: loud * 0.16,
        },
        gullet: { wide: loud * 0.2, tall: loud * 0.3 },
        tongue: { turn: Math.sin(time * 2.2) * 0.14 * loud },
        nearArm: { turn: Math.sin(time * 1.7) * 0.07 * loud },
      })
      if (at > 24) addBulge(all, 30 - (at - 24) * 0.9, 0.34)
    },
    leak(all, { time, ahead, down }) {
      // Whichever way she is thrown, her behind is what throws her.
      const way = Math.atan2(down, Math.abs(ahead) + 0.01)
      const back = ahead < 0 ? -1 : 1
      const flaps = Math.sin(time * 1.9)
      addTo(all, {
        all: { turn: way * 0.35 * back },
        quilt: { wide: flaps * 0.05, tall: -flaps * 0.06 },
        lowerBeak: { turn: flaps * 0.3 },
        head: { turn: Math.sin(time * 1.3) * 0.2 },
        pad1: { turn: Math.sin(time * 0.9) * 0.25 },
        nearArm: { turn: flaps * 0.35 },
        farArm: { turn: -flaps * 0.35 },
        nearLeg: { turn: flaps * 0.4 },
        farLeg: { turn: -flaps * 0.4 },
        wake: back < 0 ? { turn: Math.PI, x: 190 } : {},
      })
    },
  }

function addFall(all: Shifts, { time }: Moment) {
  const flaps = Math.sin(time * 1.6)
  addTo(all, {
    nearArm: { turn: flaps * 0.1 },
    farArm: { turn: -flaps * 0.1 },
  })
}

/** She lies there as an empty cover, and heaves. */
const addEmpty = (all: Shifts, { foe, time }: Moment) => {
  const { attack, moodSteps: steps, isGrounded } = foe
  const wave = fade(steps, 0, 34) * Math.sin(steps * 0.5)
  const heave = Math.sin(time * 0.1)
  const since = steps - filledAt(attack)
  // One deep breath, and she is round again.
  const fills = isFilled(attack, steps)
    ? -0.58 * (1 - smoothFrom(0, 13, since)) + swell(since, 8, 20) * 0.14
    : Math.max(0, since + 16) / 32
  addTo(all, {
    quilt: { tall: wave * 0.3 + heave * 0.05 + fills },
    nearArm: { turn: wave * 0.14 },
    farArm: { turn: -wave * 0.14 },
    head: { turn: Math.sin(time * 0.13) * 0.06, y: heave * 2 },
  })
  if (isGrounded) addDown(all, steps, 210)
}

/** She is too full, and then she is a cover that sinks as a leaf does. */
const addEnd = (all: Shifts, { foe: { moodSteps: steps }, time }: Moment) => {
  if (steps < BURSTS) {
    const tight = smoothFrom(14, BURSTS, steps)
    const jerk = Math.sin(time * 2.1) * tight
    const gulp = [8, 17, 26].reduce(
      (sum, at) => sum + swell(steps, at, at + 9),
      0,
    )
    addTo(all, {
      quilt: { turn: jerk * 0.03, wide: gulp * 0.07, tall: gulp * 0.1 },
      head: { y: gulp * 10 },
      lowerBeak: { turn: gulp * 0.4 },
      nearArm: { turn: jerk * 0.2 },
      farArm: { turn: jerk * -0.2 },
      nearLeg: { turn: jerk * 0.3 },
      farLeg: { turn: jerk * -0.3 },
    })
    return
  }
  const since = steps - BURSTS
  const down = Math.min(1, since / (LIES - BURSTS))
  const up = (1 - smoothFrom(0, 1, down)) * (1 - 0.5 * fade(since, 0, 4))
  const sways = Math.sin(since * 0.21) * Math.sqrt(Math.max(0, 1 - down))
  const ripple = Math.sin(since * 0.33) * (1 - down)
  addDown(all, since, 300, 1.9, 190)
  addTo(all, {
    all: {
      x: sways * 130,
      y: -330 * up - Math.abs(sways) * 26,
      turn: Math.cos(since * 0.21) * 0.26 * (1 - down),
    },
    quilt: { tall: ripple * 0.3, turn: ripple * 0.06 },
    nearArm: { turn: ripple * 0.5 },
    farArm: { turn: -ripple * 0.5 },
    nearLeg: { turn: sways * 0.5 },
    farLeg: { turn: sways * 0.4 },
    head: { turn: sways * 0.24 },
  })
}

const RESTS: Readonly<Record<string, (all: Shifts, moment: Moment) => void>> = {
  ends: addEnd,
  swoop(all, { foe: { moodSteps }, time }) {
    addDown(all, moodSteps, 150)
    const reel =
      smoothFrom(10, 20, moodSteps) * (1 - smoothFrom(44, 58, moodSteps))
    addTo(all, {
      pad0: { turn: Math.sin(time * 0.15) * 0.16 * reel },
      head: { turn: Math.sin(time * 0.15 - 0.9) * 0.28 * reel },
      crown: { turn: 0.5 * reel, x: 12 * reel, y: 7 * reel },
      lorgnette: { turn: 0.24 * reel, y: 8 * reel },
    })
  },
  recoil(all, { foe: { moodSteps } }) {
    addDown(all, moodSteps, 150)
  },
  tuck: addEmpty,
  flop: addEmpty,
  leak: addEmpty,
  beaten: addEmpty,
  batted(all, moment) {
    addEmpty(all, moment)
    const kicks = Math.sin(moment.time * 0.35) * 0.35
    addTo(all, { nearLeg: { turn: kicks }, farLeg: { turn: -kicks } })
  },
  unstrung: addEmpty,
  pillows(all, { foe: { moodSteps }, time }) {
    const sways = Math.sin(moodSteps / 13)
    addTo(all, {
      all: { turn: sways * 0.12 },
      nearLeg: { turn: sways * 0.4 },
      farLeg: { turn: sways * 0.4 },
      nearArm: { turn: Math.sin(time * 0.2) * 0.08 },
      farArm: { turn: -Math.sin(time * 0.2) * 0.08 },
    })
  },
  peck(all, { foe: { moodSteps: steps } }) {
    addDown(all, steps, 110, 0.7)
    // She pulls, and pulls again, and looks whether anybody has seen it.
    const isFree = steps >= ATTACKS.peck.restSteps - 15
    const pull = isFree ? 0 : swell((steps - 14) % 23, 0, 15)
    addTo(all, {
      trunk: { x: pull * -24, turn: pull * -0.2, y: pull * 8 },
      pad0: { turn: pull * 0.1 },
      pad1: { y: pull * -7 },
      pad2: { y: pull * -7 },
      pad3: { y: pull * -7 },
      nearArm: { turn: pull * 0.8 },
      farArm: { turn: pull * 0.7 },
      tail: { turn: pull * 0.5 },
      nearLeg: { turn: pull * -0.3 },
      farLeg: { turn: pull * -0.3 },
      ...fan("near", pull * 0.2),
    })
    // It gives all at once.
    if (isFree) addDown(all, steps - (ATTACKS.peck.restSteps - 15), 90, 0.6)
  },
  honk(all, { time }) {
    const breath = Math.sin(time * 0.2)
    addTo(all, {
      quilt: { tall: breath * 0.06 },
      tongue: { x: 14, turn: 0.4 },
      lowerBeak: { turn: breath * 0.1 },
    })
  },
  worn(all, { foe: { moodSteps }, time }) {
    const on =
      smoothFrom(26, 38, moodSteps) * (1 - smoothFrom(96, 106, moodSteps))
    const pants = Math.sin(time * 0.3)
    addTo(all, {
      quilt: { tall: pants * 0.055 * on, wide: pants * -0.02 * on },
      trunk: { y: pants * -2.5 * on },
      // Her tongue is out, and she fans herself.
      tongue: { x: 22 * on, y: 4 * on, turn: (0.6 + pants * 0.12) * on },
      head: { turn: pants * 0.05 * on },
      farArm: { turn: Math.sin(time * 0.42) * 0.34 * on },
      crown: { turn: 0.3 * on, x: 8 * on, y: 4 * on },
      lorgnette: { turn: 0.3 * on, y: 12 * on, x: -4 * on },
    })
  },
  stuffed(all, { foe: { moodSteps }, time }) {
    // It won't go down.
    const at = moodSteps % 30
    addBulge(all, 26 - at * 1.2, 0.6)
    const jerk = swell(at, 0, 10)
    addTo(all, {
      head: { y: jerk * -12, turn: jerk * -0.14 },
      quilt: { tall: jerk * 0.06, turn: Math.sin(time * 0.3) * 0.03 },
      nearArm: { turn: Math.sin(time * 0.8) * 0.3 },
      farArm: { turn: Math.sin(time * 0.8) * -0.3 },
    })
  },
  tangled(all, { time }) {
    const gropes = Math.sin(time * 0.16)
    addTo(all, {
      nearArm: { turn: gropes * 0.4 },
      head: { turn: gropes * 0.2 },
    })
  },
}

/** She lies folded up, is filled gulp by gulp, rises, and says who she is. */
const addWake = (all: Shifts, steps: number) => {
  const asleep = 1 - smoothFrom(FILLS[0], FILLED, steps)
  const gulp = FILLS.reduce((sum, at) => sum + swell(steps, at, at + 15), 0)
  const isEmpty = steps < FILLS[0]
  const snore = Math.sin(steps * 0.18)
  addTo(all, {
    trunk: { x: asleep * -90, y: asleep * 92 },
    quilt: isEmpty
      ? { wide: -0.42, tall: 0.5 + snore * 0.1 }
      : { wide: gulp * 0.1, tall: asleep * -0.52 + gulp * 0.16 },
    pad0: { turn: asleep * 1.1, y: asleep * -14 },
    pad1: { turn: asleep * 0.7 },
    pad2: { turn: asleep * 0.5 },
    head: { turn: asleep * -2.2 - gulp * 0.2, y: gulp * -5 },
    nearArm: { turn: asleep * -0.06, y: asleep * 14 },
    ...fan("near", asleep * -0.11),
    ...fan("far", asleep * -0.11),
    farArm: { y: asleep * 14 },
    nearLeg: { turn: asleep * 1.4, y: asleep * 30 },
    farLeg: { turn: asleep * 1.4, y: asleep * 30 },
    nearBrow: { y: gulp * -8 },
    farBrow: { y: gulp * -8 },
  })
  addBulge(all, 26 - (steps - 84) * 1.3, 0.34)
}

const addCall = (all: Shifts, since: number, time: number) => {
  const on = swell(since, 0, 26)
  addBulge(all, since * 2.4, 0.5)
  addTo(all, {
    pad0: { turn: on * 0.35 },
    head: { turn: on * -0.35 + Math.sin(time * 2.2) * 0.03 * on },
    upperBeak: { turn: on * -0.5 },
    lowerBeak: { turn: on * 0.62 },
    gullet: { wide: on, tall: on },
    nearArm: { turn: on * 0.9 },
    farArm: { turn: on * 0.9 },
    nearBrow: { y: on * 4, turn: on * 0.5 },
    farBrow: { y: on * 4, turn: on * -0.4 },
  })
}

/** Between two attacks: she sails about, waddles, or is thrown about by the floor. */
const addWay = (all: Shifts, { foe, time, walked, ahead, down }: Moment) => {
  const { cracks } = foe
  addHabit(all, foe)
  const lean = Math.max(-0.2, Math.min(0.2, ahead * 0.014))
  if (isOnFoot(foe)) {
    // Her weight goes from foot to foot, and her head stays behind and catches up.
    const at = walked * 0.042
    const moves = Math.min(1, Math.abs(ahead) / 3)
    const [side, lift] = [Math.sin(at) * moves, Math.cos(at) * moves]
    addTo(all, {
      trunk: { turn: side * 0.1, y: -Math.abs(lift) * 8 },
      nearLeg: { turn: -side * 0.75, y: -Math.max(0, lift) * 15 },
      farLeg: { turn: side * 0.75, y: -Math.max(0, -lift) * 15 },
      pad0: { turn: Math.sin(at * 2) * 0.16 * moves },
      head: { turn: Math.sin(at * 2) * -0.16 * moves, x: lift * 4 },
      tail: { turn: -side * 0.45 },
    })
    return
  }
  if (cracks > 1) {
    // The floor throws her up, and each time there is less in her to come down on.
    const high = Math.min(1, Math.abs(down) / 11)
    const low = (1 - high) * (foe.moodSteps % 23 < 5 ? 1 : 0.25)
    addTo(all, {
      quilt: { wide: low * 0.2 - high * 0.1, tall: high * 0.14 - low * 0.3 },
      trunk: { y: low * 18 },
      head: { y: down * -0.5 },
      nearLeg: { turn: high * 0.5 },
      farLeg: { turn: high * -0.5 },
    })
  }
  const bob = Math.cos(time * 0.19) * (cracks > 0 ? 0 : 7)
  const dangles = Math.max(-0.5, Math.min(0.5, down * 0.05))
  addTo(all, {
    trunk: { turn: lean, y: bob - 8 },
    pad0: { turn: -lean * 0.5 - down * 0.008 },
    head: { turn: -lean * 0.5 },
    nearLeg: {
      turn: 0.5 + lean + Math.sin(time * 0.1) * 0.12,
      y: dangles * 20,
    },
    farLeg: {
      turn: 0.7 + lean + Math.sin(time * 0.1 + 1) * 0.12,
      y: dangles * 20,
    },
  })
}

export const stirsOf = (moment: Moment): Shifts => {
  const { foe, time } = moment
  const { mood, attack, moodSteps: steps, cracks } = foe
  const all: Shifts = {}
  const breath = Math.sin(time * 0.07)
  /** Each blow in a row beats more of her down out, and so she sags. */
  const thin = mood === "rest" ? 0 : thinnessOf(foe)
  const beat = beatOf(foe)
  const flap = Math.sin(time * beat.speed) * beat.far
  const late = Math.sin(time * beat.speed - 0.9) * beat.far
  addTo(all, {
    quilt: {
      tall: breath * 0.02 - thin * 0.3,
      wide: -breath * 0.014 - cracks * 0.03,
      y: thin * 22,
    },
    // They beat from the shoulder, and the feathers come after.
    nearArm: { turn: beat.far > 0.1 ? 0.3 + flap : flap },
    farArm: { turn: beat.far > 0.1 ? 0.35 + flap * 0.9 : flap },
    ...fan("near", late * 0.3),
    ...fan("far", late * 0.3),
    tail: { turn: Math.sin(time * 0.09) * 0.08 },
    pad0: { turn: breath * 0.03 },
    pad2: { turn: Math.sin(time * 0.07 - 0.8) * 0.05 },
    backTear: { wide: breath * 0.06 },
    frontTear: { wide: -breath * 0.06 },
    // Her cap slips with each seam.
    cap: { turn: cracks * -0.14, x: cracks * -3 },
    crown: { turn: cracks * -0.1 },
    ...Object.fromEntries(
      PADS.map((i) => [`fluff${i}`, { wide: -1, tall: -1 }]),
    ),
  })
  if (attack === "wake") {
    addWake(all, steps)
    if (steps > SPEAKS) addCall(all, steps - SPEAKS, time)
  } else if (attack === "seam") {
    addCall(all, steps - 4, time)
    addDown(all, steps, 170, 1.3, 130)
    const jolt = fade(steps, 0, 30)
    addTo(all, {
      trunk: { turn: jolt * -0.35, y: jolt * -30 },
      quilt: { turn: Math.sin(steps * 1.3) * jolt * 0.12 },
      nearLeg: { turn: Math.sin(steps * 0.9) * jolt },
      farLeg: { turn: -Math.sin(steps * 0.9) * jolt },
    })
  } else if (mood === "windup") {
    addTension(all, foe, time)
    WINDUPS[attack]?.(all, steps, time)
  } else if (mood === "strike") STRIKES[attack]?.(all, moment)
  else if (mood === "rest") RESTS[attack]?.(all, moment)
  else addWay(all, moment)
  return all
}
