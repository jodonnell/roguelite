import type { Box, Direction } from "@/src/sim/body"
import { hollowOf, lampIn, nobodyIn, partsOf } from "@/src/sim/foes/nobodyMind"
import { boxOfLamp } from "@/src/sim/furniture/nobodysLamp"
import type { Run } from "@/src/sim/state"

/** What a bot knows of the lamp under the bed: that Nobody has to be in its light. */

/** To have him in the light for a while, in health. */
export const STRIKES_LAMP = 34
/** He is near enough to the light to be struck where he is. */
const ENOUGH = 60

/** Where the lamp is, if a blow that goes this way would send it to him. */
export const lampToStrike = (run: Run): ((way: Direction) => Box | null) => {
  const lamp = lampIn(run)
  const him = nobodyIn(run)
  if (!lamp || !him || him.cracks === 2) return () => null
  const [coat] = partsOf(him)
  const isLit =
    him.attack === "caught" ||
    (!!coat && coat.box.right - coat.box.left > ENOUGH && !coat.hurts)
  const isReady = lamp.state !== "inside" && hollowOf(him).light !== null
  if (isLit || !isReady) return () => null
  const box = boxOfLamp(lamp)
  return (way) => ((him.x - lamp.x) * way > 0 ? box : null)
}
