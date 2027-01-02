import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStrike } from "@/src/sim/foes/notarantula"
import { LAST_SIGN, SIGN } from "@/src/sim/foes/notarantulaPens"
import {
  creep,
  type Ease,
  easeIn,
  easeOut,
  type Numbers,
  overshoot,
  thump,
} from "../pose"
import { footOf, LEG_NAMES, type LegName } from "./notarantulaLegs"

/*
 * How the Notarantula acts. Each wind-up goes the same way: she starts, gathers as far as
 * she can, holds her breath, and then the two pens in her wig stand up and all of her eyes
 * light up, always so long before she lets go. What she gathers looks like nothing else
 * that she does, also as a mere outline.
 */

/** Her body, her head, her belly, both arms, what is in her wig, and where her feet are. */
const PLAIN = {
  bodyX: 0,
  bodyY: 0,
  bodyTurn: 0,
  headX: 0,
  headY: 0,
  headTurn: 0,
  bellyX: 0,
  bellyY: 0,
  bellyTurn: 0,
  bellyWide: 0,
  bellyTall: 0,
  /** How far each arm is lifted ahead from where it hangs, and then how far it is bent. */
  near: 0.35,
  nearFore: 1.45,
  far: 0.5,
  farFore: 1.2,
  quill: 0,
  quillSize: -0.25,
  /** How far the pens in her wig stand up. */
  ears: 0,
  knot: 0,
  /** To which side her knees go: the other one, where her feet are over her. */
  knees: 1,
  ...(Object.fromEntries(
    LEG_NAMES.flatMap((name) => [
      [`${name}X`, footOf(name)[0]],
      [`${name}Y`, footOf(name)[1]],
    ]),
  ) as Record<`${LegName}${"X" | "Y"}`, number>),
}
export type Part = keyof typeof PLAIN
export type Act = Numbers<Part>
type Some = Partial<Record<Part, number>>
type Feet = Partial<Record<LegName, readonly [x: number, y: number]>>

const body = (x: number, y: number, turn = 0): Some => ({
  bodyX: x,
  bodyY: y,
  bodyTurn: turn,
})
const head = (x: number, y: number, turn = 0): Some => ({
  headX: x,
  headY: y,
  headTurn: turn,
})
const belly = (x: number, y: number, wide = 0, tall = 0, turn = 0): Some => ({
  bellyX: x,
  bellyY: y,
  bellyWide: wide,
  bellyTall: tall,
  bellyTurn: turn,
})
const arms = (
  near: number,
  nearFore: number,
  far: number,
  farFore: number,
): Some => ({ near, nearFore, far, farFore })
const feet = (all: Feet): Some =>
  Object.fromEntries(
    Object.entries(all).flatMap(([name, [x, y]]) => [
      [`${name}X`, x],
      [`${name}Y`, y],
    ]),
  )

/** What she goes over to now, and how. */
export type Cue = Readonly<{
  key: string
  pose: Act
  steps: number
  ease: Ease
}>
type Key = Readonly<{ pose: Some; steps: number; ease: Ease }>
const key = (steps: number, ease: Ease, ...poses: Some[]): Key => ({
  pose: Object.assign({}, ...poses),
  steps,
  ease,
})
/** From so many steps on, or as soon as so few are left before the blow. */
type Beat = Key & Readonly<{ from?: number; left?: number }>
const from = (at: number, one: Key): Beat => ({ ...one, from: at })
const left = (at: number, one: Key): Beat => ({ ...one, left: at })

/** All of her hops, and her wig with her. */
const STARTS = 8
const notices = key(
  5,
  easeOut,
  body(-8, -26),
  head(0, -8),
  arms(1.7, 0.5, 1.5, 0.4),
  { knot: -12, ears: 0.35 },
  feet({ nearC: [58, -14], farC: [150, -18], nearA: [-150, 0] }),
)

