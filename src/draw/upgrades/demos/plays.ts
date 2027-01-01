import { shows } from "@/src/draw/shows"
import { freshSpell } from "@/src/sim/conjure"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import { tellGone, tellSlipped } from "@/src/sim/tricks/bought"
import { packedTrunk } from "@/src/sim/tricks/bought/packedTrunk"
import { youngestOf } from "@/src/sim/tricks/bought/youngest"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Demo } from "./demo"

/** Something flies at the hero from the right. */
const throwAt = (run: Run, vx = -9, far = 430) =>
  launch(run, {
    look: "blot",
    size: 20,
    damage: 4,
    gravity: 0,
    x: run.hero.x + far,
    y: run.hero.y - 56,
    vx,
    vy: 0,
  })

/** It stands near them, and isn't hurt by that. */
const spare = (run: Run) => {
  run.hero.safeSteps = 28
}

/** The chick is about to grow, and then somebody has fallen. */
const nearlyGrown = (run: Run) => {
  youngestOf(run).eaten = 7
}
const feed = (run: Run) => {
  tellGone(run, run.rooms[run.at].foes[0])
}
/** It dashes through what was thrown at it. */
const slip = (run: Run) => {
  const [shot] = run.shots
  if (shot) tellSlipped(run, { damage: 1, fromX: shot.x, by: { shot } })
}
/** The one before it strikes. */
const strike = (run: Run) => {
  const [foe] = run.rooms[run.at].foes
  foe.mood = "strike"
  hurtHero(run, 4, foe.x, { foe })
}
/** A spell waits for it, a few steps ahead. */
const offer = (run: Run) => {
  const { hero, at } = run
  const held = freshSpell("somebodysBathtub")
  held.effort *= run.stats.casts
  run.rooms[at].lecterns.push({ held, x: hero.x + 2 * CELL, y: hero.y })
}
const pack = (run: Run) => {
  run.finds.bundles = []
  packedTrunk.begins?.(run, 1)
}

const STANDS = 24
const PLUNGE = [
  [STANDS],
  [16, "jump"],
  [2, "down", "attack"],
] as const satisfies Demo["beats"]

