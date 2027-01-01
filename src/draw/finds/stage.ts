import { Container, Graphics } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import { freshSpell } from "@/src/sim/conjure"
import type { FindName } from "@/src/sim/finds"
import { createFinds, giveFind } from "@/src/sim/finds/bag"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { CELL } from "@/src/sim/grid"
import { createHero } from "@/src/sim/hero"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { createKnack } from "@/src/sim/knack"
import { createRoom } from "@/src/sim/room"
import { readPicture } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { createConjuredView } from "../conjured"
import { createEffects } from "../effects"
import { createFindsView } from "../finds"
import { createFlashes } from "../flashes"
import { createFoesView } from "../foes"
import { createHeroView } from "../hero"
import { INK } from "../look"
import { createShotsView } from "../shots"
import { type Scene, scenes } from "./scenes"

/*
 * A stage as wide as a card, on which the hero of the run shows what a find does. It
 * is played by the rules of the game, and all on it is drawn as in the game.
 */

const COLUMNS = 17
const ROWS = 10
const FLOOR = (ROWS - 1) * CELL
/** The hero stands this far from the left, in cells. */
const FROM = 5
const ROOM = Array.from({ length: ROWS }, (_, row) =>
  row === 0 || row === ROWS - 1
    ? "#".repeat(COLUMNS)
    : `#${".".repeat(COLUMNS - 2)}#`,
).join("\n")

const FADE_STEPS = 10
/** Of its health, by what comes flying. */
const HARM = 0.2
/** So far over the floor is who is held up. */
const ALOFT = 2.2 * CELL
/** How much of its way back a foe makes in a step. */
const RETURNS = 0.07
const BAR = { wide: 84, high: 12, over: 34 }

const inputsOf = ({ beats }: Scene): Input[] =>
  beats.flatMap(([steps, ...keys]) => {
    const input = Object.assign(
      { ...NO_INPUT },
      ...keys.map((key) => ({ [key]: true })),
    ) as Input
    return Array.from({ length: steps }, () => input)
  })

/** Another run, with the hero of this one, and nothing in it yet. */
const copyOf = ({ ringer, stats, weapon, gear }: Run): Run => {
  const run = startRun({
    random: 1,
    // Its quirk would take a part in it.
    ringer: { ...ringer, quirk: FIRST_RINGER.quirk },
    stats,
    color: 1,
    gone: 0,
  })
  Object.assign(run, { weapon, gear: { ...gear } })
  return run
}

