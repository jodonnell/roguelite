import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import { type FoeKind, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

/*
 * Some foes go through with their first attack, whatever hits them: so they get to what
 * they are there for before they fall. After that a blow stops them, as it stops others.
 */

const eager = Object.entries(foes).filter(
  ([, kind]) => (kind as FoeKind).isEager,
) as [FoeName, FoeKind][]

const foeOf = (run: Run) => run.rooms[run.at].foes[0]
const roomWith = ({ mark }: FoeKind) => {
  const run = runIn(`
############################
#..........................#
#..........................#
#..........................#
#..........................#
#......@......${mark}............#
############################
`)
  run.hero.safeSteps = 1e5
  foeOf(run).health = 1e5
  foeOf(run).y = run.hero.y
  return run
}
const hit = (run: Run) => {
  const foe = foeOf(run)
  const { health } = foe
  // A blow that nothing guards against.
  hurtFoe(run, foe, 5, foe.x < run.hero.x ? -1 : 1, { isMighty: true })
  return health - foe.health
}

describe.each(eager)("the %s", (_, kind) => {
  it("goes through with its first attack though it is hit, and with no other", () => {
    const run = roomWith(kind)
    const foe = foeOf(run)
    playUntil(run, () => foe.mood === "windup", {}, 400)
    play(run, {}, 4)
    expect(hit(run)).toBeGreaterThan(0)
    expect(foe.mood).toBe("windup")
    playUntil(run, () => foe.mood === "strike", {}, 2 * STEPS_PER_SECOND)
    setMood(foe, "windup")
    play(run, {}, 4)
    hit(run)
    expect(foe.mood).toBe("idle")
  })
})

describe.each([...eager.map(([name]) => name), "candleback" as const])(
  "the %s",
  (name) => {
    it("answers the first blow at once, also one from behind", () => {
      const run = roomWith(foes[name])
      const foe = foeOf(run)
      foe.facing = 1
      run.hero.x = foe.x - 2 * CELL
      hit(run)
      playUntil(run, () => foe.mood === "windup", {}, STEPS_PER_SECOND / 2)
      expect(foe.facing).toBe(-1)
    })
  },
)
