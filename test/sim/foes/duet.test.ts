import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { huffkin } from "@/src/sim/foes/huffkin"
import { treble } from "@/src/sim/foes/treble"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"

const MIDDLE = (SCREEN_COLUMNS * CELL) / 2
const FLOOR = 16 * CELL

const find = ({ rooms, at }: Run, kind: Foe["kind"]) =>
  rooms[at].foes.find((foe) => foe.kind === kind)
const get = (run: Run, kind: Foe["kind"]): Foe => {
  const foe = find(run, kind)
  if (!foe) throw new Error(`There is no ${kind}`)
  return foe
}
const pairOf = (run: Run) => [get(run, "huffkin"), get(run, "treble")] as const

/** Plays on with a hero that nothing hurts, and looks at each step. */
const watch = (
  run: Run,
  steps: number,
  each: (run: Run) => void = () => {},
  keys: Partial<Input> = {},
) => {
  for (let i = 0; i < steps; i += 1) {
    run.hero.safeSteps = 100
    play(run, keys, 1)
    each(run)
  }
}
const isReady = (run: Run) =>
  run.rooms[run.at].foes.every(
    ({ attack, safeSteps }) =>
      attack && attack !== "entrance" && safeSteps === 0,
  )

/** The pair as it stands when its entrance is over, far from the hero. */
const inFight = (seed = 1) => {
  const run = atBoss("organLoft", { seed })
  playUntil(run, isReady)
  return run
}
/** Lets one of them begin an attack now, while the other only looks on. */
const begin = (run: Run, kind: Foe["kind"], attack: string, x = MIDDLE) => {
  for (const foe of pairOf(run)) {
    const isIt = foe.kind === kind
    const mood = isIt ? "windup" : "rest"
    const moodSteps = isIt ? 0 : -10_000
    Object.assign(foe, { mood, moodSteps, attack: isIt ? attack : "chord" })
    foe.x = isIt ? x : foe.kind === "treble" ? 29 * CELL : 3 * CELL
  }
  return get(run, kind)
}
const placeHero = (run: Run, x: number) =>
  Object.assign(run.hero, { x, y: FLOOR, vx: 0, vy: 0, safeSteps: 0 })
const isUnhurt = ({ hero, stats }: Run) => hero.health === stats.health

describe("the pair's entrance", () => {
  it("hurts nobody, whoever stands or swings where", () => {
    const run = atBoss("organLoft")
    const [bellows] = pairOf(run)
    placeHero(run, bellows.x)
    playUntil(run, isReady, { attack: true })
    expect(isUnhurt(run)).toBe(true)
    expect(bellows.health).toBe(huffkin.health)
  })

  it("comes to an end, and then they fight", () => {
    const run = inFight()
    const moods = new Set<string>()
    watch(run, 1500, () => pairOf(run).forEach(({ mood }) => moods.add(mood)))
    expect(moods).toContain("strike")
  })
})

