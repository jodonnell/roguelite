import { hunterOf } from "@/src/sim/hunter/hunter"
import { nearingOf } from "@/src/sim/hunter/nearing"
import type { Run } from "@/src/sim/state"
import type { GroupName } from "../strings/orchestra"
import { bound, dying, slid, soft, type Written } from "./written"

/*
 * What the strings know of the hunter. It has two notes, D and the Eb that leans on it, and
 * they fit whatever else is played. A low note swells and goes as it draws near, and comes
 * back sooner each time. While it hunts, violas murmur in fives, which never settle on
 * the beat. When it loses the trail, the Eb sinks to the D at last.
 */

export type Hunted = Readonly<{
  /** From 0 to 1, how soon it will come. At 1 the low note doesn't leave any more. */
  looms: number
  /** How near it is while it hunts, up to 1 in the same room. Else 0. */
  hunts: number
}>

/** It isn't heard here before it wants to come this much. */
const LOOMS_FROM = 0.5
const LEAST_LOOMS = 0.05
/** So near it seems at least while it hunts, wherever it is. */
const LEAST_NEAR = 0.3

export const huntedIn = (run: Run): Hunted => {
  const hunter = hunterOf(run)
  const nearing = nearingOf(run)
  if (hunter?.mood === "hunts") {
    return { looms: 1, hunts: Math.max(LEAST_NEAR, nearing?.near ?? 0) }
  }
  if (!hunter || !nearing || nearing.rooms > 1) return { looms: 0, hunts: 0 }
  if (nearing.rooms === 0) return { looms: 1, hunts: 0 }
  const looms = (hunter.appetite - LOOMS_FROM) / (1 - LOOMS_FROM)
  return { looms: Math.max(LEAST_LOOMS, looms), hunts: 0 }
}

type Part = Readonly<{ group: GroupName; line: string; note: Written }>

/** The low note that it holds, and the five that it murmurs. */
type Over = Readonly<{ low: string; five: readonly string[] }>
/** What it does over each note that a chord stands on. */
export const OVER: Readonly<Record<string, Over>> = {
  G: { low: "D2", five: ["D4", "Eb4", "D4", "Bb3", "C4"] },
  Bb: { low: "D2", five: ["D4", "Eb4", "D4", "Bb3", "C4"] },
  D: { low: "D2", five: ["D4", "Eb4", "D4", "A3", "C4"] },
  F: { low: "C2", five: ["C4", "D4", "C4", "A3", "Bb3"] },
  C: { low: "C2", five: ["Eb4", "F4", "Eb4", "C4", "D4"] },
  Eb: { low: "Eb2", five: ["Bb3", "C4", "Bb3", "G3", "C4"] },
}

/** The low note is held for so many half beats at a time, and is as loud as this then. */
const HOLD = 4
const LOW = 0.34
const SWELL = [0.6, 1, 0.65, 0]
/** So many times that long it is silent in between, when it has only begun to think of it. */
const SILENT = 9
/** Once it stays, it still comes and goes. */
const STAYS = [1, 0.72]
/** From here on somebody leans on it, an octave above. */
const LEANS_FROM = 0.4
const LEANS = ["D3", "Eb3", "D3", "D3"]
const LEAN = 0.6
/** Their hands are still, which is what makes it cold. */
const STILL = { trembles: 0.1, lifts: 0.9 }

/** Its murmur is as loud as this, two rooms away and in the same room. */
const MURMUR = [0.13, 0.33] as const
/** In so many half beats it has crept in. */
const CREEPS = 10
/** It murmurs so many fives, and then listens for up to so many notes. */
const FIVES = [2, 5] as const
const LISTENS = [9, 2] as const
const QUARTER = 0.25
/** From here on a second one is right behind it, by so many beats. */
const PAIR_FROM = 0.9
const BEHIND = 0.5
const SECOND = 0.7

/** How long the breath out leans, and how long it sinks, in beats. */
const SIGH = [3, 7] as const
const SIGH_LEAST = 0.2

const between = ([far, near]: readonly [number, number], part: number) =>
  far + (near - far) * part

/** Nothing of it is heard yet. */
const SILENCE = {
  /** How loud the low note is now, which of its holds comes next, and when. */
  low: 0,
  hold: 0,
  holds: 0,
  /** How far the murmur has crept in, and how near it was last. */
  murmur: 0,
  near: 0,
  /** Which note of a murmur comes next, how many are left, or how many it listens for. */
  nth: 0,
  left: 0,
  listens: 0,
  /** For so many half beats it still breathes out. */
  sighs: 0,
}
type State = typeof SILENCE

