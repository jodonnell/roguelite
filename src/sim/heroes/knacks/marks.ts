import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { isBored } from "@/src/sim/weapons/ways/woodpecker"
import type { Blow } from "./knack"
import type { MagpieKnack } from "./magpie"

/*
 * When the magpie's blows are more than pinpricks: on a foe that it has gone
 * through, from behind and from above.
 */

const MARK_STEPS = 130
/** For so long after a dash through a foe a blow turns round to it. */
const TURN_STEPS = 26
export const OPEN_FREEZE = 4
export const HOVER_STEPS = 14
/** How it comes down as long as it is held up by its hits. */
const HOVER_SPEED = 0.5

export const mark = (state: MagpieKnack, { id, x }: Foe) => {
  state.marks[id] = MARK_STEPS
  state.passed = { foe: id, x, steps: TURN_STEPS }
}

export const forget = (state: MagpieKnack) => {
  for (const [id, steps] of Object.entries(state.marks)) {
    if (steps > 1) state.marks[Number(id)] = steps - 1
    else delete state.marks[Number(id)]
  }
  if (state.passed) state.passed.steps -= 1
  if (state.passed?.steps === 0) state.passed = null
}

/** Whether a blow that goes this way finds nobody on guard. */
export const isOpen = (
  foe: Foe,
  { y }: Pick<Hero, "y">,
  direction: Direction,
  marks: Readonly<Record<number, unknown>>,
): boolean =>
  foe.id in marks || direction === foe.facing || y < foe.y - foe.height * 0.6

const BLOWS: readonly Blow["kind"][] = ["swing", "plunge", "slam", "throw"]

/** Has a blow be much where the foe is open. To its face the knives only tickle. */
export const stab = ({ marks }: MagpieKnack, run: Run, blow: Blow) => {
  const { foe, direction, kind } = blow
  if (!BLOWS.includes(kind)) return
  const isFromAbove = kind === "plunge" || kind === "slam"
  const { hero } = run
  const isWide = isBored(hero, foe.id) || isOpen(foe, hero, direction, marks)
  if (isFromAbove || isWide) blow.damage *= run.stats.edge
  else blow.isLight = kind === "swing"
}

/** As long as it hits, it hardly comes down. Down lets it fall. */
export const holdUp = (state: MagpieKnack, hero: Hero) => {
  state.hover = Math.max(0, state.hover - 1)
  const isCutting = hero.move === "swing" || hero.move === "free"
  if (hero.isGrounded || hero.held.down || !isCutting) state.hover = 0
  if (state.hover > 0) hero.vy = Math.min(hero.vy, HOVER_SPEED - 1.35)
}
