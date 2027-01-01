import type { HeroName } from "@/src/sim/heroes"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { isGalloping } from "@/src/sim/heroes/knacks/warhorse"
import { isKicking } from "@/src/sim/heroes/styles/warhorse"
import type { Run } from "@/src/sim/state"
import type { WeaponName } from "@/src/sim/weapons"
import type { MarkName } from "./paint"

/*
 * Which mark a blow leaves. Nobody should have to look at the hero to know what has hit.
 */

/** How what breaks off flies: along the blow, up, and apart. */
type Throws = Readonly<{
  along: number
  up: number
  apart: number
  size: number
  /** As a part of how many a blow so strong throws. */
  many: number
  /** It comes out at the back of the foe, and there its mark is. */
  isThrough?: boolean
}>

const CHIPS: Throws = { along: 11, up: 5, apart: 6, size: 1, many: 0.9 }
const THROUGH: Throws = {
  along: 21,
  up: 1,
  apart: 2,
  size: 0.85,
  many: 0.7,
  isThrough: true,
}
const HEAVY: Throws = { along: 9, up: 7, apart: 13, size: 1.3, many: 1 }
const FINE: Throws = { along: 7, up: 3, apart: 8, size: 0.7, many: 0.7 }

export const throws: Readonly<Record<MarkName, Throws>> = {
  cut: CHIPS,
  split: HEAVY,
  pierce: THROUGH,
  spike: { ...THROUGH, size: 1.2, many: 1 },
  nicks: FINE,
  web: HEAVY,
  hoof: { along: 17, up: 11, apart: 5, size: 1.25, many: 0.9 },
  keyhole: HEAVY,
  lash: { along: 4, up: 10, apart: 9, size: 0.9, many: 0.8 },
  claws: { along: 9, up: -6, apart: 4, size: 1, many: 0.8 },
  mesh: FINE,
  bite: CHIPS,
  hum: { along: 12, up: 0, apart: 7, size: 0.7, many: 0.7 },
  strings: FINE,
  beak: THROUGH,
  bloom: { along: 3, up: 3, apart: 10, size: 0.8, many: 0.8 },
  slap: { along: 13, up: 8, apart: 4, size: 0.8, many: 0.9 },
  dent: HEAVY,
  corner: HEAVY,
  roll: { along: 15, up: 3, apart: 5, size: 1.1, many: 0.9 },
  sting: FINE,
  stitch: FINE,
  chip: CHIPS,
}

/** What each hero does with its own weapon, and by its knack. */
const ofHeroes: Readonly<
  Record<HeroName, Readonly<{ own: MarkName; knack: MarkName }>>
> = {
  angler: { own: "slap", knack: "slap" },
  beekeeper: { own: "sting", knack: "sting" },
  bellguard: { own: "cut", knack: "hum" },
  doorward: { own: "keyhole", knack: "corner" },
  foxglove: { own: "bloom", knack: "bloom" },
  grandmother: { own: "pierce", knack: "stitch" },
  magpie: { own: "nicks", knack: "nicks" },
  miller: { own: "web", knack: "web" },
  warhorse: { own: "spike", knack: "hoof" },
}

const ofWeapons: Readonly<Record<WeaponName, MarkName>> = {
  chandelier: "lash",
  clapper: "web",
  dachshund: "bite",
  fiddle: "strings",
  gong: "hum",
  ladle: "dent",
  net: "mesh",
  pancake: "dent",
  pretzel: "lash",
  rollingPin: "roll",
  sloth: "claws",
  smoker: "sting",
  steeple: "spike",
  suitcase: "corner",
  tuningFork: "hum",
  weathercock: "beak",
  windupKey: "keyhole",
  woodpecker: "beak",
}

/**
 * The color of a mark, where the light of the weapon would say something else: pale violet
 * is the edge of a foe, and red is danger.
 */
export const markColors: Partial<Record<WeaponName, string>> = {
  dachshund: "#5fe8d0",
  rollingPin: "#ffb04a",
  steeple: "#ffc24a",
  woodpecker: "#4fd8c4",
}

/** The blow of his three that counts. */
const LAST_OF_CHAIN = 3

export const markOf = (run: Run, by: BlowKind = "find"): MarkName => {
  const { ringer, weapon, hero } = run
  const { own, knack } = ofHeroes[ringer.hero]
  if (by === "find") return "chip"
  // Her weapons are for pointing. It is the bees that hit.
  if (by === "knack") {
    if (weapon === "tuningFork") return "hum"
    // At a gallop it is the lance that is in front.
    const isRiding = hero.knack?.of === "warhorse" && isGalloping(hero.knack)
    return isRiding && hero.isGrounded ? "spike" : knack
  }
  if (by === "slam") return "web"
  if (isKicking(run) || (ringer.hero === "warhorse" && by === "plunge"))
    return "hoof"
  if (weapon) return ofWeapons[weapon]
  const isLast = hero.chain === LAST_OF_CHAIN && by === "swing"
  return ringer.hero === "bellguard" && isLast ? "split" : own
}
