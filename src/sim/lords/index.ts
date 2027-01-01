import type { FoeName } from "@/src/sim/foes"
import { bridegone } from "./bridegone"
import { butlerfly } from "./butlerfly"
import { eiderdowager } from "./eiderdowager"
import { huffkin } from "./huffkin"
import { hundredwight } from "./hundredwight"
import { insomniarch } from "./insomniarch"
import type { Gossip, Lord } from "./lord"
import { nobody } from "./nobody"
import { notarantula } from "./notarantula"
import { stenotaph } from "./stenotaph"
import { tallboyar } from "./tallboyar"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"

/** Every lord. A test tells if one of the foes that are lords is missing here. */
export const lords = {
  tollcrab,
  butlerfly,
  huffkin,
  treble,
  insomniarch,
  eiderdowager,
  tallboyar,
  hundredwight,
  bridegone,
  stenotaph,
  notarantula,
  nobody,
} as const satisfies Partial<Record<FoeName, Lord>>

export type { Gossip }

export type LordName = keyof typeof lords

export const isLord = (kind: FoeName): kind is LordName => kind in lords

/** What there is to know of this foe as a lord, if it is one. */
export const lordOf = (kind: FoeName): Lord | null =>
  isLord(kind) ? lords[kind] : null

export const lordNames = Object.keys(lords) as LordName[]
