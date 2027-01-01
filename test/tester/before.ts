import { type FoeName, foes } from "@/src/sim/foes"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import type { Beaten } from "@/src/sim/ideas"
import { type Luck, MOST_HATS, NO_LUCK } from "@/src/sim/lucky/luck"
import { attacksKnown, isLord } from "@/src/sim/revenge/attacks"
import { type Remembered, seatOf } from "@/src/sim/revenge/memory"
import { kindOf } from "@/src/sim/stepFoes"
import type { WeaponName } from "@/src/sim/weapons"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { LAST_PART } from "@/src/sim/parts"
import type { Vow } from "@/src/sim/promises/vow"
import { LORDS } from "@/src/sim/remembered"
import { weaponsOf } from "@/src/sim/weapons/rack"

/* What those who went before have left to the run of a tester, by its seed. */

const HEROES = Object.keys(heroes) as HeroName[]
const FOES = Object.keys(foes) as FoeName[]

/** How often each lord was beaten: after that others come, and they have ideas. */
export const beatenBy = (seed: number): Beaten => {
  const times = seed % 4
  const halls = (Object.keys(rooms) as RoomName[]).filter(
    (name) => rooms[name].kind === "boss",
  )
  return Object.fromEntries(halls.map((name) => [name, times]))
}

/** Its own weapon, or one that it alone can use. */
export const weaponBy = (seed: number, hero: HeroName): WeaponName | null =>
  [null, ...weaponsOf(hero)][Math.floor(seed / 9) % 3] ?? null

/** Who struts about with the hats of those before, if anybody does. */
export const luckBy = (seed: number): Luck => {
  if (seed % 5 > 2) return NO_LUCK
  const kinds = FOES.filter(
    (kind) =>
      !kindOf(kind).isBoss && !kindOf(kind).byCandle && !isHunter({ kind }),
  )
  return {
    kind: kinds[seed % kinds.length],
    hats: HEROES.slice(seed % 6, (seed % 6) + 1 + (seed % MOST_HATS)).map(
      (hero) => ({ hero, name: "Ada" }),
    ),
    gold: 60 * (seed % 7),
    isClaim: seed % 2 === 0,
  }
}

/** Each lord has felled somebody, by any attack that it is known for. */
export const rememberedBy = (seed: number): Remembered => {
  if (seed % 2 === 1) return {}
  return Object.fromEntries(
    FOES.filter(isLord).map((by, i) => {
      const attacks = attacksKnown(by)
      const attack = attacks[(Math.floor(seed / 2) + i) % attacks.length]
      const hero = HEROES[(seed + i) % HEROES.length]
      return [seatOf(by), { name: "Ada", hero, by, attack }]
    }),
  )
}

/**
 * What this one has promised, if anything: each kind, here or in another part, for the
 * last who went or for one before. A foe to beat may be a lord or any other.
 */
export const vowBy = (seed: number, part: number): Vow | undefined => {
  const turn = Math.floor(seed / 2)
  const of = { hero: HEROES[turn % HEROES.length], name: "Ada" }
  const pays = 40
  const isLast = turn % 3 === 0
  const foe = FOES[(seed * 7) % FOES.length]
  const isToBeat = !kindOf(foe).byCandle && !isHunter({ kind: foe })
  const near = Math.min(LAST_PART, part + (turn % 4 === 0 ? 1 : 0))
  switch (seed % 6) {
    case 0:
      return undefined
    case 1:
      return { kind: "gold", gold: 150, pays }
    case 2:
      return { kind: "first", part: part + 1, pays }
    case 3:
      return { kind: "hat", of, part: near, isLast, pays }
  }
  return isToBeat
    ? { kind: "score", of, part: LORDS[foe] ?? near, foe, isLast, pays }
    : undefined
}
