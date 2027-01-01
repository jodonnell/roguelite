import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { Boo } from "@/src/sim/fun/boo"
import type { Cracks } from "@/src/sim/fun/cracks"
import { createFun } from "@/src/sim/fun"
import type { FunName } from "@/src/sim/fun/fun"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "../play"

const HALL = Array.from({ length: 18 }, (_, row) =>
  row >= 14
    ? "#".repeat(32)
    : row === 13
      ? `#${".".repeat(9)}@${".".repeat(20)}#`
      : `#${".".repeat(30)}#`,
).join("\n")

/** Somebody in an empty hall who tries out an idea, and foes at so far from there. */
export const trying = (
  name: FunName,
  hero: HeroName,
  foes: readonly (readonly [kind: FoeName, away: number])[] = [],
): Run => {
  const run = runIn(HALL, {
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
  run.fun = createFun(name)
  run.rooms[run.at].foes = foes.map(([kind, away], i) =>
    createFoe(kind, 50 + i, run.hero.x + away, run.hero.y),
  )
  return run
}

export const press = (run: Run, input: Partial<Input> = {}, steps = 1) => {
  for (let i = 0; i < steps; i += 1) {
    do stepRun(run, { ...NO_INPUT, ...input })
    while (run.freeze > 0)
  }
}

export const foesIn = (run: Run): Foe[] => run.rooms[run.at].foes

export const cracksOf = ({ fun }: Run): Cracks => {
  if (fun?.name !== "crack") throw new Error("Nothing cracks here")
  return fun
}
export const booOf = ({ fun }: Run): Boo => {
  if (fun?.name !== "boo") throw new Error("Nobody shouts here")
  return fun
}
