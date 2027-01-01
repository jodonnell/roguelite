import type { HeroName } from "@/src/sim/heroes"
import { alone, inRoom } from "./scenes"

/** Out and back again through a hall that is won, with a jump in between. */
const quick = (hero: HeroName) => () =>
  inRoom({
    room: "bellChamber",
    floor: 15,
    hero,
    column: 4,
    steps: 200,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.rooms[run.at].color = 1
    },
    press: (at) => ({
      right: at > 5 && at < 110,
      jump: at > 75 && at < 90,
      left: at > 125,
    }),
  })

export const luckyFilms = {
  "haste-grandmother": quick("grandmother"),
  "haste-bellguard": quick("bellguard"),
  "haste-warhorse": quick("warhorse"),
}
