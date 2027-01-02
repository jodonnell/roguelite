import { onward } from "@/src/sim/descent"
import { foes } from "@/src/sim/foes"
import { fallOut } from "@/src/sim/foes/duet"
import { type LordName, lordNames, lords } from "@/src/sim/lords"
import type { Lord } from "@/src/sim/lords/lord"
import { seatOf } from "@/src/sim/revenge/memory"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { inRoom, OF_BOSS, type Scene } from "./stage"

/* Each lord as it comes, turns and ends, and the way on from there. */

/** One that is in no part is seen as deep down as it goes. */
const DEEPEST = 4
/** Who comes in which hall, as the rules say. Of a pair, the one that both remember by. */
export const bosses: readonly (readonly [LordName, RoomName, number?])[] =
  lordNames
    .filter((name) => seatOf(name) === name)
    .map((name) => {
      const { hall, part }: Lord = lords[name]
      return [name, hall, part === undefined ? DEEPEST : undefined]
    })

/** It has one blow left to take, and is alone. */
const endOf = (kind: LordName, room: RoomName, part?: number): Scene =>
  inRoom({
    room,
    part,
    ...OF_BOSS,
    column: 13,
    skips: 110,
    steps: 250,
    before(run) {
      const room = run.rooms[run.at]
      room.foes = room.foes.filter((foe) => foe.kind === kind).slice(0, 1)
      const [first] = room.foes
      Object.assign(first, { health: 1, cracks: 2, safeSteps: 0 })
      first.stunSteps = 30
      Object.assign(run.hero, {
        x: first.x - first.width / 2 - 50,
        facing: 1,
        safeSteps: 99,
      })
    },
    press(at, run) {
      // One that flies is brought down to where it can be hit.
      for (const foe of run.rooms[run.at].foes) {
        if (at < 30) foe.y = Math.max(foe.y, run.hero.y - 20)
      }
      return { attack: at % 24 >= 4 && at % 24 < 7 && at < 90 }
    },
  })

/** Awake, and with nothing in mind, it takes a blow. */
const hitOf = (kind: LordName, room: RoomName, part?: number): Scene =>
  inRoom({
    room,
    part,
    ...OF_BOSS,
    column: 13,
    // The pair is safe until both have been announced.
    skips: kind === "huffkin" || kind === "treble" ? 185 : 110,
    steps: 60,
    before(run) {
      const [first] = run.rooms[run.at].foes.filter((foe) => foe.kind === kind)
      first.safeSteps = 0
      const isUp = first.y + first.height / 2 < run.hero.y - 40
      if (isUp) first.stunSteps = 30
      // One that naps would have dozed off by now.
      Object.assign(run, { heir: { ...run.heir, quirk: "storyteller" } })
      Object.assign(run.hero, {
        x: first.x - first.width / 2 - 50,
        facing: 1,
        safeSteps: 99,
      })
    },
    press(at, run) {
      // One that flies is brought down to where it can be hit.
      for (const foe of run.rooms[run.at].foes) {
        if (at < 12) foe.y = Math.max(foe.y, run.hero.y - 20)
      }
      return { attack: at >= 4 && at < 7 }
    },
  })

const bossesFilms = Object.fromEntries(
  bosses.flatMap(([kind, room, part]) => [
    [`boss-hit-${kind}`, () => hitOf(kind, room, part)],
    [
      `boss-comes-${kind}`,
      () =>
        inRoom({
          room,
          part,
          ...OF_BOSS,
          column: 3,
          steps: 130,
          isEntry: true,
        }),
    ],
    [
      `boss-turns-${kind}`,
      () =>
        inRoom({
          room,
          part,
          ...OF_BOSS,
          column: 13,
          skips: 110,
          steps: 110,
          before(run) {
            for (const foe of run.rooms[run.at].foes) {
              foe.health = foes[foe.kind].health * 0.68 + 1
            }
            const [first] = run.rooms[run.at].foes
            first.safeSteps = 0
            Object.assign(run.hero, {
              x: first.x - 130,
              facing: 1,
              safeSteps: 99,
            })
          },
          press: (at, run) => {
            const [first] = run.rooms[run.at].foes
            if (run.step > 110 && first?.cracks === 0) {
              run.hero.x = first.x - first.width / 2 - 50
              run.hero.facing = 1
            }
            return { attack: at % 24 < 3 }
          },
          after(at, run) {
            // The pair turns on each other instead, if one is lured to.
            if (at !== 30 || kind !== "huffkin") return
            fallOut(run.rooms[run.at].foes[0], run)
          },
        }),
    ],
    [`boss-ends-${kind}`, () => endOf(kind, room, part)],
  ]),
)

const [, theirHall, theirPart] =
  bosses.find(([kind]) => kind === "huffkin") ?? []
/** The other one of the pair is the last of them as often as he is. */
const endOfTreble = () => endOf("treble", theirHall ?? "bellChamber", theirPart)

/** A lord falls, and the hero walks on into the next part. */
const deeper = (): Scene => {
  const taken = inRoom({ room: "bellChamber", ...OF_BOSS, column: 13 })
  const { screen } = taken.game
  if (screen.name !== "run") throw new Error("There is no run")
  // One that naps would sleep through it.
  const heir = { ...screen.run.heir, quirk: "storyteller" } as const
  Object.assign(screen.run, { heir, last: 4, gold: 412 })
  const isAt = () => screen.run.way?.isOpen && screen.run.hero.isGrounded
  let since = 0
  return {
    ...taken,
    skips: 110,
    steps: 1000,
    before() {
      const [lord] = screen.run.rooms[screen.run.at].foes
      Object.assign(lord, { health: 1, cracks: 2, safeSteps: 0, stunSteps: 60 })
      Object.assign(screen.run.hero, {
        x: lord.x - lord.width / 2 - 50,
        facing: 1,
        safeSteps: 999,
        health: 38,
      })
    },
    step(buttons, at) {
      const { run } = screen
      if (isAt()) since += 1
      const side = run.way?.side ?? "right"
      const goes = since > 90 && run.began === 0 ? { [side]: true } : {}
      stepRun(run, {
        ...buttons,
        attack: at % 24 >= 4 && at % 24 < 7 && at < 90,
        ...goes,
      })
      screen.run = onward(run)
    },
  }
}

export const lordFilms: Readonly<Record<string, () => Scene>> = {
  ...bossesFilms,
  "boss-ends-treble": endOfTreble,
  "boss-hit-treble": () =>
    hitOf("treble", theirHall ?? "bellChamber", theirPart),
  deeper,
}
