import { Container, Rectangle } from "pixi.js"
import { championGlasses } from "@/src/draw/champions"
import {
  createFoeFigure,
  type FoeGlass,
  picturesOf,
} from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { folkLooks } from "@/src/draw/folk/index"
import { glassOf } from "@/src/draw/hero"
import {
  createFigure,
  picturesOf as picturesOfHero,
} from "@/src/draw/heroes/figure"
import type { Stage } from "@/src/draw/stage"
import { crown } from "@/src/sim/champions/crown"
import { foes, type FoeName } from "@/src/sim/foes"
import type { Mood } from "@/src/sim/foes/foe"
import { statsOf } from "@/src/sim/heirs"
import type { FolkName } from "@/src/sim/folk"
import { createGuest } from "@/src/sim/folk/guests"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { makeHalosAhead } from "@/src/draw/glass/halo"
import { paintStreaks } from "@/src/draw/glass/streaks"
import { allGlass, paintAll, type Wanted } from "./glass"
import { type Paper, shoot } from "./paper"
import { emptyHall, HALL_FLOOR } from "./runs"

/** Long enough to be in a pose, and short enough to be still in it. */
const SETTLED = 40
const ROOM = { side: 24, top: 30, bottom: 16 }

const frameAround = (
  view: Container,
  x: number,
  y: number,
  least: number,
): Rectangle => {
  const bounds = view.getBounds()
  const half = Math.min(
    520,
    Math.max(least, x - bounds.left, bounds.right - x) + ROOM.side,
  )
  const top = Math.min(520, Math.max(least, y - bounds.top) + ROOM.top)
  const under = Math.min(120, Math.max(0, bounds.bottom - y) + ROOM.bottom)
  return new Rectangle(
    Math.floor(x - half),
    Math.floor(y - top),
    Math.ceil(half * 2),
    Math.ceil(top + under),
  )
}

export const layFoes = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const plain = Object.entries(foeGlasses).map(([name, glass]) => ({
    name,
    kind: name as FoeName,
    glass,
    isChampion: false,
  }))
  const crowned = Object.entries(championGlasses).map(([name, glass]) => ({
    name: `${name} with a crown`,
    kind: name as FoeName,
    glass: glass as FoeGlass,
    isChampion: true,
  }))
  for (const [order, one] of [...plain, ...crowned].entries()) {
    const { name, kind, glass, isChampion } = one
    if (!isMine(order) || !isWanted(name)) continue
    await paintAll(stage, picturesOf(glass))
    const { height } = foes[kind]
    // Every look that it has a pose for: "windup toll" is an attack of its own.
    for (const pose of Object.keys(glass.poses)) {
      const [mood, attack = ""] = pose.split(" ")
      const made = createFoe(kind, 1, 0, 0)
      const foe = isChampion ? crown(made) : made
      const { flies } = kindOf(kind)
      Object.assign(foe, { x: 960, y: 700, facing: 1, isGrounded: !flies })
      Object.assign(foe, { wasX: 960, wasY: 700 })
      const figure = createFoeFigure(glass, 1)
      for (let i = 0; i <= SETTLED; i += 1) {
        const isThere = i > SETTLED / 2
        foe.mood = isThere ? (mood as Mood) : "idle"
        foe.attack = isThere ? attack : ""
        foe.moodSteps = i
        figure.step(foe, false)
      }
      figure.draw(foe, 1)
      makeHalosAhead(stage.app.renderer, { ms: 1000 })
      const what = new Container({ children: [figure.view] })
      const frame = frameAround(what, foe.x, foe.y, height * 0.6)
      paper.add(order, `${name}: ${pose}`, shoot(stage, what, frame))
      figure.destroy()
      what.destroy({ children: true })
    }
  }
}

/** What is pressed for each pose, and for how long before the picture. */
const MOVES: Readonly<
  Record<string, readonly (readonly [Partial<Input>, number])[]>
> = {
  still: [[{}, 60]],
  runs: [[{ right: true }, 22]],
  jumps: [
    [{ right: true }, 4],
    [{ right: true, jump: true }, 9],
  ],
  strikes: [
    [{}, 30],
    [{ attack: true }, 7],
  ],
}

export const layHeroes = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const held = [null, ...(Object.keys(weapons) as WeaponName[])]
  for (const [order, hero] of (Object.keys(heroes) as HeroName[]).entries()) {
    if (!isMine(order)) continue
    for (const weapon of held) {
      if (!isWanted(`${hero} ${weapon ?? ""}`)) continue
      for (const [move, presses] of Object.entries(MOVES)) {
        // With what it finds, one pose of each is enough.
        if (weapon && move !== "still") continue
        const run = emptyHall(hero)
        run.weapon = weapon
        run.stats = statsOf(run.heir, {}, { weapon })
        const glass = glassOf(run)
        paintStreaks()
        await paintAll(stage, picturesOfHero(glass))
        const figure = createFigure(glass)
        for (const [input, steps] of presses) {
          for (let i = 0; i < steps; i += 1) {
            stepRun(run, { ...NO_INPUT, ...input })
            run.freeze = 0
            figure.step(run)
          }
        }
        figure.draw(run, 1)
        const what = new Container({ children: [figure.view] })
        const { x } = run.hero
        const frame = frameAround(what, x, HALL_FLOOR, 90)
        paper.add(
          order,
          `${hero}: ${weapon ?? move}`,
          shoot(stage, what, frame),
        )
        what.destroy({ children: true })
      }
    }
  }
}

const FACES = ["plain", "pleased", "cross", "sly", "sad", "gift"] as const

/** Who lives in the castle and doesn't fight, with all faces that they make. */
export const layFolk = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const all = Object.entries(folkLooks)
  const glasses = allGlass()
  for (const [order, [name, look]] of all.entries()) {
    if (!isMine(order) || !isWanted(name)) continue
    const own = glasses.filter((one) => one.name.startsWith(`folk/${name}`))
    const run = emptyHall("bellguard")
    const at = { room: 0, x: 960, y: 700 }
    const guest = createGuest(run, name as FolkName, at)
    const { view, draw } = look.create()
    await paintAll(stage, [...own.map(({ glass }) => glass), look.keepsake])
    view.position.set(at.x, at.y)
    for (const [i, mood] of FACES.entries()) {
      draw({
        guest,
        now: 60,
        since: 60,
        mood,
        mouth: i % 2,
        jolt: 0,
        aside: 0,
        side: 1,
        roof: 600,
        pace: 0,
        chapter: 0,
        isEnded: false,
        pointed: -1,
      })
      const what = new Container({ children: [view] })
      const frame = frameAround(what, at.x, at.y, 90)
      paper.add(order, `${name}: ${mood}`, shoot(stage, what, frame))
      what.removeChildren()
    }
    view.destroy({ children: true })
  }
}
