import type { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { GameEvent } from "@/src/sim/events"
import { heroes } from "@/src/sim/heroes"
import { spells } from "@/src/sim/spells"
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
  jump: "jump",
  swing: "attack",
  slam: "plunge",
  bounce: "plunge",
  dash: "dash",
  cast: "spell",
  knack: "spell",
}
const firstOf = ({ heir }: Run): [Deed, string][] => [
  ["move", "Move"],
  ["jump", "Jump"],
  ["attack", heroes[heir.hero].attack ?? "Attack"],
]
/** Whether a found spell has just been cast. */
const isConjuring = (event: GameEvent) =>
  event.type === "spell" && event.deed === "cast"
/** How far the hero has to walk, to know how. */
const WALKED = 60

/** Shows a key only until it was used for the first time. */
export const createCoach = (): Coach => {
  const hints = createHints(STAGE_WIDTH / 2, 48)
  hints.view.alpha = 0
  const done = new Set<Deed>()
  /** The heroes whose knack was used already. */
  const known = new Set<string>()
  let from: { run: Run; x: number } | null = null
  let shown = "[]"

  const wantedFor = (run: Run, isFirst: boolean) => {
    const { stats, heir, finds, spell } = run
    // The cards say themselves what to press.
    if (finds.offer) return []
    const isNew = ([deed]: readonly [Deed, string]) => !done.has(deed)
    const first = isFirst ? firstOf(run).filter(isNew) : []
    if (first.length > 0) return first
    // Each hero has another, so it is shown for each.
    const { knack } = heroes[heir.hero]
    if (knack && !known.has(heir.hero)) return [["spell", knack] as const]
    const more: [Deed, string][] = []
    if (isFirst) more.push(["plunge", "Plunge, in the air"])
    if (stats.dashes > 0) more.push(["dash", heroes[heir.hero].dash ?? "Dash"])
    if (stats.fireflies > 0 && !knack)
      more.push(["spell", "Send out fireflies"])
    if (spell) more.push(["conjure", spells[spell.name].name])
    return more.filter(isNew)
  }

  return {
    view: hints.view,
    step(run) {
      if (from?.run !== run) from = { run, x: run.hero.x }
      if (Math.abs(run.hero.x - from.x) > WALKED) done.add("move")
      for (const { type } of run.events) {
        const deed = DONE_BY[type]
        if (deed) done.add(deed)
        // A blow may tell of itself as a knack does, but isn't on that key.
        const isKnack = type === "knack" && run.hero.held.spell
        if (isKnack) known.add(run.heir.hero)
      }
      if (run.events.some(isConjuring)) done.add("conjure")
    },
    draw({ screen, legacy }, device, seconds) {
      if (screen.name !== "run") return
      const wanted = wantedFor(screen.run, legacy.family.length === 0)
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
