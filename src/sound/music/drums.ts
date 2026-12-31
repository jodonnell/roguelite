import { CRASH_SECONDS, type HitName, RISE_SECONDS } from "./kit"
import { APART_STEPS, between, type Moment, type Part, STEPS } from "./piece"
import type { Stage } from "./stage"

/*
 * The breaks. Each is written for this game, hit by hit, and played by hand: no two
 * hits are equally hard, and what is hardly touched comes a little late.
 */

/**
 * Four bars of sixteen steps. "X" is hard, "x" is not, "g" is hardly touched, "r" is
 * two in the time of one, "o" is an open hat and "." is nothing.
 */
type Lane = readonly [string, string, string, string]
export type Groove = Readonly<{ kick: Lane; snare: Lane; hat: Lane }>

const HARD: Readonly<Record<string, number>> = {
  X: 1,
  x: 0.72,
  g: 0.3,
  r: 0.55,
  o: 0.7,
}
/** So much later comes what is hardly touched, in steps. */
const LAZY = 0.09

const vary = (value: number, part: number) =>
  value * (1 + (Math.random() * 2 - 1) * part)

type Drum = "kick" | "snare" | "ghost" | "hat"
/** Left and right, as no hand strikes like the other one. */
const HANDS: Readonly<Record<Drum, readonly [HitName, HitName]>> = {
  kick: ["kick", "kickSoft"],
  snare: ["snare", "snareLeft"],
  ghost: ["ghost", "ghostLeft"],
  hat: ["hat", "hatLeft"],
}
const LOUD: Readonly<Record<Drum, number>> = {
  kick: 0.86,
  snare: 0.74,
  ghost: 0.95,
  hat: 0.3,
}

const strike = (
  stage: Stage,
  at: number,
  drum: Drum,
  mark: string,
  { step, pace }: Pick<Moment, "step" | "pace">,
  loud: number,
) => {
  const isLight = mark === "g" || mark === "r"
  const what = drum === "snare" && isLight ? "ghost" : drum
  const [right, left] = HANDS[what]
  const isOpen = mark === "o"
  const name = isOpen ? "hatOpen" : (step / 2) % 2 < 1 ? right : left
  const hard = vary(HARD[mark], 0.09) * LOUD[what] * loud
  const after = (isLight ? LAZY : 0) * pace + Math.random() * 0.0025
  const side = drum === "hat" ? 0.22 : undefined
  const rate = vary(1, 0.012)
  stage.hit(at, "drums", name, { loud: hard, rate, after, side })
  if (mark === "r") {
    const again = { loud: hard * 0.8, rate, after: after + pace / 2 }
    stage.hit(at, "drums", name, again)
  }
  if (drum === "kick") stage.push(at, HARD[mark])
}

const strikeAll = (
  stage: Stage,
  at: number,
  groove: Partial<Groove>,
  moment: Moment,
  loud: number,
) => {
  const { bar, step } = moment
  for (const drum of ["kick", "snare", "hat"] as const) {
    const mark = groove[drum]?.[bar % 4][step] ?? "."
    if (mark !== ".") strike(stage, at, drum, mark, moment, loud)
  }
}

/** One bar each, in place of a bar of the break. The first are the small ones. */
type Fill = Readonly<{ kick: string; snare: string; hat: string }>
const SMALL_FILLS: readonly Fill[] = [
  {
    kick: "X.........x.....",
    snare: "....X..g.g..X.xx",
    hat: "x.x.x.x.x.x.x...",
  },
  {
    kick: "X.....x.........",
    snare: "....X..x..x.X..r",
    hat: "x.x.x.x.x.x.x.o.",
  },
  {
    kick: "X..x......x...x.",
    snare: "....X.g..x..X.gx",
    hat: "x.x.x.x.x...x...",
  },
]
const GREAT_FILLS: readonly Fill[] = [
  {
    kick: "X..X..X.........",
    snare: "....x..x..xxXgxX",
    hat: "o.....o.........",
  },
  {
    kick: "X.......X.X.X...",
    snare: "..x.X.xx.x.x.x.X",
    hat: "x.x.............",
  },
  {
    kick: "X.X.........X...",
    snare: "....X.X.X.rrrrXX",
    hat: "x.x.x.o.........",
  },
  {
    kick: "X...X...X.X.....",
    snare: "..X...X...x.XXXX",
    hat: "o...o...o.......",
  },
]

/** The same one is never played twice in a row, as it goes by the bar. */
const fillOf = (fills: readonly Fill[], bar: number) =>
  fills[Math.floor(bar / 4) % fills.length]

/** Every fourth bar ends otherwise, and every eighth turns all of it round. */
const fillAt = (bar: number): Fill | null => {
  if (bar % 8 === 7) return fillOf(GREAT_FILLS, Math.floor(bar / 2))
  return bar % 4 === 3 ? fillOf(SMALL_FILLS, bar) : null
}

/** For the last beats of every sixteenth bar nothing is heard: then it is back. */
export const isGap = ({ mood: { phase }, bar, step }: Moment): boolean =>
  phase === "drop" && bar % 16 === 15 && step >= STEPS - 3

const inPhase =
  (phases: string, loud = 1): Part["heard"] =>
  ({ phase }) =>
    phases.split(" ").includes(phase) ? loud : 0

