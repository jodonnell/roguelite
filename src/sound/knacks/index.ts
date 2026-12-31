import type { HeroName } from "@/src/sim/heroes"
import type { Synth } from "../synth"
import { angler } from "./angler"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { warhorse } from "./warhorse"
import { type KnackSounds, plain } from "./sounds"

const sounds: Readonly<Record<HeroName, KnackSounds>> = {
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

export const playKnack = (
  synth: Synth,
  { hero, what, force }: { hero: HeroName; what: string; force: number },
) => (sounds[hero][what] ?? plain)(synth, force)
