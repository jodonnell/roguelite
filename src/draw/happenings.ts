import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Actor, Scene } from "@/src/sim/happenings/happening"
import { giftOf } from "@/src/sim/happenings/gifts/give"
import { GOING_STEPS } from "@/src/sim/happenings/scene"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { clamp01, mix, placeOf } from "./between"
import { createFoeFigure } from "./foes/figure"
import { foeGlasses } from "./foes/index"
import { createCard } from "./happenings/card"
import { createCompanyView } from "./happenings/company"
import { flagGlass } from "./happenings/flag"
import { actorArts } from "./happenings/index"
import { hung } from "./happenings/look"
import { createSpeech } from "./happenings/speech"
import { potGlass } from "./happenings/years"
import { createPart, preloadGlass } from "./glass/part"
import type { Corner } from "./hud/clear"
import { STAGE_WIDTH } from "./stage"

type Spot = Readonly<{ x: number; y: number }>

/** Somebody comes out of nowhere in so many steps. */
const COMES = 16
/** A foe is spoken over at this height above its own. */
const OVER_FOE = 24

/** One that was a foe. It still looks like one, and holds a flag. */
const createTamed = (kind: FoeName, { x, y }: Spot) => {
  const foe: Foe = createFoe(kind, 7, x, y)
  foe.isGrounded = true
  const figure = createFoeFigure(foeGlasses[kind], 7)
  const flag = hung(flagGlass)
  const view = new Container({ children: [flag, figure.view] })
  let hasFallen = false
  return {
    view,
    high: foe.height + OVER_FOE,
    step(run: Run, at: Spot & { facing: 1 | -1 }, does: string) {
      foe.wasX = foe.x
      foe.wasY = foe.y
      foe.vx = at.x - foe.x
      Object.assign(foe, { x: at.x, y: at.y, facing: at.facing })
      foe.moodSteps += 1
      if (does === "falls" && !hasFallen) figure.shatter(run.hero.facing)
      hasFallen ||= does === "falls"
      if (hasFallen) figure.scatter(run.rooms[run.at].grid)
      else figure.step(foe, false)
    },
    draw(alpha: number, now: number) {
      if (!hasFallen) figure.draw(foe, alpha)
      flag.visible = !hasFallen
      const { x, y } = placeOf(foe, alpha)
      flag.position.set(x - foe.facing * foe.width * 0.36, y - foe.height * 0.3)
      flag.scale.x = -foe.facing
      flag.rotation = 0.16 * Math.sin(now * 0.12)
    },
  }
}

type Shown = {
  view: Container
  high: number
  does: string
  since: number
  age: number
  step?: (run: Run) => void
  draw: (alpha: number, now: number, mouth: number, scene: Scene) => void
}

const createShown = (actor: Actor): Shown => {
  if (actor.look === "foe") {
    const tamed = createTamed(actor.foe ?? "candleback", actor)
    return {
      ...tamed,
      does: actor.does,
      since: 0,
      age: COMES,
      step: (run) => tamed.step(run, actor, actor.does),
      draw: (alpha, now) => tamed.draw(alpha, now),
    }
  }
  const { high, create } = actorArts[actor.look]
  const figure = create()
  const { view } = figure
  const shown: Shown = {
    view,
    high,
    does: actor.does,
    since: 0,
    age: 0,
    draw(alpha, now, mouth, { counts }) {
      const { x, y } = placeOf(actor, alpha)
      const going =
        shown.does === "goes" ? clamp01((shown.since + alpha) / GOING_STEPS) : 0
      const come = clamp01((shown.age + alpha) / COMES)
      // They pop up out of the floor, and are gone the same way.
      const tall = (1 + 0.22 * Math.sin(come * Math.PI)) * come * (1 - going)
      view.position.set(x, y)
      view.scale.set(
        actor.facing * mix(1.25, 1, Math.min(come, 1 - going)),
        tall,
      )
      view.visible = tall > 0.02
      const pace = actor.x - actor.wasX
      const since = shown.since + alpha
      figure.draw({ does: shown.does, since, now, mouth, pace, counts })
    },
  }
  return shown
}

/** The floor under a place, or the bottom of the room. */
const floorUnder = (grid: Grid, x: number, y: number) => {
  let row = Math.ceil(y / CELL)
  while (row < grid.length && !isStoneAt(grid, x, row * CELL + 1)) row += 1
  return row * CELL
}

