import { describe, expect, it } from "vitest"
import type { Lore, Scene } from "@/src/sim/happenings/happening"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  actorOf,
  cameOf,
  hasGift,
  untilOver,
  untilPart,
  walkTo,
  witness,
} from "./stage"

const WON: Partial<Lore> = {
  came: { theGlove: { what: "won", who: "Wren" } },
}

const face = (run: Run, x: number) => {
  const way = x > run.hero.x ? "right" : "left"
  play(run, { [way]: true }, 3)
}

const accept = (run: Run, scene: Scene) => {
  walkTo(run, actorOf(scene, "mark").x)
  untilPart(run, "cloth")
}

/** Strikes at each of them as it gets near. */
const duel = (run: Run, scene: Scene) => {
  untilPart(run, "charge")
  while (scene.part === "charge") {
    const next = scene.actors.find(({ does }) => does === "charges")
    const isClose = next && Math.abs(next.x - run.hero.x) < 170
    if (!isClose) {
      play(run, {}, 1)
      continue
    }
    face(run, next.x)
    play(run, { attack: true }, 2)
    playUntil(run, () => next.does !== "charges" || scene.part !== "charge")
  }
}

describe("the duel with a glove", () => {
  it("is only on once the hero stands at its mark", () => {
    const { run, scene } = witness("theGlove")
    untilOver(run)
    expect(cameOf(run, "theGlove")).toBe("declined")
    expect(scene.actors.some(({ look }) => look === "cloth")).toBe(false)
  })

  it("is won by a blow after the cloth has landed", () => {
    const { run, scene } = witness("theGlove", { gold: 50 })
    accept(run, scene)
    duel(run, scene)
    untilOver(run)
    expect(cameOf(run, "theGlove")).toBe("won")
    expect(hasGift(run, "honour")).toBe(true)
    expect(run.gold).toBe(50)
  })

  it("is lost by a blow before that, which costs a little gold", () => {
    const { run, scene } = witness("theGlove", { gold: 50 })
    accept(run, scene)
    play(run, { attack: true }, 2)
    untilOver(run)
    expect(cameOf(run, "theGlove")).toBe("lost")
    expect(run.gold).toBeLessThan(50)
  })

  it("costs no health and never more gold than there is", () => {
    const { run, scene } = witness("theGlove", { gold: 3 })
    const { health } = run.hero
    accept(run, scene)
    untilOver(run)
    expect(cameOf(run, "theGlove")).toBe("lost")
    expect(run.hero.health).toBe(health)
    expect(run.gold).toBe(0)
  })

  it("comes again with a second glove, and pays for both", () => {
    const { run, scene } = witness("theGlove", { lore: WON })
    accept(run, scene)
    duel(run, scene)
    expect(actorOf(scene, "rightGlove").does).toBe("struck")
    const events = untilOver(run)
    expect(hasGift(run, "honour")).toBe(true)
    expect(
      events.some((event) => event.type === "happening" && event.gold > 0),
    ).toBe(true)
  })
})
