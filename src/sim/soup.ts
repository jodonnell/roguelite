import type { Run } from "./state"
import { launch } from "./shots"

const SOUP_SIZE = 44
const SOUP_SPEED = 19
const SOUP_SPLASH = 130
/** After this many steps it lands, whatever it was meant for. */
const SOUP_STEPS = 70

export const isLadleFull = ({ hero, stats }: Run) =>
  stats.ladleful > 0 && hero.soup >= stats.ladleful

/** Fills the hero's ladle, if it has one, by this many hits. */
export const fillLadle = (run: Run, hits: number) => {
  const { hero, stats, events } = run
  if (stats.ladleful === 0 || isLadleFull(run)) return
  hero.soup = Math.min(stats.ladleful, hero.soup + hits)
  if (!isLadleFull(run)) return
  events.push({ type: "scoop", x: hero.x, y: hero.y - hero.height / 2 })
}

/** Flings what is in the ladle. It flies to the foe that is nearest. */
export const serveSoup = (run: Run) => {
  if (!isLadleFull(run)) return
  const { hero, stats, events } = run
  hero.soup = 0
  const x = hero.x + (hero.facing * stats.reach) / 2
  const y = hero.y - hero.height / 2
  launch(run, {
    look: "soup",
    damage: stats.damage * stats.soupDamage,
    gravity: 0,
    size: SOUP_SIZE,
    x,
    y: y + SOUP_SIZE / 2,
    vx: hero.facing * SOUP_SPEED,
    vy: 0,
    isFriendly: true,
    seeks: true,
    lasts: SOUP_STEPS,
    splash: SOUP_SPLASH,
  })
  events.push({ type: "serve", x, y, direction: hero.facing })
}
