import type { Direction } from "@/src/sim/body"

/** What quirks do that is to be seen or heard. See `events.ts`. */
export type QuirkEvent = Readonly<
  /** From 0 to 1, for a foe that fell. And a boo for a hit. */
  | { type: "clap"; loud: number }
  | { type: "boo" }
  | { type: "bow" }
  /** A goose bites, or has eaten a cake. */
  | { type: "honk" | "gobble" }
  /** A shadow strikes as its heir did before. */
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
  /** A great-aunt puts her heir on its feet again. */
  | { type: "helpedUp" }
>
