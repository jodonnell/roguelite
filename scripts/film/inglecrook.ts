import type { RoomName } from "@/src/sim/rooms"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * An Inglecrook at work in its own kitchen: `npm run film inglecrook`.
 */

const KITCHEN = { room: "sunkenKitchen" as RoomName, floor: 34, column: 33 }

const fight = (
  away: readonly number[],
  press: Press,
  { steps = 300, skips = 30, isAsleep = false } = {},
): Scene =>
  inRoom({
    ...KITCHEN,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.hero.safeSteps = 9999
      for (const one of away)
        Object.assign(put(run, "inglecrook", { away: one, health: 99 }), {
          isAsleep,
          stunSteps: 0,
        })
    },
    press,
    steps,
    skips,
  })

const nearestTo = ({ hero, rooms, at }: Run) =>
  Math.min(...rooms[at].foes.map(({ x }) => Math.abs(x - hero.x)))

export const inglecrookFilms: Readonly<Record<string, () => Scene>> = {
  /** The hero sees it coming, and runs from its breath. */
  "inglecrook-draws": () =>
    fight([7], (_, run) => ({
      left:
        run.rooms[run.at].foes.some(({ mood }) => mood === "strike") &&
        nearestTo(run) < 5.5 * CELL,
    })),
  /** It lets itself be drawn, and strikes just before it is there. */
  "inglecrook-slammed": () =>
    fight(
      [7],
      (_, run) => ({
        attack: nearestTo(run) < 3.4 * CELL && run.step % 6 < 3,
      }),
      { steps: 290 },
    ),
  /** Somebody throws what it chokes on. */
  "inglecrook-choked": () =>
    fight([6], (_, run) => {
      const [foe] = run.rooms[run.at].foes
      if (foe.mood === "strike" && foe.moodSteps === 30)
        launch(run, {
          look: "blot",
          size: 30,
          damage: 5,
          gravity: 0.1,
          x: foe.x + foe.facing * 5 * CELL,
          y: foe.y - 1.3 * CELL,
          vx: -foe.facing,
          vy: 0,
        })
      return {}
    }),
  /** It comes nearer, from as far as it notices anybody. */
  "inglecrook-walks": () => fight([8.5], () => ({}), { steps: 150, skips: 0 }),
  "inglecrook-crowd": () =>
    fight([-5, -3, 4, 7, 10], () => ({}), { steps: 200 }),
  "inglecrook-dozes": () =>
    fight([5], () => ({}), { steps: 60, isAsleep: true }),
}
