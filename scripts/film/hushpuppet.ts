import { CELL } from "@/src/sim/grid"
import { alone, inRoom, put, type Scene } from "./stage"

/** A Hushpuppet, from how it comes along to how it gets up, with a hero who walks past it. */
export const hushpuppetFilms: Readonly<Record<string, () => Scene>> = {
  "hushpuppet-falls": () =>
    inRoom({
      room: "longShelves",
      column: 60,
      floor: 15,
      stage(run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        put(run, "hushpuppet", { away: 9, health: 99 }).facing = -1
        run.hero.safeSteps = 9999
      },
      press: (_, run) => {
        const [glove] = run.rooms[run.at].foes
        const isPast = run.hero.x > glove.x + 3 * CELL
        return {
          right: glove.mood === "windup" && glove.moodSteps > 30 && !isPast,
        }
      },
      steps: 330,
    }),
  /** As it is when nobody makes a noise. */
  "hushpuppet-waits": () =>
    inRoom({
      room: "longShelves",
      column: 60,
      floor: 15,
      stage(run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        put(run, "hushpuppet", { away: 5, health: 99 }).stunSteps = 9999
      },
      steps: 620,
    }),
}
