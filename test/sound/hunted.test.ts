import { describe, expect, it } from "vitest"
import { createGame } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import type { Run } from "@/src/sim/state"
import { type Piece, pieces } from "@/src/sound/music"
import {
  createHunted,
  type Hunted,
  huntedIn,
  OVER,
} from "@/src/sound/music/hunted"
import { scoreOf } from "@/src/sound/music/score"
import { pitchOf } from "@/src/sound/scale"
import { createOldFamily } from "@/test/sim/family"

const HALF = 0.5
const GROUND = "G2"
type Parts = ReturnType<ReturnType<typeof createHunted>["step"]>

const newStrings = () => {
  const strings = createHunted()
  let from = 0
  return (beats: number, hunted?: Hunted): Parts => {
    const heard: Parts[number][] = []
    for (const end = from + beats; from < end; from += HALF) {
      heard.push(...strings.step(hunted, from, GROUND))
    }
    return heard
  }
}
const loudest = (parts: Parts) =>
  Math.max(0, ...parts.flatMap(({ note: [, , , loud] }) => loud))
const isMurmur = ({ line }: Parts[number]) => line === "hunter"
const isLow = ({ line }: Parts[number]) => line === "hunterLow"

const NOWHERE: Hunted = { looms: 0, hunts: 0 }
const FAR: Hunted = { looms: 1, hunts: 0.3 }
const HERE: Hunted = { looms: 1, hunts: 1 }
const LONG = 60

describe("the strings of the hunter", () => {
  it("are silent as long as it is far away", () => {
    expect(newStrings()(LONG, NOWHERE)).toHaveLength(0)
  })

  it("hold a low note that comes more often the sooner it comes", () => {
    const [seldom, often, always] = [0.1, 0.8, 1].map((looms) => {
      const parts = newStrings()(LONG, { looms, hunts: 0 })
      expect(parts.some(isMurmur)).toBe(false)
      return parts.filter(isLow).length
    })
    expect(seldom).toBeGreaterThan(0)
    expect(often).toBeGreaterThan(seldom)
    expect(always).toBeGreaterThan(often)
  })

  it("murmur while it hunts, creep in, and are louder the nearer it is", () => {
    const play = newStrings()
    const first = loudest(play(1, FAR).filter(isMurmur))
    play(10, FAR)
    const far = loudest(play(20, FAR).filter(isMurmur))
    const near = loudest(play(20, HERE).filter(isMurmur))
    expect(far).toBeGreaterThan(first)
    expect(near).toBeGreaterThan(far)
  })

  it("breathe out once when it loses the trail, and are silent then", () => {
    const play = newStrings()
    play(20, HERE)
    const last = play(1, NOWHERE)
      .filter(isMurmur)
      .map(({ note }) => note)
    expect(last.map(([, note]) => note)).toEqual(["Eb4", "D4"])
    expect(last.at(-1)![3].at(-1)).toBeLessThan(0.05)
    expect(play(LONG, NOWHERE)).toHaveLength(0)
  })

  it("say nothing more once the castle is left", () => {
    const play = newStrings()
    play(20, HERE)
    expect(play(LONG)).toHaveLength(0)
    expect(play(LONG, NOWHERE)).toHaveLength(0)
  })

  it.each(["closer", "wider"] as const)(
    "know what to do over every chord of %s",
    (name) => {
      const { music }: Piece = pieces[name === "closer" ? "castle" : "deeper"]
      for (const [, note] of music.ground) {
        expect(Object.keys(OVER)).toContain(note.slice(0, -1))
      }
    },
  )

  it("ask only for notes that can be played, one after the other", () => {
    for (const ground of Object.keys(OVER)) {
      const strings = createHunted()
      const ends = new Map<string, number>()
      const story = [{ looms: 0.6, hunts: 0 }, FAR, HERE, NOWHERE]
      for (let from = 0; from < LONG; from += HALF) {
        const now = story[Math.floor((from / LONG) * story.length)]
        for (const { group, line, note } of strings.step(
          now,
          from,
          ground + 2,
        )) {
          const [beat, pitch, beats] = note
          const lowest = group === "celli" ? "C2" : "C3"
          expect(pitchOf(pitch)).toBeGreaterThan(pitchOf(lowest) * 0.99)
          expect(beat).toBeGreaterThanOrEqual(from)
          // The breath out may cut a low note short, and nothing else is.
          if (now !== NOWHERE)
            expect(beat).toBeGreaterThanOrEqual(ends.get(line) ?? 0)
          ends.set(line, beat + beats)
        }
      }
    }
  })
})

describe("what is known of the hunter", () => {
  const newRun = () => {
    const storage = { getItem: () => null, setItem: () => {} }
    const game = createGame({ storage, seed: 5 })
    game.legacy.family.push(...createOldFamily().family)
    for (let i = 0; i < 200 && game.screen.name !== "run"; i += 1) {
      game.step({ ...NO_BUTTONS, confirm: i % 2 === 0 })
    }
    if (game.screen.name !== "run") throw new Error("There is no run")
    const { run } = game.screen
    // The hunter never comes as far as the front hall.
    run.at = run.castle.rooms[run.at].exits[0].to
    return { game, run }
  }
  const putNextDoor = (run: Run) => {
    run.hunter!.room = run.castle.rooms[run.at].exits[0].to
  }

  it("looms only where it can be noticed, and hunts only when it does", () => {
    const { run } = newRun()
    const hunter = run.hunter!
    putNextDoor(run)
    Object.assign(hunter, { mood: "prowls", appetite: 0.9 })
    const { looms, hunts } = huntedIn(run)
    expect(looms).toBeGreaterThan(0)
    expect(hunts).toBe(0)
    hunter.mood = "hunts"
    const nextDoor = huntedIn(run).hunts
    hunter.room = run.at
    expect(huntedIn(run).hunts).toBeGreaterThan(nextDoor)
    hunter.isBeaten = true
    expect(huntedIn(run)).toEqual(NOWHERE)
  })

  it("is left behind on the way home, which has a phrase of its own", () => {
    const { game, run } = newRun()
    putNextDoor(run)
    run.hunter!.mood = "hunts"
    expect(scoreOf(game.screen)?.hunted?.hunts).toBeGreaterThan(0)
    run.ending = "home"
    expect(scoreOf(game.screen)?.piece).toBe("cameHome")
    expect(scoreOf(game.screen)?.hunted).toBeUndefined()
    run.ending = "won"
    expect(scoreOf(game.screen)?.piece).toBe("home")
  })
})
