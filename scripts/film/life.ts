import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { weaponsOf } from "@/src/sim/weapons/rack"
import {
  alone,
  type Beat,
  inRoom,
  pressesOf,
  put,
  type Scene,
  type Take,
} from "./stage"

/*
 * All that three heroes do with their bodies, to judge how they move: `npm run film life-`,
 * or `life-miller` for one of them, and `life-miller-run` for one thing.
 */

const played = (
  hero: HeroName,
  beats: readonly Beat[],
  take: Take = {},
): Scene => {
  const presses: Partial<Input>[] = pressesOf(beats)
  return inRoom({
    hero,
    press: (at) => presses[at] ?? {},
    steps: presses.length,
    ...take,
    stage(run) {
      alone(run)
      // This one only talks: another would bow, nap or sneeze.
      run.heir = { ...run.heir, quirk: "storyteller" }
      take.stage?.(run)
    },
  })
}

/** What each of them does by its knack. */
const KNACKS: Partial<Record<HeroName, readonly Beat[]>> = {
  doorward: [[8], [3, "spell"], [34], [3, "attack"], [34], [3, "spell"], [44]],
  miller: [
    [8],
    [3, "spell"],
    [30],
    [70, "spell"],
    [30, "spell", "right"],
    [60],
  ],
  grandmother: [
    [8],
    [3, "spell"],
    [30],
    [3, "spell"],
    [50],
    [3, "spell"],
    [60],
  ],
}

const filmsOf = (hero: HeroName): Record<string, () => Scene> => ({
  run: () =>
    played(hero, [[10], [44, "right"], [22], [34, "left"], [8, "right"], [24]]),
  jump: () =>
    played(hero, [
      [8],
      [16, "jump"],
      [44],
      [3, "jump", "right"],
      [30, "right"],
      [20],
    ]),
  drop: () =>
    played(hero, [[90]], {
      stage(run) {
        run.hero.y -= 9 * CELL
        run.hero.wasY = run.hero.y
        run.hero.isGrounded = false
      },
    }),
  dash: () =>
    played(hero, [[8], [26, "dash", "right"], [30], [3, "dash"], [40]]),
  blows: () =>
    played(
      hero,
      [
        [10],
        [2, "attack"],
        [28],
        [2, "attack"],
        [28],
        [2, "attack"],
        [34],
        [30, "attack"],
        [44],
        [3, "attack", "up"],
        [36, "up"],
      ],
      {
        stage: (run) => {
          Object.assign(put(run, "sloshpot", { away: 2.6, health: 9000 }), {
            stunSteps: 9999,
          })
        },
      },
    ),
  plunge: () =>
    played(hero, [
      [6],
      [16, "jump"],
      [3, "down", "attack"],
      [20, "down"],
      [40],
    ]),
  knack: () =>
    played(hero, KNACKS[hero] ?? [[60]], {
      stage: (run) => {
        for (const away of [5, 8])
          Object.assign(put(run, "sloshpot", { away, health: 9000 }), {
            stunSteps: 9999,
          })
      },
    }),
  hurt: () =>
    played(hero, [[90]], {
      stage: (run) => void put(run, "candleback", { away: 9, health: 90 }),
      after(at, run) {
        if (at === 10) hurtHero(run, 9, run.hero.x + 60)
      },
    }),
  falls: () =>
    played(hero, [[130]], {
      stage: (run) => void put(run, "candleback", { away: 9, health: 90 }),
      after(at, run) {
        if (at === 10) hurtHero(run, 999, run.hero.x + 60)
      },
    }),
  wins: () =>
    played(hero, [[20], [2, "attack"], [110]], {
      stage: (run) => void put(run, "sloshpot", { away: 2.4 }),
    }),
  // It has stood there for a while.
  waits: () => ({ ...played(hero, [[190]]), skips: 292 }),
  // And this is a monster that comes nearer.
  looks: () =>
    played(hero, [[150]], {
      stage: (run) =>
        void Object.assign(
          put(run, "moonbob", { away: 6, health: 90, up: 4 }),
          {
            stunSteps: 0,
          },
        ),
    }),
  // With what it has found in its hand, it does all that with its body only.
  found: () =>
    played(
      hero,
      [[8], [20, "right"], [16], [16, "jump"], [34], [2, "attack"], [34]],
      {
        stage(run) {
          const [weapon] = weaponsOf(hero)
          run.weapon = weapon
          run.stats = statsOf(run.heir, run.levels, { weapon, worn: {} })
        },
      },
    ),
  tired: () =>
    played(hero, [[60], [30, "right"], [30]], {
      stage: (run) => void (run.hero.health = 9),
    }),
})

const HEROES: readonly HeroName[] = ["doorward", "miller", "grandmother"]

export const lifeFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    HEROES.flatMap((hero) =>
      Object.entries(filmsOf(hero)).map(([what, scene]) => [
        `life-${hero}-${what}`,
        scene,
      ]),
    ),
  )