const playLow = (now: State, looms: number, from: number, ground: Over) => {
  if (now.holds > 0) {
    now.holds -= 1
    return []
  }
  const stays = looms >= 1
  const length = SWELL.length + Math.round(SILENT * (1 - looms))
  if (looms === 0 || (!stays && now.hold >= length)) now.hold = 0
  const { low: was, hold } = now
  const shape = stays ? STAYS[hold % STAYS.length] : (SWELL[hold] ?? 0)
  const to = looms === 0 ? 0 : shape * LOW * (0.55 + 0.45 * looms)
  now.low = to
  if (looms > 0) {
    now.hold += 1
    now.holds = HOLD - 1
  }
  if (was === 0 && to === 0) return []
  now.holds = HOLD - 1
  const how = { ...(was > 0 ? bound : soft), ...STILL }
  const loud = [was, (was + to) * 0.55, to]
  const low: Written = [from, ground.low, HOLD / 2, loud, how]
  const parts: Part[] = [{ group: "celli", line: "hunterLow", note: low }]
  if (looms < LEANS_FROM) return parts
  const softer = loud.map((one) => one * LEAN)
  const leans = was > 0 ? slid(0.7, STILL) : how
  const pitch = LEANS[hold % LEANS.length]
  const note: Written = [from, pitch, HOLD / 2, softer, leans]
  return [...parts, { group: "celli", line: "hunterLeans", note } as const]
}

const playMurmur = (
  now: State,
  hunts: number,
  from: number,
  { five }: Over,
) => {
  now.murmur = Math.min(1, now.murmur + 1 / CREEPS)
  now.near = hunts
  const parts: Part[] = []
  for (const after of [0, QUARTER]) {
    if (now.listens > 0) {
      now.listens -= 1
      continue
    }
    const { nth } = now
    if (nth === 0) now.left = 5 * Math.round(between(FIVES, hunts))
    now.left -= 1
    const isLast = now.left === 0
    // Each five leans on its first note, and all of them press on.
    const heavy = [1.18, 1, 1, 0.82, 1][nth % 5]
    const grows = 0.75 + 0.25 * Math.min(1, nth / 10)
    const loud = between(MURMUR, hunts) * now.murmur * heavy * grows
    const louds = [loud, loud * (isLast ? 0.3 : 0.92)]
    const how = nth === 0 ? { bites: 0.16 } : { ...bound, lifts: 0.35 }
    const play = (line: string, beat: number, part: number) => {
      const own = louds.map((one) => one * part)
      const more = { ...how, trembles: 0.1 }
      const note: Written = [beat, five[nth % 5], QUARTER, own, more]
      parts.push({ group: "violas", line, note })
    }
    play("hunter", from + after, 1)
    if (hunts >= PAIR_FROM) play("hunterBehind", from + after + BEHIND, SECOND)
    now.nth = isLast ? 0 : nth + 1
    if (isLast) now.listens = Math.round(between(LISTENS, hunts))
  }
  return parts
}

/** A long breath out: the Eb sinks to the D, and all of it into the chord that is there. */
const breatheOut = (now: State, from: number, { low, five }: Over) => {
  const [leans, sinks] = SIGH
  const loud = Math.max(SIGH_LEAST, between(MURMUR, now.near) * now.murmur)
  // Whoever was right behind the other has yet to finish.
  const waits = BEHIND + QUARTER
  const at = from + waits
  Object.assign(now, SILENCE, { sighs: (waits + leans + sinks) * 2 })
  const sigh = (
    group: GroupName,
    line: string,
    [first, second]: readonly [string, string],
    part: number,
  ): Part[] => {
    const own = loud * part
    const leaning = { bites: 0.7, trembles: 0.6, breath: 0.09 }
    const sinking = { ...dying, slides: 0.5, lifts: 2 }
    const rises = [own * 0.5, own * 1.15, own]
    const fades = [own, own * 0.75, own * 0.3, 0.01]
    return [
      { group, line, note: [at, first, leans, rises, leaning] },
      { group, line, note: [at + leans, second, sinks, fades, sinking] },
    ]
  }
  return [
    ...sigh("violas", "hunter", ["Eb4", "D4"], 1),
    ...sigh("violas", "hunterBehind", [five[4], five[3]], 0.75),
    ...sigh("celli", "hunterLeans", ["Eb3", "D3"], 0.7),
    ...sigh("celli", "hunterLow", [low, low], 0.8),
  ]
}

export const createHunted = () => {
  const now = { ...SILENCE }
  return {
    /** What begins in the half beat `from`, over a chord that stands on `ground`. */
    step(
      hunted: Hunted | undefined,
      from: number,
      ground: string,
    ): readonly Part[] {
      if (!hunted) {
        // It is left behind with the castle, and nobody sighs about that.
        Object.assign(now, SILENCE)
        return []
      }
      const { looms, hunts } = hunted
      const over = OVER[ground.slice(0, -1)]
      if (now.sighs > 0) {
        now.sighs -= 1
        return []
      }
      if (hunts === 0 && now.murmur > 0) return breatheOut(now, from, over)
      const parts = playLow(now, looms, from, over)
      return hunts > 0
        ? [...parts, ...playMurmur(now, hunts, from, over)]
        : parts
    },
  }
}
