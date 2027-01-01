import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponNames, weaponOf } from "@/src/sim/weapons/rack"
import type { Scene } from "./scenes"

/*
 * Each weapon that only one hero can use, among some who stand there: "arms-gong".
 */

type Keys = Partial<Input>
type Take = Readonly<{
  hero: HeroName
  stage: (run: Run) => void
  press: (at: number, run: Run) => Keys
  after?: (at: number, run: Run) => void
  steps: number
}>
type Tools = Readonly<{
  inRoom: (take: Take) => Scene
  alone: (run: Run) => void
  put: (
    run: Run,
    kind: FoeName,
    where: { away: number; health: number; up?: number },
  ) => Foe
}>

/** Taps the key again and again, from one step until another. */
const taps =
  (from: number, until: number, every: number) =>
  (at: number): boolean =>
    at >= from && at < until && (at - from) % every < 3

const during = (at: number, from: number, until: number) =>
  at >= from && at < until

const ALL: Readonly<
  Partial<Record<WeaponName, Partial<Pick<Take, "press" | "after" | "steps">>>>
> = {
  gong: {
    // It is hit three times, and then hits back.
    after(at, run) {
      if ([22, 62, 102].includes(at)) hurtHero(run, 8, run.hero.x + 60)
    },
    press: (at) => ({ attack: [16, 56, 96, 142].includes(at) }),
  },
  smoker: { press: (at) => ({ attack: taps(14, 130, 26)(at) }), steps: 210 },
  tuningFork: {
    press: (at) => ({ attack: taps(14, 130, 60)(at) }),
    steps: 170,
  },
  suitcase: {
    press: (at) => ({
      spell: at === 4,
      right: during(at, 4, 60),
      jump: during(at, 30, 62) || during(at, 96, 120),
    }),
    steps: 180,
  },
  steeple: {
    press: (at) => ({
      spell: at === 4,
      right: during(at, 4, 56),
      attack: [30, 62, 100].some((from) => during(at, from, from + 3)),
    }),
    steps: 180,
  },
  sloth: {
    press: (at) => ({
      up: at < 90 || during(at, 128, 150),
      attack: at === 14 || at === 134,
      right: during(at, 30, 120),
      jump: during(at, 92, 110),
    }),
    steps: 200,
  },
  net: {
    press: (at) => ({ attack: [14, 62, 112, 160].includes(at) }),
    steps: 200,
  },
  windupKey: {
    press: (at) => ({
      attack: [10, 44, 82, 158].includes(at),
      right: during(at, 30, 40) || during(at, 66, 78) || during(at, 110, 122),
      spell: at === 126,
      left: during(at, 130, 152),
    }),
    steps: 220,
  },
  dachshund: {
    press: (at) => ({
      attack: taps(10, 260, 24)(at),
      right: at % 24 > 2 && at % 24 < 9,
    }),
    steps: 270,
  },
  fiddle: {
    press: (at) => ({
      attack: [14, 50, 86, 130, 160, 190].includes(at),
      up: during(at, 12, 40) || during(at, 158, 180),
      down: during(at, 48, 76) || during(at, 128, 150),
    }),
    steps: 220,
  },
  chandelier: {
    press: (at) => ({ attack: taps(10, 150, 20)(at) }),
    steps: 200,
  },
  weathercock: {
    press: (at) => ({
      attack: [14, 44, 74, 110].includes(at),
      up: during(at, 108, 130),
    }),
  },
  ladle: {
    press: (at) => ({
      attack: [10, 40, 70, 112].includes(at),
      dash: at === 100,
    }),
    steps: 190,
  },
  pretzel: {
    press: (at) => ({ attack: [14, 90].includes(at), dash: at === 76 }),
    steps: 180,
  },
  woodpecker: {
    press: (at) => ({ attack: during(at, 8, 140) }),
    steps: 170,
  },
  pancake: {
    press: (at) => ({ attack: taps(14, 200, 46)(at) }),
    steps: 220,
  },
  rollingPin: {
    press: (at) => ({ attack: during(at, 10, 62) || during(at, 120, 134) }),
    steps: 200,
  },
  clapper: {
    press: (at) => ({
      attack: taps(14, 60, 24)(at) || during(at, 80, 128),
    }),
  },
}

/** In cells. Who runs needs room for that. */
const AWAY: Partial<Record<HeroName | WeaponName, readonly number[]>> = {
  warhorse: [9, 11, 13.5, 16],
  windupKey: [2.4, 3.2, 8.5, 11],
  ladle: [3, 5.5, 8, 11],
  dachshund: [2.4, 4, 5.5, 7],
  net: [1.7, 2.3, 2.9, 8],
  rollingPin: [3.5, 6, 8.5, -3.2],
  woodpecker: [1.6, 7, 9, -3.2],
  pretzel: [3, 5.5, 8.5, -3.2],
}

export const filmsOfArms = ({ inRoom, alone, put }: Tools) => {
  const filmOf = (weapon: WeaponName) => () => {
    const hero = weaponOf(weapon).hero
    return inRoom({
      hero,
      stage(run) {
        alone(run)
        run.hunter = null
        run.weapon = weapon
        run.stats = statsOf(run.heir, {}, { weapon })
        run.hero.safeSteps = 0
        for (const away of AWAY[weapon] ??
          AWAY[hero] ?? [2.4, 4.6, 7.4, -3.2]) {
          const foe = put(run, "sloshpot", { away, health: 90 })
          foe.stunSteps = 999
        }
      },
      press: (at) => ({ attack: taps(14, 150, 24)(at) }),
      steps: 190,
      ...ALL[weapon],
    })
  }
  return Object.fromEntries(
    weaponNames.map((weapon) => [`arms-${weapon}`, filmOf(weapon)]),
  )
}
