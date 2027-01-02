import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* A Skylurk in its attic: how it comes along, opens, lifts, snaps, and is beaten. */

const attic = (press: Press, steps: number, away = 5) =>
  inRoom({
    room: "atticBeams",
    part: 3,
    hero: "bellguard",
    column: 70,
    floor: 16,
    stage(run) {
      alone(run)
      run.rooms[run.at].traps = []
      run.heir = { ...run.heir, quirk: "storyteller" }
      put(run, "skylurk", { away, health: 60, up: 5 })
      run.hero.safeSteps = 9999
    },
    press,
    steps,
  })

export const skylurkFilms: Readonly<Record<string, () => Scene>> = {
  /** It comes along the ceiling, hand over hand, after a hero who walks away from it. */
  "skylurk-comes": () => attic((at) => ({ left: at % 40 < 16 }), 240, 3),
  /** Five at once, to count them, and to measure how long they take to draw. */
  "skylurk-five": () =>
    inRoom({
      room: "atticBeams",
      part: 3,
      column: 70,
      floor: 16,
      stage(run) {
        alone(run)
        for (const away of [-7, -3, 0, 4, 8]) {
          put(run, "skylurk", { away, health: 60, up: 5 })
        }
        run.hero.safeSteps = 9999
      },
      steps: 300,
    }),
  /** The hero stands still, and is lifted and bitten. */
  "skylurk-lifts": () => attic(() => ({}), 360),
  /** The hero walks out of its light, and then goes after it. */
  "skylurk-misses": () =>
    attic((_, { hero, rooms, at }) => {
      const [lurk] = rooms[at].foes
      if (lurk?.kind !== "skylurk") return {}
      const { mood, moodSteps, x } = lurk
      if (mood === "windup") return { left: moodSteps > 50 && hero.x > x - 250 }
      if (mood !== "rest") return {}
      const isNear = x - hero.x < 130
      return {
        right: !isNear,
        jump: isNear && moodSteps % 50 < 26,
        attack: moodSteps % 22 < 3,
      }
    }, 420),
  /** The hero lets itself be lifted, and pokes it in the eye. */
  "skylurk-poked": () =>
    attic((_, { hero, rooms, at }) => {
      const [lurk] = rooms[at].foes
      const isUp = lurk?.mood === "windup" && hero.y - lurk.y < 150
      return { up: isUp, attack: isUp && lurk.moodSteps % 20 < 3 }
    }, 420),
}
