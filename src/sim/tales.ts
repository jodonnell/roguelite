import type { Ringer } from "./ringers"
import type { HeroName } from "./heroes"
import { parts } from "./parts"
import type { Ancestor } from "./legacy"
import type { QuirkName } from "./quirks"
import { type Keeper, pick } from "./random"

/*
 * A line about each ringer: what it is like as a hero, what is odd about it, and what
 * it has learned or heard from those who went before. Any of these goes with any other, as
 * "Rings when it nods, owes a goose an apology, and means to get further than Wren."
 */

/** The longest that has room on the glass. */
export const LONGEST_TALE = 118

const AS_HEROES: Readonly<Record<HeroName, readonly string[]>> = {
  angler: [
    "Nods if the boat allows it",
    "Has never been seen dry",
    "Knows a pike to talk to",
    "Has caught six left boots",
    "Rows to the shops",
  ],
  beekeeper: [
    "Knows five bees by their hum",
    "Is stuck to most doors",
    "Tells the bees everything",
    "Has never been stung twice",
    "Takes the hive for walks",
  ],
  bellguard: [
    "Rings when nodding",
    "Sleeps in the bell",
    "Oils the bell on Sundays",
    "Can't hear a word in there",
    "Strikes the hour and others",
  ],
  doorward: [
    "Saved the door, not the house",
    "Knocks before unlocking",
    "Has shown better people out",
    "Combs the whiskers for visitors",
    "Never lost a key",
  ],
  foxglove: [
    "Knows each firefly by name",
    "Reads by firefly",
    "Stirs tea with the staff",
    "Has a hat for every weather",
    "Is polite to moss",
  ],
  grandmother: [
    "Knits between duels",
    "Has buried three rapiers",
    "Has told the dark to sit up",
    "Never spills the tea",
    "Remembers this place as a field",
  ],
  magpie: [
    "Has your spoon",
    "Only borrows",
    "Counts all doors twice",
    "Came in by the chimney",
    "Likes it shiny",
  ],
  miller: [
    "Has flour in both ears",
    "Grinds before breakfast",
    "Has never hurried",
    "Sat on a chest once",
    "Calls the millstone Dear",
  ],
  warhorse: [
    "Kept the lance, not the knight",
    "Takes corners badly",
    "Was at every battle first",
    "Has eaten a flag",
    "Won't be sat on again",
  ],
}

const AS_ODD: Readonly<Record<QuirkName, readonly string[]>> = {
  birthday: [
    "is nine again today",
    "sent out the invitations late",
    "blew out the wrong candles",
  ],
  brassBand: [
    "can't sneak",
    "is late, but in time",
    "feeds three mice and a tuba",
  ],
  clockwork: ["ticks at dinner", "was wound up as a child", "stops for tea"],
  exaggerates: [
    "has fought nine dragons or a hen",
    "is forty feet tall",
    "did all of this yesterday",
  ],
  featherlight: [
    "is weighed down with buns",
    "left the garden by kite",
    "fears a breeze",
  ],
  giantSteps: [
    "is heard from the next valley",
    "has broken every cup upstairs",
    "tiptoes, and the roof falls in",
  ],
  goodNapper: ["slept through two wars", "is up by noon", "owns nine pillows"],
  goose: [
    "owes a goose an apology",
    "is bossed about by a goose",
    "has goose down in every pocket",
  ],
  chairwoman: [
    "is never alone",
    "was told to stand up straight",
    "sets a plate for the dead",
  ],
  greenFingers: ["waters the stairs", "sneezes daisies", "has mud for you"],
  hatLover: ["came for the hats", "ducks under the moon", "never bows"],
  hearsWaltz: [
    "hums in threes",
    "has danced with a coat stand",
    "steps on feet in time",
  ],
  hiccups: [
    "was startled once",
    "has tried a spoon of vinegar",
    "is asked not to carry soup",
  ],
  holeInPocket: [
    "leaves a trail of small change",
    "never learned to sew",
    "is loved by whoever walks behind",
  ],
  jarTalker: [
    "writes to a pot",
    "has a jar for a best friend",
    "won't hear a word against pickles",
  ],
  knocksFirst: ["waits to be asked in", "wipes both feet", "brought a card"],
  lateShadow: [
    "waits for the shadow at corners",
    "has to be patient",
    "arrives twice",
  ],
  magnetic: [
    "can't pass a kitchen",
    "wears a spoon against all advice",
    "always points north",
  ],
  mightySneeze: [
    "is dusted daily",
    "moved the shed with one sneeze",
    "may not visit the pepper mill",
  ],
  mothFriend: [
    "owns no more jumpers",
    "leaves a light on",
    "is mostly holes by now",
  ],
  neverRinsed: [
    "left the bath in a hurry",
    "squeaks when it runs",
    "has soap behind both ears",
  ],
  neverUnpacked: [
    "is only here for a week",
    "brought eleven umbrellas",
    "has lost the key to all of it",
  ],
  onStage: [
    "bows to the furniture",
    "died well in rehearsal",
    "asks where the light is",
  ],
  ownCloud: ["is always damp", "brought the weather", "never needs a bath"],
  springHeels: [
    "knows every ceiling",
    "came down on Tuesday",
    "is not allowed on beds",
  ],
  storyteller: [
    "has a title for this already",
    "says all this aloud",
    "skips to the good part",
  ],
  wellMannered: [
    "thanks the doors",
    "writes to the fallen",
    "holds the gate for foes",
  ],
}

