import type { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { GameEvent } from "@/src/sim/events"
import { heroes } from "@/src/sim/heroes"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { type OpenWay, openWays } from "@/src/draw/ways"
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
  jump: "jump",
  swing: "attack",
  slam: "plunge",
  bounce: "plunge",
  dash: "dash",
  cast: "spell",
  knack: "spell",
}
const FIRST: readonly [Deed, string][] = [
  ["move", "Move"],
  ["jump", "Jump"],
  ["attack", "Attack"],
]
/** Whether a found spell has just been cast. */
const isConjuring = (event: GameEvent) =>
  event.type === "spell" && event.deed === "cast"
/** How far the hero has to walk, to know how. */
const WALKED = 60
/** After so many ways down through a floor, one knows how to take them. */
const DROPS = 3

/** Where the keys are shown: the first of these that no way out is behind. */
const PLACES = [
  { x: STAGE_WIDTH / 2, y: 48 },
  { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT - 44 },
  { x: STAGE_WIDTH * 0.24, y: STAGE_HEIGHT - 44 },
  { x: STAGE_WIDTH * 0.76, y: STAGE_HEIGHT - 44 },
]
const REACH = { x: 330, y: 44 }

const boxAt = ({ x, y }: (typeof PLACES)[number]) => ({
  left: x - REACH.x,
  right: x + REACH.x,
  top: y - REACH.y,
  bottom: y + REACH.y,
})

const isOverWay = (at: Box, { box }: OpenWay, { x, y, scale }: Corner) =>
  (box.right - x) * scale > at.left &&
  (box.left - x) * scale < at.right &&
  (box.bottom - y) * scale > at.top &&
  (box.top - y) * scale < at.bottom

/** Whether the hero is over a way down, on the platforms or in it. */
const isAtWayDown = ({ hero }: Run, ways: readonly OpenWay[]) =>
  ways.some(
    ({ side, box }) =>
      side === "bottom" &&
      hero.x > box.left &&
      hero.x < box.right &&
      hero.y > box.top - CELL - 2,
  )

/** Shows a key only until it was used for the first time. */
export const createCoach = (): Coach => {
  const hints = createHints(STAGE_WIDTH / 2, 48)
  hints.view.alpha = 0
  const done = new Set<Deed>()
  /** The heroes whose knack was used already. */
  const known = new Set<string>()
  let from: { run: Run; x: number } | null = null
  let shown = "[]"
  let place = PLACES[0]
  let isDown = false
  let drops = 0

  const wantedFor = (run: Run, isFirst: boolean) => {
    const { stats, heir, finds, spell, hero } = run
    // The cards say themselves what to press.
    if (finds.offer) return []
    if (isDown && hero.isGrounded && drops < DROPS) {
      return [["drop", "Go down"] as const]
    }
    const isNew = ([deed]: readonly [Deed, string]) => !done.has(deed)
    const first = isFirst ? FIRST.filter(isNew) : []
    if (first.length > 0) return first
    // Each hero has another, so it is shown for each.
    const { knack } = heroes[heir.hero]
    if (knack && !known.has(heir.hero)) return [["spell", knack] as const]
    const more: [Deed, string][] = []
    if (isFirst) more.push(["plunge", "Plunge, in the air"])
    if (stats.dashes > 0) more.push(["dash", "Dash"])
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
      const hasLeft = run.events.some(({ type }) => type === "room")
      if (hasLeft && isDown && !run.hero.isGrounded) drops += 1
      isDown = isAtWayDown(run, openWays(run))
      for (const { type } of run.events) {
        const deed = DONE_BY[type]
        if (deed) done.add(deed)
        if (type === "knack") known.add(run.heir.hero)
      }
      if (run.events.some(isConjuring)) done.add("conjure")
    },
    box: () => boxAt(place),
    draw({ screen, legacy }, device, seconds, seen) {
      if (screen.name !== "run") return
      const wanted = wantedFor(screen.run, legacy.family.length === 0)
      const now = JSON.stringify([wanted, device])
      const ways = openWays(screen.run)
      const isFree = (one: typeof place) =>
        !ways.some((way) => isOverWay(boxAt(one), way, seen))
      const next = isFree(place) ? place : (PLACES.find(isFree) ?? place)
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
