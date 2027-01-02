import { alone, inRoom, put, type Scene } from "./stage"

/** A swarm in its own hall: they run up, lean back and duck together, and leap in turn. */
export const alphabiteFilms: Readonly<Record<string, () => Scene>> = {
  "alphabite-swarm": () =>
    inRoom({
      part: 4,
      stage(run) {
        alone(run)
        for (const away of [7, 8.3, 9.7, 11])
          put(run, "alphabite", { away, health: 4 }).facing = -1
        run.heir = { ...run.heir, quirk: "storyteller" }
        run.hero.safeSteps = 9999
      },
      steps: 330,
      skips: 90,
    }),
}
