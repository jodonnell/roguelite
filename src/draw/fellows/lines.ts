import type { Ringer } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import { firstNameOf, type FellowsEvent } from "@/src/sim/fellows/fellows"

/* What the family says to each other in the castle. `#` is whom it is said to. */

/** The first words to who comes by. Each hero has its own. */
const CALLS: Readonly<Record<HeroName, string>> = {
  angler: "#! Over here. Nothing bites but the floor.",
  beekeeper: "#! Over here! The bees said you'd come.",
  bellguard: "#! Here! I rang, but nobody came.",
  doorward: "#! You are late. Come here, please.",
  foxglove: "#? Over here! I've been talking to moss.",
  grandmother: "#! Over here, dear. Have you eaten?",
  magpie: "#! Over here! I wasn't lost. I was resting.",
  miller: "#. Good. Help me up. Slowly.",
  warhorse: "#! Here! For once, you carry me.",
}
const AGAIN = ["Here! I'm down here!", "Get me, #!", "Don't go without me!"]
const CLIMBS = [
  "I'll hit what comes from behind.",
  "And I'll hit what is ahead.",
  "I'll look behind too. What a view!",
]
const CLIMBS_AGAIN = ["Thank you. Where were we?", "Up again!", "Hold still!"]
const WARNS = ["Behind you!", "Mine!", "Not my #!"]
const THROWN = ["Oof! Pick me up!", "#! Down here!", "Ow! Wait for me!"]
const LEFT = ["#?! I'm still in here!", "Hey! You forgot me!"]
const HOME = ["Home! Is there soup?", "I can smell the kitchen!"]
const ASKS = ["You look tired, #. Shall I come down?"]
const WAVES: Readonly<Record<HeroName, string>> = {
  angler: "Your turn, #. Don't get wet.",
  beekeeper: "Your turn, #. They sting, but not us.",
  bellguard: "Your turn, #. I need a lie-down.",
  doorward: "After you, #.",
  foxglove: "Your turn, #. Mind the floor.",
  grandmother: "Your turn, #. Wear a scarf.",
  magpie: "All yours, #. I was winning.",
  miller: "Your turn, #. I'll put the kettle on.",
  warhorse: "Your turn, #. I want hay.",
}

const fill = (text: string, to: Ringer) => text.replaceAll("#", firstNameOf(to))

/** `count` is how often it has said something of this kind already. */
export const fellowsLine = (
  { what, who, to, at }: FellowsEvent,
  count: number,
): string | null => {
  const from = (lines: readonly string[]) =>
    fill(lines[count % lines.length], to)
  switch (what) {
    case "calls":
      return fill(CALLS[who.hero], to)
    case "climbs":
      return count === 0
        ? CLIMBS[Math.min(at, CLIMBS.length - 1)]
        : from(CLIMBS_AGAIN)
    case "strikes":
      return at % 2 === 0 ? from(WARNS) : null
    case "thrown":
      return from(count === 0 ? THROWN : [...THROWN, ...AGAIN])
    case "left":
      return from(LEFT)
    case "home":
      return from(HOME)
    case "asks":
      return from(ASKS)
    case "waves":
      return fill(WAVES[who.hero], to)
    default:
      return null
  }
}
