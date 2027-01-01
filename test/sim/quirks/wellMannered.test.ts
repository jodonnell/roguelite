import { describe, expect, it } from "vitest"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

const isBowing = ({ odd }: ReturnType<typeof runWith>) =>
  (odd.bow?.steps ?? 0) > 0

describe("a ringer with good manners", () => {
  const fell = () => {
    const run = runWith("wellMannered")
    const foe = calmFoe(run)
    hurtFoe(run, foe, foe.health, 1)
    return run
  }

  it("bows to a foe that has fallen, and does nothing else meanwhile", () => {
    const run = runWith("wellMannered")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 90
    foe.health = 1
    play(run, { attack: true }, 1)
    const events = playUntil(run, isBowing)
    expect(events.at(-1)?.type).toBe("bow")
    playUntil(run, ({ hero }) => hero.vx === 0)
    const { x, y } = run.hero
    while (isBowing(run)) play(run, { right: true, jump: true }, 1)
    expect(run.hero).toMatchObject({ x, y })
    playUntil(run, ({ hero }) => hero.x > x, { right: true }, 10)
  })

  it("isn't hurt while it bows", () => {
    const run = runWith("wellMannered")
    run.events.push({ type: "bow", x: 0, y: 0 })
    const foe = calmFoe(run)
    foe.x = run.hero.x + 90
    foe.health = 1
    play(run, { attack: true }, 1)
    playUntil(run, isBowing)
    while (isBowing(run)) {
      expect(hurtHero(run, 10, 0)).toBe(false)
      play(run, {}, 1)
    }
  })

  it("waits with it until it has landed", () => {
    const run = fell()
    expect(isBowing(run)).toBe(false)
    const second = runWith("wellMannered")
    const foe = calmFoe(second)
    Object.assign(foe, { x: second.hero.x + 90, health: 1 })
    play(second, { jump: true }, 2)
    play(second, { jump: true, attack: true }, 1)
    playUntil(second, () => second.rooms[second.at].foes.length === 0)
    while (!isBowing(second)) play(second, {}, 1)
    expect(second.hero.isGrounded).toBe(true)
  })

  it("can choose a card while it still bows", () => {
    const run = runWith("wellMannered")
    run.odd.busySteps = 20
    run.finds.offer = {
      cards: ["cometOnALeash", "lateClock"],
      chosen: 0,
      picks: 1,
      health: 5,
      refusals: 0,
      isShop: false,
      bundle: null,
      steps: 0,
    }
    play(run, {}, 60)
    play(run, { jump: true }, 1)
    expect(run.finds.has).toEqual(["cometOnALeash"])
  })
})
