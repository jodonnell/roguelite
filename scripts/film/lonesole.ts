import { CELL } from "@/src/sim/grid"
import { inRoom, put, type Scene, type Take } from "./stage"

/** A boot and a hero in the attic, who only lives to see it. */
const beside = (away: number, take: Take): Scene =>
  inRoom({
    room: "danceFloor",
    column: 32,
    floor: 24,
    stage(run) {
      run.rooms[run.at].foes = []
      run.heir = { ...run.heir, quirk: "storyteller" }
      put(run, "lonesole", { away, health: 99 }).facing = -1
      run.hero.safeSteps = 9999
    },
    ...take,
  })

export const lonesoleFilms: Readonly<Record<string, () => Scene>> = {
  /** From its start to its next one, with a hero who runs under it. */
  "lonesole-strides": () =>
    beside(6, {
      press: (_, run) => {
        const [boot] = run.rooms[run.at].foes
        const isUnder = boot.mood === "strike" && boot.moodSteps > 4
        return { right: isUnder && run.hero.x < boot.x + 3 * CELL }
      },
      steps: 265,
      skips: 50,
    }),
  /** It waits for the other one, and goes to look for it. */
  "lonesole-waits": () =>
    beside(11.6, {
      stage(run) {
        run.rooms[run.at].foes = []
        run.heir = { ...run.heir, quirk: "storyteller" }
        put(run, "lonesole", { away: 11.6, health: 99 }).facing = -1
      },
      steps: 420,
    }),
}
