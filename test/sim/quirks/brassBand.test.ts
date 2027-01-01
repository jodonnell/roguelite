import { describe, expect, it } from "vitest"
import type { GameEvent } from "@/src/sim/events"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

const played = (events: readonly GameEvent[]) =>
  events.flatMap((event) => (event.type === "band" ? [event.plays] : []))

describe("a brass band", () => {
  const withBand = () => {
    const run = runWith("brassBand")
    const foe = calmFoe(run)
    play(run, {}, 30)
    return { run, foe }
  }

  it("marches in step: low and high in turn, and only while its ringer walks", () => {
    const { run } = withBand()
    const marched = played(play(run, { right: true }, 90))
    expect(marched.length).toBeGreaterThan(3)
    marched.forEach((plays, i) => expect(plays).toBe(i % 2 ? "pah" : "oom"))
    play(run, {}, 30)
    expect(played(play(run, {}, 60))).toEqual([])
  })

  it("plays the next note of its tune for each hit", () => {
    const { run, foe } = withBand()
    foe.x = run.hero.x + 100
    foe.health = 1000
    const notes = play(run, { attack: true }, 1)
      .concat(play(run, {}, 60), play(run, { attack: true }, 1))
      .concat(play(run, {}, 60))
      .flatMap((event) =>
        event.type === "band" && event.plays === "tune" ? [event.note] : [],
      )
    expect(notes.length).toBeGreaterThan(1)
    notes.forEach((note, i) => expect(note).toBe(i))
  })

  it("is sorry for a wound, and proud of a foe that falls", () => {
    const { run, foe } = withBand()
    const { x, y } = run.hero
    launch(run, {
      look: "blot",
      damage: 5,
      gravity: 0,
      size: 20,
      x,
      y: y - 40,
      vx: 0,
      vy: 0,
    })
    const sorry = playUntil(run, ({ events }) =>
      events.some(({ type }) => type === "heroHurt"),
    )
    expect(played(sorry)).toContain("sorry")
    playUntil(run, ({ hero }) => hero.isGrounded && hero.move === "free")
    foe.health = 1
    foe.x = run.hero.x + run.hero.facing * 90
    const proud = playUntil(run, ({ rooms, at }) => rooms[at].foes.length < 1, {
      attack: true,
    })
    expect(played(proud)).toContain("proud")
  })

  it("coughs once when nothing at all happens", () => {
    const { run } = withBand()
    expect(played(play(run, {}, 900))).toEqual(["bored"])
  })
})
