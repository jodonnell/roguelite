import type { OddmentName } from "@/src/sim/secrets/names"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { crookedAunt } from "./crookedAunt"
import { frontRow } from "./frontRow"
import { fullCup } from "./fullCup"
import { guestClock } from "./guestClock"
import { hatTree } from "./hatTree"
import { heightMarks } from "./heightMarks"
import { porthole } from "./porthole"
import { shadowJar } from "./shadowJar"
import { shyPot } from "./shyPot"
import { tableForTwo } from "./tableForTwo"

/**
 * Every small secret. A new one is a file here, a line here, a name in `names.ts` and a
 * line of the recipe in `recipe.ts`. What it does is its piece of furniture.
 */
export const oddments: Readonly<Record<OddmentName, SecretKind>> = {
  shadowJar,
  fullCup,
  crookedAunt,
  porthole,
  shyPot,
  heightMarks,
  hatTree,
  tableForTwo,
  frontRow,
  guestClock,
}
