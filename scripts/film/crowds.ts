import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* The finds that change what a blow does in a crowd. */

/** The hero has these finds, and swings at a crowd. */
const crowdWith = (
  finds: readonly FindName[],
  foesAt: readonly (readonly [FoeName, number, number])[],
  press: Press,
  hero: HeroName = "bellguard",
  steps = 200,
) =>
  inRoom({
    hero,
    stage(run) {
      alone(run)
      for (const find of finds) giveFind(run, find)
      for (const [kind, away, health] of foesAt) {
        put(run, kind, { away, health }).stunSteps = steps
      }
      run.hero.safeSteps = steps
    },
    press,
    steps,
  })

const swingsAt =
  (...times: readonly number[]): Press =>
  (at) => ({ attack: times.some((time) => at >= time && at < time + 3) })

export const crowdFilms: Readonly<Record<string, () => Scene>> = {
  "crowd-skittle": () =>
    crowdWith(
      ["oneSkittle"],
      [
        ["sloshpot", 1.6, 60],
        ["candleback", 4.2, 60],
        ["sloshpot", 7, 60],
      ],
      swingsAt(16, 90, 130),
    ),
  "crowd-kill": () =>
    crowdWith(
      ["oneSkittle", "dragonsLeftovers"],
      [
        ["sloshpot", 1.6, 1],
        ["candleback", 5, 60],
        ["sloshpot", 7.5, 60],
      ],
      swingsAt(16),
      "foxglove",
      120,
    ),
  "crowd-fork": () =>
    crowdWith(
      ["tuningFork", "eggshellCrown"],
      [
        ["candleback", 1.7, 200],
        ["sloshpot", 5, 200],
        ["candleback", 8, 200],
        ["sloshpot", -5, 200],
      ],
      swingsAt(16, 80),
      "grandmother",
      150,
    ),
  "crowd-needle": () =>
    crowdWith(
      ["darningNeedle", "eggshellCrown"],
      [
        ["candleback", 1.7, 200],
        ["sloshpot", 6, 200],
        ["sloshpot", 11, 200],
      ],
      (at, run) => ({
        ...swingsAt(16, 84, 172, 214)(at, run),
        right: (at > 44 && at < 76) || (at > 128 && at < 160),
      }),
      "bellguard",
      260,
    ),
  "crowd-pumpkin": () =>
    crowdWith(
      ["prizePumpkin", "pickledBees"],
      [
        ["candleback", 1.7, 200],
        ["sloshpot", 4, 200],
        ["sloshpot", 7.6, 200],
      ],
      swingsAt(12, 160),
      "bellguard",
      280,
    ),
}
