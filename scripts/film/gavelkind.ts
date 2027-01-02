import { CELL } from "@/src/sim/grid"
import { WINDUP } from "@/src/sim/foes/gavelkind"
import { alone, inRoom, put, type Scene } from "./stage"

/** A Gavelkind, and a hero who steps aside once its verdict stands, and then hits it. */
const fight = (isHitting: boolean) => (): Scene =>
  inRoom({
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      put(run, "gavelkind", { away: 4, health: 99, up: 5 }).facing = -1
      run.hero.safeSteps = 9999
    },
    press(at, run) {
      const [foe] = run.rooms[run.at].foes
      const aside = run.hero.x - foe.x
      if (foe.mood === "windup" && foe.moodSteps > WINDUP.aimed)
        return { left: aside > -3.4 * CELL }
      const isHit = isHitting && foe.mood === "rest"
      if (isHit && aside < -2.9 * CELL) return { right: true }
      return { attack: isHit && at % 20 < 3 }
    },
    skips: 70,
    steps: 200,
  })

export const gavelkindFilms: Readonly<Record<string, () => Scene>> = {
  "gavelkind-falls": fight(false),
  "gavelkind-hit": fight(true),
  /** Three of them in a room of their own. */
  "gavelkind-three": () =>
    inRoom({
      room: "redPen",
      part: 4,
      column: 42,
      floor: 34,
      stage(run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        for (const away of [-5, 1, 6]) {
          put(run, "gavelkind", { away, health: 99, up: 5 }).facing = -1
        }
        run.hero.safeSteps = 9999
      },
      skips: 60,
      steps: 200,
    }),
  /** What it does while there is nobody to judge, and how it turns to who walks by. */
  "gavelkind-waits": () =>
    inRoom({
      stage(run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        put(run, "gavelkind", { away: 3, health: 99, up: 4 }).facing = -1
        run.hero.safeSteps = 9999
      },
      before: (run) => {
        run.rooms[run.at].foes[0].stunSteps = 0
      },
      after: (_, run) => {
        // It never gets to winding up.
        run.rooms[run.at].foes[0].moodSteps = 0
      },
      press: (at) => ({ right: at > 740 && at < 800 }),
      steps: 860,
    }),
}
