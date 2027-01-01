import type { Direction } from "@/src/sim/body"
import type { Packed } from "./neverUnpacked"
import type { Present } from "./birthday"
import type { Piece } from "./brassBand"
import type { Hat } from "./hatLover"
import type { Listener } from "./jarTalker"

/** What quirks do that is to be seen or heard. See `events.ts`. */
export type QuirkEvent = Readonly<
  /** From 0 to 1, for a foe that fell. And a boo for a hit. */
  | { type: "clap"; loud: number }
  | { type: "boo" }
  | { type: "bow" }
  /** A goose bites, or has eaten a cake. */
  | { type: "honk" | "gobble" }
  /** A shadow strikes as its ringer did before. */
  | { type: "echo" }
  /** Rain puts out a fire. */
  | { type: "douse" }
  /** A cloud strikes a foe, from where it is. */
  | { type: "bolt"; fromX: number; fromY: number }
  /** A nose tickles, and later more. Then it is too late. */
  | { type: "tickle"; level: number }
  | { type: "sneeze"; direction: Direction }
  /** Someone falls asleep on its feet, and wakes up. */
  | { type: "doze" | "wake" }
  /** A flower comes up, or is picked and heals this much. */
  | { type: "sprout" }
  | { type: "picked"; value: number }
  /** A chairwoman puts her ringer on its feet again. */
  | { type: "helpedUp" }
  /** One more hat on the head, or some fewer. */
  | { type: "hatOn"; hats: number }
  | { type: "hatsOff"; lost: readonly Hat[] }
  /** One, two or three of a waltz, from 0 on. */
  | { type: "beat"; beat: number }
  /** A spring has run down. */
  | { type: "ranDown" }
  /** Knock, knock. */
  | { type: "politeKnock" }
  /** Someone begins to talk with a jar, and is given what is in it. */
  | { type: "chat" | "given"; prop: Listener }
  /** Three mice play, and at which note of it they are. */
  | { type: "band"; plays: Piece; note: number }
  /** A soap bubble has caught a shot. */
  | { type: "caught" }
  /** Someone small sets down a foot like a giant, or both, which is felt so far. */
  | { type: "tramp" }
  | { type: "quake"; reach: number }
  /** A stone that this shook loose has come down. */
  | { type: "stoneBroke" }
  /** Somebody touches a present, and a little later it is open. */
  | { type: "unwraps" | "opened"; holds: Present["holds"] }
  /** A suitcase bursts, and these foes have a sock over their eyes now. */
  | { type: "caseBurst"; holds: Packed; foes: readonly number[] }
  | { type: "packed" }
>