/** The break itself, which changes over to another every eight bars. */
export const breaks = (
  grooves: readonly Groove[],
  heard: Part["heard"],
  plays: (bar: number) => boolean = () => true,
): Part => ({
  name: "break",
  heard,
  play(stage, at, moment, loud) {
    if (isGap(moment) || !plays(moment.bar)) return
    const { bar } = moment
    const fill = fillAt(bar)
    const groove = grooves[Math.floor(bar / 8) % grooves.length]
    if (!fill) {
      strikeAll(stage, at, groove, moment, loud)
      return
    }
    const { kick, snare, hat } = fill
    const lane = (bars: string): Lane => [bars, bars, bars, bars]
    const all = { kick: lane(kick), snare: lane(snare), hat: lane(hat) }
    strikeAll(stage, at, all, moment, loud)
  },
})

/** A second drummer, for a hard fight: only the light hits, and more of them. */
export const rolls = (lane: Lane, from = 0.3): Part => ({
  name: "rolls",
  heard: ({ phase, force }) =>
    phase === "drop" ? between(from, from + 0.3)(force) : 0,
  play(stage, at, moment, loud) {
    if (isGap(moment) || fillAt(moment.bar)) return
    strikeAll(stage, at, { snare: lane }, moment, loud * 0.8)
  },
})

/** A cymbal of glass that rings over all of it. */
export const rides = (
  marks: string,
  when: number | Part["heard"] = 0.5,
): Part => ({
  name: "ride",
  heard: (mood) => {
    if (typeof when === "function") return when(mood)
    const { phase, force } = mood
    if (phase === "bright") return 0.6
    return phase === "drop" ? between(when, when + 0.2)(force) : 0
  },
  play(stage, at, moment, loud) {
    const mark = marks[moment.step]
    if (mark === "." || isGap(moment)) return
    const hard = vary(HARD[mark], 0.1) * 0.2 * loud
    stage.hit(at, "drums", "ride", { loud: hard, side: -0.25, seconds: 0.3 })
  },
})

/** Half as fast, soft, and with a lot of room in it. */
const CALM: Groove = {
  kick: [
    "x...............",
    "x.........g.....",
    "x...............",
    "x......g..x.....",
  ],
  snare: [
    "........x.......",
    "........x......g",
    "........x.......",
    "........x..g..g.",
  ],
  hat: [
    "..g...x...g...x.",
    "..g...x...g.g.x.",
    "..g...x...g...x.",
    "..g...x...g...o.",
  ],
}
export const calmDrums = (when: number | Part["heard"] = 0.6): Part => ({
  name: "calm drums",
  heard: typeof when === "function" ? when : inPhase("calm", when),
  play: (stage, at, moment, loud) => strikeAll(stage, at, CALM, moment, loud),
})

/** Faster and faster, louder and louder, and then nothing at all. */
export const buildUp: Part = {
  name: "build-up",
  heard: inPhase("break"),
  play(stage, at, moment, loud) {
    const { left, past, pace } = moment
    const all = past + left
    if (past === 0) {
      // It ends where the drop begins, however short the break is.
      const seconds = (all - 1) * pace
      const rate = RISE_SECONDS / seconds
      stage.hit(at, "hook", "rise", { loud: 0.36 * loud, rate })
      stage.hit(at, "drums", "snare", { loud: 0.6 * loud })
    }
    const back = Math.min(all, 12)
    if (left === back) {
      stage.hit(at, "drums", "crashBack", {
        loud: 0.3 * loud,
        rate: CRASH_SECONDS / (back * pace),
      })
    }
    // The breath before it.
    if (left <= 2) return
    const isDue = left > 12 ? left % 4 === 0 : left > 6 ? left % 2 === 0 : true
    if (!isDue) return
    const near = 1 - left / all
    const hard = (0.24 + 0.5 * near) * loud
    const rate = 1 + near * 0.22
    stage.hit(at, "drums", "snare", { loud: hard, rate })
    if (left <= 5) {
      const again = { loud: hard * 0.7, rate, after: pace / 2 }
      stage.hit(at, "drums", "snareLeft", again)
    }
  },
}

/** The first step of a drop, and of every eighth bar in it. */
export const landings: Part = {
  name: "landings",
  heard: inPhase("drop bright"),
  play(stage, at, { bar, step, past, mood: { phase } }, loud) {
    const isFirst = past === 0
    if (!isFirst && (step > 0 || bar % 8 > 0)) return
    const hard = isFirst ? 0.5 : 0.24
    stage.hit(at, "drums", "crash", { loud: hard * loud, side: 0.15 })
    if (isFirst && phase === "drop") {
      stage.hit(at, "sub", "impact", { loud: 0.62 * loud })
    }
  },
}

/** The hero has fallen: the break stumbles, slower and lower, and stops. */
export const fallingApart = (groove: Groove): Part => ({
  name: "falling apart",
  heard: inPhase("apart"),
  play(stage, at, moment, loud) {
    const { past, step } = moment
    const rate = Math.max(0.4, 1 - past * 0.024)
    if (past === 0) stage.hit(at, "drums", "crash", { loud: 0.4, rate: 0.6 })
    for (const drum of ["kick", "snare"] as const) {
      const mark = groove[drum][1][step]
      // Some of it is lost on the way.
      if (mark === "." || (past * 5) % 7 > 4) continue
      const hard =
        HARD[mark] * LOUD[drum] * loud * (1 - past / (APART_STEPS + 8))
      stage.hit(at, "drums", drum, { loud: hard, rate })
    }
  },
})