/* Up on her hind legs, and all the others over her head, as her kind does. */
const rears = (by: number): Some => ({
  ...body(-30 - by * 40, -50 - by * 56, -0.34 - by * 0.46),
  ...head(6, 2, 0.24 + by * 0.28),
  ...belly(4, 2 - by * 4, 0.04 * by, 0.06 * by, 0.1),
  ...arms(1.25 + by * 0.25, 1, 1.7 + by * 0.4, 0.9),
  quill: 0.2,
  ...feet({
    nearA: [-158, 0],
    farA: [-122, -4],
    nearB: [-84, 0],
    farB: [44, -4],
    nearC: [34 - by * 44, -318 - by * 104],
    farC: [104 - by * 24, -310 - by * 112],
  }),
})
const slams = key(
  3,
  easeIn,
  body(48, 26, 0.36),
  head(4, 4, -0.3),
  belly(-4, -12, -0.05, 0.05, -0.2),
  arms(0.9, 0.1, 1.2, 0.1),
  feet({
    nearA: [-138, -44],
    farA: [-104, -30],
    nearB: [-50, 0],
    farB: [78, -4],
    nearC: [136, 2],
    farC: [196, 2],
  }),
)

/* Her front pens stay where they are, and she draws herself back from them, as a sling. */
const draws = (by: number): Some => ({
  ...body(-58 - by * 64, 28 + by * 20, -0.02 - by * 0.1),
  ...head(10 + by * 12, 8 + by * 6, 0.06),
  ...belly(-20 - by * 24, -14, 0.14 * by, -0.1 * by, -0.1),
  ...arms(1.1 + by * 0.25, 0.3, -0.5 - by * 0.6, 0.1),
  quill: 0.35 * by,
  ...feet({
    nearA: [-226, 0],
    farA: [-204, -4],
    nearB: [-156, 0],
    farB: [36, -4],
    nearC: [124, 0],
    farC: [200, -4],
  }),
})
/** She has just put that pen down, and the other one is next. */
const signs = (isNear: boolean): Key =>
  key(
    3,
    easeIn,
    body(50, 22, 0.28),
    head(6, 4, -0.22),
    belly(-6, -10, 0, 0, -0.16),
    arms(isNear ? 1.1 : -0.6, 0.2, isNear ? -0.5 : 1.1, 0.2),
    feet({
      nearA: [-130, 0],
      farA: [-98, -4],
      nearB: [-44, 0],
      farB: [84, -4],
      nearC: isNear ? [196, 2] : [72, -60],
      farC: isNear ? [96, -70] : [196, 2],
    }),
  )
const lifts = (isNear: boolean): Key =>
  key(
    13,
    easeOut,
    body(-16, -44, -0.34),
    head(4, 0, 0.22),
    belly(0, 0, 0, 0, 0.08),
    arms(isNear ? 1.9 : 0.4, 0.4, isNear ? 0.4 : 1.9, 0.4),
    feet({
      nearC: isNear ? [20, -352] : [70, 0],
      farC: isNear ? [130, -4] : [74, -348],
    }),
  )

/* She gets as flat as she can, with her knees high over her. */
const ducks = (by: number): Some => ({
  ...body(0, 32 + by * 24),
  ...head(4, 16 + by * 10, 0.05),
  ...belly(6, -6 - by * 10, 0.2 + by * 0.14, -0.18 - by * 0.16),
  ...arms(0.9, 1.1, 1.4, 1),
  ...feet({
    nearA: [-186, 0],
    farA: [-152, -4],
    nearB: [-112, 0],
    nearC: [112, 0],
    farB: [146, -4],
    farC: [184, -4],
  }),
})
/** All of her legs hold on to her thread: she is a stamp now, and they are its handle. */
const hangs = (by: number): Some => ({
  ...body(0, -62 - by * 8),
  ...head(0, 10, 0),
  ...belly(46, 62 + by * 6, 0.16 + by * 0.14, -0.08 - by * 0.1),
  ...arms(1.7, 1.1, 2.5, 0.2),
  quillSize: -0.35,
  knees: -1,
  ...feet({
    nearA: [-9, -360 - by * 12],
    farA: [-7, -384 - by * 12],
    nearB: [-9, -338 - by * 8],
    nearC: [9, -338 - by * 8],
    farB: [7, -384 - by * 12],
    farC: [9, -362 - by * 12],
  }),
})
const sticks: Some = {
  ...body(0, 34),
  ...head(2, 10),
  ...belly(40, 12, 0.72, -0.46),
  ...arms(1.5, 0.8, 1.9, 0.3),
  ...feet({
    nearA: [-190, 0],
    farA: [-160, -4],
    nearB: [-120, 0],
    nearC: [122, 0],
    farB: [156, -4],
    farC: [188, -4],
  }),
}

