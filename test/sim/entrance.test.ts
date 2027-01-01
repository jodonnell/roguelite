import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { roomsSeen } from "@/src/sim/entrance"
import { CELL } from "@/src/sim/grid"
import type { Left } from "@/src/sim/leftBehind"
import { parts } from "@/src/sim/parts"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { startRun } from "@/src/sim/run"
import { createLore } from "@/src/sim/hidden/lore"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "./play"

type Wishes = Readonly<{
  gone?: number
  part?: number
  isNew?: boolean
  left?: Left
}>
const setOut = (seed: number, { gone = 12, ...more }: Wishes = {}): Run =>
  startRun({
    random: seedRandom(seed),
    ringer: { name: "Wren", hero: "bellguard", quirk: "storyteller" },
    stats: bellguard.stats,
    color: 0,
    gone,
    lore: createLore(),
    known: {},
    ...more,
  })
const seeds = Array.from({ length: 30 }, (_, seed) => seed)
const nameAt = ({ castle }: Run, room: number) => castle.rooms[room].template
const kindAt = (run: Run, room: number) => rooms[nameAt(run, room)].kind
/** The first ringer of all, one whose hero is new, and any other. */
const ALL: readonly Wishes[] = [{ gone: 0 }, { gone: 3, isNew: true }, {}]
const every = (look: (run: Run, hint: string) => void) => {
  for (const wishes of ALL) {
    for (const seed of wishes.gone === 0 ? [1] : seeds) {
      look(setOut(seed, wishes), `${JSON.stringify(wishes)}, seed ${seed}`)
    }
  }
}

describe("the front hall", () => {
  it("is where every run from the top begins, always at the same place", () => {
    const { x, y } = setOut(1).hero
    every((run, hint) => {
      expect(nameAt(run, run.at), hint).toBe("frontHall")
      expect(run.castle.start, hint).toBe(run.at)
      expect({ x: run.hero.x, y: run.hero.y }, hint).toEqual({ x, y })
      expect(run.hero.facing, hint).toBe(1)
    })
  })

  it("has one way on, and from there a way to every room", () => {
    every((run, hint) => {
      const { castle, at } = run
      expect(castle.rooms[at].exits, hint).toHaveLength(1)
      const found = new Set([at])
      for (const room of found) {
        for (const { to } of castle.rooms[room].exits) found.add(to)
      }
      // What nobody knows of has no door that anybody could know of.
      const known = castle.rooms.filter(
        ({ template }) => rooms[template].kind !== "hidden",
      )
      expect(found.size, hint).toBe(known.length)
    })
  })

  it("is one screen, with nobody and nothing in it that hurts or hides", () => {
    every((run, hint) => {
      const { foes, traps, siege, screens, lecterns } = run.rooms[run.at]
      expect(screens, hint).toHaveLength(1)
      expect([...foes, ...traps, ...lecterns], hint).toEqual([])
      expect(siege, hint).toBe(null)
      const laid = run.secrets.laid.map(({ room }) => room)
      expect(laid, hint).not.toContain(run.at)
      expect(run.finds.seller?.room, hint).not.toBe(run.at)
    })
  })

  it("leads to the first lesson, to the mirrors, or right into a fight", () => {
    const next = (run: Run) => run.castle.rooms[run.at].exits[0].to
    const [first, isNew, other] = ALL.map((wishes) => setOut(2, wishes))
    expect(nameAt(first, next(first))).toBe("cloakroom")
    expect(nameAt(isNew, next(isNew))).toBe("fittingRoom")
    expect(kindAt(other, next(other))).toBe("hall")
  })

  it("is walked through in a few seconds, from the first step on", () => {
    const run = setOut(3)
    const { at, hero } = run
    const { x } = hero
    play(run, { right: true }, 10)
    expect(hero.x).toBeGreaterThan(x + CELL / 4)
    playUntil(run, () => run.at !== at, { right: true })
    expect(run.step).toBeLessThan(5 * STEPS_PER_SECOND)
  })

  it("has the hero come in by the front door, and stop by itself", () => {
    const run = setOut(3)
    const { x } = run.hero
    play(run, {}, 60)
    expect(run.hero.x).toBeGreaterThan(x)
    expect(run.hero.vx).toBe(0)
  })

  it("counts as no room", () => {
    every((run, hint) => {
      expect(roomsSeen(run), hint).toBe(0)
      const { exits } = run.castle.rooms[run.at]
      enterRoom(run, exits[0].to, exits[0].by)
      expect(roomsSeen(run), hint).toBe(1)
    })
  })

  it("makes no room that teaches any farther from the start", () => {
    for (const wishes of ALL.slice(0, 2)) {
      const { castle } = setOut(2, wishes)
      const { exits } = castle.rooms[castle.start]
      expect(castle.rooms[castle.start].away).toBe(0)
      expect(castle.rooms[exits[0].to].away).toBe(0)
    }
  })
})

describe("the entrance of a part further in", () => {
  it("has one way on, with the hero at the other side of it", () => {
    for (const part of parts.keys()) {
      if (part === 0) continue
      for (const seed of seeds.slice(0, 10)) {
        const run = setOut(seed, { part })
        const hint = `part ${part}, seed ${seed}`
        const { exits, template } = run.castle.rooms[run.at]
        expect(parts[part].starts, hint).toContain(template)
        expect(exits, hint).toHaveLength(1)
        const { box, side } = readPicture(rooms[template]).doors[exits[0].door]
        expect(["left", "right"], hint).toContain(side)
        const way = side === "right" ? 1 : -1
        expect((box.left - run.hero.x) * way, hint).toBeGreaterThan(18 * CELL)
        expect(run.hero.facing, hint).toBe(way)
      }
    }
  })
})
