import { describe, expect, it } from "vitest"
import type { Scene } from "@/src/sim/happenings/happening"
import type { Run } from "@/src/sim/state"
import { play } from "../play"
import {
  actorOf,
  cameOf,
  hasGift,
  strikeAt,
  untilOver,
  untilPart,
  walkTo,
  witness,
} from "./stage"

/** Goes where she goes. */
const follow = (run: Run, scene: Scene) => {
  while (scene.part === "dance") {
    const away = actorOf(scene, "dancer").x - run.hero.x
    const keys = away > 60 ? { right: true } : away < -60 ? { left: true } : {}
    play(run, keys, 1)
  }
}

describe("the dancer with one turn left", () => {
  it("gives her key to whoever dances it with her", () => {
    const { run, scene } = witness("oneTurn")
    walkTo(run, actorOf(scene, "dancer").x)
    untilPart(run, "dance")
    follow(run, scene)
    untilOver(run)
    expect(cameOf(run, "oneTurn")).toBe("danced")
    expect(hasGift(run, "waltz")).toBe(true)
  })

  it("dances alone if the hero walks off, and gives nothing", () => {
    const { run, scene } = witness("oneTurn")
    walkTo(run, actorOf(scene, "dancer").x)
    untilPart(run, "dance")
    play(run, { left: true }, 200)
    untilOver(run)
    expect(cameOf(run, "oneTurn")).toBe("watched")
    expect(run.happenings.gifts).toEqual([])
  })

  it("loses the key to a blow, which is then worth less", () => {
    const { run, scene } = witness("oneTurn")
    const { dashRest } = run.stats
    strikeAt(run, actorOf(scene, "musicBox").x)
    untilOver(run)
    expect(hasGift(run, "key")).toBe(true)
    const robbed = run.stats.dashRest
    expect(robbed).toBeLessThan(dashRest)
    const other = witness("oneTurn")
    walkTo(other.run, actorOf(other.scene, "dancer").x)
    untilPart(other.run, "dance")
    follow(other.run, other.scene)
    untilOver(other.run)
    expect(other.run.stats.dashRest).toBeLessThan(robbed)
  })

  it("stays there for as long as the hero does", () => {
    const { run, scene } = witness("oneTurn")
    strikeAt(run, actorOf(scene, "musicBox").x)
    untilOver(run)
    play(run, {}, 300)
    expect(actorOf(scene, "dancer").does).toBe("stopped")
  })
})