/** How each trick is shown on the page of the hen. */
export const plays: Partial<Record<UpgradeName, Demo>> = {
  nimbleWrists: {
    floor: "..@.....c..",
    beats: [
      [56],
      [1, "attack"],
      [30],
      [1, "attack"],
      [24],
      [1, "attack"],
      [70],
    ],
    happens: { 20: (run) => throwAt(run) },
    // She swings at nobody: her bees leave one sooner after the other.
    next: {
      floor: "..@.....c..",
      hero: "beekeeper",
      beats: [[30], [34, "right"], [90, "attack"], [70]],
    },
  },
  partingWord: {
    floor: ".@....c..c.",
    beats: [
      [STANDS],
      [1, "attack"],
      [44],
      [1, "attack"],
      [44],
      [1, "attack"],
      [60],
    ],
  },
  swallowRibbon: {
    floor: "..@.....c..",
    beats: [[48], [1, "dash", "right"], [60]],
    happens: { 20: (run) => throwAt(run) },
  },
  brambleGarters: {
    floor: ".@..c.c....",
    beats: [
      [STANDS],
      [1, "dash", "right"],
      [44],
      [6, "left"],
      [1, "dash", "left"],
      [60],
    ],
  },
  secondWind: {
    floor: ".@.........",
    beats: [
      [STANDS],
      [14, "jump"],
      [1, "dash", "right"],
      [16],
      [1, "dash", "right"],
      [80],
    ],
  },
  cloudBoots: {
    floor: "....@......",
    beats: [[STANDS], [3, "jump", "right"], [12, "right"], [3, "jump"], [70]],
  },
  heavyHeels: { floor: "..c..@..c..", beats: [...PLUNGE, [90]] },
  carelessMatch: {
    floor: "..c..@..c..",
    beats: [...PLUNGE, [110]],
    health: 60,
  },
  fallingPiano: { floor: "..c..@..c..", beats: [...PLUNGE, [130]] },
  dogEar: {
    floor: ".@.....c...",
    beats: [[40], [15, "right"], [12], [3, "up"], [24], [1, "conjure"], [110]],
    happens: { 1: offer },
  },
  fireflyJar: {
    floor: ".@.....c.c.",
    beats: [[STANDS], [1, "attack"], [60], [1, "attack"], [90]],
  },
  helpingHand: {
    floor: "...@.c..c..",
    beats: [[STANDS], [1, "spell"], [30], [1, "spell"], [130]],
    hero: "doorward",
    health: 200,
  },
  mothCoat: {
    floor: "...@.......",
    beats: [[110]],
    happens: { 20: (run) => throwAt(run) },
  },
  warmPie: {
    floor: "...@.c.....",
    beats: [[STANDS], [1, "attack"], [34], [1, "attack"], [110]],
    health: 10,
  },
  spareEgg: {
    floor: "....@.c....",
    beats: [[200]],
    happens: {
      30: (run) => {
        hurtHero(run, run.hero.health, run.hero.x + 60)
      },
    },
  },
  youngest: {
    floor: "...@....c..",
    beats: [[70], [1, "attack"], [190]],
    health: 200,
    happens: { 1: nearlyGrown, 70: feed },
  },
  henWings: {
    floor: ".@.........",
    // It lets go in between, or it would be out of the window at once.
    beats: [
      [STANDS],
      [10, "jump"],
      [10],
      [13, "jump", "right"],
      [15],
      [13, "jump", "right"],
      [16],
      [13, "jump", "right"],
      [17],
      [70, "jump"],
    ],
  },
  longSecond: {
    floor: ".@....c....",
    beats: [
      [40],
      [1, "dash", "right"],
      [26],
      [1, "attack"],
      [26],
      [1, "attack"],
      [60],
    ],
    health: 200,
    happens: {
      18: (run) => throwAt(run, -7, 330),
      26: (run) => throwAt(run, -5, 560),
      44: slip,
    },
  },
  longGoodbye: {
    floor: ".@.c..c..c.",
    beats: [[STANDS], [1, "attack"], [130]],
    health: 5,
  },
  firmHandshake: {
    floor: "...@.c.....",
    beats: [[56], [1, "attack"], [100]],
    health: 200,
    happens: { 59: strike },
  },
  packedTrunk: {
    floor: "...@.......",
    beats: [[36], [9, "right"], [14], [3, "up"], [34], [3, "jump"], [110]],
    happens: { 1: pack },
  },
  politeHelm: {
    floor: "...c.@.c...",
    beats: [[66], [8, "spell"], [90]],
    happens: { 1: spare, 30: (run) => throwAt(run), 31: spare },
  },
  secondHelpings: {
    floor: ".@....c..c.",
    beats: [[STANDS], [1, "attack"], [54], [1, "attack"], [70]],
    health: 60,
  },
  leakySack: {
    floor: ".c..@....c.",
    beats: [[STANDS], [60, "attack"], [100]],
    health: 200,
  },
  backPocket: {
    floor: "...@.c.....",
    beats: [[STANDS], [1, "attack"], [34], [1, "attack"], [60]],
    isBehind: true,
    health: 60,
  },
  longLook: {
    floor: "..@..c.....",
    beats: [[90], [1, "attack"], [70]],
    health: 200,
  },
  sixthBee: {
    floor: "..@....c...",
    beats: [[STANDS], [1, "attack"], [40], [1, "attack"], [120]],
    health: 200,
  },
  doorKnocker: {
    floor: "...@.c.....",
    beats: [[STANDS], [1, "spell"], [30], [1, "spell"], [120]],
  },
  thunderHooves: {
    floor: ".@.......c.",
    beats: [[STANDS], [40, "spell", "right"], [16, "right"], [22]],
  },
  secondWave: {
    floor: ".c..@....c.",
    beats: [[STANDS], [1, "dash"], [110]],
  },
}

/** What they have who are hit by a hero that is still in its egg: they stay to the end. */
const ARRIVAL_HEALTH = 400

/** These two would run out of this window, which stays where it is. */
const STAYING: Partial<Record<HeroName, Pick<Demo, "floor" | "beats">>> = {
  beekeeper: {
    floor: "..@....c...",
    beats: [[20], [40, "attack"], [60]],
  },
  warhorse: {
    floor: ".......@.c.",
    beats: [[20], [3, "attack"], [22], [56, "right"], [10]],
  },
}

/** A hero in its egg shows how it strikes, as on the page where ringers are picked. */
export const arrivalOf = (hero: HeroName): Demo => {
  const { row, beats } = shows[hero].attack
  return { floor: `.${row}.`, beats, health: ARRIVAL_HEALTH, ...STAYING[hero] }
}