/* A bath is heavy. She hauls it up on her thread, hand over hand, and hangs on it. */
const hauls: Some = {
  ...body(0, -56, -0.1),
  ...head(0, -4, -0.1),
  ...belly(14, 16, -0.06, 0.08, 0.1),
  ...arms(2.1, 0.5, 2.3, 0.3),
  quillSize: -0.6,
  ...feet({
    nearA: [-112, 0],
    farA: [-84, -4],
    nearB: [-48, 0],
    farB: [70, -4],
    nearC: [80, -290],
    farC: [80, -350],
  }),
}
const dangles: Some = {
  ...hauls,
  ...body(22, -116, -0.2),
  ...belly(18, 26, -0.08, 0.12, 0.16),
  ...feet({
    nearA: [-112, -70],
    farA: [-70, -46],
    nearB: [-24, -34],
    farB: [84, -54],
    nearC: [80, -342],
    farC: [80, -396],
  }),
}
const yanks = key(
  5,
  easeIn,
  body(14, 34, 0.1),
  head(2, 8, 0.05),
  belly(0, -14, 0.14, -0.16),
  arms(0.5, 0.4, 0.3, 0.4),
  feet({ nearC: [74, 0], farC: [140, -4] }),
)

/* A carpet comes along the floor: so she puts down her head, and scrapes, as a bull. */
const lowers = (by: number): Some => ({
  ...body(-10 - by * 34, -2 - by * 20, 0.34 + by * 0.4),
  ...head(16, 20 + by * 16, -0.12 - by * 0.16),
  ...belly(-10, -34 - by * 48, 0.04, 0.2 * by, -0.4),
  ...arms(1, 0.9, -1 - by * 0.5, 0.1),
  quill: 0.3,
  ...feet({
    nearA: [-166, 0],
    farA: [-134, -4],
    nearB: [-92, 0],
    farB: [92, -4],
    nearC: [66, 0],
    farC: [168, -4],
  }),
})
const sends = key(
  6,
  easeOut,
  body(-22, -34, -0.3),
  head(4, 0, 0.14),
  belly(0, 4),
  arms(1.7, 0.1, 1.5, 0.1),
  feet({ nearC: [124, -96], farC: [190, -70] }),
)

/* Whoever calls a cat has to be one. */
const arches = (by: number): Some => ({
  ...body(-10 - by * 16, -74 - by * 52, 0.08 + by * 0.12),
  ...head(22, 32 + by * 10, 0.02),
  ...belly(0, -34 - by * 12, -0.06, 0.1, -0.1),
  ...arms(0.5, 1.9, 0.9, 1.7),
  ears: 0.55,
  ...feet({
    nearA: [-88, 0],
    farA: [-66, -4],
    nearB: [-46, 0],
    nearC: [46, 0],
    farB: [62, -4],
    farC: [84, -4],
  }),
})
const pounces = key(
  5,
  easeOut,
  body(34, 10, 0.2),
  head(8, 4, -0.1),
  arms(1.6, -0.3, 1.5, -0.3),
  feet({ nearC: [120, 0], farC: [182, -4] }),
)

/* And all of it at once: there can't be enough of her. */
const spreads = (by: number): Some => ({
  ...body(0, -50 - by * 26, -0.12),
  ...head(0, -6, 0.06),
  ...belly(14, 8, 0.06 + by * 0.1, 0.06 + by * 0.1),
  ...arms(2.1, -0.1, 2.7, -0.2),
  ...feet({
    nearB: [-44, 0],
    farB: [52, -4],
    nearA: [-196 - by * 26, -196 - by * 64],
    farA: [-128 - by * 14, -290 - by * 74],
    nearC: [112 + by * 12, -290 - by * 74],
    farC: [196 + by * 26, -196 - by * 64],
  }),
})

const sags: Some = {
  ...body(-4, 46, 0.06),
  ...head(6, 16, 0.14),
  ...belly(-6, -14, 0.2, -0.2),
  ...arms(1.15, 0.9, 0.1, 0.3),
  quill: -0.5,
  quillSize: 0.25,
  ...feet({
    nearA: [-184, 0],
    farA: [-150, -4],
    nearB: [-106, 0],
    nearC: [104, 0],
    farB: [138, -4],
    farC: [182, -4],
  }),
}
const hops = key(7, overshoot, body(-4, -16, -0.05), { knot: -6 })
const stands = key(13, easeOut)

