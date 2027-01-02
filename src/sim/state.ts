import type { OwnThing } from "./secrets/ownThings"
import type { Left } from "./leftBehind"
import type { Attraction, LastCastle } from "./attractions"
import type { Box } from "./body"
import type { Candles } from "./candles/candles"
import type { Castle } from "./castle"
import type { Clearing } from "./clearing"
import type { RunDeeds } from "./deeds/stepDeeds"
import type { GameEvent } from "./events"
import type { Feller } from "./feller"
import type { Finds } from "./finds/find"
import type { FoeName } from "./foes"
import type { Foe } from "./foes/foe"
import type { Company } from "./folk/folk"
import type { Fun } from "./fun/fun"
import type { Piece } from "./furniture/piece"
import type { Gear } from "./gear/bag"
import type { Cell, Grid } from "./grid"
import type { Heir } from "./heirs"
import type { Homeward } from "./homeward"
import type { Hidden } from "./hidden/hidden"
import type { Beaten, IdeaName } from "./ideas"
import type { Hoard } from "./hunter/hoard"
import type { Hunter } from "./hunter/hunter"
import type { Help } from "./help"
import type { Hero } from "./hero"
import type { Kin } from "./kin/kin"
import type { Lectern } from "./lecterns"
import type { Leaf } from "./leaves"
import type { Loot } from "./loot"
import type { Lucky } from "./lucky/lucky"
import type { LordDoor } from "./lordDoors"
import type { Prop } from "./props"
import type { Odd } from "./quirks/odd"
import type { Remembered } from "./revenge/memory"
import type { Revenge } from "./revenge/revenge"
import type { Rubbed } from "./rubbed"
import type { RoomName } from "./rooms"
import type { Door, Screen } from "./rooms/template"
import type { Recipe } from "./secrets/recipe"
import type { Secrets } from "./secrets/secret"
import type { Panes } from "./secrets/window"
import type { Siege } from "./siege"
import type { Shot, ShotLook } from "./shots"
import type { Near } from "./sight"
import type { SpellName } from "./spells"
import type { Conjured, HeldSpell } from "./spells/spell"
import type { Stats } from "./stats"
import type { Trap } from "./traps/trap"
import type { Levels, UpgradeName } from "./upgrades"
import type { Way } from "./way"
import type { WeaponName } from "./weapons"
import type { Wild } from "./wild/wild"

/** A room as it is now. It stays so while the hero is elsewhere. */
export type Room = {
  /** It changes only where leaves go and come back. */
  grid: Cell[][]
  /** How it was before a hidden part of it came open, as it isn't painted anew. */
  painted: Readonly<{ grid: Grid; doors: readonly Door[] }> | null
  /** Those of its screens that are there. */
  screens: readonly Screen[]
  /** The doors that lead somewhere, as the exits of the room in the castle. */
  doors: readonly Door[]
  leaves: Leaf[]
  /** What a Rubric has rubbed out of its ledges. */
  rubbed?: readonly Rubbed[]
  /** How far one has come with what its great thing keeps: see `ownThings.ts`. */
  own?: OwnThing
  isVisited: boolean
  /**
   * How far its color has come back: from 0, all charcoal, to 1, painted. It has
   * `startColor` before any of its foes has fallen.
   */
  color: number
  startColor: number
  /** How many foes held it at first, and where those that fell did. */
  lostFoes: number
  fallen: { x: number; y: number }[]
  /** How much gold there is in all that falls or breaks here: 1 is the least. */
  riches: number
  /** How bold its foes are, from 0 to 1: see `climb.ts`. */
  boldness: number
  foes: Foe[]
  props: Prop[]
  /** What there is to play with. */
  pieces: Piece[]
  loot: Loot[]
  traps: Trap[]
  lecterns: Lectern[]
  /** It has gates, and more foes come: see `siege.ts`. */
  siege: Siege | null
  /** What clearing it is worth, once somebody has been in it: see `clearing.ts`. */
  clearing: Clearing | null
  /** What is right before the great door of a lord, if there is one: see `lordDoors.ts`. */
  threshold: Box | null
  /** There is nothing between its floors but air, and one falls off: see `falls.ts`. */
  isHigh: boolean
  /** Where the hero last stood firmly in it, if it is high. */
  firm: Readonly<{ x: number; y: number }> | null
  /** The cells that have spikes, until those fold away. */
  spikes: readonly Readonly<{ column: number; row: number }>[]
}

/**
 * One heir's way through one part of the castle. Each step changes it in place. The next
 * part is another one: see `descent.ts`.
 */
