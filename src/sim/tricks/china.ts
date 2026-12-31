import type { Direction } from "@/src/sim/body"
import { mightOf } from "@/src/sim/finds/harm"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { show } from "./around"

const SHARD_SIZE = 28
const SHARD_SPEED = 16
const SHARD_GRAVITY = 0.25
const SHARD_STEPS = 55
/** What a shard takes, as a part of a plain blow. */
const SHARD_PART = 0.55
/** How fast the lowest one flies up, and each one over it. */
const RISES = 0.5
const RISES_MORE = 2.4

/** Lets shards of what was struck here fly on, the way of the blow. */
export const smash = (
  run: Run,
  count: number,
  { x, y }: Readonly<{ x: number; y: number }>,
) => {
  if (count === 0) return
  const { stats, hero } = run
  show(run, "goodChina", "smash", { x, y })
  const back: Direction = hero.facing > 0 ? -1 : 1
  const ways = stats.shardsGoOn ? [hero.facing, back] : [hero.facing]
  for (const way of ways) {
    for (let i = 0; i < count; i += 1) {
      launch(run, {
        look: "shard",
        isFriendly: true,
        isLight: true,
        size: SHARD_SIZE,
        damage: mightOf(run) * SHARD_PART,
        gravity: SHARD_GRAVITY,
        x,
        y,
        vx: way * (SHARD_SPEED - i),
        vy: -RISES - i * RISES_MORE,
        lasts: SHARD_STEPS,
        goesOn: stats.shardsGoOn,
      })
    }
  }
}
