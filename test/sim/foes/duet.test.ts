import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { HICCUP_STEPS, huffkin } from "@/src/sim/foes/huffkin"
import { treble } from "@/src/sim/foes/treble"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"
import {
  begin,
  FLOOR,
  get,
  inFight,
  isReady,
  isUnhurt,
  makeUp,
  MIDDLE,
  pairOf,
  placeHero,
  watch,
} from "./duetStage"

/** Whether a wave along the floor comes at the hero, and is as near as to be jumped. */
const isWaveNear = ({ shots, hero }: Run) =>
  shots.some(({ look, x, vx }) => {
    const away = (hero.x - x) * Math.sign(vx)
    return look === "groan" && away > 0 && away < 170
  })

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

  it("goes on when something makes them lose their thread", () => {
    const run = atBoss("organLoft")
    for (const foe of pairOf(run)) {
      foe.attack = "entrance"
      foe.dazedSteps = 5
    }
    playUntil(run, isReady)
    expect(isUnhurt(run)).toBe(true)
  })
})

describe("the pair", () => {
  /** At neither's feet, in whichever corner there is more room. */
  const keepAway = (run: Run) => {
    const [one, other] = pairOf(run)
    const far = (x: number) =>
      Math.min(Math.abs(x - one.x), Math.abs(x - other.x))
    const places = [3 * CELL, MIDDLE, 29 * CELL]
    if (far(run.hero.x) > 6 * CELL) return
    placeHero(run, places.toSorted((a, b) => far(b) - far(a))[0])
  }

  /** All that they begin, in turn, as "who what". */
  const listen = (run: Run, steps: number, each = () => {}) => {
    const begun: string[] = []
    const last = new Map<Foe, string>()
    const were = run.rooms[run.at].foes.map(({ health }) => health)
    watch(run, steps, () => {
      each()
      // Their brawls don't wear them out here.
      run.rooms[run.at].foes.forEach((foe, i) => (foe.health = were[i]))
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
    const run = inFight()
    const begun = listen(run, 5000, () => keepAway(run))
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
    const run = inFight(2)
    const begun = listen(run, 5000, () => keepAway(run))
    for (const kind of ["huffkin", "treble"]) {
      const own = begun.filter(
        (what) => what.startsWith(kind) && !what.endsWith("chord"),
      )
      expect(own.length).toBeGreaterThan(3)
      own.forEach((what, i) => expect(what).not.toBe(own[i - 1]))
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
    makeUp(run)
    const begun = listen(run, 5000)
    expect(begun).toContain("treble skylark")
    expect(begun).toContain("treble dive")
  })

  it("has him join in with her scale then, and else only one strikes", () => {
    const run = inFight(3)
    makeUp(run)
    watch(run, 6000, () => {
      const [one, other] = pairOf(run)
      if (one.mood === "strike" && other.mood === "strike") {
        expect([one.attack, "scale"]).toContain(other.attack)
      }
    })
  })

  it("takes the hero in the middle then", () => {
    const run = inFight()
    makeUp(run)
    const isBetween = () => {
      const [one, other] = pairOf(run)
      return (one.x - run.hero.x) * (other.x - run.hero.x) < 0
    }
    Object.assign(run.hero, { x: MIDDLE })
    let between = 0
    watch(run, 2000, () => (between += isBetween() ? 1 : 0))
    // He runs past the hero now and then, and she has to follow.
    expect(between).toBeGreaterThan(400)
  })

  /** What a blow of ten takes from him while he does this. */
  const lose = (mood: Foe["mood"], attack = "puffs") => {
    const run = inFight()
    const [bellows] = pairOf(run)
    Object.assign(bellows, { mood, attack })
    hurtFoe(run, bellows, 10, 1, { kind: "swing" })
    return huffkin.health - bellows.health
  }

  it("feels each blow in full, whatever it does", () => {
    for (const mood of ["idle", "windup", "strike", "rest"] as const) {
      const lost = lose(mood, mood === "idle" ? "ready" : "puffs")
      expect(lost, mood).toBeGreaterThanOrEqual(10)
    }
  })

  it("feels more of it on the floor, or in a brawl", () => {
    const usual = lose("rest")
    expect(lose("rest", "quarrel")).toBeGreaterThan(usual)
    expect(lose("rest", "flat")).toBeGreaterThan(usual)
  })

  it("pants after every few attacks, both at once", () => {
    const run = inFight()
    let pants = 0
    watch(run, 2400, () => {
      const isBoth = pairOf(run).every(({ mood }) => mood === "rest")
      pants += isBoth ? 1 : 0
    })
    expect(pants).toBeGreaterThan(100)
  })

  it("covers the one that is out of breath with an attack of its own", () => {
    const run = inFight()
    const covered = new Set<string>()
    watch(run, 4000, () => {
      for (const [one, other] of [pairOf(run), pairOf(run).toReversed()]) {
        const isOpen = one.mood === "rest" && one.attack !== "quarrel"
        if (isOpen && other.mood === "windup") covered.add(one.kind)
      }
    })
    expect(covered).toEqual(new Set(["huffkin", "treble"]))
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
    const [bellows] = pairOf(run)
    Object.assign(bellows, { mood: "rest", attack: "puffs", moodSteps: 0 })
    hurtFoe(run, bellows, 1, 1)
    play(run, {}, 5)
    expect(bellows.mood).toBe("rest")
  })
})

describe("Huffkin", () => {
  it("barges past the hero, and comes to a halt close behind it", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge")
    placeHero(run, 10 * CELL)
    watch(run, 300, () => {}, {})
    expect(bellows.x).toBeLessThan(run.hero.x)
    expect(run.hero.x - bellows.x).toBeLessThan(8 * CELL)
  })

  const isHiccup = (event: Run["events"][number]) =>
    event.type === "antic" && event.what === "hics"

  it.each(["barge", "puffs", "flop", "pogo"])(
    "hiccups just as long before each %s",
    (attack) => {
      const run = inFight()
      const bellows = begin(run, "huffkin", attack)
      placeHero(run, 10 * CELL)
      playUntil(run, ({ events }) => events.some(isHiccup))
      expect(bellows.mood).toBe("windup")
      play(run, {}, HICCUP_STEPS - 1)
      expect(bellows.mood).toBe("windup")
      play(run, {}, 1)
      expect(bellows.mood).toBe("strike")
    },
  )

  it("hiccups before every wave that he pumps out of her", () => {
    const run = inFight()
    for (const foe of pairOf(run))
      Object.assign(foe, { mood: "windup", attack: "chord", moodSteps: 0 })
    const heard: string[] = []
    let groans = 0
    playUntil(run, (now) => {
      if (now.events.some(isHiccup)) heard.push("hic")
      const count = now.shots.filter(({ look }) => look === "groan").length
      if (count > groans) heard.push("wave")
      groans = count
      return pairOf(now)[0].mood === "rest"
    })
    expect(heard).toEqual(["hic", "wave", "hic", "wave", "hic", "wave"])
  })

  it("is stopped by the wall", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge")
    placeHero(run, 3 * CELL)
    watch(run, 300, () => {}, {})
    expect(boxOf(bellows).left).toBeLessThan(2 * CELL)
  })

  it("barges once at first, and back again once they are weakened", () => {
    const barges = (isRoused: boolean) => {
      const run = inFight()
      if (isRoused) makeUp(run)
      const bellows = begin(run, "huffkin", "barge")
      get(run, "treble").x = 28 * CELL
      placeHero(run, 14 * CELL)
      let count = 0
      let before = bellows.mood
      let isOver = false
      watch(run, 400, () => {
        isOver ||= bellows.mood === "rest"
        if (isOver) return
        if (bellows.mood === "strike" && before === "windup") count += 1
        before = bellows.mood
      })
      return count
    }
    expect(barges(false)).toBe(1)
    expect(barges(true)).toBe(2)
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

  it("puffs dust that a swing sends back", () => {
    const run = inFight()
    begin(run, "huffkin", "puffs", 20 * CELL)
    placeHero(run, 10 * CELL)
    playUntil(run, ({ shots }) => shots.length > 0)
    run.hero.facing = 1
    let sent = 0
    for (let i = 0; i < 300; i += 1) {
      const { shots, hero, stats } = run
      const isNear = shots.some(({ x }) => x - hero.x < stats.reach + 60)
      const events = play(run, { attack: isNear && i % 2 === 0 }, 1)
      sent += events.filter(({ type }) => type === "sentBack").length
    }
    expect(sent).toBeGreaterThan(0)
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

  it("has each note stand in the floor for a while, and then it is gone", () => {
    const run = inFight()
    begin(run, "treble", "scale")
    playUntil(run, ({ shots }) => shots.length > 0)
    const count = run.shots.length
    let most = 0
    watch(run, 600, () => {
      const standing = run.shots.filter(({ y, vy }) => y === FLOOR && vy === 0)
      most = Math.max(most, standing.length)
    })
    expect(most).toBe(count)
    expect(run.shots).toHaveLength(0)
  })

  it("harms nobody with a note that only stands there", () => {
    const run = inFight()
    begin(run, "treble", "scale")
    get(run, "huffkin").x = 28 * CELL
    watch(run, 200)
    const [note] = run.shots
    placeHero(run, note.x)
    play(run, {}, 5)
    expect(isUnhurt(run)).toBe(true)
  })

  it("has a note that is knocked out of the floor fly at the nearest of them", () => {
    const run = inFight()
    const pipe = begin(run, "treble", "scale", 16 * CELL)
    get(run, "huffkin").x = 28 * CELL
    const isStanding = () =>
      run.shots.every(({ y, vy }) => y === FLOOR && vy === 0)
    watch(run, 60)
    placeHero(run, 2 * CELL)
    playUntil(run, () => {
      run.hero.safeSteps = 100
      return run.shots.length > 0 && isStanding()
    })
    const [note] = run.shots.toSorted((a, b) => a.x - b.x).slice(1)
    placeHero(run, note.x - 1.5 * CELL)
    run.hero.facing = 1
    const { health } = pipe
    playUntil(run, () => pipe.health < health, { attack: true }, 60)
    expect(pipe.health).toBeLessThan(health)
  })

  it("lets one who steps aside between the two rows go unhurt", () => {
    const run = inFight()
    begin(run, "treble", "scale")
    playUntil(run, ({ shots }) => shots.length > 0)
    // Only what falls next is looked at.
    const near = (x: number) => {
      const beside = run.shots.filter((shot) => Math.abs(shot.x - x) < 140)
      const left = ({ waits = 0, age }: (typeof beside)[number]) => waits - age
      const [next] = beside.toSorted((a, b) => left(a) - left(b))
      return next ? Math.abs(next.x - x) : 1000
    }
    const [note] = run.shots.toSorted((a, b) => a.x - b.x).slice(3)
    placeHero(run, note.x + 100)
    for (let i = 0; i < 300; i += 1) {
      const { x } = run.hero
      const isUnder = run.shots.length > 0 && near(x) < 80
      const isRightFree = near(x + 12) > near(x - 12)
      play(
        run,
        { right: isUnder && isRightFree, left: isUnder && !isRightFree },
        1,
      )
    }
    expect(isUnhurt(run)).toBe(true)
  })

  it("sends a wave on from where her head comes down", () => {
    const { run, pipe } = topple(6 * CELL)
    expect(run.shots.map(({ vx }) => Math.sign(vx))).toEqual([pipe.facing])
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

  it.each([3 * CELL, MIDDLE, 29 * CELL])(
    "gets apart to play, also from the very same spot, at %i",
    (x) => {
      const run = beginBoth("chord")
      for (const foe of pairOf(run)) foe.x = x
      watch(run, 120)
      for (const { mood } of pairOf(run)) expect(mood).not.toBe("idle")
    },
  )

  it("pumps three waves along the floor, one jump apart", () => {
    const run = beginBoth("chord")
    placeHero(run, 5 * CELL)
    // On the floor again just before the next one is there, and up again.
    let jumps = 0
    const seen = new Set<unknown>()
    let landed = 0
    playUntil(run, () => pairOf(run)[0].mood === "strike")
    // What they begin after it is another attack, which asks for something else.
    const isOver = () => pairOf(run).some(({ mood }) => mood === "windup")
    for (let i = 0; i < 300 && !isOver(); i += 1) {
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

  it("has only him out of breath after a chord", () => {
    const run = beginBoth("chord")
    watch(run, 10)
    const [bellows, pipe] = pairOf(run)
    playUntil(run, () => bellows.mood === "rest")
    play(run, {}, 2)
    expect([bellows.mood, bellows.attack]).toEqual(["rest", "chord"])
    expect(pipe.mood).toBe("idle")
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
    playUntil(run, () => pipe.mood === "rest")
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
  /** Catches it out of breath, and fells it. */
  const fellNow = (run: Run, kind: Foe["kind"]) => {
    const foe = get(run, kind)
    Object.assign(foe, { mood: "rest", attack: "scale" })
    hurtFoe(run, foe, 10_000, 1)
  }

  /** What is left of the pair just after one of them fell. */
  const fell = (kind: Foe["kind"]) => {
    const run = inFight()
    const [left] = pairOf(run).filter((foe) => foe.kind !== kind)
    fellNow(run, kind)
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
    const open = { mood: "rest", attack: "quarrel", moodSteps: 0 }
    for (const foe of both)
      Object.assign(foe, { health: 1, x: MIDDLE, ...open })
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
    const [, pipe] = pairOf(run)
    pipe.health = 1
    fellNow(run, "huffkin")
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
      fellNow(run, "huffkin")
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
    fellNow(run, "treble")
    expect(run.ending).toBe("won")
  })

  it("hops on her pipe, and can be run under", () => {
    const run = fell("treble")
    const bellows = get(run, "huffkin")
    playUntil(run, () => bellows.attack === "ready")
    Object.assign(bellows, { mood: "windup", attack: "pogo", moodSteps: 0 })
    bellows.x = MIDDLE
    placeHero(run, MIDDLE - 7 * CELL)
    // It runs under him while he is up, and jumps what his landing sends out.
    let isToTheRight = true
    let isUp = false
    for (let i = 0; i < 400 && bellows.mood !== "rest"; i += 1) {
      if (!isUp && bellows.vy < -5) isToTheRight = run.hero.x < bellows.x
      isUp = !bellows.isGrounded
      const jump = isWaveNear(run) || (!run.hero.isGrounded && run.hero.vy < 0)
      play(
        run,
        { jump, right: isUp && isToTheRight, left: isUp && !isToTheRight },
        1,
      )
    }
    expect(bellows.mood).toBe("rest")
    expect(isUnhurt(run)).toBe(true)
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