const windups: Readonly<Record<string, readonly Beat[]>> = {
  stab: [
    from(STARTS, key(18, easeOut, rears(0.55))),
    from(28, key(26, creep, rears(0.95))),
    left(LAST_SIGN, key(9, easeOut, rears(1.2))),
    left(4, slams),
  ],
  sign: [
    from(STARTS, key(18, easeOut, draws(0.4))),
    from(28, key(30, creep, draws(0.95))),
    left(LAST_SIGN, key(9, easeOut, draws(1.2))),
    left(4, signs(true)),
  ],
  stamp: [
    from(STARTS, key(12, easeOut, ducks(0.9))),
    from(26, key(5, easeOut, body(0, -66), head(0, -10), belly(20, 40, -0.14, 0.22), arms(2.8, 0.1, 2.8, 0.1), feet({ nearA: [-96, -4], farA: [-70, -4], nearB: [-44, 0], nearC: [14, -290], farB: [56, -4], farC: [8, -330] }))), // prettier-ignore
    from(35, key(18, easeOut, hangs(0.3))),
    left(34, key(20, creep, hangs(0.9))),
    left(LAST_SIGN, key(9, easeOut, hangs(1.5))),
  ],
  bath: [
    from(STARTS, key(12, easeOut, hauls)),
    left(34, key(12, easeOut, dangles)),
    left(3, yanks),
  ],
  carpet: [
    from(STARTS, key(16, easeOut, lowers(0.6))),
    left(36, key(20, creep, lowers(1))),
    left(LAST_SIGN, key(9, easeOut, lowers(1.3))),
    left(3, sends),
  ],
  cat: [
    from(STARTS, key(16, easeOut, arches(0.5))),
    left(36, key(20, creep, arches(0.9))),
    left(LAST_SIGN, key(9, easeOut, arches(1.25))),
    left(3, pounces),
  ],
  all: [
    from(STARTS, key(12, easeOut, hauls)),
    from(54, key(12, easeOut, lowers(0.9))),
    from(92, key(12, easeOut, arches(0.9))),
    left(50, key(16, overshoot, spreads(0.4))),
    left(32, key(18, creep, spreads(0.9))),
    left(LAST_SIGN, key(9, easeOut, spreads(1.3))),
    left(3, yanks),
  ],
}

const others: Readonly<Record<string, readonly Beat[]>> = {
  idle: [stands],
  // She has fallen asleep over her papers, as nobody has come for so long.
  "idle wake": [key(14, easeOut, sags, body(0, 46, 0.1), head(10, 22, 0.24), arms(0.5, 1.1, 0.4, 1.3))], // prettier-ignore
  "idle crack": [
    key(4, easeOut, body(-34, -34, -0.34), head(0, -8, -0.1), arms(2.6, 0.4, 2.3, 0.4), { knot: -16 }, feet({ nearC: [70, -70], farC: [130, -96] })), // prettier-ignore
    from(18, key(8, thump, ducks(0.6))),
    from(
      34,
      key(
        9,
        overshoot,
        body(-12, -24, -0.16),
        head(0, 0, 0.1),
        arms(1.5, 0.9, 1.6, 0.6),
      ),
    ),
  ],
  "strike stab": [slams, from(6, key(7, thump, slams.pose, body(40, 24, 0.27), feet({ nearA: [-130, 0], farA: [-98, -4] })))], // prettier-ignore
  "strike stamp": [
    key(5, easeIn, hangs(1.5), body(0, -50), belly(46, 74, 0.02, 0.22)),
  ],
  "strike bath": [yanks],
  "strike carpet": [sends, from(26, hops), from(36, stands)],
  "strike cat": [pounces, from(24, hops), from(34, stands)],
  "strike all": [yanks, from(26, hops), from(36, stands)],
  // Her pens are stuck in the floor: she leans back from them, and out they come.
  "rest stab": [
    key(6, easeOut, slams.pose, body(8, 16, 0.14), head(0, 8, 0.1), feet({ nearA: [-156, 0], farA: [-122, -4] })), // prettier-ignore
    from(17, hops),
  ],
  "rest sign": [
    key(6, easeOut, signs(true).pose, body(16, 22, 0.2), head(0, 12, 0.1)),
    from(13, key(9, easeOut, sags)),
    from(36, hops),
  ],
  // She signs for the last thing that she leaves, which is herself, and takes her thread.
  "rest ends": [
    key(5, overshoot, rears(0.35), arms(2.1, 0.6, 2, 0.5), { knot: -14 }),
    from(10, key(8, thump, sags)),
    from(20, lifts(true)),
    from(29, signs(true)),
    from(40, key(9, overshoot, hangs(0))),
    from(52, key(16, easeOut, hangs(1.4), belly(46, 70, 0.1, 0.1))),
  ],
  // So is she herself, as she is a ball of wax after all.
  "rest stamp": [
    key(3, thump, sticks),
    from(16, key(6, easeOut, sticks, body(0, -8), belly(42, 44, 0.16, 0.12))),
    from(24, key(5, easeIn, sticks, body(0, 26), belly(42, 16, 0.4, -0.3))),
    from(31, key(8, easeOut, sticks, body(0, -26), belly(42, 56, 0.04, 0.34))),
    from(41, key(6, overshoot, body(0, -40), belly(10, 10, -0.1, 0.1), arms(2, 0.4, 1.8, 0.4), { knot: -8 })), // prettier-ignore
    from(48, stands),
  ],
  "rest tired": [key(14, thump, sags)],
  "rest reels": [
    key(6, easeOut, body(-20, -18, -0.16), head(0, 2, -0.1), arms(1.9, 0.9, 1.7, 0.9)), // prettier-ignore
    from(16, key(14, easeOut, body(4, 10, 0.06), head(4, 6, 0.08), arms(1.5, 0.2, 1.6, 0.1))), // prettier-ignore
  ],
  // With both arms around it. Nobody had told her what one does with a present.
  "rest touched": [
    key(7, overshoot, body(0, 12), head(0, 12), arms(1.1, 1.2, 1, 1.3)),
    from(16, key(12, easeOut, body(0, 2), head(0, 8), arms(0.95, 1.4, 0.9, 1.5))), // prettier-ignore
  ],
}

