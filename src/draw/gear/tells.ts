import { pieceOf } from "@/src/sim/gear"
import { isOfWeapon, type Print } from "@/src/sim/gear/arms"
import { weaponOf } from "@/src/sim/weapons/rack"

export const nameOfPrint = (print: Print): string =>
  isOfWeapon(print) ? weaponOf(print.weapon).name : pieceOf(print.piece).name

/** What it does, in one plain sentence. */
export const tellPrint = (print: Print): string =>
  isOfWeapon(print) ? weaponOf(print.weapon).blurb : pieceOf(print.piece).does
