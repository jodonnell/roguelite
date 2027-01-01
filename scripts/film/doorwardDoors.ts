import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { alone, inRoom, type Press, put } from "./stage"

/* The doorward at each of his doors. */

/** The doorward at each of his doors, among foes that take a lot. */
const atDoor = (
  find: FindName | null,
  aways: readonly number[],
  press: Press,
  steps = 230,
) =>
  inRoom({
    hero: "doorward",
    stage(run) {
      alone(run)
      if (find) giveFind(run, find)
      aways.forEach((away, i) => {
        const kind = i % 2 ? "puddlewick" : "candleback"
        put(run, kind, { away, health: 400 }).stunSteps = 9999
      })
      run.hero.safeSteps = 9999
    },
    press,
    steps,
  })

const isIn = (at: number, from: number, long = 3) =>
  at >= from && at < from + long

export const doorwardFilms = {
  "doorward-plain": () =>
    atDoor(null, [2, -2, 9], (at) => ({
      spell: isIn(at, 8) || isIn(at, 120),
      right: isIn(at, 14, 34),
      attack: isIn(at, 54),
    })),
  "doorward-come": () =>
    atDoor(
      null,
      [-4, 3],
      (at) => ({
        spell: isIn(at, 8),
        left: isIn(at, 14, 50),
        attack: isIn(at, 70, 60),
        right: isIn(at, 150, 40),
      }),
      210,
    ),
  "doorward-hatch-heavy": () =>
    inRoom({
      room: "bellChamber",
      hero: "doorward",
      column: 14,
      floor: 15,
      stage(run) {
        giveFind(run, "cellarHatch")
        run.hero.safeSteps = 9999
      },
      press: (at) => ({ spell: isIn(at, 8), attack: isIn(at, 150) }),
      skips: 0,
      steps: 260,
    }),
  "doorward-shove": () =>
    atDoor(null, [9], (at) => ({
      spell: isIn(at, 8),
      left: isIn(at, 14, 26),
      right: isIn(at, 44, 44),
      dash: isIn(at, 60),
      attack: isIn(at, 104),
    })),
  "doorward-hatch": () =>
    atDoor("cellarHatch", [1.6, -1.2, 9], (at) => ({
      spell: isIn(at, 8) || isIn(at, 100),
      right: isIn(at, 14, 34),
      attack: isIn(at, 48) || isIn(at, 118),
    })),
  "doorward-hatch-ride": () =>
    atDoor("cellarHatch", [1.6, 9], (at) => ({
      spell: isIn(at, 8),
      attack: isIn(at, 20),
    })),
  "doorward-revolving": () =>
    atDoor("revolvingDoor", [5, -5, 7, 13], (at) => ({
      spell: isIn(at, 8) || isIn(at, 180),
      right: isIn(at, 14, 40),
      attack: isIn(at, 50, 120),
    })),
  "doorward-spare-room": () =>
    atDoor("spareRoom", [2, -2, 9], (at) => ({
      spell: isIn(at, 8) || isIn(at, 160),
      right: isIn(at, 14, 34),
      attack: isIn(at, 54),
    })),
  "doorward-lean": () =>
    atDoor(
      null,
      [],
      (at) => ({ spell: isIn(at, 8), right: isIn(at, 14, 6) }),
      70,
    ),
  "doorward-break-out": () =>
    atDoor(
      "spareRoom",
      [2, -2],
      (at) => ({
        spell: isIn(at, 8),
        right: isIn(at, 14, 34),
        attack: isIn(at, 54),
      }),
      440,
    ),
}
