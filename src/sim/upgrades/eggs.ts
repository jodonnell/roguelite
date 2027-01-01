import type { HeroName } from "@/src/sim/heroes"
import type { Upgrade } from "./upgrade"

/** Those whom a family begins with. All others hatch in the tail of the hen, for gold. */
export const FIRST_HEROES = [
  "bellguard",
  "foxglove",
  "magpie",
  "miller",
] as const satisfies readonly HeroName[]

type Hatching = Exclude<HeroName, (typeof FIRST_HEROES)[number]>
export type EggName = `${Hatching}Comes`

/** What is said of each as it hatches. Those who cost the least come first. */
const HATCHING: Readonly<Record<HeroName, readonly [string, string]>> = {
  beekeeper: ["The Beekeeper", "Please tell the bees yourself."],
  bellguard: ["The Bellguard", "One can hear him from here."],
  grandmother: ["The Grandmother", "She has packed already. She always has."],
  foxglove: ["The Foxglove", "It needs a pot by the window."],
  doorward: ["The Doorward", "Brings a door along, just in case."],
  miller: ["The Miller", "There is flour on the stairs now."],
  magpie: ["The Magpie", "Count the spoons."],
  warhorse: ["The War Horse", "It takes up two chairs."],
  angler: ["The Moat Angler", "Mind the boat on the stairs."],
}
/** The first is in reach after some three heirs, and the last is far out. */
const PRICES = [450, 1000, 1800, 3000, 4500, 6000, 7500, 9000, 10_500]

export const isFirst = (hero: HeroName): boolean =>
  (FIRST_HEROES as readonly HeroName[]).includes(hero)

export const eggOf = (hero: HeroName): EggName | null =>
  isFirst(hero) ? null : (`${hero}Comes` as EggName)

/** An upgrade for each hero that isn't there from the start. */
export const eggs = Object.fromEntries(
  (Object.keys(HATCHING) as HeroName[])
    .filter((hero) => !isFirst(hero))
    .map((hero, i): [string, Upgrade] => {
      const [name, joke] = HATCHING[hero]
      return [
        `${hero}Comes`,
        {
          name,
          does: `Play as ${name.replace("The ", "the ")}.`,
          joke,
          brings: ["Whoever goes next can be of this kind."],
          branch: hero,
          place: 0,
          levels: 1,
          cost: PRICES[i],
          growth: 1,
          hatches: true,
        },
      ]
    }),
) as Record<EggName, Upgrade>