export type Run = {
  /** The kinds of foes that have felled one of the family, the last of all first. */
  grudges: readonly FoeName[]
  /** The random numbers' state. */
  random: number
  /** For how many steps it has gone on. */
  step: number
  heir: Heir
  /** What was bought before it, which goes for every weapon. */
  levels: Levels
  /** How many heirs went before, see `almanac.ts`. */
  gone: number
  /** The part of the castle that this is, where it set out, and which is the last. */
  part: number
  from: number
  last: number
  /** The step in which this part began, and how many rooms were seen before it. */
  began: number
  seenBefore: number
  /** What the parts before this one were like, all together. */
  past: LastCastle | null
  /** The way into the next part, once the lord of this one has fallen. */
  way: Way | null
  /** The great doors before the halls of the lords. */
  lordDoors: LordDoor[]
  /** The halls that the family has been in, by their doors. */
  met: readonly RoomName[]
  /** How often it had beaten each lord, and what the one of this part has thought of. */
  beaten: Beaten
  idea: IdeaName | null
  /** Whom the lords have felled last, and what the one in this room makes of that. */
  remembered: Remembered
  revenge: Revenge | null
  /** For how many steps the hero has been on its way there. */
  passing: number | null
  /** The family has never sent this hero before. */
  isNew: boolean
  /** What the heir before has left. */
  left: Left | undefined
  stats: Stats
  /** What the tricks of upgrades keep: see `tricks/bought/`. */
  tricks: Partial<Record<UpgradeName, object>>
  help: Help
  /** How near the picture is, if not as usual. */
  near?: Near
  /** This part of the castle, as is all below that speaks of one. */
  castle: Castle
  /** What there is to it besides its rooms and foes: see `attractions.ts`. */
  holds: readonly Attraction[]
  /** What the candles at its gate do. */
  candles: Candles
  /** What is done in it, and what was done before it. */
  deeds: RunDeeds
  /** One for each room of this part. */
  rooms: Room[]
  /** The number of the room that the hero is in. */
  at: number
  /** The number of the door that it came in by. */
  enteredBy: number | null
  hero: Hero
  /** Where foes take the hero to be, if something fools them. */
  lure: Readonly<{ x: number; y: number }> | null
  /**
   * What it set out with instead of its own weapon, or null for that. In the castle there
   * are only blueprints: nothing is swapped there.
   */
  weapon: WeaponName | null
  /** The first of the family has to find the map. All others have it. */
  hasMap: boolean
  shots: Shot[]
  /** What the quirks of its heir are up to. */
  odd: Odd
  /** The spell that it has found, if it has, and one more: see `conjure.ts`. */
  spell: HeldSpell | null
  pocket: HeldSpell | null
  /** Those that this part has not offered yet. */
  unread: readonly SpellName[]
  /** What found spells have put into the room. */
  conjured: Conjured[]
  /** For so many steps no two foes begin something together. */
  pairRest: number
  /** The odd treasures it has found, and all that these do. */
  finds: Finds
  /** What is hidden in this castle, and the panes of the great window by now. */
  secrets: Secrets
  panes: Panes
  /** The lines of the soup that the family has by now. */
  recipe: Recipe
  /** The rooms in it that nobody knows of, and what the family knows by now. */
  hidden: Hidden
  /** Who comes after the gold, if anybody does. */
  hunter: Hunter | null
  /** What that holds of the gold of those who went before. */
  hoard: Hoard
  /** Who has the hat and the gold of the heir before, if anybody does: see `lucky/`. */
  lucky: Lucky | null
  /** Whom one can talk to in it, and what they know of the family. */
  folk: Company
  /** What it wears, and the blueprints that it has found. */
  gear: Gear
  /** The gold that it carries. It is the family's once it is home, and not before. */
  gold: number
  /** Steps for which all stands still, so that a blow is felt. */
  freeze: number
  /** The ways home, and whether the hero is on one. */
  homeward: Homeward
  /** How it ended, and for how many steps it has been over. */
  ending: "fallen" | "won" | "home" | null
  endingSteps: number
  /** Who or what brought the hero down, once anything has. */
  felledBy: Feller | null
  /** An idea that is only tried out: see `kin/`. The plain game has none. */
  kin?: Kin
  /** With what: what was thrown, an attack, or only as the hero ran into it. */
  felledWith: ShotLook | "attack" | "touch" | null
  /** Nothing fells the hero: see `debug.ts`. The plain game has none of that. */
  cannotFall?: boolean
  /** An idea that is only tried out: see `wild/`. The plain game has none. */
  wild?: Wild
  /** An idea that is only tried out: see `fun/`. The plain game has none. */
  fun?: Fun
  /** What happened in the last step. */
  events: GameEvent[]
}
