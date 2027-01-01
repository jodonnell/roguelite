import { alone, inRoom, put, type Scene } from "./stage"

/* What befalls the hero, and what it finds. */

export const harmFilms: Readonly<Record<string, () => Scene>> = {
  hurt: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "biter", { away: 1, health: 90 })
        put(run, "candleback", { away: 12, health: 90 })
      },
      steps: 70,
    }),
  "hero-falls": () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "biter", { away: 1, health: 90 })
        run.hero.health = 1
      },
      steps: 112,
    }),
  find: () =>
    inRoom({
      stage(run) {
        alone(run)
        const { x, y } = run.hero
        run.finds.bundles.push({ room: run.at, x, y, age: 40 })
      },
      press: (at) => ({ up: at > 4 && at < 8, attack: at > 60 && at < 63 }),
      steps: 150,
    }),
}
