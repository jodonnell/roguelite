import type { GameEvent } from "@/src/sim/events"
import type { FurnitureName } from "@/src/sim/furniture"
import { foes } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { OPAL } from "../secrets/opal"
import type { Tools } from "./show"

/** What is given is told in plain words, where one doesn't see it lying there. */
const said = (piece: FurnitureName, { left }: Run): string | null => {
  if (piece === "looseThread") return "the moths take two hits for you"
  if (piece === "fallingStar") return "it falls on your enemies now"
  if (piece === "mothWick") return "the moth takes a hit for you"
  const by = left?.last?.felledBy
  if (piece !== "fullStop") return null
  return by?.type === "foe"
    ? `${foes[by.kind].name}: weaker now!`
    : "the moths take two hits for you"
}

/** A secret high up is found out, or a star that was caught comes down. */
export const showHigh = (
  event: GameEvent & { type: "furniture" },
  { ring, glow, burst, say, shakeBy }: Tools,
  run: Run,
) => {
  if (event.piece === "wishStar" && event.what === "lands") {
    ring(event, 150, OPAL)
    glow(event, 240, OPAL[3])
    burst(event, { count: 14, colors: OPAL, vy: -5, speed: 11, size: 24 })
    shakeBy(9)
  }
  if (event.what !== "found") return
  ring(event, 130, OPAL)
  glow(event, 240, OPAL[3])
  burst(event, { count: 12, colors: OPAL, vy: -5, speed: 8, size: 18 })
  const words = said(event.piece, run)
  if (words) say(words, { x: event.x, y: event.y - 70 }, { color: OPAL[3] })
}
