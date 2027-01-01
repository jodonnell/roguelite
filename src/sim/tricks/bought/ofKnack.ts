import { cosOf, sinOf } from "@/src/sim/angles"
import type { HeroName } from "@/src/sim/heroes"
import { mightOf } from "@/src/sim/finds/harm"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"

/*
 * What the tricks of the heroes have in common: they come of what their knack does.
 */

/** Where the knack of this hero has just done this. */
export const toldBy = (
  { events }: Run,
  hero: HeroName,
  isMeant: (what: string) => boolean,
) =>
  events.flatMap((event) =>
    event.type === "knack" && event.hero === hero && isMeant(event.what)
      ? [{ x: event.x, y: event.y, what: event.what }]
      : [],
  )

type Flight = Readonly<{
  look: ShotLook
  size: number
  speed: number
  lasts: number
  /** What it takes, as a part of a plain blow. */
  part: number
  helpings?: number
}>

/** Has so many things fly up from a place, each at the nearest foe on its side. */
export const scatter = (
  run: Run,
  { x, y }: Readonly<{ x: number; y: number }>,
  count: number,
  { speed, part, ...how }: Flight,
) => {
  const foes = run.rooms[run.at].foes
  if (foes.length === 0) return
  const nearest = foes.reduce((a, b) =>
    Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a,
  )
  const way = nearest.x < x ? -1 : 1
  for (let i = 0; i < count; i += 1) {
    const turn = (i - (count - 1) / 2) * 0.5
    launch(run, {
      ...how,
      isFriendly: true,
      isLight: true,
      seeks: true,
      damage: mightOf(run) * part,
      gravity: 0,
      x,
      y,
      vx: way * cosOf(turn) * speed,
      vy: sinOf(turn) * speed - 2,
    })
  }
}
