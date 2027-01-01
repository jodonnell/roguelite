import { thrownBell } from "../../furniture/thrownBell"
import { preloadGlass } from "../../glass/part"
import { GOLD } from "../look"
import type { Antics } from "./antic"

/** Whom one has beaten twice has something to say. */
const REMEMBERS = { color: "#ffe08a", size: 0.9 }

export const tollcrab: Antics = {
  guest(at, { ring, glow, say }) {
    // It is about to be thrown.
    preloadGlass(thrownBell.glasses, "next")
    glow({ x: at.x, y: at.y + 110 }, 260, "#ffd45a", 24)
    ring({ x: at.x, y: at.y + 110 }, 190, GOLD, 22)
    say("Tonight YOU go in the bell!", { x: at.x, y: at.y - 40 }, REMEMBERS)
  },
  echo(at, { ring, say }) {
    ring({ x: at.x, y: at.y + 110 }, 190, GOLD, 22)
    say("Meet my echo!", { x: at.x, y: at.y - 40 }, REMEMBERS)
  },
}
