import type { Comfort } from "@/src/session/comfort"
import { createBlows } from "@/src/session/oomph"
import type { Flashes } from "../flashes"
import type { Sparks } from "../sparks/sparks"
import { amounts } from "./amounts"
import { createBody, type Pressed } from "./body"
import { createKick } from "./kick"
import type { Foe } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"

/*
 * What gives a blow its weight: the foe gives way under it, the blade blazes up where it
 * lands, the picture is shoved once, and the glass of the room answers a large one. How
 * much of it there is, and whether there is any, is in `src/session/oomph.ts`.
 */

/** What the room does in answer to a blow. */
export type Answer = Readonly<{
  x: number
  y: number
  /** How far its panes light up, for how long, and how brightly, from 0 to 1. */
  reach: number
  steps: number
  light: number
  /** How hard its lamps swing, and which way. */
  sway: number
}>

type Oomph = Readonly<{
  /** After all else has been stepped, as it goes by what that shows. */
  step: (run: Run) => void
  /** How a foe is pressed out of its shape now, if it is. */
  bodyOf: (foe: Foe) => Pressed | null
  /** How far the picture is shoved. */
  shove: (alpha: number) => Readonly<{ x: number; y: number }>
}>

type Around = Readonly<{
  comfort: Pick<Comfort, "shake" | "flashes">
  flashes: Flashes
  room: Readonly<{ answer: (to: Answer) => void }>
  hero: Readonly<{ blaze: (much: number) => void }>
  sparks: Pick<Sparks, "dust">
}>

/** A wave of light goes through the panes in so many steps, and through a whole room. */
const WAVE_STEPS = 30
const LAST_STEPS = 64
/** A heavy foe hardly gives way, and a lord even less. */
const HEFTY = 4
const LORD_GIVES = 0.35
/** So much of the kick of a large blow is left for a plain one. */
const PLAIN_KICK = 0.55
/** From above, the floor gives way more than a wall would. */
const DOWN_KICK = 1.2
const LAST_KICK = 1.5
/** The floor is as near as this under who is struck there. */
const NEAR_FLOOR = 12

export const createOomph = ({
  comfort,
  flashes,
  room,
  hero,
  sparks,
}: Around): Oomph => {
  const blowIn = createBlows()
  const kick = createKick()
  const bodies = new Map<number, ReturnType<typeof createBody>>()
  let shown: Run["rooms"][number] | null = null

  return {
    step(run) {
      const has = amounts()
      if (!has) return
      const here = run.rooms[run.at]
      if (shown !== here) bodies.clear()
      shown = here
      const isFrozen = run.freeze > 0
      kick.step(isFrozen)
      for (const [id, body] of bodies) {
        body.step(isFrozen)
        if (body.isOver()) bodies.delete(id)
      }
      const blow = blowIn(run)
      if (!blow) return
      const { weight, direction, isDown, isLarge, isLast, isGong } = blow

      for (const id of blow.foes) {
        const foe = here.foes.find((one) => one.id === id)
        if (!foe) continue
        const { weight: heft, isBoss } = kindOf(foe.kind)
        const gives = isBoss ? LORD_GIVES : Math.min(1, HEFTY / (heft + 2))
        const rings = isGong ? has.gong * comfort.shake : 0
        const much = has.press * weight * gives
        bodies.set(id, createBody({ much, direction, isDown, rings }))
      }

      hero.blaze(has.blaze * weight)
      const far =
        has.kick *
        comfort.shake *
        weight *
        (isLast ? LAST_KICK : isLarge ? 1 : PLAIN_KICK)
      if (isDown) kick.give(0, far * DOWN_KICK)
      else kick.give(direction * far, 0)

      const struck = here.foes.find(({ id }) => blow.foes.includes(id))
      const floor = struck?.isGrounded ? struck.y : run.hero.y
      const isNear = floor - blow.y < (struck?.height ?? 90) + NEAR_FLOOR
      if ((isLarge || isDown) && isNear)
        sparks.dust(
          { x: blow.x, y: floor },
          { count: has.dust, vx: isDown ? 0 : direction * 3, speed: 9 },
        )
      if (!isLarge && !isLast && !isGong) return
      const isEnd = isLast && run.at !== run.castle.boss
      room.answer({
        x: blow.x,
        y: blow.y,
        reach: isEnd ? Infinity : has.wave,
        steps: isEnd ? LAST_STEPS : WAVE_STEPS,
        light: has.waveLight * flashes.ask(),
        sway: has.sway * direction,
      })
    },
    bodyOf: ({ id }) => bodies.get(id)?.now() ?? null,
    shove: kick.at,
  }
}
