import { Container } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import { createEffects } from "../effects"
import { createFlashes } from "../flashes"
import { createFoesView } from "../foes"
import { goldLip } from "../furniture/lip"
import { createPart } from "../glass/part"
import { createHeroView } from "../hero"
import { createShotsView } from "../shots"
import { CELL } from "@/src/sim/grid"
import { BESIDE, createPlay, HIGH, SCENE_WIDE } from "./play"
import type { Scene } from "./scene"

/** So long it takes to come and to go at the ends of its round. */
const FADE_STEPS = 9
/** It is a picture of a fight, so nothing shakes, and there are no numbers. */
const QUIET = { shake: 0, flashes: 0.4, numbers: false, words: 1 }

const WHOLE = SCENE_WIDE + BESIDE * 2
/** So many cells of it are seen at once. */
export const SEEN_WIDE = 7.4
/** It is looked after when it runs off, and never gets nearer to the edge than this. */
const FROM_EDGE = 1.5 * CELL
const FOLLOWS = 0.45

const floor = [goldLip(0, WHOLE * CELL, (HIGH - 1) * CELL)]

/** All that is drawn of it, by the same means as in the game. */
const createActors = () => {
  const flashes = createFlashes(QUIET)
  const effects = createEffects(QUIET, flashes, () => null)
  const hero = createHeroView(effects.sparks)
  const foes = createFoesView(flashes)
  const shots = createShotsView()
  const view = new Container({
    children: [
      hero.far,
      effects.behind,
      foes.view,
      shots.view,
      shots.hot,
      hero.view,
      effects.front,
    ],
  })
  return { flashes, effects, hero, foes, shots, view }
}

/** A hero who shows one of its scenes. 0, 0 is the middle of its floor. */
export const createShow = (name: HeroName, scene: Scene) => {
  const play = createPlay(name, scene)
  const actors = createActors()
  const view = new Container({
    children: [createPart(floor).view, actors.view],
  })
  view.pivot.set(0, (HIGH - 1) * CELL)
  const seen = { x: 0, y: 0, scale: 1 }
  const half = (SEEN_WIDE / 2) * CELL - FROM_EDGE
  const middle = (WHOLE / 2) * CELL
  let at = middle

  return {
    view,
    held: play.held,
    /** Tells whether it is over, and begins again. */
    step(): boolean {
      const isOver = play.step()
      const run = play.run()
      const { x } = run.hero
      const aim = Math.max(x - half, Math.min(x + half, middle))
      at = isOver ? aim : at + (aim - at) * FOLLOWS
      actors.flashes.step()
      actors.foes.step(run)
      actors.hero.step(run)
      actors.effects.step(run, seen)
      actors.view.alpha = Math.min(
        1,
        play.since() / FADE_STEPS,
        play.left() / FADE_STEPS,
      )
      return isOver
    },
    draw(alpha: number) {
      const run = play.run()
      view.pivot.x = at
      actors.foes.draw(run, alpha)
      actors.shots.draw(run, alpha)
      actors.hero.draw(run, alpha)
      actors.effects.draw(alpha)
    },
  }
}
