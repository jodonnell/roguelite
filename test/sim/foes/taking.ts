import type { IdeaOf } from "@/src/sim/ideas"
import { setMood } from "@/src/sim/foes/foe"
import { setClerk } from "@/src/sim/foes/stenotaphMind"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { ECHO_STEPS, recordIn } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil, withIdea } from "../play"

/** What the tests of the Stenotaph and of his record share. */

export const him = (run: Run) => {
  const foe = run.rooms[run.at].foes.find(({ kind }) => kind === "stenotaph")
  if (!foe) throw new Error("He isn't there")
  return foe
}

export const atHim = (hero: HeroName = "bellguard", seed = 1) => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  return atBoss("recordHall", { seed, heir, stats: heroes[hero].stats })
}

/** He does nothing for a long while. */
export const wait = (run: Run) => {
  him(run).attack = "cross"
  setMood(him(run), "rest")
  him(run).moodSteps = -10_000
}

/** The same once he has looked up, with an empty page before him. */
export const facingHim = (
  hero?: HeroName,
  idea: IdeaOf<"recordHall"> | null = null,
) => {
  const run = withIdea(atHim(hero), idea)
  playUntil(run, () => him(run).attack === "ready")
  wait(run)
  play(run, {}, 3)
  const record = recordIn(run)
  if (record?.book) record.book = { ...record.book, lines: [] }
  return run
}

/** Puts the hero so far beside him, looking at him. */
export const standBy = (run: Run, away: number) => {
  const { x, y } = him(run)
  const facing = away < 0 ? 1 : -1
  Object.assign(run.hero, { x: x + away, y, vx: 0, vy: 0, facing })
}

/** Lets him take notes now, and do this after it. */
export const takesNotes = (run: Run, ...row: string[]) => {
  const foe = him(run)
  foe.attack = "notes"
  setMood(foe, "idle")
  setClerk(foe, { row })
}

/** Strikes as he takes notes, and goes far away before he reads them out. */
export const strikeAndGo = (run: Run, away: number) => {
  takesNotes(run, "reads")
  standBy(run, away)
  play(run, { attack: true }, 1)
  play(run, {}, 40, ({ hero }) => hero.move === "free")
  run.hero.x = him(run).x + Math.sign(away) * 700
}

/** Lets him begin this now. */
export const begin = (run: Run, attack: string) => {
  const foe = him(run)
  foe.attack = attack
  setMood(foe, "windup")
  return foe
}

export const untilHeard = (run: Run) =>
  playUntil(run, () => him(run).attack === "caught", {}, ECHO_STEPS + 60)

/** What he has done, as it was told. */
export const told = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "antic" ? [event.what] : []))
