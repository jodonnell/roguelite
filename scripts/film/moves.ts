import { giveFind } from "@/src/sim/finds/bag"
import { CELL } from "@/src/sim/grid"
import { alone, inRoom, put, type Scene } from "./stage"

/* The finds that change how one moves. */

/** What the finds do that change how one moves, each in one go. */
export const moveFilms: Record<string, () => Scene> = {
  "move-carpet": () =>
    inRoom({
      hero: "magpie",
      stage(run) {
        alone(run)
        giveFind(run, "flightyCarpet")
        put(run, "sloshpot", { away: 7, health: 60 }).stunSteps = 400
        put(run, "candleback", { away: 9.5, health: 60 }).stunSteps = 400
      },
      press: (at) => ({
        right: at < 34,
        jump: (at > 6 && at < 24) || (at > 80 && at < 94),
        dash: at === 26,
        left: at > 80 && at < 130,
      }),
      steps: 175,
    }),
  "move-mat": () =>
    inRoom({
      hero: "bellguard",
      stage(run) {
        alone(run)
        giveFind(run, "welcomeMat")
        giveFind(run, "sockThunder")
        for (const away of [3.4, 8, 12.6])
          put(run, "sloshpot", { away, health: 60 }).stunSteps = 400
      },
      press(at, run) {
        const next = run.rooms[run.at].foes.find(({ x }) => x > run.hero.x + 60)
        const [foe] = run.rooms[run.at].foes
        const to = run.hero.vy > 0 || !next ? (next ?? foe) : next
        return { right: !!to && to.x > run.hero.x + 8, jump: at > 6 }
      },
      steps: 170,
    }),
  "move-mirror": () =>
    inRoom({
      hero: "bellguard",
      stage(run) {
        alone(run)
        giveFind(run, "answeringMirror")
        put(run, "biter", { away: 5, health: 90 }).stunSteps = 10
      },
      press(_, run) {
        const [foe] = run.rooms[run.at].foes
        const isNear = foe && Math.abs(foe.x - run.hero.x) < 3 * CELL
        const isDue = isNear && foe.mood === "strike"
        const way = foe && foe.x < run.hero.x ? "left" : "right"
        return isDue ? { dash: run.step % 2 === 0, [way]: true } : {}
      },
      steps: 200,
    }),
  "move-nail": () =>
    inRoom({
      hero: "bellguard",
      stage(run) {
        alone(run)
        giveFind(run, "skyNail")
        giveFind(run, "moonInABucket")
        put(run, "sloshpot", { away: 1.7, health: 120 }).stunSteps = 400
        put(run, "candleback", { away: 2.8, health: 120 }).stunSteps = 400
      },
      press: (at) => ({
        attack: at % 24 < 2 && at > 5,
        jump: at > 32 && at < 44,
      }),
      steps: 200,
    }),
}
