import { statsOf } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import { chase } from "./chase"
import {
  alone,
  gameOf,
  inRoom,
  type Press,
  type Scene,
  strikeAt,
} from "./stage"

/* Halls that only one part of the castle has, or that several have in common, and the things in them. */

/** A hall that only one part of the castle has, and the thing in it at work. */
const hall =
  (room: RoomName, column: number, floor: number, press: Press) => () =>
    inRoom({ room, column, floor, press, steps: 180, hero: "foxglove" })

/** The ink is after somebody who knows the way. */
const chased =
  (hero: HeroName, how: Parameters<typeof chase>[0], from = 2) =>
  () =>
    inRoom({
      room: "runOn",
      hero,
      column: from,
      floor: 13,
      press: chase(how),
      steps: 800,
    })

/** One hall in several parts of the castle, won, to lay the pictures side by side. */
const same =
  (room: RoomName, part: number, column: number, floor: number) => () =>
    inRoom({
      room,
      part,
      column,
      floor,
      stage(run) {
        alone(run)
        run.rooms[run.at].color = 1
      },
      steps: 60,
    })

/** One that is new to the family begins in the entrance of a part further in. */
const entrance = (part: number, hero: HeroName) => (): Scene => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const stats = statsOf(ringer, {})
  const run = startRun({
    random: 5,
    ringer,
    stats,
    color: 0,
    part,
    isNew: true,
  })
  return {
    game: gameOf(run),
    step: (buttons, at) =>
      stepRun(run, { ...buttons, attack: at >= 60 && at < 63 }),
    skips: 90,
    steps: 120,
  }
}

export const hallFilms: Readonly<Record<string, () => Scene>> = {
  "trap-snore": () =>
    inRoom({
      room: "snoringRoof",
      hero: "foxglove",
      column: 11,
      floor: 8,
      stage(run) {
        run.hero.facing = -1
      },
      // It tickles him, and flies off with the sneeze.
      press: (at) => ({
        attack: at >= 20 && at < 23,
        right: (at > 45 && at < 53) || at > 62,
        jump: at > 62 && at < 190,
      }),
      steps: 230,
    }),
  "trap-upright": () =>
    inRoom({
      room: "doubleBed",
      hero: "bellguard",
      column: 21,
      floor: 18,
      press: (at) => ({
        attack: at >= 20 && at < 23,
        left: at > 40 && at < 45,
      }),
      steps: 230,
    }),
  "hall-counting": hall("countingRoom", 2, 10, strikeAt(20)),
  "hall-writing": hall("writingMachine", 3, 16, (at) => ({
    right: at < 150,
    jump: at % 40 < 12,
  })),
  // It stops before the door down there.
  "hall-torn": hall("tornDays", 13, 7, (at) => ({
    right: at > 40 && at < 150,
  })),
  "hall-ironing": hall("ironingDay", 14, 16, strikeAt(20)),
  "hall-dolls": hall("dollsHouse", 10, 33, strikeAt(20)),
  "hall-chimneys": hall("chimneyRow", 12, 12, strikeAt(20)),
  "hall-vane": hall("vaneRoof", 13, 14, strikeAt(20)),
  "chase-low": chased("doorward", {}),
  "chase-high": chased("foxglove", { isBold: true }),
  "chase-back": chased("magpie", { way: -1 }, 93),
  "chase-late": chased("bellguard", { waits: 130 }, 8),
  "same-dance-quiet": same("danceFloor", 1, 24, 24),
  "same-dance-attic": same("danceFloor", 2, 24, 24),
  "same-well-attic": same("spikeWell", 2, 5, 16),
  "same-well-roofs": same("spikeWell", 3, 5, 16),
  "entrance-quiet": entrance(1, "foxglove"),
  "entrance-attic": entrance(2, "beekeeper"),
  "entrance-roofs": entrance(3, "miller"),
  "entrance-written": entrance(4, "warhorse"),
}