describe("the pair", () => {
  /** All that they begin, in turn, as "who what". */
  const listen = (run: Run, steps: number) => {
    const begun: string[] = []
    const last = new Map<Foe, string>()
    watch(run, steps, () => {
      for (const foe of run.rooms[run.at].foes) {
        const now = `${foe.mood} ${foe.attack}`
        if (foe.mood === "windup" && last.get(foe) !== now) {
          begun.push(`${foe.kind} ${foe.attack}`)
        }
        last.set(foe, now)
      }
    })
    return begun
  }

  it("takes turns at first, and plays together now and then", () => {
    const begun = listen(inFight(), 5000)
    expect(new Set(begun)).toEqual(
      new Set([
        "huffkin barge",
        "huffkin puffs",
        "huffkin chord",
        "treble timber",
        "treble scale",
        "treble chord",
      ]),
    )
  })

  it("never does the same by itself twice in a row", () => {
    const begun = listen(inFight(2), 5000)
    for (const kind of ["huffkin", "treble"]) {
      const solos = begun.filter(
        (what) => what.startsWith(kind) && !what.endsWith("chord"),
      )
      expect(solos.length).toBeGreaterThan(3)
      solos.forEach((what, i) => expect(what).not.toBe(solos[i - 1]))
    }
  })

  it("never has both of them strike at first, but in a chord", () => {
    const run = inFight()
    watch(run, 4000, () => {
      const [one, other] = pairOf(run)
      if (one.mood === "strike" && other.mood === "strike") {
        expect([one.attack, other.attack]).toEqual(["chord", "chord"])
      }
    })
  })

  it("learns to shoot her up once they are weakened", () => {
    const run = inFight()
    for (const foe of pairOf(run)) foe.health *= 0.6
    const begun = listen(run, 5000)
    expect(begun).toContain("treble skylark")
    expect(begun).toContain("treble dive")
  })

  it("has only one of them strike at a time then too, or both as one", () => {
    const run = inFight(3)
    for (const foe of pairOf(run)) foe.health *= 0.6
    watch(run, 6000, () => {
      const [one, other] = pairOf(run)
      if (one.mood === "strike" && other.mood === "strike") {
        expect(one.attack).toBe(other.attack)
      }
    })
  })

  it("takes twice as much from a blow when it is out of breath", () => {
    const run = inFight()
    const [bellows] = pairOf(run)
    const lose = (mood: Foe["mood"]) => {
      const { health } = bellows
      Object.assign(bellows, { mood, attack: "puffs" })
      hurtFoe(run, bellows, 10, 1)
      return health - bellows.health
    }
    expect(lose("rest")).toBe(2 * lose("windup"))
  })

  it("does no harm to who touches it, but while it strikes", () => {
    for (const mood of ["idle", "windup", "rest"] as const) {
      const run = inFight()
      const [bellows] = pairOf(run)
      Object.assign(bellows, { mood, attack: "puffs", moodSteps: 0 })
      placeHero(run, bellows.x)
      play(run, {}, 5)
      expect(isUnhurt(run), mood).toBe(true)
    }
  })

  it("isn't thrown about or stopped by blows", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge")
    hurtFoe(run, bellows, 1, 1)
    expect(bellows.mood).toBe("windup")
  })
})

describe("Huffkin", () => {
  it("barges to the wall, and is dazed there", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge")
    placeHero(run, 8 * CELL)
    watch(run, 300, () => {}, {})
    expect(boxOf(bellows).left).toBeLessThan(2 * CELL)
  })

  it("can be jumped over as he barges", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge")
    get(run, "treble").x = 28 * CELL
    placeHero(run, 6 * CELL)
    playUntil(
      run,
      ({ hero }) => bellows.mood === "strike" && bellows.x - hero.x < 5 * CELL,
    )
    playUntil(run, () => bellows.mood === "rest", { jump: true })
    expect(isUnhurt(run)).toBe(true)
  })

  it("starts a quarrel if he barges into her, which opens both", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge", 20 * CELL)
    const pipe = get(run, "treble")
    pipe.x = 10 * CELL
    placeHero(run, 6 * CELL)
    playUntil(run, () => bellows.mood === "rest")
    for (const { mood, attack } of [bellows, pipe]) {
      expect([mood, attack]).toEqual(["rest", "quarrel"])
    }
    expect(bellows.x).toBeGreaterThan(pipe.x)
  })

  it("puffs dust that a swing bursts", () => {
    const run = inFight()
    begin(run, "huffkin", "puffs", 20 * CELL)
    placeHero(run, 10 * CELL)
    playUntil(run, ({ shots }) => shots.length > 0)
    run.hero.facing = 1
    let burst = 0
    for (let i = 0; i < 300; i += 1) {
      const { shots, hero, stats } = run
      const isNear = shots.some(({ x }) => x - hero.x < stats.reach + 60)
      const events = play(run, { attack: isNear && i % 2 === 0 }, 1)
      burst += events.filter(({ type }) => type === "burst").length
    }
    expect(burst).toBe(3)
    expect(isUnhurt(run)).toBe(true)
  })
})

