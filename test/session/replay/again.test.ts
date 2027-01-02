import { type CandleName, candleNames } from "@/src/sim/candles"
import { enterRoom } from "@/src/sim/doors"
import { setNames } from "@/src/sim/gear"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createLore } from "@/src/sim/hidden/lore"
import { LAST_PART, parts } from "@/src/sim/parts"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { startRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import type { Levels } from "@/src/sim/upgrades"
import { readBack, writeDown } from "@/src/sim/writeDown"
import { weaponsOf } from "@/src/sim/weapons/rack"
import { someOf } from "@/test/sim/gear/dress"
import { castleWith, luckWith, meetIt } from "@/test/sim/lucky/chases"
import { HANDS, type HandsName } from "@/test/tester/hands"
import { expectSame, playWritten } from "./written"

const heroNames = Object.keys(heroes) as HeroName[]
const quirkNames = Object.keys(quirks) as QuirkName[]
const STEPS = 420
/** It thinks about 25 times in these, and a slow machine gets near its limit with more. */
const STEPS_OF_BOT = 300
/** Each pair of hands does something else. The bot that thinks takes long. */
const WAYS: readonly HandsName[] = ["random", "mashing", "wandering"]

/** All that a family could send somebody out with, another mixture for each number. */
const optionsFor = (part: number, seed: number) => {
  const hero = heroNames[seed % heroNames.length]
  const heir = {
    name: "Wren",
    hero,
    quirk: quirkNames[(seed + part * heroNames.length) % quirkNames.length],
  }
  const weapon = [null, ...weaponsOf(hero)][(seed + part) % 3] ?? null
  const worn = someOf(setNames[seed % setNames.length], 1 + (seed % 4), part)
  const levels: Levels = { cloudBoots: 1, dogEar: 1, deepPurse: 1 }
  const candles: readonly CandleName[] =
    seed % 2 === 0 ? [candleNames[(seed + part) % candleNames.length]] : []
  return {
    random: 1 + seed * 7919 + part * 104_729,
    heir,
    levels,
    stats: statsOf(heir, levels, { weapon, worn }),
    weapon,
    color: 0,
    part,
    candles,
    gear: { worn, known: {} },
    known: {},
    lore: createLore(),
    gone: seed % 3 === 0 ? seed : undefined,
  }
}

describe.each(parts.map((_, part) => part))("in part %i", (part) => {
  it.each(WAYS.map((way, i) => [way, i] as const))(
    "a run of %s hands goes the same way again",
    (way, i) => {
      for (let seed = i; seed < heroNames.length; seed += WAYS.length) {
        expectSame(
          playWritten(
            optionsFor(part, seed),
            (run) => HANDS[way]({ random: seed + 1 }, run),
            STEPS,
          ),
        )
      }
    },
  )
})

it("goes the same way again with a bot that plays to win", () => {
  expectSame(
    playWritten(
      optionsFor(1, 0),
      (run) => HANDS.expert({ random: 3 }, run),
      STEPS_OF_BOT,
    ),
  )
})

it("goes the same way again from a kept run in which one thing is in two places", () => {
  const run = castleWith(luckWith("candleback"))
  meetIt(run)
  // It is the same one in the room and in the run.
  expect(run.rooms[run.at].foes).toContain(run.lucky?.foe)
  const kept = readBack(writeDown(run)) as typeof run
  expectSame(playWritten(kept, () => HANDS.mashing({ random: 5 }), STEPS))
})

it("goes on into the next part, also from a run that was kept", () => {
  const options = optionsFor(0, 0)
  const run = startRun({ ...options, last: LAST_PART })
  const { rooms, boss } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  run.stats = { ...run.stats, health: 1e6, damage: 1e5 }
  run.hero.health = 1e6
  const played = playWritten(
    JSON.parse(JSON.stringify(run)),
    () => (now) => {
      const { way, hero } = now
      const lords = now.rooms[now.at].foes.filter(
        ({ kind }) => kindOf(kind).isBoss,
      )
      const aim = way ? (way.side === "left" ? -1e5 : 1e5) : lords[0]?.x
      return {
        left: aim < hero.x,
        right: aim > hero.x,
        attack: now.step % 20 < 3,
        jump: now.step % 70 < 20,
      }
    },
    1500,
  )
  expect(played.run.part).toBe(1)
  expectSame(played)
})

it("goes the same way again in a browser that rounds sines and angles otherwise", () => {
  const played = Array.from({ length: 6 }, (_, seed) =>
    playWritten(
      optionsFor(seed % parts.length, seed),
      () => HANDS.mashing({ random: seed + 1 }),
      STEPS,
    ),
  )
  for (const name of ["sin", "cos", "atan2", "acos"] as const) {
    const usual = Math[name] as (...all: number[]) => number
    vi.spyOn(Math, name).mockImplementation(
      (...all: number[]) => usual(...all) * (1 + Number.EPSILON),
    )
  }
  for (const one of played) expectSame(one)
  vi.restoreAllMocks()
})