export const createFindStage = (
  comfort: Pick<Comfort, "shake" | "flashes" | "numbers" | "words">,
) => {
  const flashes = createFlashes(comfort)
  // There is no window here for the light of the last foe to fly to.
  const effects = createEffects(comfort, flashes, () => null)
  const finds = createFindsView()
  const foes = createFoesView(flashes)
  const conjured = createConjuredView()
  const shots = createShotsView()
  const hero = createHeroView(effects.sparks)
  const bar = new Graphics()
  const view = new Container({
    children: [
      hero.far,
      effects.behind,
      finds.back,
      foes.view,
      conjured.view,
      shots.view,
      shots.hot,
      finds.along,
      hero.view,
      finds.front,
      effects.front,
      bar,
    ],
  })
  let run: Run | null = null
  let name: FindName | null = null
  let inputs: Input[] = []
  let at = 0

  const begin = () => {
    if (!run || !name) return
    const scene = scenes[name]
    at = 0
    const room = createRoom(readPicture(ROOM), [], 1)
    run.rooms[run.at] = room
    const { stats } = run
    const x = FROM * CELL
    // Some knacks catch what comes flying, and here it has to hit.
    const isHurt = scene.hurtAt !== undefined
    const knack = isHurt ? null : createKnack(run.ringer.hero, stats)
    run.hero = createHero(x, FLOOR, stats, knack)
    run.hero.isGrounded = true
    run.hero.health = stats.health * (scene.health ?? 1)
    Object.assign(run, { conjured: [], shots: [], events: [], lure: null })
    Object.assign(run, { ending: null, freeze: 0, random: 1, step: 1 })
    run.spell = scene.hasSpell ? freshSpell("springCabbage") : null
    run.gold = scene.gold ?? 0
    run.finds = createFinds(run.at, 1)
    giveFind(run, name)
    // As if it had just come in.
    run.finds.at = -1
    room.foes = scene.foes.map((one, i) => {
      const { kind = "sloshpot", away, isWeak, isAwake } = one
      const foe = createFoe(kind, 1 + i, x + away * CELL, FLOOR)
      foe.health = isWeak ? 1 : 100_000
      foe.facing = away > 0 ? -1 : 1
      if (!isAwake) foe.stunSteps = 100_000
      return foe
    })
  }

  const hurt = (now: Run) => {
    const { x, y } = now.hero
    launch(now, {
      look: "blot",
      size: 30,
      damage: now.stats.health * HARM,
      gravity: 0,
      // It comes from behind, and throws the hero into the middle.
      vx: 14,
      vy: 0,
      x: x - 3.6 * CELL,
      y: y - now.hero.height / 2 + 15,
    })
  }

  const drawBar = ({ hero: { x, y, height, health }, stats }: Run) => {
    const { wide, high, over } = BAR
    const left = x - wide / 2
    const top = y - height - over
    const part = Math.max(0, health / stats.health)
    bar.clear()
    bar.roundRect(left - 4, top - 4, wide + 8, high + 8, 8).fill(INK)
    bar.roundRect(left, top, wide * part, high, 5).fill("#8ee05c")
  }

  const step = () => {
    if (!run || !name) return
    const { hurtAt, health, attacksAt, catches = [] } = scenes[name]
    const foesHere = () => run?.rooms[run.at].foes ?? []
    if (at >= inputs.length) begin()
    if (at === hurtAt || catches.includes(at)) hurt(run)
    if (at === attacksAt) for (const foe of foesHere()) foe.mood = "windup"
    scenes[name].foes.forEach(({ isAloft }, i) => {
      const foe = foesHere().find(({ id }) => id === i + 1)
      if (foe && isAloft) Object.assign(foe, { y: FLOOR - ALOFT, vy: 0 })
    })
    // Nothing else hurts the hero, and it isn't seen to be safe from it.
    const isOpen = [hurtAt, ...catches].some(
      (from) => from !== undefined && at >= from && at < from + 40,
    )
    if (!isOpen) run.hero.safeSteps = Infinity
    stepRun(run, inputs[at])
    if (!isOpen) run.hero.safeSteps = 0
    // Whoever only stands there comes back to where it is hit.
    scenes[name].foes.forEach(({ away, isAwake }, i) => {
      const foe = run?.rooms[run.at].foes.find(({ id }) => id === i + 1)
      if (foe && !isAwake)
        foe.x += (FROM * CELL + away * CELL - foe.x) * RETURNS
    })
    // And so does the hero, once it is on its feet again.
    if (hurtAt !== undefined && at > hurtAt) {
      const { hero: body } = run
      const isUp = body.isGrounded && body.move === "free"
      if (isUp) body.x += (FROM * CELL - body.x) * RETURNS
      if (isUp) body.facing = 1
    }
    at += 1
    flashes.step()
    foes.step(run)
    hero.step(run)
    effects.step(run, { x: 0, y: 0, scale: 1 })
    bar.visible = health !== undefined
    const left = inputs.length - at
    view.alpha = Math.min(1, at / FADE_STEPS, left / FADE_STEPS)
  }

  return {
    view,
    /** Where the hero stands at the beginning, for whoever puts the stage somewhere. */
    middle: { x: (FROM + 3.1) * CELL, y: FLOOR },
    /** Has this find shown from its beginning, by the hero of this run. */
    show(find: FindName, of: Run) {
      run = copyOf(of)
      name = find
      inputs = inputsOf(scenes[find])
      begin()
      // The first of it is seen at once, and stands still until it is looked at.
      for (let i = 0; i < FADE_STEPS; i += 1) step()
    },
    step,
    /** After so many steps it begins anew. */
    steps: () => inputs.length,
    draw(alpha: number) {
      if (!run) return
      finds.draw(run, alpha)
      foes.draw(run, alpha)
      conjured.draw(run, alpha)
      shots.draw(run, alpha)
      hero.draw(run, alpha)
      finds.wear(run, hero.spots())
      effects.draw(alpha)
      if (bar.visible) drawBar(run)
    },
  }
}
