import { crown } from "@/src/sim/champions/crown"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { PropName } from "@/src/sim/props"
import { alone, inRoom, put, type Scene, strikeAt } from "./stage"

/* How each foe falls and breaks, and what else breaks under a blow. */

const kinds = (Object.keys(foes) as FoeName[]).filter(
  (kind) => !(foes[kind] as FoeKind).isBoss,
)

const fallOf = (kind: FoeName, isLast: boolean) =>
  inRoom({
    stage(run) {
      alone(run)
      put(run, kind, { up: (foes[kind] as FoeKind).flies ? 1 : 0 })
      if (!isLast) put(run, "candleback", { away: 12, health: 40 })
    },
    press: strikeAt(4),
    steps: isLast ? 170 : 75,
  })

/** A foe breaks as what it is made of, nothing guards it, and the blow may be a hard one. */
const breakOf = (kind: FoeName, damage: number) =>
  inRoom({
    stage(run) {
      alone(run)
      const foe = put(run, kind, { up: (foes[kind] as FoeKind).flies ? 1 : 0 })
      foe.heldSteps = 30
      foe.health = 99
      put(run, "candleback", { away: 14, health: 90 })
    },
    press: strikeAt(4),
    after(_, run) {
      const [foe] = run.rooms[run.at].foes
      if (foe.id !== 50 || foe.health === 99) return
      foe.health = 1
      run.events = []
      hurtFoe(run, foe, damage, 1)
    },
    steps: 150,
  })

/** One of each fall at once. */
const breakTen = () =>
  inRoom({
    stage(run) {
      alone(run)
      const ten = kinds.filter((_, i) => i % 2 === 0).slice(0, 10)
      ten.forEach((kind, i) => {
        const away = (i % 2 ? 1 : -1) * (2 + Math.floor(i / 2) * 1.6)
        put(run, kind, { away }).heldSteps = 60
      })
      put(run, "candleback", { away: 14, health: 90 })
    },
    after(at, run) {
      if (at !== 12) return
      for (const foe of run.rooms[run.at].foes.slice(0, -1)) {
        hurtFoe(run, foe, 18, foe.x < run.hero.x ? -1 : 1)
      }
    },
    steps: 150,
  })

const break_ = (kind: PropName, hits: number) =>
  inRoom({
    stage(run) {
      alone(run)
      run.rooms[run.at].props = [
        { kind, id: 9, x: run.hero.x + 2 * CELL, y: run.hero.y, hits },
      ]
    },
    press: (at) => ({
      attack: at % 34 >= 4 && at % 34 < 7 && at < 34 * hits + 34,
    }),
    steps: 34 * hits + 84,
  })

export const fallFilms: Readonly<Record<string, () => Scene>> = {
  ...Object.fromEntries(
    kinds.map((kind) => [`fall-${kind}`, () => fallOf(kind, false)]),
  ),
  ...Object.fromEntries(
    kinds.flatMap((kind) => [
      [`breaks-${kind}`, () => breakOf(kind, 8)],
      [`breaks-hard-${kind}`, () => breakOf(kind, 24)],
    ]),
  ),
  "breaks-ten": breakTen,
  last: () => fallOf("candleback", true),
  champion: () =>
    inRoom({
      stage(run) {
        alone(run)
        const foe = crown(put(run, "candleback"))
        foe.health = 1
      },
      press: strikeAt(4),
      steps: 150,
    }),
  chest: () => break_("chest", 3),
  trove: () => break_("trove", 5),
  jar: () => break_("jar", 1),
}
