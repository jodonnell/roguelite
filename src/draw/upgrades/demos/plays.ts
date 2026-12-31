import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Demo } from "./demo"

/** Something flies at the hero from the right. */
const throwAt = (run: Run) =>
  launch(run, {
    look: "blot",
    size: 20,
    damage: 4,
    gravity: 0,
    x: run.hero.x + 430,
    y: run.hero.y - 56,
    vx: -9,
    vy: 0,
  })
/** It is hit from the right. */
const hurt = (run: Run) => {
  hurtHero(run, 4, run.hero.x + 60)
}

/** It stands near them, and isn't hurt by that. */
const spare = (run: Run) => {
  run.hero.safeSteps = 28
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
    happens: { 20: throwAt },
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
    happens: { 20: throwAt },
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
    floor: "..@....c...",
    beats: [[STANDS], [1, "conjure"], [70], [1, "conjure"], [90]],
    spell: "somebodysBathtub",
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
    happens: { 20: throwAt },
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
  politeHelm: {
    floor: "...c.@.c...",
    beats: [[110]],
    happens: { 1: spare, 30: hurt },
  },
  secondHelpings: {
    floor: ".@....c..c.",
    beats: [[STANDS], [1, "attack"], [54], [1, "attack"], [70]],
    health: 60,
  },
  sourdoughSpine: {
    floor: "...@.c.....",
    beats: [[STANDS], [1, "attack"], [100]],
    happens: { 30: hurt },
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

/** How each hero shows itself while it is still in its egg. */
export const arrivals: Readonly<Record<HeroName, Demo>> = {
  grandmother: {
    floor: "..@...c....",
    beats: [
      [STANDS],
      [1, "spell"],
      [30],
      [1, "spell"],
      [30],
      [1, "attack"],
      [60],
    ],
  },
  beekeeper: {
    floor: "..@....c...",
    beats: [[STANDS], [14, "right"], [1, "attack"], [50], [1, "spell"], [60]],
    health: 60,
  },
  doorward: {
    floor: "...@.c.....",
    beats: [[STANDS], [1, "spell"], [40], [1, "spell"], [70]],
    health: 60,
  },
  warhorse: {
    floor: ".@....c....",
    beats: [[STANDS], [40, "spell", "right"], [8, "right"], [14]],
  },
  angler: {
    floor: "..@..c.....",
    beats: [[STANDS], [1, "spell"], [60], [1, "attack"], [90]],
  },
  bellguard: {
    floor: "..@..c.....",
    beats: [[STANDS], [1, "attack"], [40], [1, "spell"], [60]],
  },
  foxglove: {
    floor: "..@...c....",
    beats: [[STANDS], [1, "attack"], [40], [1, "spell"], [90]],
  },
  magpie: {
    floor: "...@.c.....",
    beats: [[STANDS], [1, "attack"], [30], [1, "spell"], [70]],
  },
  miller: {
    floor: "..@..c.....",
    beats: [[STANDS], [1, "spell"], [40], [1, "attack"], [90]],
  },
}
