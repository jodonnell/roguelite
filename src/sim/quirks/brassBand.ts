import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import type { Quirk } from "./quirk"

/** What a band of mice plays to what its ringer does. */
export type Piece = "oom" | "pah" | "tune" | "proud" | "sorry" | "bored"

/** Where three mice with brass are in their music. */
export type Band = {
  /** How far their ringer has walked since the last beat. */
  walked: number
  beats: number
  /** How many notes of the tune have been played. */
  notes: number
  /** For how many steps nothing has happened. */
  still: number
}

/** A beat for each step of a ringer, or nearly. */
const BEAT_EVERY = 92
/** So long it takes until one of them can't bear it any more. */
const BORED_AFTER = 260
/** How fast one has to go at least for it to be called walking. */
const SLOWEST = 1

const PLAYED: Partial<Record<GameEvent["type"], Piece>> = {
  heroHurt: "sorry",
  foeFell: "proud",
  foeHit: "tune",
}
const isIn = ({ events }: Run, type: GameEvent["type"]) =>
  events.some((event) => event.type === type)

const say = (run: Run, plays: Piece, note = 0) => {
  const { x, y } = run.hero
  run.events.push({ type: "band", x, y, plays, note })
}

const march = (run: Run, band: Band) => {
  const speed = Math.abs(run.hero.vx)
  if (speed < SLOWEST) {
    band.walked = 0
    band.still += 1
    if (band.still === BORED_AFTER) say(run, "bored")
    return
  }
  band.still = 0
  if (!run.hero.isGrounded) return
  band.walked += speed
  if (band.walked < BEAT_EVERY) return
  band.walked = 0
  say(run, band.beats % 2 ? "pah" : "oom", band.beats)
  band.beats += 1
}

/** They change nothing. The drawing has them march behind their ringer. */
export const brassBand: Quirk = {
  name: "Has a Brass Band",
  blurb:
    "Three mice play along to everything you do. It helps nobody. Nobody hired them.",
  react(run) {
    const band = (run.odd.band ??= { walked: 0, beats: 0, notes: 0, still: 0 })
    march(run, band)
    // Only one of these at a time: a band has but one breath.
    const [plays] = (["heroHurt", "foeFell", "foeHit"] as const)
      .filter((type) => isIn(run, type))
      .map((type) => PLAYED[type])
    if (!plays) return
    band.still = 0
    say(run, plays, band.notes)
    if (plays === "tune") band.notes += 1
  },
}