describe("Dame Treble", () => {
  /** She falls towards the right, with the hero so far ahead of her. */
  const topple = (ahead: number) => {
    const run = inFight()
    const pipe = begin(run, "treble", "timber")
    placeHero(run, pipe.x + ahead)
    pipe.facing = 1
    playUntil(run, () => pipe.mood === "rest")
    return { run, pipe }
  }

  it("falls flat on whoever stands before her", () => {
    expect(isUnhurt(topple(150).run)).toBe(false)
  })

  it("falls short of who stands well away", () => {
    expect(isUnhurt(topple(6 * CELL).run)).toBe(true)
  })

  it("lies as long as she was high, and gets up where she stood", () => {
    const run = inFight()
    const pipe = begin(run, "treble", "timber")
    const { x } = pipe
    playUntil(run, () => pipe.mood === "rest")
    play(run, {}, 5)
    expect(pipe.width).toBe(treble.height)
    expect(pipe.height).toBeCloseTo(treble.width)
    playUntil(run, () => pipe.mood === "idle")
    expect([pipe.width, pipe.height]).toEqual([treble.width, treble.height])
    expect(Math.abs(pipe.x - x)).toBeLessThan(CELL)
  })

  it("sings a scale of notes that hang first, and fall one by one", () => {
    const run = inFight()
    begin(run, "treble", "scale")
    playUntil(run, ({ shots }) => shots.length > 0)
    const notes = [...run.shots]
    const top = Math.max(...notes.map(({ y }) => y))
    expect(top).toBeLessThan(4 * CELL)
    const fell: number[] = []
    watch(run, 250, () => {
      notes.forEach((note, i) => {
        if (note.y > top && !fell.includes(i)) fell.push(i)
      })
    })
    const places = fell.map((i) => notes[i].x)
    const rising = places.toSorted((a, b) => a - b)
    expect(places).toHaveLength(notes.length)
    expect([rising, rising.toReversed()]).toContainEqual(places)
  })

  it("leaves room for a hero between any two notes", () => {
    const run = inFight()
    begin(run, "treble", "scale")
    playUntil(run, ({ shots }) => shots.length > 0)
    const [one, other] = run.shots.map(boxOf).sort((a, b) => a.left - b.left)
    expect(other.left - one.right).toBeGreaterThan(run.hero.width * 1.5)
  })
})

describe("the two as one", () => {
  const beginBoth = (attack: string) => {
    const run = inFight()
    pairOf(run).forEach((foe, i) => {
      Object.assign(foe, { mood: "idle", attack: `to ${attack}`, moodSteps: 0 })
      foe.x = MIDDLE + i * 5 * CELL
    })
    return run
  }

  it("pumps three waves along the floor, one jump apart", () => {
    const run = beginBoth("chord")
    placeHero(run, 5 * CELL)
    // On the floor again just before the next one is there, and up again.
    let jumps = 0
    const seen = new Set<unknown>()
    let landed = 0
    playUntil(run, () => pairOf(run)[0].mood === "strike")
    for (let i = 0; i < 300; i += 1) {
      const next = run.shots.find(
        (shot) => shot.vx < 0 && Math.abs(shot.x - run.hero.x) < 2.6 * CELL,
      )
      const isDue = !!next && !seen.has(next) && run.hero.isGrounded
      if (isDue) {
        seen.add(next)
        jumps += 1
        landed = 30
      }
      landed -= 1
      play(run, { jump: landed > 0 }, 1)
    }
    expect(jumps).toBe(3)
    expect(isUnhurt(run)).toBe(true)
  })

  it("quarrels after each chord", () => {
    const run = beginBoth("chord")
    watch(run, 10)
    playUntil(run, () => pairOf(run).every(({ mood }) => mood === "rest"))
    for (const { attack } of pairOf(run)) expect(attack).toBe("quarrel")
  })

  it("shoots her to the ceiling, and she comes down head first", () => {
    const run = beginBoth("skylark")
    const [bellows, pipe] = pairOf(run)
    placeHero(run, 6 * CELL)
    playUntil(run, () => pipe.attack === "dive")
    expect(boxOf(pipe).top).toBeLessThan(2 * CELL)
    expect(bellows.mood).toBe("rest")
    // She wants to be over the hero.
    expect(Math.abs(pipe.x - run.hero.x)).toBeLessThan(2 * CELL)
    playUntil(run, () => pipe.mood === "strike")
    expect(isUnhurt(run)).toBe(true)
    watch(run, 60)
    expect(pipe.mood).toBe("rest")
    expect(pipe.y).toBe(FLOOR)
  })

  it("has her come down beside a hero that moves on, and makes waves", () => {
    const run = beginBoth("skylark")
    const [, pipe] = pairOf(run)
    placeHero(run, 6 * CELL)
    playUntil(run, () => pipe.attack === "dive" && pipe.mood === "windup")
    playUntil(run, () => pipe.mood === "strike", { right: true })
    playUntil(run, () => pipe.mood === "rest", { right: true })
    expect(isUnhurt(run)).toBe(true)
    expect(run.shots.map(({ vx }) => Math.sign(vx)).sort()).toEqual([-1, 1])
  })
})

