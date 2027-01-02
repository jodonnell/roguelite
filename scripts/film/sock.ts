import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* The Sockdolager in a large hall: all of one gale, and how it is let out of it. */

const fight = (press?: Press) => () =>
  inRoom({
    stage(run) {
      alone(run)
      const sock = put(run, "sockdolager", { away: 6.5, up: 1, health: 32 })
      Object.assign(sock, { stunSteps: 0, moodSteps: 60, facing: -1 })
    },
    press,
    steps: 350,
  })

export const sockFilms: Readonly<Record<string, () => Scene>> = {
  "sock-blows": fight(),
  /** Three of them, to see how long a frame takes. */
  "sock-three": () =>
    inRoom({
      stage(run) {
        alone(run)
        for (const [away, up] of [
          [6, 1],
          [-6, 1],
          [1, 5],
        ]) {
          const sock = put(run, "sockdolager", { away, up, health: 32 })
          Object.assign(sock, { stunSteps: 0, moodSteps: 60 })
        }
      },
      steps: 200,
    }),
  /** It is poked while it is full, and off it goes. */
  "sock-bursts": fight((at) => ({
    right: at > 56 && at < 86,
    attack: at > 84 && at < 112 && at % 14 < 2,
  })),
}
