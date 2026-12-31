import type { Find } from "./find"
import { foesNear, heroMiddle, hit, mightOf, tell } from "./harm"
import { bringSpell } from "./spellbook"

const REACH = 340
const BLOW = 2

export const jamJarEcho: Find = {
  name: "Echo in a Jam Jar",
  line: "It repeats everything, everything, all at once.",
  does: "Your spells also blast every enemy around you.",
  theme: "spells",
  found: bringSpell,
  on: {
    spell(run, { deed }) {
      if (deed !== "cast") return
      const from = heroMiddle(run)
      tell(run, "jamJarEcho", from, REACH)
      for (const foe of foesNear(run, from, REACH)) {
        hit(run, foe, mightOf(run) * BLOW, from.x)
      }
    },
  },
}