describe("the one that is left", () => {
  /** What is left of the pair just after one of them fell. */
  const fell = (kind: Foe["kind"]) => {
    const run = inFight()
    const [left] = pairOf(run).filter((foe) => foe.kind !== kind)
    hurtFoe(run, get(run, kind), 10_000, 1)
    play(run, {}, 60, () => left.attack === "grief")
    return run
  }

  it("doesn't let the run be won yet", () => {
    expect(fell("huffkin").ending).toBeNull()
    expect(fell("treble").ending).toBeNull()
  })

  it.each([
    ["huffkin", "treble"],
    ["treble", "huffkin"],
  ] as const)("mourns when %s falls, and nothing is hurt", (one, other) => {
    const run = fell(one)
    const left = get(run, other)
    placeHero(run, left.x)
    playUntil(run, () => left.attack === "grief", {}, 60)
    const { health } = left
    playUntil(run, () => left.attack !== "grief", { attack: true })
    expect(isUnhurt(run)).toBe(true)
    expect(left.health).toBe(health)
  })

  it.each([
    ["huffkin", "treble", "yodel"],
    ["treble", "huffkin", "pogo"],
  ] as const)("does without %s: %s learns to %s", (one, other, attack) => {
    const run = fell(one)
    const left = get(run, other)
    const attacks = new Set<string>()
    watch(run, 3000, () => attacks.add(left.attack))
    expect(attacks).toContain(attack)
    expect(attacks).not.toContain("chord")
  })

  it("isn't felled by the swing that felled the other", () => {
    const run = inFight()
    const both = pairOf(run)
    for (const foe of both) Object.assign(foe, { health: 1, x: MIDDLE })
    placeHero(run, MIDDLE - 2 * CELL)
    run.hero.facing = 1
    playUntil(run, ({ rooms, at }) => rooms[at].foes.length < 2, {
      attack: true,
    })
    play(run, { attack: true }, 30)
    expect(run.ending).toBeNull()
  })

  it("takes heart, so that there is a fight left in it", () => {
    const run = inFight()
    const [bellows, pipe] = pairOf(run)
    pipe.health = 1
    hurtFoe(run, bellows, 10_000, 1)
    playUntil(run, () => pipe.attack === "grief")
    expect(pipe.health).toBeGreaterThan(treble.health / 4)
    expect(pipe.health).toBeLessThan(treble.health / 2)
  })

  it.each([
    ["huffkin", "yodel"],
    ["treble", "pogo"],
  ] as const)("does first what it does without %s: a %s", (one, attack) => {
    const run = fell(one)
    const [left] = run.rooms[run.at].foes
    playUntil(run, () => left.mood === "windup")
    expect(left.attack).toBe(attack)
  })

  it("stands on its feet, whatever it was doing", () => {
    for (const attack of ["timber", "dive"]) {
      const run = inFight()
      const pipe = begin(run, "treble", attack)
      if (attack === "dive") pipe.y = 5 * CELL
      Object.assign(pipe, { mood: attack === "dive" ? "windup" : "rest" })
      play(run, {}, 3)
      hurtFoe(run, get(run, "huffkin"), 10_000, 1)
      playUntil(run, () => pipe.attack === "ready")
      expect([pipe.width, pipe.height, pipe.y]).toEqual([
        treble.width,
        treble.height,
        FLOOR,
      ])
    }
  })

  it("wins the run when it falls too", () => {
    const run = fell("huffkin")
    const pipe = get(run, "treble")
    playUntil(run, () => pipe.attack === "ready" && pipe.safeSteps === 0)
    hurtFoe(run, pipe, 10_000, 1)
    expect(run.ending).toBe("won")
  })

  it("hops on her pipe, and can be run under", () => {
    const run = fell("treble")
    const bellows = get(run, "huffkin")
    playUntil(run, () => bellows.attack === "ready")
    Object.assign(bellows, { mood: "windup", attack: "pogo", moodSteps: 0 })
    bellows.x = MIDDLE
    placeHero(run, MIDDLE - 7 * CELL)
    for (const right of [true, false, true]) {
      const from = run.hero.x < bellows.x
      playUntil(run, () => bellows.vy < -5)
      playUntil(run, () => bellows.vy >= -5, { right: from, left: !from })
      playUntil(run, () => bellows.isGrounded, { right: from, left: !from })
      expect(isUnhurt(run), String(right)).toBe(true)
    }
  })

  it("yodels low and high: jump the one, and stand under the other", () => {
    const run = fell("huffkin")
    const pipe = get(run, "treble")
    playUntil(run, () => pipe.attack === "ready")
    Object.assign(pipe, { mood: "windup", attack: "yodel", moodSteps: 0 })
    pipe.x = MIDDLE
    placeHero(run, MIDDLE - 8 * CELL)
    const heights = new Set<number>()
    let held = 0
    for (let i = 0; i < 400 && pipe.attack === "yodel"; i += 1) {
      for (const { y } of run.shots) heights.add(y)
      const isDue = run.shots.some(
        ({ x, y, vx }) =>
          y === FLOOR && vx < 0 && x > run.hero.x && x - run.hero.x < 150,
      )
      if (isDue && run.hero.isGrounded) held = 25
      held -= 1
      play(run, { jump: held > 0 }, 1)
    }
    expect(heights.size).toBe(2)
    expect(isUnhurt(run)).toBe(true)
  })
})

