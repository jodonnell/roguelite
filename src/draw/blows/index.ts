import type { Comfort } from "@/src/session/comfort"
import { createBlows } from "@/src/session/blows"
import type { Flashes } from "../flashes"
import { mix } from "../between"
import { createBody, type Pressed } from "./body"
import { givesOf } from "./gives"
import { createKick } from "./kick"
import type { Foe } from "@/src/sim/foes/foe"
import { heftOf } from "@/src/sim/champions/bearing"
import { kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"

/*
 * What gives a blow its weight: the foe gives way under it, the blade blazes up where it
 * lands, the picture is shoved once, and the glass of the room answers a large one. All of
 * it is done to what is in the picture already: nothing more is laid over a fight. How
 * heavy a blow is, is found out in `src/session/blows.ts`.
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

type BlowsView = Readonly<{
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
}>

/** How flat a blow of the weight 1 presses a foe, as a part of its size. */
const PRESS = 0.36
/** How far it shoves the picture, in pixels. */
const KICK = 14
/** How far the body of an open lord rings, as a part of how wide it is. */
const GONG = 0.055
/** How far the panes light up around a large blow. */
const WAVE_REACH = 560
/** A wave of light goes through the panes in so many steps, and through a whole room. */
const WAVE_STEPS = 30
const LAST_STEPS = 64
/** A heavy foe hardly gives way, and a lord even less. */
const HEFTY = 4
/** What is so heavy moves half as far after a blow as what weighs nothing. */
const LIGHT = 2.5
const LORD_GIVES = 0.35
/** So much of the kick of a large blow is left for a plain one. */
const PLAIN_KICK = 0.55
/** From above, the floor gives way more than a wall would. */
const DOWN_KICK = 1.2
const LAST_KICK = 1.5

export const createBlowsView = ({
  comfort,
  flashes,
  room,
  hero,
}: Around): BlowsView => {
  const blowIn = createBlows()
  const kick = createKick()
  const bodies = new Map<number, ReturnType<typeof createBody>>()
  let shown: Run["rooms"][number] | null = null

  return {
    step(run) {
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
        const { isBoss } = kindOf(foe.kind)
        const heft = heftOf(foe)
        const part = isBoss ? LORD_GIVES : Math.min(1, HEFTY / (heft + 2))
        const gives = isBoss ? null : givesOf(foe.kind)
        const rings = isGong ? GONG * comfort.shake : 0
        const much = PRESS * weight * part
        // A first, light blow is to be seen in it too.
        const light = (LIGHT / (LIGHT + heft)) * mix(0.5, 1, weight)
        const how = { much, direction, isDown, rings, gives, light }
        bodies.set(id, createBody(how))
      }

      hero.blaze(weight)
      const far =
        KICK *
        comfort.shake *
        weight *
        (isLast ? LAST_KICK : isLarge ? 1 : PLAIN_KICK)
      if (isDown) kick.give(0, far * DOWN_KICK)
      else kick.give(direction * far, 0)

      if (!isLarge && !isLast && !isGong) return
      const isEnd = isLast && run.at !== run.castle.boss
      room.answer({
        x: blow.x,
        y: blow.y,
        reach: isEnd ? Infinity : WAVE_REACH,
        steps: isEnd ? LAST_STEPS : WAVE_STEPS,
        light: flashes.ask(),
        sway: direction,
      })
    },
    bodyOf: ({ id }) => bodies.get(id)?.now() ?? null,
    shove: kick.at,
  }
}