/** What there is to say if nobody has gone before. */
const AS_FIRST = [
  "is the first to try",
  "drew the short straw",
  "said yes before the end of the question",
  "was nearest to the door",
]

/**
 * `#` is the first name of the last one, or of whoever this one has learned from, and `@` the
 * part of the castle that it got to.
 */
const AFTER = {
  won: [
    "wants a window too, like #",
    "is tired of hearing about #",
    "has seen the light that # let in",
  ],
  deep: [
    "asks daily about “@”",
    "will write # from “@”",
    "has #'s slippers from “@”",
  ],
  early: [
    "means to get past #'s first door",
    "has asked # for no advice",
    "thinks # forgot to duck",
  ],
  late: [
    "will finish what # began",
    "has #'s map with a hole in it",
    "knows how far # got",
  ],
  rich: [
    "is grateful for #'s purse",
    "has spent #'s gold on boots",
    "toasts # with better tea",
  ],
  home: [
    "keeps the basket of # in mind",
    "was told by # when to stop",
    "has heard # call it a tactic",
  ],
  greedy: [
    "would have gone home when # didn't",
    "is looking for the purse of #",
    "has #'s motto: one more room",
  ],
  poor: [
    "found # had left a button",
    "has read all four words of #'s report",
    "forgives # the bill",
  ],
} as const
const LIKE = {
  hero: ["has the old things of #", "wears what # wore", "was taught by #"],
  quirk: ["picked it up from #", "blames #", "is as bad as # was"],
} as const

/** With so much gold it was worth it. With so few rooms it wasn't. */
const RICH = 120
/** And whoever fell with so much had been asked to come home. */
const GREEDY = 250
const FEW_ROOMS = 3

const causeOf = ({
  hasWon,
  rooms,
  gold,
  lost = 0,
  cameHome,
  lords = 0,
}: Ancestor): keyof typeof AFTER => {
  if (hasWon) return "won"
  if (cameHome) return gold >= RICH ? "rich" : "home"
  if (lost >= GREEDY) return "greedy"
  if (lords > 0) return "deep"
  if (rooms < FEW_ROOMS) return "early"
  return lost === 0 ? "poor" : "late"
}

const firstNameOf = ({ name }: Pick<Ringer, "name">) => name.split(" ")[0]

/** From whom a ringer has learned, and what. */
export type Likeness = Readonly<{ of: Ancestor; in: keyof typeof LIKE }>

/** `told` is what is said of those next to it. */
export const tellOf = (
  keeper: Keeper,
  { hero, quirk }: Pick<Ringer, "hero" | "quirk">,
  last?: Ancestor,
  likeness?: Likeness,
  told: readonly string[] = [],
): string => {
  const about = likeness?.of ?? last
  const ends = likeness
    ? LIKE[likeness.in]
    : last
      ? AFTER[causeOf(last)]
      : AS_FIRST
  const name = about ? firstNameOf(about) : ""
  const where = parts[about?.part ?? 0].name
  const all = ends.map(
    (end) => `, and ${end.replace("#", name).replace("@", where)}.`,
  )
  // No two who stand side by side say the same.
  const end = pick(
    keeper,
    all.filter((one) => !told.some((tale) => tale.endsWith(one))),
  )
  const start = `${pick(keeper, AS_HEROES[hero])}, ${pick(keeper, AS_ODD[quirk])}`
  return start + end
}
