import { CELL } from "@/src/sim/grid"
import { inRoom, put, type Scene } from "./stage"

/** A Pewter, from its plodding to how it gets up again, with a hero who steps back. */
export const pewterFilms: Readonly<Record<string, () => Scene>> = {
  "pewter-falls": () =>
    inRoom({
      room: "giantTable",
      column: 22,
      floor: 19,
      stage(run) {
        const room = run.rooms[run.at]
        room.foes = []
        run.heir = { ...run.heir, quirk: "storyteller" }
        put(run, "pewter", { away: 5, health: 99 }).facing = -1
        run.hero.safeSteps = 9999
      },
      press: (_, run) => {
        const [pew] = run.rooms[run.at].foes
        const isNear = pew.x - run.hero.x < 8.4 * CELL
        return { left: pew.mood === "windup" && pew.moodSteps > 34 && isNear }
      },
      steps: 290,
      skips: 20,
    }),
}