/** A flowerpot on its string, and where it will come down. */
const createPotView = () => {
  const pot = createPart(potGlass).view
  const lines = new Graphics()
  const view = new Container({ children: [lines, pot], visible: false })
  return {
    view,
    draw(run: Run, alpha: number) {
      const gift = giftOf(run, "years") ?? giftOf(run, "luck")
      view.visible = !!gift && gift.counts.pot > 0
      if (!gift || !view.visible) return
      const { x, y } = placeOf(gift, alpha)
      const { counts } = gift
      const isFalling = counts.speed > 0
      const come = clamp01(counts.pot / 9)
      pot.position.set(x, y)
      pot.scale.set(come)
      pot.rotation = isFalling ? 0 : 0.14 * Math.sin((counts.pot + alpha) * 0.5)
      const { hero, rooms, at } = run
      const floor = floorUnder(rooms[at].grid, x, y)
      const isNear = Math.abs(hero.x - x) < 90 && hero.y > y
      lines.clear()
      // Its shadow is red only for whoever it would hurt.
      const wide = 20 + 20 * clamp01(counts.pot / 50)
      lines
        .ellipse(x, floor - 3, wide, 6)
        .fill({ color: isNear ? "#ff2f14" : "#120e24", alpha: 0.75 })
      if (isNear) {
        lines
          .ellipse(x, floor - 3, wide + 6, 9)
          .stroke({ color: "#ff8a2e", width: 3 })
      }
    },
  }
}

/** The ghost that has made it, wherever it says Boo. */
const createHauntView = () => {
  const { view, draw } = actorArts.pillowcase.create()
  view.visible = false
  let steps = Infinity
  return {
    view,
    step(run: Run) {
      steps += 1
      const said = run.events.find(
        (event) => event.type === "gift" && event.what === "boo",
      )
      if (!said) return
      steps = 0
      view.position.set(said.x, said.y + 60)
      view.scale.x = run.hero.facing
    },
    draw(alpha: number, now: number) {
      view.visible = steps < 74
      if (!view.visible) return
      const since = steps + alpha
      view.alpha = Math.min(1, (74 - steps) / 18)
      view.scale.y = clamp01(since / 6)
      draw({ does: "boo", since, now, mouth: 1, pace: 0, counts: {} })
    },
  }
}

/** All that happens beside the fights, who takes part, and what comes of it. */
export const createHappeningsView = () => {
  const cast = new Container()
  const shown = new Map<Actor, Shown>()
  const speech = createSpeech()
  const card = createCard()
  const company = createCompanyView()
  const pot = createPotView()
  const haunt = createHauntView()
  const friend = new Container()
  let owing: ReturnType<typeof createTamed> | null = null
  let clock = 0
  let shownIn: Run | null = null
  let seen: Corner = { x: 0, y: 0, scale: 1 }

  const forget = (actors: readonly Actor[]) => {
    for (const [actor, one] of shown) {
      if (actors.includes(actor)) continue
      one.view.destroy({ children: true })
      shown.delete(actor)
    }
  }

  const stepFriend = (run: Run) => {
    const gift = giftOf(run, "owes")
    const isHere = !!gift && gift.counts.here > 0
    if (!isHere) {
      owing?.view.destroy({ children: true })
      owing = null
      return
    }
    if (!owing) {
      owing = createTamed(gift.foe ?? "candleback", gift)
      friend.addChild(owing.view)
    }
    owing.step(run, { x: gift.x, y: gift.y, facing: run.hero.facing }, "")
  }

  return {
    view: new Container({
      children: [cast, company.behind, friend, haunt.view],
    }),
    front: new Container({ children: [company.front, pot.view] }),
    words: speech.view,
    card: card.view,
    step(run: Run, corner: Corner) {
      clock += 1
      seen = corner
      if (run !== shownIn) {
        shownIn = run
        preloadGlass([potGlass, flagGlass])
      }
      const { scene } = run.happenings
      const actors = scene?.actors ?? []
      forget(actors)
      for (const actor of actors) {
        let one = shown.get(actor)
        if (!one) {
          one = createShown(actor)
          shown.set(actor, one)
          cast.addChild(one.view)
        }
        one.age += 1
        one.since = one.does === actor.does ? one.since + 1 : 0
        one.does = actor.does
        one.step?.(run)
      }
      speech.step(scene)
      card.step(run)
      company.step(run)
      haunt.step(run)
      stepFriend(run)
    },
    draw(run: Run, alpha: number, back: Spot) {
      const { scene } = run.happenings
      const now = clock + alpha
      const mouth = speech.mouth()
      const talker = scene?.says ? scene.actors[scene.says.who] : null
      for (const [actor, one] of shown) {
        if (scene) one.draw(alpha, now, actor === talker ? mouth : 0, scene)
      }
      const one = talker && shown.get(talker)
      if (talker && one) {
        const { x, y } = placeOf(talker, alpha)
        speech.draw(x, y - one.high, seen, STAGE_WIDTH)
      }
      company.draw(run, alpha, back)
      pot.draw(run, alpha)
      haunt.draw(alpha, now)
      owing?.draw(alpha, now)
    },
  }
}
