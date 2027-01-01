import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Deed, hasWon, health } from "./deed"

/** What the family says of each. A hero without a line gets a plain one. */
const LINES: Partial<Record<HeroName, string>> = {
  bellguard: "One Ring Too Many",
  foxglove: "The Witch Did It",
  grandmother: "Home Before Supper",
  magpie: "Stolen Fair and Square",
  miller: "Ground Floor to Attic",
}

export type WinName = `${HeroName}Won`

/** The first win with each hero that there is. */
export const wins = Object.fromEntries(
  (Object.keys(heroes) as HeroName[]).map((hero): [WinName, Deed] => [
    `${hero}Won`,
    {
      name: LINES[hero] ?? `A ${heroes[hero].name} in Glass`,
      how: `Win the castle back as the ${heroes[hero].name}.`,
      reward: health(5, hero),
      inRun: (run) => hasWon(run) && run.ringer.hero === hero,
    },
  ]),
) as Readonly<Record<WinName, Deed>>
