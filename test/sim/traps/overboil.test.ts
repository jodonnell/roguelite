import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.overboil)
  return { run, box: trap.box, x: middleOf(trap.box) }
}
type Run = ReturnType<typeof start>["run"]
const isRising = (run: Run) => trapIn(run).at > 60

describe("the overboil", () => {
  it("burns who stays at the bottom, and throws it up", () => {
    const { run, x } = start()
    putHero(run, x)
    playUntil(run, isHurt)
    playUntil(run, ({ hero }) => hero.vy < 0)
  })

  it.each([5, 11])(
    "burns whom it catches once, and spits them out, from %i cells deep",
    (rows) => {
      const plan = { ...PLANS.overboil, row: FLOOR - rows, rows }
      const { run, trap } = hallWith(plan)
      putHero(run, middleOf(trap.box))
      playUntil(run, isHurt)
      const { health } = run.hero
      playUntil(run, ({ hero }) => hero.y < trap.box.top, {}, 120)
      expect(run.hero.health).toBe(health)
    },
  )

  it("never gets higher than its brim, and sinks again", () => {
    const { run, box } = start()
    let most = 0
    play(run, {}, 700, () => {
      most = Math.max(most, trapIn(run).at)
      return false
    })
    expect(most).toBe(box.bottom - box.top)
    playUntil(run, () => trapIn(run).at === 0)
  })

  it("burns the same foe again and again", () => {
    const { run, x } = start()
    const foe = putFoe(run, x)
    foe.health = 999
    const events = playUntil(run, () => trapIn(run).mood === "rest")
    const hits = events.filter(({ type }) => type === "foeHit")
    expect(hits.length).toBeGreaterThan(1)
  })

  it("sinks at once when its tap is hit, and stays down for longer", () => {
    const { run, box } = start()
    playUntil(run, isRising)
    const full = trapIn(run).at
    // Beside the tap, which is over the brim.
    putHero(run, box.right + 5 * 60 - 90, box.top + 20)
    run.hero.facing = 1
    playUntil(run, () => trapIn(run).way < 0, { attack: true }, 10)
    playUntil(run, () => trapIn(run).at === 0, {}, full / 5)
    expect(
      play(run, {}, 300).some(
        (event) => event.type === "trap" && event.act === "windup",
      ),
    ).toBe(false)
  })
})
