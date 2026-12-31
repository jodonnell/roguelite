import { usualDamage } from "@/src/sim/stats"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { middleOf, show } from "./around"

/** From so many hops on, the landing is felt far away. */
const GUST_FROM = 3
const GUST_SIZE = 64
const GUST_SPEED = 13
const GUST_STEPS = 46
const GUST_PART = 1.2

/** How much harder a plunge is for the hops that went before it. */
export const hopping = ({ hero, stats }: Run): number =>
  1 + stats.hopDamage * hero.hops

/** The hero has sprung off something. */
export const countHop = (run: Run) => {
  const { hero, stats } = run
  if (stats.mostHops === 0) return
  hero.hops = Math.min(stats.mostHops, hero.hops + 1)
  // How far they have come is told as the reach.
  show(run, "hopscotch", "hop", middleOf(hero), hero.hops)
}

/** On the ground, the count begins anew. */
export const endHops = (run: Run) => {
  const { hero, stats } = run
  if (!hero.isGrounded || hero.hops === 0) return
  const { hops, x, y } = hero
  hero.hops = 0
  if (!stats.hopGust || hops < GUST_FROM) return
  show(run, "hopscotch", "home", hero, GUST_SPEED * GUST_STEPS)
  for (const way of [-1, 1]) {
    launch(run, {
      look: "gust",
      isFriendly: true,
      size: GUST_SIZE,
      damage: usualDamage(stats) * GUST_PART,
      gravity: 0,
      x: x + way * GUST_SIZE,
      y,
      vx: way * GUST_SPEED,
      vy: 0,
      lasts: GUST_STEPS,
      goesOn: true,
    })
  }
}
