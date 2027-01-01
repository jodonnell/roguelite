import type { LowName } from "@/src/sim/secrets/low/names"
import { OPAL } from "../secrets/opal"
import type { Shows } from "./show"

/** What one has now, where that can't be seen. */
const GIVES: Readonly<Record<LowName, string>> = {
  leak: "you can jump once more in the air!",
  supper: "each enemy you kill heals you!",
  soot: "",
  strayPage: "",
  catBooks: "",
  bookAhead: "you will get up again, once!",
}

export const lowSecrets = {
  lowSecret(event, { burst, ring, glow, say }) {
    ring(event, 130, OPAL)
    glow(event, 230, OPAL[3])
    burst(event, { count: 14, colors: OPAL, vy: -5, speed: 8, size: 17 })
    const { x, y } = event
    if (GIVES[event.what])
      say(GIVES[event.what], { x, y: y - 140 }, { color: OPAL[3] })
  },
} satisfies Partial<Shows>
