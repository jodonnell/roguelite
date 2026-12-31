import type { HeroName } from "@/src/sim/heroes"
import { angler } from "./angler"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import type { Cry } from "./cry"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { plain } from "./plain"
import { thump } from "../materials"
import { softer, type Synth } from "../synth"
import { warhorse } from "./warhorse"

/** The heroes with a cry of their own. The others have a plain one. */
const cries: Partial<Record<HeroName, Cry>> = {
  angler,
  beekeeper,
  bellguard,
  doorward,
  foxglove,
  grandmother,
  magpie,
  miller,
  warhorse,
}

const cryOf = (hero: HeroName): Cry => cries[hero] ?? plain

/** So much each of them is turned up, so that all are as loud as the others. */
const EVENED: Readonly<Record<HeroName, number>> = {
  angler: 1.9,
  beekeeper: 1.45,
  bellguard: 0.56,
  doorward: 1.65,
  foxglove: 1.05,
  grandmother: 1,
  magpie: 1.85,
  miller: 1.3,
  warhorse: 1.9,
}
const OVER_ALL = 1.3

/** A blow to the hero, and its cry. */
export const hurt = (synth: Synth, hero: HeroName) => {
  const evened = softer(synth, EVENED[hero] * OVER_ALL)
  thump(evened, 70, 0.62, 0.22, 0.4)
  cryOf(hero)(evened)
}
