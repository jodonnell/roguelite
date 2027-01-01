import type { FoeName } from "@/src/sim/foes"
import { isLord, type LordName } from "@/src/sim/lords"
import { bridegone } from "./bridegone"
import { butlerfly } from "./butlerfly"
import { eiderdowager } from "./eiderdowager"
import { huffkin } from "./huffkin"
import { hundredwight } from "./hundredwight"
import { insomniarch } from "./insomniarch"
import { nobody } from "./nobody"
import { notarantula } from "./notarantula"
import { stenotaph } from "./stenotaph"
import { tallboyar } from "./tallboyar"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"
import type { LordLook } from "./look"

/** What is seen and read of every lord. Whoever isn't here yet is missed by the types. */
export const lordLooks: { readonly [L in LordName]: LordLook<L> } = {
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
}

/** How this foe looks as a lord, if it is one. */
export const lordLookOf = (kind: FoeName): LordLook<LordName> | null =>
  isLord(kind) ? (lordLooks[kind] as LordLook<LordName>) : null

/** One thing of each lord, under its name. */
export const ofLords = <K extends keyof LordLook<LordName>>(what: K) =>
  Object.fromEntries(
    Object.entries(lordLooks).map(([name, look]) => [name, look[what]]),
  ) as Record<LordName, LordLook<LordName>[K]>

/** Into what colors all that only lords throw breaks. */
export const lordShotColors: LordLook<LordName>["shots"] = Object.assign(
  {},
  ...Object.values(lordLooks).map(({ shots }) => shots),
)
