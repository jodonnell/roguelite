import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { alone, inRoom, OF_BOSS, put, type Scene } from "./stage"

/* The war horse, and the finds that only it is offered. */

/** The war horse with one of the finds that only it is offered. */
const horseWith = (find: FindName, jumpAt = Infinity) =>
  inRoom({
    room: "bellChamber",
    ...OF_BOSS,
    hero: "warhorse",
    column: 3,
    steps: 190,
    stage(run) {
      alone(run)
      giveFind(run, find)
      put(run, "sloshpot", { away: 9, health: 60 })
      put(run, "candleback", { away: 12, health: 70 })
      put(run, "sloshpot", { away: 15, health: 60 })
      for (const foe of run.rooms[run.at].foes) foe.stunSteps = 999
    },
    press: (at) => ({
      right: at > 8,
      spell: at === 8,
      jump: at >= jumpAt && at < jumpAt + 90,
    }),
  })

export const horseFilms: Readonly<Record<string, () => Scene>> = {
  "horse-waits": () =>
    inRoom({
      room: "bellChamber",
      ...OF_BOSS,
      hero: "warhorse",
      column: 10,
      stage(run) {
        alone(run)
        // One that naps would sleep.
        run.ringer = { ...run.ringer, quirk: "storyteller" }
      },
      skips: 430,
      steps: 180,
    }),
  "horse-stamp": () =>
    inRoom({
      room: "bellChamber",
      ...OF_BOSS,
      hero: "warhorse",
      column: 3,
      steps: 130,
      stage(run) {
        alone(run)
        for (const away of [11.5, 14.6]) {
          put(run, "sloshpot", { away, health: 90 })
        }
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 999
      },
      press: (at) => ({
        right: at < 84,
        spell: at === 56 || at === 84,
      }),
    }),
  "horse-carousel": () => horseWith("carouselTicket"),
  "horse-fork": () => horseWith("toastingFork"),
  "horse-air": () => horseWith("weathervaneShoe", 34),
}
