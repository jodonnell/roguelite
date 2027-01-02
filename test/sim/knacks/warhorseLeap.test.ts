import { describe, expect, it } from "vitest"
import { setMood } from "@/src/sim/foes/foe"
import { heftOf, panX, panY } from "@/src/sim/foes/hundredwightHeft"
import { WAKE_STEPS } from "@/src/sim/foes/tallboyar"
import { GRABS_SPEED } from "@/src/sim/foes/tallboyarAttacks"
import { ledgesOn, tallOf } from "@/src/sim/foes/tallboyarBody"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { WarhorseKnack } from "@/src/sim/heroes/knacks/warhorse"
import { atBoss, play, playUntil } from "@/test/sim/play"
import { inFight, pairOf, placeHero } from "../foes/duetStage"
import {
  atHim,
  begin,
  freeSide,
  him,
  scalesOf,
  told,
  wait,
} from "../foes/weighing"

/** What a plunge answers, the horse answers by leaping over it. */

const DRAWER = 1
/** The cuff is this far off, in steps, as the horse comes down. */
const CUFF_AWAY = 12
/** It stands on a drawer of the Tallboyar, who is about to do this. */
const onDrawer = (attack: string) => {
  const run = atBoss("topDrawer", {
    heir: { name: "Wren", hero: "warhorse", quirk: "storyteller" },
    stats: heroes.warhorse.stats,
  })
  play(run, {}, WAKE_STEPS + 2)
  const [lord] = run.rooms[run.at].foes
  const { left, right, y } = ledgesOn(tallOf(lord))[DRAWER]
  Object.assign(run.hero, { x: (left + right) / 2, y, vx: 0, vy: 0 })
  run.hero.isGrounded = true
  lord.attack = attack
  setMood(lord, "windup")
  lord.tall = { ...tallOf(lord), which: DRAWER }
  return { run, lord }
}

describe("the hooves of the horse in a leap", () => {
  it("knock the bottom out of a drawer that is about to shut", () => {
    const { run, lord } = onDrawer("shuts")
    const events = playUntil(
      run,
      () => tallOf(lord).gasps > 0 || lord.mood === "strike",
      { jump: true },
    )
    expect(tallOf(lord).gasps).toBeGreaterThan(0)
    expect(tallOf(lord).stuck).toContain(DRAWER)
    expect(events.some((e) => e.type === "knack" && e.what === "trample")).toBe(
      true,
    )
  })

  it("come down on a cuff that grabs at it from below", () => {
    const { run, lord } = onDrawer("grabs")
    const { x, y } = run.hero
    setMood(lord, "strike")
    const sleeve = {
      side: 1,
      x: x + CUFF_AWAY * GRABS_SPEED,
      y: y - 20,
      holds: 0,
    } as const
    // He grabs as far as there, wherever he had felt for it before.
    lord.tall = { ...tallOf(lord), sleeve, meets: x }
    Object.assign(run.hero, { y: y - 3 * CELL, vy: -4, isGrounded: false })
    const { health } = run.hero
    playUntil(run, () => lord.mood !== "strike")
    expect(tallOf(lord).gasps).toBeGreaterThan(0)
    expect(run.hero.health).toBe(health)
  })

  it("squeeze the breath out of a Huffkin who is full of it", () => {
    const run = inFight(1, "warhorse")
    const [bellows, pipe] = pairOf(run)
    Object.assign(pipe, { attack: "ready", x: 29 * CELL, moodSteps: -10_000 })
    setMood(pipe, "idle")
    pipe.moodSteps = -10_000
    bellows.attack = "puffs"
    setMood(bellows, "strike")
    placeHero(run, 12 * CELL)
    Object.assign(run.hero, {
      x: bellows.x,
      y: bellows.y - bellows.height - 60,
      vy: 0,
      isGrounded: false,
    })
    play(run, {}, 3)
    expect(bellows.mood).toBe("rest")
  })

  it("still kick the Eiderdowager out of the air, as it flies along over her", () => {
    const run = atBoss("dryingLoft", {
      heir: { name: "Wren", hero: "warhorse", quirk: "storyteller" },
      stats: heroes.warhorse.stats,
    })
    const [lady] = run.rooms[run.at].foes
    run.hero.safeSteps = 10_000
    playUntil(run, () => lady.attack === "swoop" && lady.mood === "windup")
    playUntil(run, () => lady.mood === "strike" && lady.moodSteps > 5)
    const way = lady.x > lady.wasX ? 1 : -1
    Object.assign(run.hero, {
      x: lady.x,
      y: lady.y - lady.height - 30,
      vx: way * run.stats.speed * 3,
      vy: 0,
      isGrounded: false,
      isJumping: false,
    })
    play(run, { left: way < 0, right: way > 0 }, 3)
    expect(lady.attack).toBe("batted")
  })
})

describe("the horse in the scales of the weigh house", () => {
  const leapInto = (phase: WarhorseKnack["phase"]) => {
    const run = atHim("warhorse")
    run.hero.safeSteps = 1000
    playUntil(run, () => him(run).attack === "ready")
    wait(run)
    begin(run, "ounces")
    const side = freeSide(run)
    const scales = scalesOf(run)
    // It only just comes over the edge of the pan.
    const { hero } = run
    hero.x = panX(scales, side)
    hero.y = panY(scales, side) - CELL
    Object.assign(hero, { vx: 0, vy: 0, isGrounded: false, coyote: 0 })
    him(run).heft = { ...heftOf(him(run)), top: hero.y }
    const knack = hero.knack as WarhorseKnack
    knack.phase = phase
    if (phase === "gallop") hero.vx = -side * run.stats.speed * 2
    const keys = phase === "gallop" ? { right: side < 0, left: side > 0 } : {}
    return told(play(run, keys, 25))
  }

  it("throws him over by landing at a gallop, as others do by a plunge", () => {
    expect(leapInto("gallop")).toContain("thrown")
  })

  it("does nothing to him by only stepping in", () => {
    expect(leapInto("calm")).not.toContain("thrown")
  })
})
