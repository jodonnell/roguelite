import type { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { GameEvent } from "@/src/sim/events"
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
}

/**
 * Shows a key only until it was used for the first time. How to walk, jump and fight
 * is seen in windows of the first castle: see `lessons.ts`.
 */
export const createCoach = (): Coach => {
  const hints = createHints(STAGE_WIDTH / 2, 48)
  hints.view.alpha = 0
  const done = new Set<Deed>()
  let shown = "[]"

  const wantedFor = ({ stats, finds }: Run) => {
    // The cards say themselves what to press.
    if (finds.offer) return []
    const isNew = ([deed]: readonly [Deed, string]) => !done.has(deed)
    const more: [Deed, string][] = []
    if (stats.dashes > 0) more.push(["dash", "Dash"])
    if (stats.fireflies > 0) more.push(["spell", "Send out fireflies"])
    return more.filter(isNew)
  }

  return {
    view: hints.view,
    step(run) {
      for (const { type } of run.events) {
        const deed = DONE_BY[type]
        if (deed) done.add(deed)
      }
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
