import { WHOLE } from "@/src/sim/gear"
import type { Power } from "./power"
import { tellPower } from "./tell"

/** How much harder a blow is that is struck in the air. */
const HARDER = 1.4

export const kiteWeather: Power = {
  blow: ({ hero }) => (hero.isGrounded ? 1 : HARDER),
  hear(run, count) {
    const { hero, stats, gear } = run
    if (count < WHOLE || hero.isGrounded || !gear.powers.hasStruck) return
    // One more than it has by itself, which waits until it is used or lands.
    const most = stats.airJumps + 1
    if (hero.airJumps >= most) return
    hero.airJumps = most
    tellPower(run, "kiteWeather", "lift")
  },
}