describe("the pair, when one of them is stunned", () => {
  /** Whether both begin something again, whatever has come between. */
  const goOn = (run: Run) => {
    const begun = new Set<string>()
    const were = new Map(pairOf(run).map((foe) => [foe, foe.mood]))
    watch(run, 1800, () => {
      for (const foe of pairOf(run)) {
        const isNew = foe.mood === "windup" && were.get(foe) !== "windup"
        if (isNew) begun.add(foe.kind)
        were.set(foe, foe.mood)
      }
    })
    expect(begun).toEqual(new Set(["huffkin", "treble"]))
  }

  it.each(["huffkin", "treble"] as const)(
    "goes on if a chord of %s is cut off",
    (kind) => {
      const run = inFight()
      const isPlaying = () =>
        pairOf(run).every(
          (foe) => `${foe.attack} ${foe.mood}` === "chord strike",
        )
      for (let i = 0; i < 3000 && !isPlaying(); i += 1) watch(run, 1)
      expect(isPlaying()).toBe(true)
      Object.assign(get(run, kind), {
        mood: "rest",
        moodSteps: 0,
        stunSteps: 28,
      })
      goOn(run)
    },
  )

  it.each([
    ["huffkin", "chord"],
    ["treble", "chord"],
    ["huffkin", "skylark"],
    ["treble", "skylark"],
  ] as const)("goes on if %s comes late to a %s", (kind, attack) => {
    const run = inFight()
    for (const foe of pairOf(run)) {
      Object.assign(foe, { mood: "idle", moodSteps: 0, attack: `to ${attack}` })
    }
    const late = get(run, kind)
    const [a, b] = pairOf(run)
    // Stunned just before both are there, so that only the other one is.
    for (let i = 0; i < 600 && Math.abs(a.x - b.x) > 140; i += 1) watch(run, 1)
    late.stunSteps = 28
    goOn(run)
  })
})
