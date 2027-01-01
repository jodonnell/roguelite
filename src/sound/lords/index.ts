import type { FoeName } from "@/src/sim/foes"
import { isLord, type LordName, lordNames, lords } from "@/src/sim/lords"
import type { RoomName } from "@/src/sim/rooms"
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
import type { Door, LordSound } from "./sound"

/** What is heard of every lord. Whoever isn't here yet is missed by the types. */
const lordSounds: { readonly [L in LordName]: LordSound<L> } = {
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

/** How this foe sounds as a lord, if it is one. */
export const lordSoundOf = (
  kind: FoeName,
): Pick<LordSound<LordName>, "piece"> | null =>
  isLord(kind) ? lordSounds[kind] : null

/** What is heard through the door of this hall. One of a pair has it. */
export const doorOf = (hall: RoomName): Door | undefined =>
  lordNames
    .filter((name) => lords[name].hall === hall)
    .map((name) => lordSounds[name].door)
    .find((door) => door)

/** How much louder or softer their warnings are made, by the name of each. */
export const lordWarnings: Readonly<Record<string, number>> =
  Object.fromEntries(
    lordNames.flatMap((name) =>
      Object.entries(lordSounds[name].warnings ?? {}).map(([attack, level]) => [
        `${name} ${attack}`,
        level,
      ]),
    ),
  )

/** What is heard of all that only lords throw. */
export const lordShotSounds: LordSound<LordName>["shots"] = Object.assign(
  {},
  ...lordNames.map((name) => lordSounds[name].shots),
)
