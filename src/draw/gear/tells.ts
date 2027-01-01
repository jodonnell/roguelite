import { pieceOf } from "@/src/sim/gear"
import { isOfWeapon, type Print } from "@/src/sim/gear/arms"
import { compare } from "@/src/sim/gear/compare"
import type { Run } from "@/src/sim/state"
import { weaponOf } from "@/src/sim/weapons/rack"
import { amountOf } from "./card"

export const nameOfPrint = (print: Print): string =>
  isOfWeapon(print) ? weaponOf(print.weapon).name : pieceOf(print.piece).name

/** What a piece does by itself, in a few plain words: the two things that matter most. */
export const tellPrint = (
  { ringer, levels }: Pick<Run, "ringer" | "levels">,
  print: Print,
): string =>
  isOfWeapon(print)
    ? weaponOf(print.weapon).blurb
    : compare({ ringer, levels, gear: { worn: {} } }, print)
        .changes.slice(0, 2)
        .map((change) => `${amountOf(change)} ${change.words}`)
        .join(", ")
