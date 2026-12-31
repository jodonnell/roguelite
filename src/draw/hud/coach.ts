import type { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { GameEvent } from "@/src/sim/events"
import { heroes } from "@/src/sim/heroes"
import { spells } from "@/src/sim/spells"
import type { Spell } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { boxAt, isClear, type OpenWay, openWays } from "@/src/draw/ways"
import { CELL } from "@/src/sim/grid"
import type { Corner } from "./clear"
import type { Box } from "./map"
import { createHints, type Deed } from "@/src/draw/pages/keys"

type Coach = Readonly<{
  view: Container
  /** Finds out what was done. */
  step: (run: Run) => void
  /** `seen` is the corner of the part of the room that is seen. */
  draw: (game: Game, device: Device, seconds: number, seen: Corner) => void
  /** What it covers of the stage. */
  box: () => Box
}>

const DONE_BY: Partial<Record<GameEvent["type"], Deed>> = {
  cast: "spell",
  knack: "spell",
}
/** Whether a found spell has just been cast. */
const isConjuring = (event: GameEvent) =>
  event.type === "spell" && event.deed === "cast"
/** After so many ways down through a floor, one knows how to take them. */
const DROPS = 3

/** There is stone under a floor, and a line of a storyteller goes below this. */
const LOW = STAGE_HEIGHT - 80
/** Where the keys are shown: the first of these that no way out is behind. */
const PLACES = [
  { x: STAGE_WIDTH / 2, y: 48 },
  { x: STAGE_WIDTH / 2, y: LOW },
  { x: STAGE_WIDTH * 0.24, y: LOW },
  { x: STAGE_WIDTH * 0.76, y: LOW },
]
const REACH = { width: 660, height: 88 }

/** Whether the hero is over a way down, on the platforms or in it. */
const isAtWayDown = ({ hero }: Run, ways: readonly OpenWay[]) =>
  ways.some(
    ({ side, box }) =>
      side === "bottom" &&
      hero.x > box.left &&
      hero.x < box.right &&
      hero.y > box.top - CELL - 2,
  )

/**
 * Shows a key only until it was used for the first time. How to walk, jump and fight
 * is seen in windows of the first castle: see `lessons.ts`.
 */
export const createCoach = (): Coach => {
  const hints = createHints(STAGE_WIDTH / 2, 48)
  hints.view.alpha = 0
  const done = new Set<Deed>()
  /** The heroes whose knack was used already, and those that have dashed. */
  const known = new Set<string>()
  const dashed = new Set<string>()
  let shown = "[]"
  let place = PLACES[0]
  /** A room was entered, and the best place is looked for again. */
  let isAnew = true
  let isDown = false
  let drops = 0

  const wantedFor = (run: Run) => {
    const { stats, heir, finds, folk, spell, hero, gone } = run
    // The cards say themselves what to press, and so does a talk.
    if (finds.offer || folk.talk) return []
    if (isDown && hero.isGrounded && drops < DROPS) {
      return [["drop", "Go down"] as const]
    }
    // The first castle has its windows.
    if (gone === 0) return []
    // And so has the first room of a hero that is new.
    if (run.isNew && run.at === run.castle.start) return []
    const isNew = ([deed]: readonly [Deed, string]) => !done.has(deed)
    // Each hero has another, so it is shown for each.
    const { knack, dash = "Dash" } = heroes[heir.hero]
    const more: [Deed, string][] = []
    if (stats.dashes > 0 && !dashed.has(heir.hero)) more.push(["dash", dash])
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
      const hasLeft = run.events.some(({ type }) => type === "room")
      if (hasLeft) isAnew = true
      if (hasLeft && isDown && !run.hero.isGrounded) drops += 1
      isDown = isAtWayDown(run, openWays(run))
      for (const { type } of run.events) {
        // A blow may tell of itself as a knack does, but isn't on that key.
        if (type === "knack" && !run.hero.held.spell) continue
        if (type === "dash") dashed.add(run.heir.hero)
        const deed = DONE_BY[type]
        if (deed) done.add(deed)
        // A blow may tell of itself as a knack does, but isn't on that key.
        const isKnack = type === "knack" && run.hero.held.spell
        if (isKnack) known.add(run.heir.hero)
      }
      if (run.events.some(isConjuring)) done.add("conjure")
    },
    box: () => boxAt(place, REACH),
    draw({ screen }, device, seconds, seen) {
      if (screen.name !== "run") return
      const wanted = wantedFor(screen.run)
      const now = JSON.stringify([wanted, device])
      const ways = openWays(screen.run)
      const isFree = (one: typeof place) =>
        isClear(boxAt(one, REACH), ways, seen)
      const next =
        isFree(place) && !isAnew ? place : (PLACES.find(isFree) ?? place)
      isAnew &&= next !== place
      const isSame = now === shown && next === place
      // The old ones go before the new ones come.
      const way = isSame && wanted.length > 0 ? 4 : -7
      const alpha = hints.view.alpha + way * seconds
      hints.view.alpha = Math.max(0, Math.min(1, alpha))
      if (isSame || hints.view.alpha > 0) return
      shown = now
      place = next
      hints.view.position.copyFrom(place)
      hints.draw(wanted, device)
    },
  }
}
