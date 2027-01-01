import { candles } from "@/src/sim/candles"
import { deedNames, deedOf } from "@/src/sim/deeds"
import { findNames, findOf } from "@/src/sim/finds"
import { folk } from "@/src/sim/folk"
import {
  type GearSet,
  pieceNames,
  pieceOf,
  setNames,
  sets,
} from "@/src/sim/gear"
import { heroes } from "@/src/sim/heroes"
import type { HeroKind } from "@/src/sim/heroes/hero"
import { quirks } from "@/src/sim/quirks"
import { spells } from "@/src/sim/spells"
import { upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { weapons } from "@/src/sim/weapons"

type Row = readonly [string, readonly (string | undefined)[]]

const from = <One>(
  all: Readonly<Record<string, One>>,
  texts: (one: One) => (string | undefined)[],
): Row[] => Object.entries(all).map(([name, one]) => [name, texts(one)])

/** All that explains something and is plain data of the rules, by its kind. */
export const kinds: Readonly<Record<string, readonly Row[]>> = {
  upgrades: from<Upgrade>(upgrades, (one) => [
    one.name,
    one.does,
    one.joke,
    ...(one.brings ?? []),
    one.shows && `(shows ${one.shows})`,
  ]),
  heroes: from<HeroKind>(heroes, (one) => [
    one.name,
    one.blurb,
    one.attack,
    one.dash,
    one.knack,
    one.weapon.name,
    one.weapon.blurb,
  ]),
  weapons: from(weapons, (one) => [one.name, one.hero, one.blurb]),
  sets: setNames.map((name) => {
    const { name: called, aim, two, four }: GearSet = sets[name]
    return [name, [called, aim, two, four]]
  }),
  pieces: pieceNames.map((name) => {
    const { name: called, slot, blurb } = pieceOf(name)
    return [name, [called, slot, blurb]]
  }),
  spells: from(spells, (one) => [one.name, one.blurb]),
  finds: findNames.map((name) => {
    const { name: called, does, more, line } = findOf(name)
    return [name, [called, does, more, line]]
  }),
  quirks: from(quirks, (one) => [one.name, one.blurb]),
  candles: from(candles, (one) => [one.name, one.rule]),
  deeds: deedNames.map((name) => [name, [deedOf(name).name, deedOf(name).how]]),
  folk: Object.entries(folk).flatMap(
    ([name, one]) =>
      JSON.stringify(one)
        .match(/"(?:does|name)":"[^"]*"/g)
        ?.map((text): Row => [name, [text]]) ?? [],
  ),
}
