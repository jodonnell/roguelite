import type { FoeName } from "@/src/sim/foes"
import type { IdeaName } from "@/src/sim/ideas"

/*
 * The attacks by which a lord is remembered, and which it remembers itself. What one
 * sees as one attack is one here, however many parts it has in the rules.
 */

type Ways = Readonly<{
  /** All that can fell somebody, each by the name that it has in the rules. */
  known: readonly string[]
  /** Parts of one of these that have a name of their own. */
  as?: Readonly<Record<string, string>>
  /**
   * What it opens with in place of those that come only late, or need something that
   * isn't there at the start: what looks most like it.
   */
  instead?: Readonly<Record<string, string>>
  /** Those that it can do from the start if it has thought of this: see `ideas.ts`. */
  ideas?: Readonly<Record<string, IdeaName>>
}>

const LORDS = {
  tollcrab: {
    known: [
      "scuttle",
      "toll",
      "clapper",
      "peal",
      "hang",
      "nip",
      "pounce",
      "pull",
      "guest",
    ],
    as: {
      rebound: "scuttle",
      clapperAgain: "clapper",
      drop: "hang",
      nipAgain: "nip",
      pounceAgain: "pounce",
      fetch: "guest",
    },
    // It has its house on at the start.
    instead: { nip: "scuttle", pounce: "hang", pull: "toll", guest: "toll" },
    ideas: { guest: "guest" },
  },
  butlerfly: {
    known: ["china", "cloche", "napkin", "above", "cloth", "pudding"],
    // All that he had on his tray, and no longer could hold.
    as: { round: "china" },
    // His tails are still folded, and the pudding isn't lit.
    instead: { above: "china", cloth: "china", pudding: "cloche" },
  },
  huffkin: {
    known: ["barge", "puffs", "chord", "pogo", "rope", "umbrella"],
    // He hops about on her pipe, and she still needs that.
    instead: { pogo: "barge", rope: "chord", umbrella: "puffs" },
    ideas: { rope: "rope", umbrella: "umbrella" },
  },
  treble: {
    known: ["timber", "scale", "skylark", "yodel", "umbrella"],
    as: { dive: "skylark" },
    instead: { umbrella: "scale" },
    ideas: { umbrella: "umbrella" },
  },
  eiderdowager: {
    known: [
      "swoop",
      "tuck",
      "pillows",
      "quills",
      "hem",
      "honk",
      "leak",
      "moult",
    ],
    as: { recoil: "swoop" },
  },
  hundredwight: {
    known: ["heave", "ounces", "whirl", "leap", "hang", "bowl", "plumb"],
    instead: { bowl: "whirl", plumb: "ounces" },
    ideas: { bowl: "bowls", plumb: "plumb" },
  },
  bridegone: {
    known: ["boots", "feet", "pots", "string"],
    // He has to get to the chimneys first, and begins with the string short.
    instead: { pots: "boots", string: "feet" },
  },
  insomniarch: { known: ["snuff", "crook", "sheep", "clocks"] },
  stenotaph: {
    known: [
      "stamp",
      "cross",
      "blots",
      "rule",
      "bellows",
      "quilt",
      "clapper",
      "stop",
      "stays",
      "echo",
    ],
    // An echo of the hero's own words is nothing that he does.
    instead: { stop: "cross", stays: "cross", echo: "cross" },
    ideas: { stop: "stop", stays: "stays" },
  },
  notarantula: {
    known: ["bath", "carpet", "silver", "cat"],
  },
  nobody: { known: ["slap", "sweep", "clap"] },
  tallboyar: {
    known: ["grabs", "shuts", "drops", "leans"],
    // Whoever comes in doesn't stand on him yet.
    instead: { shuts: "grabs", leans: "grabs" },
  },
} as const satisfies Partial<Record<FoeName, Ways>>

export type LordName = keyof typeof LORDS
/** What one of them is known for. */
export type AttackOf<L extends LordName> = (typeof LORDS)[L]["known"][number]

export const isLord = (kind: FoeName): kind is LordName => kind in LORDS

const waysOf = (kind: FoeName): Ways | null =>
  isLord(kind) ? LORDS[kind] : null

export const attacksKnown = (kind: FoeName): readonly string[] =>
  waysOf(kind)?.known ?? []

/** What is known of this attack. If it was in none, it is what comes the most. */
export const knownAs = (kind: FoeName, attack: string): string => {
  const { known = [], as } = waysOf(kind) ?? {}
  const name = as?.[attack] ?? attack
  return known.includes(name) ? name : (known[0] ?? attack)
}

/** What a lord opens with that has felled somebody by this. */
export const openingFor = (
  { by, attack }: Readonly<{ by: FoeName; attack: string }>,
  idea: IdeaName | null,
): string => {
  const { instead, ideas } = waysOf(by) ?? {}
  const own = ideas?.[attack]
  return own && own === idea ? attack : (instead?.[attack] ?? attack)
}
