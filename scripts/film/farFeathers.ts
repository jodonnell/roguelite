import type { FoeName } from "@/src/sim/foes"
import type { Input } from "@/src/sim/input"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { beginTricks, tellSlipped } from "@/src/sim/tricks/bought"
import { youngestOf } from "@/src/sim/tricks/bought/youngest"
import type { Levels } from "@/src/sim/upgrades"
import { inRoom, type Scene } from "./stage"

type Shown = Readonly<{
  hero?: HeroName
  levels?: Levels
  foes?: readonly (readonly [FoeName, number, number?])[]
  stage?: (run: Run) => void
  press?: (at: number, run: Run) => Partial<Input>
  after?: (at: number, run: Run) => void
  steps: number
}>

const chickOf = (eaten: number, hero: HeroName): Shown => ({
  hero,
  levels: { youngest: 1 },
  foes: [
    ["candleback", 4, 400],
    ["puddlewick", 7, 400],
  ],
  stage(run) {
    youngestOf(run).eaten = eaten
  },
  press: (at) => ({ right: at > 90 && at < 110, jump: at > 140 && at < 156 }),
  steps: 190,
})

/** A hero hits, is hit, and dashes, with these. */
const plain = (hero: HeroName, levels: Levels): Shown => ({
  hero,
  levels,
  foes: [["candleback", 1.9, 400]],
  press: (at) => ({
    attack: at > 20 && at < 64 && at % 14 === 0,
    dash: at === 120,
    left: at === 120,
  }),
  after(at, run) {
    if (at === 80) hurtHero(run, 20, run.hero.x + 50)
  },
  steps: 150,
})
const PLAIN = {
  whetstone: 3,
  heavyHandle: 3,
  quiltedVest: 3,
  ironPetticoat: 3,
  swallowRibbon: 2,
}

/** What feathers do in a hall of the game: first the plain ones, then the far ones. */
const shown: Readonly<Record<string, Shown>> = {
  ...Object.fromEntries(
    (Object.keys(heroes) as HeroName[]).flatMap((hero) => [
      [`poor-${hero}`, plain(hero, {})],
      [`plain-${hero}`, plain(hero, PLAIN)],
    ]),
  ),
  chick0: chickOf(0, "miller"),
  chick1: chickOf(8, "foxglove"),
  chick2: chickOf(24, "magpie"),
  chick3: chickOf(55, "bellguard"),
  chickGrows: {
    ...chickOf(23, "bellguard"),
    foes: [
      ["candleback", 1.8, 1],
      ["puddlewick", 6, 400],
    ],
    press: (at) => ({ attack: at === 40 }),
  },
  wings: {
    levels: { henWings: 1 },
    foes: [["candleback", 9]],
    press: (at) => ({
      right: at > 20 && at < 110,
      jump: at > 30 && at < 104,
      down: at === 104,
      attack: at === 104,
    }),
    steps: 170,
  },
  second: {
    levels: { longSecond: 1, swallowRibbon: 1 },
    foes: [
      ["candleback", 4.4, 300],
      ["puddlewick", 7, 300],
      ["biter", 8, 300],
    ],
    press: (at) => ({
      right: at === 30,
      dash: at === 30,
      attack: at > 60 && at % 24 === 0,
    }),
    after(at, run) {
      if (at !== 34) return
      const [foe] = run.rooms[run.at].foes
      foe.mood = "strike"
      const harm = { damage: 1, fromX: foe.x, by: { foe } }
      tellSlipped(run, harm)
    },
    steps: 210,
  },
  goodbye: {
    levels: { longGoodbye: 1 },
    foes: [
      ["candleback", 1.8, 1],
      ["puddlewick", 4.5, 1],
      ["biter", 7, 1],
      ["candleback", 9.5, 200],
    ],
    press: (at) => ({ attack: at === 30 }),
    steps: 150,
  },
  handshake: {
    levels: { firmHandshake: 1 },
    foes: [["candleback", 4.5, 300]],
    // It swings whenever one is about to hit.
    press(_, run) {
      const [foe] = run.rooms[run.at].foes
      return {
        attack:
          foe?.mood === "strike" && Math.abs(foe.x - run.hero.x) < 3.4 * CELL,
      }
    },
    steps: 260,
  },
  trunk: {
    levels: { packedTrunk: 2 },
    stage(run) {
      run.finds.bundles = []
      beginTricks(run)
    },
    press: (at) => ({
      right: at > 35 && at < 52,
      up: at === 70,
      jump: at === 125 || at === 180,
    }),
    steps: 260,
  },
}

const sceneOf = (one: Shown) => (): Scene =>
  inRoom({
    hero: one.hero,
    press: one.press,
    after: one.after,
    steps: one.steps,
    stage(run) {
      run.levels = { ...one.levels }
      Object.assign(run.stats, statsOf(run.heir, run.levels))
      const here = run.rooms[run.at]
      // Nobody comes in on this.
      run.hunter = null
      here.pieces = []
      here.foes = (one.foes ?? []).map(([kind, away, health], i) => {
        const x = run.hero.x + away * CELL
        const foe = createFoe(kind, 50 + i, x, run.hero.y)
        if (health) foe.health = health
        return foe
      })
      one.stage?.(run)
    },
  })

export const farFeathers: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    Object.entries(shown).map(([name, one]) => [`far-${name}`, sceneOf(one)]),
  )
