import type { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { GameEvent } from "@/src/sim/events"
import { heroes } from "@/src/sim/heroes"
import { spells } from "@/src/sim/spells"
import type { Spell } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createHints, type Deed } from "@/src/draw/pages/keys"

type Coach = Readonly<{
  view: Container
  /** Finds out what was done. */
  step: (run: Run) => void
  draw: (game: Game, device: Device, seconds: number) => void
}>

const DONE_BY: Partial<Record<GameEvent["type"], Deed>> = {
  dash: "dash",
  cast: "spell",
  knack: "spell",
}
/** Whether a found spell has just been cast. */
const isConjuring = (event: GameEvent) =>
  event.type === "spell" && event.deed === "cast"

/**
 * Shows a key only until it was used for the first time. How to walk, jump and fight
 * is seen in windows of the first castle: see `lessons.ts`.
 */
export const createCoach = (): Coach => {
  const hints = createHints(STAGE_WIDTH / 2, 48)
  hints.view.alpha = 0
  const done = new Set<Deed>()
  /** The heroes whose knack was used already. */
  const known = new Set<string>()
  let shown = "[]"

  const wantedFor = (run: Run) => {
    const { stats, heir, finds, folk, spell, gone } = run
    // The cards say themselves what to press, and so does a talk. The first castle
    // has its windows.
    if (finds.offer || folk.talk || gone === 0) return []
    const isNew = ([deed]: readonly [Deed, string]) => !done.has(deed)
    // Each hero has another, so it is shown for each.
    const { knack } = heroes[heir.hero]
    const more: [Deed, string][] = []
    if (stats.dashes > 0) more.push(["dash", heroes[heir.hero].dash ?? "Dash"])
    // The dash first, as it helps the most, and is the easier one to understand.
    if (knack && !known.has(heir.hero) && more.filter(isNew).length === 0) {
      return [["spell", knack] as const]
    }
    if (stats.fireflies > 0 && !knack)
      more.push(["spell", "Send out fireflies"])
    if (spell) {
      const { name, when }: Spell = spells[spell.name]
      more.push(["conjure", when ? `${name}, ${when}` : name])
    }
    return more.filter(isNew)
  }

  return {
    view: hints.view,
    step(run) {
      for (const { type } of run.events) {
        const deed = DONE_BY[type]
        if (deed) done.add(deed)
        // A blow may tell of itself as a knack does, but isn't on that key.
        const isKnack = type === "knack" && run.hero.held.spell
        if (isKnack) known.add(run.heir.hero)
      }
      if (run.events.some(isConjuring)) done.add("conjure")
    },
    draw({ screen }, device, seconds) {
      if (screen.name !== "run") return
      const wanted = wantedFor(screen.run)
      const now = JSON.stringify([wanted, device])
      const isSame = now === shown
      // The old ones go before the new ones come.
      const way = isSame && wanted.length > 0 ? 4 : -7
      const alpha = hints.view.alpha + way * seconds
      hints.view.alpha = Math.max(0, Math.min(1, alpha))
      if (isSame || hints.view.alpha > 0) return
      shown = now
      hints.draw(wanted, device)
    },
  }
}
