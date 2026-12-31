import type { HeroName } from "./heroes"
import { cakeHealth, spillCake } from "./loot"
import { rooms } from "./rooms"
import type { Run } from "./state"

/*
 * A hero whom the family has never sent begins in the Fitting Room. One foe sleeps
 * there, and wakes once the hero has shown its own way to strike. Nobody falls in there.
 */

/**
 * How each hero strikes as nobody else does: "knack" events of these, or other kinds of
 * events. The first window of the room shows just that.
 */
export const OWN_WAYS: Readonly<Record<HeroName, readonly string[]>> = {
  angler: ["throw"],
  beekeeper: ["send"],
  bellguard: ["foeHit"],
  doorward: ["slam"],
  foxglove: ["light", "full light"],
  grandmother: ["tip"],
  magpie: ["foeHit"],
  miller: ["quake", "full"],
  warhorse: ["off"],
}

/** Whether one of these was done in this step. */
export const isDeedIn = (
  { events }: Pick<Run, "events">,
  deeds: readonly string[],
): boolean =>
  events.some((event) =>
    deeds.includes(event.type === "knack" ? event.what : event.type),
  )

/** A hit takes no more than this part of all health in there, and never the last of it. */
const MOST = 0.25

/** Whoever sleeps snores once in so many steps. */
const BREATH_STEPS = 150

export const isInTrial = ({ castle, at }: Run): boolean =>
  rooms[castle.rooms[at].template].kind === "trial"

/** What is left in there of a hit that would take so much. */
export const softenTrial = (run: Run, harm: number): number => {
  if (!isInTrial(run)) return harm
  const { hero, stats } = run
  return Math.min(harm, Math.ceil(stats.health * MOST), hero.health - 1)
}

/** At the start of a run: whoever is in there sleeps. */
export const layToSleep = (run: Run) => {
  if (!isInTrial(run)) return
  for (const foe of run.rooms[run.at].foes) foe.isAsleep = true
}

/** Wakes the foe, and has it leave cake enough for all that it did. */
export const stepTrial = (run: Run) => {
  if (!isInTrial(run)) return
  const { heir, events, hero, stats } = run
  if (isDeedIn(run, OWN_WAYS[heir.hero])) {
    for (const foe of run.rooms[run.at].foes) {
      if (!foe.isAsleep) continue
      foe.isAsleep = false
      const { kind, x, y, height } = foe
      const at = { x, y: y - height }
      events.push({ type: "antic", foe: kind, what: "wakes", ...at })
    }
  }
  for (const { isAsleep, kind, x, y, height } of run.rooms[run.at].foes) {
    if (!isAsleep || run.step % BREATH_STEPS !== BREATH_STEPS / 2) continue
    const at = { x, y: y - height }
    events.push({ type: "antic", foe: kind, what: "snores", ...at })
  }
  for (const event of events) {
    if (event.type !== "foeFell") continue
    const each = cakeHealth(run) * stats.cakeShare
    const cakes = Math.ceil((stats.health - hero.health) / each)
    for (let i = 0; i < cakes; i += 1) spillCake(run, event.x, event.y)
  }
}