/** Which beat it is now: the last one that has begun. */
const beatOf = (beats: readonly Beat[], { moodSteps }: Foe, rest: number) => {
  let now = 0
  for (const [i, one] of beats.entries()) {
    const hasBegun =
      one.left !== undefined ? rest <= one.left : moodSteps >= (one.from ?? 0)
    if (hasBegun) now = i
  }
  return now
}

/** In which step of a stroke she is as she signs, and which stroke that is. */
export const strokeOf = ({ moodSteps }: Foe) => ({
  at: (moodSteps - 1) % SIGN.each,
  count: Math.floor((moodSteps - 1) / SIGN.each),
})
const signing = (foe: Foe) => {
  const { at, count } = strokeOf(foe)
  const isNear = count % 2 === 0
  const isLast = count >= SIGN.times - 1
  if (at < 8 || isLast) return { name: `hits ${count}`, one: signs(isNear) }
  return at < SIGN.each - 3
    ? { name: `lifts ${count}`, one: lifts(!isNear) }
    : { name: `hits ${count + 1}`, one: signs(!isNear) }
}

const WHOLE: Act = PLAIN
const cueOf = (name: string, { pose, steps, ease }: Key): Cue => ({
  key: name,
  pose: { ...WHOLE, ...pose },
  steps,
  ease,
})
const cues = new Map<string, Cue>()
const known = (name: string, one: Key): Cue => {
  const found = cues.get(name) ?? cueOf(name, one)
  cues.set(name, found)
  return found
}

/** Somebody is there, and has seen her sleep. */
const STARTLES = known(
  "startles",
  key(
    5,
    easeOut,
    body(-14, -28, -0.08),
    head(0, -4, -0.04),
    belly(6, 20, -0.1, 0.14),
    arms(1.9, 0.5, 1.8, 0.3),
    { knot: -4, ears: 0.5 },
    feet({ nearC: [96, -40], farC: [176, -52], nearA: [-172, -30] }),
  ),
)
const STARTLED_UP_FOR = 15
export const isStartled = (foe: Foe) =>
  foe.mood === "idle" &&
  foe.attack === "" &&
  foe.turns + foe.cracks === 0 &&
  foe.moodSteps < STARTLED_UP_FOR

/** What she does in this step. */
export const actOf = (foe: Foe): Cue => {
  const { mood, attack } = foe
  const look = `${mood} ${attack}`
  const rest = stepsToStrike(foe)
  if (mood === "windup") {
    const beats = [notices, ...(windups[attack] ?? [])]
    const i = beatOf(beats, foe, rest)
    return known(`${look} ${i}`, beats[i])
  }
  if (look === "strike sign") {
    const { name, one } = signing(foe)
    return known(`${look} ${name}`, one)
  }
  if (isStartled(foe)) return STARTLES
  const named = look in others ? look : "idle"
  const i = beatOf(others[named], foe, rest)
  return known(`${named} ${i}`, others[named][i])
}
