import { mettleOf } from "@/src/sim/mettle"
import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { ATTACKS, CHIP_FLIGHT } from "@/src/sim/foes/tollcrabAttacks"
import { STAGGERS } from "@/src/sim/foes/tollcrabMind"
import { clawsOf } from "@/src/sim/foes/tollcrabClaws"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, touchFoes } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { launch } from "@/src/sim/shots"
import { sendBack } from "@/src/sim/shotWays"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createFoe, isRed } from "@/src/sim/stepFoes"
import { dodges } from "../dodger"
import { knackIn } from "../knacks/arena"
import { atBoss as atBossOf, play, playUntil } from "../play"

const bossOf = (run: Run) => run.rooms[run.at].foes[0]

/** A run in which the hero has just walked in on the boss. */
const atBoss = () => atBossOf("bellChamber")
/** The same, once the boss has come down and can be hurt. */
const atLandedBoss = () => {
  const run = atBoss()
  playUntil(run, () => bossOf(run).isGrounded)
  play(run, {}, 1)
  return run
}
/** Lets the boss get on with it, against a hero that nothing hurts. */
const watch = (run: Run, steps: number, each: () => void) => {
  for (let i = 0; i < steps; i += 1) {
    run.hero.safeSteps = 100
    play(run, {}, 1)
    each()
  }
}

describe("the tollcrab", () => {
  it("shuts the doors behind the hero", () => {
    const run = atBoss()
    for (const way of [{ left: true }, { right: true }]) {
      run.hero.safeSteps = 10_000
      play(run, way, 400)
      expect(run.at).toBe(run.castle.boss)
    }
  })

  it("comes down from the ceiling with a thud, before it does anything", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const thuds = (steps: number) =>
      play(run, {}, steps, () => boss.mood !== "idle").filter(
        ({ type }) => type === "thud",
      )
    const top = boss.y
    expect(thuds(10)).toEqual([])
    expect(boss.y).toBeGreaterThan(top)
    expect(boss.isGrounded).toBe(false)
    expect(thuds(1000)).toHaveLength(1)
    expect(boss.isGrounded).toBe(true)
    expect(boss.mood).toBe("windup")
  })

  it("can't be hurt or held up while it comes down", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const undisturbed = atBoss()
    while (!boss.isGrounded) {
      hurtFoe(run, boss, boss.health, 1)
      play(run, {}, 1)
      play(undisturbed, {}, 1)
      expect(boss.y).toBe(bossOf(undisturbed).y)
    }
    expect(run.ending).toBeNull()
    expect(boss.health).toBe(tollcrab.health)
    play(run, {}, 1)
    hurtFoe(run, boss, 1, 1)
    expect(boss.health).toBeLessThan(tollcrab.health)
  })

  /** The boss begins this in the middle of the room, as it is after so many cracks. */
  const beginIn = (run: Run, attack: string, cracks = 0) => {
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
    boss.cracks = cracks
    setMood(boss, "windup")
    return Object.assign(boss, { attack, vx: 0 })
  }
  /** Goes on until the boss is through with what it does, and tells whether it is open. */
  const seeThrough = (run: Run, keys: Partial<Input> = {}) => {
    const boss = bossOf(run)
    const isOver = () => boss.mood === "idle" || boss.mood === "rest"
    playUntil(run, isOver, keys)
    return boss.mood === "rest"
  }
  const LEFT_WALL = CELL
  /** It reels, and lies open. */
  const isReeling = ({ mood, attack }: Foe) =>
    mood === "rest" && STAGGERS.includes(attack)
  const isHurt = ({ hero, stats }: Run) => hero.health < stats.health

  /** All that it begins in so many steps, in turn, if nothing wears it down. */
  const attacksOf = (run: Run, steps: number) => {
    const attacks: string[] = []
    let last = ""
    const { health } = bossOf(run)
    watch(run, steps, () => {
      const { mood, attack } = bossOf(run)
      bossOf(run).health = health
      if (mood === "windup" && last !== "windup") attacks.push(attack)
      last = mood
    })
    return attacks
  }

  const MOODS = ["idle", "windup", "strike", "rest"] as const
  const PARTS = [1, 0.6, 0.3]

  it("feels every blow in full, whatever it does, and from every side", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const lossIn = (what: Partial<Foe>, over = false) => {
      boss.mind = undefined
      Object.assign(boss, { health: tollcrab.health, ...what })
      const { top } = boxOf(boss)
      Object.assign(run.hero, { x: boss.x - 10, y: over ? top : boss.y })
      hurtFoe(run, boss, 10, 1)
      return tollcrab.health - boss.health
    }
    const whole = lossIn({ mood: "idle" })
    expect(whole).toBeGreaterThan(0)
    for (const cracks of [0, 1, 2]) {
      for (const attack of Object.keys(ATTACKS)) {
        for (const mood of MOODS) {
          expect(lossIn({ mood, attack, cracks })).toBe(whole)
          expect(lossIn({ mood, attack, cracks }, true)).toBe(whole)
        }
      }
      expect(lossIn({ mood: "rest", attack: "stars", cracks })).toBeGreaterThan(
        whole,
      )
    }
  })

  /** Blows of this strength, one every few steps, until it has had enough. How many. */
  const hammer = (run: Run, damage: number, pause: number) => {
    const boss = bossOf(run)
    run.hero.x = boss.x + 1.5 * CELL
    let blows = 0
    while (boss.attack !== "clap" && blows < 60) {
      // It does nothing else, and so there is no other reason for anything.
      if (boss.mood !== "idle") setMood(boss, "idle")
      hurtFoe(run, boss, damage, 1)
      blows += 1
      watch(run, pause, () => {})
    }
    return blows
  }

  it("doesn't reel from blows, however many there are", () => {
    for (const attack of ["toll", "scuttle", "peal"]) {
      const run = atLandedBoss()
      const boss = beginIn(run, attack)
      for (let i = 0; i < 12; i += 1) {
        hurtFoe(run, boss, 20, 1)
        watch(run, 6, () => expect(isReeling(boss)).toBe(false))
      }
    }
  })

  it("has enough sooner of stronger blows, and never of a few far apart", () => {
    const light = hammer(atLandedBoss(), 10, 6)
    expect(light).toBeGreaterThan(3)
    expect(hammer(atLandedBoss(), 30, 6)).toBeLessThan(light)
    const run = atLandedBoss()
    for (let i = 0; i < 6; i += 1) {
      hurtFoe(run, bossOf(run), 20, 1)
      // It would run into a wall by itself.
      for (let wait = 0; wait < 5 * STEPS_PER_SECOND; wait += 1) {
        setMood(bossOf(run), "idle")
        watch(run, 1, () => {})
      }
    }
    expect(bossOf(run).mind?.ring).toBeLessThan(0.5)
  })

  describe("the clap of its claws", () => {
    const CLOSE = 1.5 * CELL
    /** Somebody rings its bell to the top from here, and it has just lost its patience. */
    const ringing = (aside = CLOSE) => {
      const run = atLandedBoss()
      const boss = bossOf(run)
      Object.assign(boss, { x: 16 * CELL, attack: "toll" })
      setMood(boss, "idle")
      play(run, {}, 1)
      Object.assign(boss.mind ?? {}, { ring: 1, since: 0 })
      run.hero.x = boss.x + aside
      play(run, {}, 1)
      return { run, boss }
    }
    /** Goes on until it has clapped. The hero stays this far from it. */
    const clapAt = (
      { run, boss }: ReturnType<typeof ringing>,
      aside: number,
      over = 0,
    ) => {
      while (boss.attack === "clap" && !isReeling(boss)) {
        if (boss.mood === "idle") break
        const y = boss.y - over
        Object.assign(run.hero, { x: boss.x + aside, y, vy: 0 })
        play(run, {}, 1)
      }
    }

    it("is for who has rung its bell to the top, and is there yet", () => {
      expect(ringing().boss.attack).toBe("clap")
      expect(ringing(-CLOSE).boss.attack).toBe("clap")
      expect(ringing(10 * CELL).boss.attack).not.toBe("clap")
    })

    it.each([0, 150])(
      "catches who stays there, also %i over the floor, and goes right on",
      (over) => {
        const one = ringing()
        clapAt(one, CLOSE, over)
        expect(isHurt(one.run)).toBe(true)
        expect(isReeling(one.boss)).toBe(false)
        expect(one.boss.mood).toBe("idle")
      },
    )

    it("isn't got away from by only having been hit just before", () => {
      const one = ringing()
      one.run.hero.safeSteps = 10_000
      clapAt(one, CLOSE)
      expect(isReeling(one.boss)).toBe(false)
    })

    it("rings its own bell if nobody is there, and it reels", () => {
      const one = ringing()
      const { health } = one.boss
      clapAt(one, 7 * CELL)
      expect(isReeling(one.boss)).toBe(true)
      expect(one.boss.health).toBe(health)
      expect(isHurt(one.run)).toBe(false)
    })

    it("comes up to who only stands a little aside", () => {
      const { run, boss } = ringing(4 * CELL)
      const { x } = boss
      playUntil(run, () => boss.mood === "strike")
      expect(boss.x).toBeGreaterThan(x)
      playUntil(run, () => boss.mood !== "strike")
      expect(isHurt(run)).toBe(true)
    })

    it("isn't stopped by blows", () => {
      const { run, boss } = ringing()
      const seen: string[] = []
      for (let i = 0; i < 300 && boss.attack === "clap"; i += 1) {
        // Each blow holds the time still for a moment.
        if (i % 12 === 0) hurtFoe(run, boss, 20, 1)
        watch(run, 1, () => seen.push(`${boss.attack} ${boss.mood}`))
      }
      expect(seen).toContain("clap strike")
    })
  })

  describe("after an attack", () => {
    /** It scuttles at somebody in the middle of its hall, as the last thing of a row. */
    const scuttleAt = (isThere: boolean) => {
      const run = atLandedBoss()
      const boss = beginIn(run, "scuttle")
      Object.assign(run.hero, { x: boss.x - 5 * CELL, safeSteps: 0 })
      playUntil(run, () => boss.mood === "strike")
      // Whoever gets away is over it by now.
      if (!isThere) run.hero.safeSteps = 10_000
      playUntil(run, () => boss.mood !== "strike")
      return boss
    }

    it("is out of breath if that missed, and a blow counts for more", () => {
      const boss = scuttleAt(false)
      expect([boss.mood, boss.attack]).toEqual(["rest", "tired"])
      expect(tollcrab.softness?.(boss)).toBeGreaterThan(1)
    })

    it("goes right on if that hit", () => {
      expect(scuttleAt(true).mood).toBe("idle")
    })

    it("goes right on if somebody stood in it who was only just hit", () => {
      const run = atLandedBoss()
      const boss = beginIn(run, "scuttle")
      playUntil(run, () => boss.mood === "strike")
      Object.assign(run.hero, { x: boss.x, safeSteps: 0 })
      playUntil(run, () => isHurt(run))
      beginIn(run, "toll")
      setMood(boss, "strike")
      const { health } = run.hero
      playUntil(run, () => boss.mood !== "strike", {}, 60)
      expect(run.hero.health).toBe(health)
      expect(boss.mood).toBe("idle")
    })
  })

  it("rings higher with each blow, and then falls silent", () => {
    const run = atLandedBoss()
    const rings = Array.from({ length: 4 }, () => {
      hurtFoe(run, bossOf(run), 10, 1)
      watch(run, 6, () => {})
      return bossOf(run).mind?.ring ?? 0
    })
    expect(rings).toEqual(rings.toSorted((a, b) => a - b))
    expect(new Set(rings).size).toBe(rings.length)
  })

  it("catches its breath again and again, and comes at the hero in between", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    playUntil(run, () => boss.mood === "windup")
    let busy = 0
    let still = 0
    watch(run, 6000, () => {
      boss.health = tollcrab.health
      const isBreath = boss.mood === "rest"
      busy = isBreath ? 0 : busy + 1
      expect(busy).toBeLessThan(10 * STEPS_PER_SECOND)
      still = boss.mood === "idle" && boss.vx === 0 ? still + 1 : 0
      expect(still).toBeLessThan(STEPS_PER_SECOND)
    })
  })

  it("harms nobody who touches it while it doesn't strike", () => {
    const touch = (mood: Foe["mood"], attack: string) => {
      const run = atLandedBoss()
      const boss = bossOf(run)
      Object.assign(boss, { mood, attack })
      Object.assign(run.hero, { x: boss.x, y: boss.y, safeSteps: 0 })
      touchFoes(run)
      return isHurt(run)
    }
    expect(touch("idle", "")).toBe(false)
    expect(touch("windup", "scuttle")).toBe(false)
    expect(touch("rest", "scuttle")).toBe(false)
    expect(touch("strike", "hang")).toBe(false)
    expect(touch("strike", "scuttle")).toBe(true)
  })

  it("shows each attack before it mixes them, and begins none twice in a row", () => {
    const attacks = attacksOf(atLandedBoss(), 9000)
    const all = new Set(attacks)
    expect(all).toEqual(new Set(["clapper", "scuttle", "toll", "peal"]))
    expect(new Set(attacks.slice(0, all.size)).size).toBe(all.size)
    attacks.forEach((attack, i) => expect(attack).not.toBe(attacks[i - 1]))
  })

  it("cracks twice as it loses its health, and lets the hero breathe", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const cracked: number[] = []
    while (boss.health > tollcrab.health / 50) {
      boss.health -= tollcrab.health / 50
      const before = boss.cracks
      launch(run, WAVE)
      watch(run, 1, () => {
        if (!run.events.some(({ type }) => type === "crack")) return
        cracked.push(boss.health / tollcrab.health)
        expect(boss.cracks).toBe(before + 1)
        expect(boss.mood).toBe("rest")
        expect(run.shots.filter((shot) => !shot.isFriendly)).toEqual([])
        expect(isReeling(boss)).toBe(true)
      })
    }
    expect(cracked).toHaveLength(2)
    expect(cracked[0]).toBeGreaterThan(0.5)
    expect(cracked[1]).toBeLessThan(0.5)
  })

  it("knows other attacks after each crack", () => {
    const known = [0, 1, 2].map((cracks) => {
      const run = atLandedBoss()
      Object.assign(bossOf(run), { cracks, attack: "crack", turns: 0 })
      bossOf(run).health = tollcrab.health * PARTS[cracks]
      // It has not felt that as one great blow.
      bossOf(run).mind = undefined
      run.hero.x = 12 * CELL
      return new Set(attacksOf(run, 9000))
    })
    expect(known[0]).not.toContain("swing")
    expect(known[1]).toContain("swing")
    expect(known[1]).toContain("hang")
    expect(known[2]).toEqual(
      new Set(["nip", "nipAgain", "pounce", "pounceAgain", "pull"]),
    )
  })

  /** The boss does nothing for as long as a test takes. */
  const letRest = (boss: Foe) => {
    setMood(boss, "rest")
    return Object.assign(boss, { attack: "toll", moodSteps: -10_000 })
  }

  describe("a scuttle", () => {
    const lureTo = (x: number, cracks = 0) => {
      const run = atLandedBoss()
      const boss = beginIn(run, "scuttle", cracks)
      Object.assign(run.hero, { x, safeSteps: 1000 })
      playUntil(run, () => boss.mood === "strike")
      return { run, boss }
    }

    it.each([0, 1])(
      "ends in a wall if it was lured there, crack %i",
      (cracks) => {
        const { run, boss } = lureTo(LEFT_WALL + 2 * CELL, cracks)
        seeThrough(run)
        expect(isReeling(boss)).toBe(true)
        const [claw] = clawsOf({
          ...boss,
          mood: "strike",
          attack: "scuttle",
          moodSteps: 10,
        })
        expect(claw.box.left).toBeLessThanOrEqual(LEFT_WALL)
        expect(claw.box.right).toBeGreaterThan(LEFT_WALL)
        // There is room to hit it from that side too.
        expect(boxOf(boss).left - LEFT_WALL).toBeGreaterThan(run.hero.width)
      },
    )

    it("only goes a little past a hero in the middle", () => {
      const { run, boss } = lureTo(10 * CELL)
      seeThrough(run)
      expect(isReeling(boss)).toBe(false)
      expect(boss.x).toBeLessThan(run.hero.x)
      expect(boss.x).toBeGreaterThan(6 * CELL)
    })

    it.each([
      ["scuttle", 0],
      ["nip", 2],
    ])(
      "can be jumped over, claws and all, by each hero: %s",
      (attack, cracks) => {
        for (const { stats } of Object.values(heroes)) {
          const before = atLandedBoss()
          Object.assign(before, { stats })
          const boss = beginIn(before, attack, cracks)
          Object.assign(before.hero, { x: 5 * CELL, health: stats.health })
          playUntil(before, () => boss.mood === "strike")
          const isCleared = () => {
            const run = structuredClone(before)
            play(run, { jump: true, right: true }, 60)
            const crab = run.rooms[run.at].foes.find(({ id }) => id === boss.id)
            return run.hero.health === stats.health && run.hero.x > crab!.x
          }
          // There is more than one right moment.
          let right = 0
          for (let waited = 0; waited < 50 && right <= 3; waited += 1) {
            if (isCleared()) right += 1
            play(before, {}, 1)
          }
          expect(right).toBeGreaterThan(3)
        }
      },
    )
  })

  const WAVE = {
    look: "wave",
    size: 44,
    damage: 10,
    gravity: 0,
    x: 5 * CELL,
    y: 10 * CELL,
    vx: 0,
    vy: 0,
  } as const

  it("peals chips that come down and break, and one of which can be struck back", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "peal")
    run.hero.safeSteps = 1000
    playUntil(run, ({ shots }) => shots.length > 0)
    letRest(boss)
    const [chip] = run.shots
    expect(chip.look).toBe("chip")
    sendBack(run, chip)
    const { health } = boss
    playUntil(run, ({ shots }) => !shots.includes(chip))
    expect(boss.health).toBeLessThan(health)
    playUntil(run, ({ shots }) => shots.length === 0)
  })

  it("leaves room between two chips", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "peal")
    // By a wall, some of them would fly against that.
    run.hero.x = 10 * CELL
    playUntil(run, ({ shots }) => shots.length > 0)
    letRest(boss)
    const landings = run.shots
      .map(({ x, vx }) => x + vx * CHIP_FLIGHT)
      .toSorted((a, b) => a - b)
    run.hero.x = (landings[1] + landings[2]) / 2
    playUntil(run, ({ shots }) => shots.length === 0)
    expect(isHurt(run)).toBe(false)
  })

  describe("its lifted bell", () => {
    it("tolls a wave each way, and then catches its breath", () => {
      const run = atLandedBoss()
      const boss = beginIn(run, "toll")
      run.hero.safeSteps = 1000
      playUntil(run, ({ shots }) => shots.length > 0)
      const ways = run.shots.map(({ vx }) => Math.sign(vx))
      expect(ways.sort()).toEqual([-1, 1])
      playUntil(run, () => boss.mood !== "strike")
      expect([boss.mood, boss.attack]).toEqual(["rest", "tired"])
    })
  })

  it("tolls waves that a jump clears", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "toll")
    playUntil(run, ({ shots }) => shots.length > 0)
    letRest(boss)
    const isClose = ({ hero, shots }: Run) =>
      shots.some(({ x }) => Math.abs(x - hero.x) < 2.5 * CELL)
    playUntil(run, isClose)
    playUntil(run, ({ shots }) => shots.length === 0, { jump: true })
    expect(isHurt(run)).toBe(false)
  })

  describe("its clapper", () => {
    const throwAt = (cracks: number) => {
      const run = atLandedBoss()
      const boss = beginIn(run, "clapper", cracks)
      Object.assign(run.hero, { x: boss.x - 7 * CELL, facing: 1 })
      playUntil(run, ({ shots }) => shots.length > 0)
      return { run, boss }
    }
    /** Hits it as soon as it is there. */
    const hitBack = (run: Run) => {
      const isNear = ({ shots, hero }: Run) =>
        shots.some((s) => !s.isFriendly && Math.abs(s.x - hero.x) < 200)
      playUntil(run, isNear)
      playUntil(run, ({ shots }) => shots.every((s) => s.isFriendly), {
        attack: true,
      })
    }

    /** Goes on until it reels, or is through with its throw. Tells whether it reels. */
    const waitFor = (run: Run) => {
      const boss = bossOf(run)
      const isThrough = () =>
        isReeling(boss) || (boss.mood === "rest" && boss.attack === "tired")
      playUntil(run, isThrough)
      return isReeling(boss)
    }

    it("is thrown without a red crab behind it, and comes back to that", () => {
      const { run, boss } = throwAt(0)
      const [thrown] = run.shots
      run.hero.safeSteps = 1000
      let farthest = boss.x
      while (run.shots.includes(thrown)) {
        play(run, {}, 1)
        farthest = Math.min(farthest, thrown.x)
      }
      expect(farthest).toBeLessThan(run.hero.x)
      expect(isRed(boss)).toBe(false)
      expect(waitFor(run)).toBe(false)
    })

    it("rings the bell with the crab in it if the hero hits it back", () => {
      const { run, boss } = throwAt(0)
      hitBack(run)
      expect(waitFor(run)).toBe(true)
      expect(boss.health).toBeLessThan(tollcrab.health)
      expect(isHurt(run)).toBe(false)
    })

    it("leaves the crab open and puzzled if somebody takes it", () => {
      const { run, boss } = throwAt(0)
      run.shots = []
      expect(waitFor(run)).toBe(true)
      expect(boss.health).toBe(tollcrab.health)
    })

    /** The hero uses its knack as soon as the clapper is this near. */
    const useKnack = (hero: HeroName, near: number) => {
      const run = atBossOf("bellChamber", {
        heir: { name: "Wren", hero, quirk: "storyteller" },
        stats: heroes[hero].stats,
      })
      playUntil(run, () => bossOf(run).isGrounded)
      play(run, {}, 1)
      const boss = beginIn(run, "clapper")
      Object.assign(run.hero, { x: boss.x - 7 * CELL, facing: 1 })
      playUntil(run, ({ shots }) =>
        shots.some(({ x }) => Math.abs(x - run.hero.x) < near),
      )
      play(run, { spell: true }, 1)
      return { run, isOpen: waitFor(run) }
    }

    it("is rung back by the bellguard", () => {
      const { run, isOpen } = useKnack("bellguard", 1.5 * CELL)
      expect(isOpen).toBe(true)
      expect(isHurt(run)).toBe(false)
    })

    it("is plucked out of the air by the magpie", () => {
      const { run, isOpen } = useKnack("magpie", 2.5 * CELL)
      expect(isOpen).toBe(true)
      expect(isHurt(run)).toBe(false)
    })

    it("is caught by an open flower of the foxglove", () => {
      const run = atBossOf("bellChamber", {
        heir: { name: "Wren", hero: "foxglove", quirk: "storyteller" },
        stats: heroes.foxglove.stats,
      })
      playUntil(run, () => bossOf(run).isGrounded)
      play(run, {}, 1)
      const boss = beginIn(run, "clapper")
      Object.assign(run.hero, { x: boss.x - 9 * CELL, facing: 1 })
      // It grows between the two.
      const { flowers } = knackIn(run, "foxglove")
      flowers.push({
        id: 1,
        x: boss.x - 5 * CELL,
        y: boss.y,
        upX: 0,
        upY: -1,
        steps: 60,
        isOpen: true,
        foe: null,
        holdSteps: 0,
        holdX: 0,
        holdY: 0,
      })
      playUntil(run, ({ shots }) => shots.length > 0)
      expect(waitFor(run)).toBe(true)
      expect(isHurt(run)).toBe(false)
    })

    describe.each(Object.keys(heroes) as HeroName[])(
      "against the %s",
      (hero) => {
        it("is thrown again by the crab after it has cracked, and can be hit back again", () => {
          const run = atBossOf("bellChamber", {
            heir: { name: "Wren", hero, quirk: "storyteller" },
            stats: heroes[hero].stats,
          })
          playUntil(run, () => bossOf(run).isGrounded)
          play(run, {}, 1)
          const boss = beginIn(run, "clapper", 1)
          Object.assign(run.hero, { x: boss.x - 7 * CELL, facing: 1 })
          // A tap may be quicker than the weapon is.
          const tapping = atLandedBoss()
          Object.assign(tapping, { stats: run.stats })
          play(tapping, { attack: true }, 1)
          const { windup } = blowStats(tapping.hero, run.stats)
          /** Swings so that the blow meets it, and lets go of the key in between. */
          const swing = () => {
            const reached = run.shots.some(
              (s) =>
                !s.isFriendly &&
                Math.abs(s.x - run.hero.x) < 2 * CELL + windup * Math.abs(s.vx),
            )
            play(run, { attack: reached && !run.hero.held.attack }, 1)
          }
          const seen = new Set<string>()
          for (let i = 0; i < 400 && !isReeling(boss); i++) {
            swing()
            seen.add(`${boss.mood} ${boss.attack}`)
          }
          // It warns before it throws again.
          expect([...seen]).toContain("windup clapperAgain")
          expect(isReeling(boss)).toBe(true)
          expect(isHurt(run)).toBe(false)
        })
      },
    )
  })

  describe("up on its rope", () => {
    const hangOver = (x: number) => {
      const run = atLandedBoss()
      const floor = bossOf(run).y
      const boss = beginIn(run, "hang", 1)
      run.hero.x = x
      playUntil(run, () => boss.attack === "drop")
      return { run, boss, floor }
    }

    it("follows the hero, warns again, and drops where it hung", () => {
      const { run, boss, floor } = hangOver(8 * CELL)
      expect(boss.mood).toBe("windup")
      expect(boss.y).toBeLessThan(floor - run.hero.height)
      expect(Math.abs(boss.x - run.hero.x)).toBeLessThan(boss.width / 2)
      // There is time to walk out from under it, even for a slow hero.
      const { x } = boss
      playUntil(run, () => boss.mood !== "windup" && boss.isGrounded, {
        right: true,
      })
      expect(boss.x).toBe(x)
      expect(isHurt(run)).toBe(false)
      seeThrough(run)
      expect(isReeling(boss)).toBe(false)
    })

    it("falls down if it cracks up there", () => {
      const { run, boss, floor } = hangOver(8 * CELL)
      boss.health = tollcrab.health * 0.1
      watch(run, 60, () => {})
      expect(boss.attack).toBe("crack")
      expect(boss.y).toBe(floor)
    })
  })

  describe("without its house", () => {
    const outside = () => {
      const run = atLandedBoss()
      const boss = bossOf(run)
      boss.cracks = 1
      boss.health = tollcrab.health * 0.3
      watch(run, 1, () => {})
      expect(boss.cracks).toBe(2)
      playUntil(run, () => boss.mood === "idle", {}, 400)
      run.hero.safeSteps = 0
      return { run, boss, house: run.rooms[run.at].pieces[0] }
    }

    it("leaves it hanging in the middle of the room, where it hurts nobody", () => {
      const { run, boss, house } = outside()
      letRest(boss)
      expect(house.kind).toBe("ownHouse")
      expect(house.x).toBeCloseTo((SCREEN_COLUMNS * CELL) / 2)
      Object.assign(run.hero, { x: house.x, y: boss.y })
      play(run, {}, 30)
      expect(isHurt(run)).toBe(false)
    })

    it("pulls at the rope, and its house swings through the room", () => {
      const { run, boss, house } = outside()
      boss.x = 8 * CELL
      setMood(boss, "windup")
      boss.attack = "pull"
      const xs: number[] = []
      watch(run, 300, () => xs.push(house.x))
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(8 * CELL)
      // And it hangs still again in the end.
      letRest(boss)
      watch(run, 900, () => {})
      expect(house.state).toBe("hangs")
    })

    it.each([false, true])(
      "is hit by its own house if that is struck, also as it swings: %s",
      (isDrawn) => {
        const { run, boss, house } = outside()
        const { hero } = run
        letRest(boss)
        boss.x = house.x + 8 * CELL
        const { health } = boss
        Object.assign(run.hero, { x: house.x - 130, y: boss.y, facing: 1 })
        hero.safeSteps = 1000
        if (isDrawn)
          Object.assign(house, { state: "swings", turn: 0, spin: 0.02 })
        if (isDrawn) hero.x = house.x - 200
        play(run, { attack: true }, 12)
        expect(house.state).toBe("sent")
        playUntil(run, () => boss.health < health)
        expect(isReeling(boss)).toBe(true)
        expect(isHurt(run)).toBe(false)
      },
    )
  })

  describe.each(Object.keys(heroes) as HeroName[])("before the %s", (hero) => {
    it.each([
      ["clap", 0],
      ["toll", 0],
      ["peal", 0],
      ["clapper", 0],
      ["swing", 1],
      ["hang", 1],
      ["pounce", 2],
      ["pull", 2],
    ])(
      "does nothing that legs alone don't get away from: %s",
      (attack, cracks) => {
        for (const cells of attack === "clap" ? [1.5, -1.5] : [4, -9]) {
          const run = atBossOf("bellChamber", {
            heir: { name: "Wren", hero, quirk: "storyteller" },
            stats: heroes[hero].stats,
          })
          run.hero.safeSteps = 10_000
          playUntil(run, () => bossOf(run).mood === "windup")
          const boss = bossOf(run)
          if (cracks === 2) {
            boss.cracks = 1
            boss.health = tollcrab.health * 0.3
            playUntil(run, () => boss.mood === "idle")
          }
          beginIn(run, attack, cracks)
          boss.y = boss.homeY
          Object.assign(run.hero, { x: boss.x - cells * CELL, safeSteps: 0 })
          run.hero.health = run.stats.health
          const isThrough = () => boss.attack === "tired" || isReeling(boss)
          expect(dodges(run, isThrough), `from ${cells} cells`).toBe(true)
        }
      },
    )
  })

  it("isn't thrown about or stopped by blows", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "windup"
    boss.attack = "peal"
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  /** The claw that is farthest out, on the side that it faces or behind. */
  const clawOf = (boss: Foe, way: 1 | -1) => {
    const claws = clawsOf(boss).map(({ box, hurts }) => ({
      ...box,
      hurts,
      x: (box.left + box.right) / 2,
    }))
    const [claw] = claws.sort((a, b) => (b.x - a.x) * boss.facing * way)
    return claw
  }
  /** The boss as it is in this mood, in the middle of the room. */
  const poseIn = (run: Run, mood: Foe["mood"], attack: string, steps = 30) => {
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
    return Object.assign(boss, { mood, attack, moodSteps: steps, vx: 0 })
  }
  /** Puts the hero where a claw is, but clear of the body. */
  const putAt = (run: Run, claw: ReturnType<typeof clawOf>) => {
    const boss = bossOf(run)
    const { hero } = run
    const isRight = claw.x > boss.x
    const edge = isRight ? claw.right : claw.left
    const x = edge + (isRight ? 1 : -1) * (hero.width / 2 - 10)
    Object.assign(hero, { x, y: boss.y, vx: 0, vy: 0, safeSteps: 0 })
    expect(overlaps(boxOf(hero), boxOf(boss))).toBe(false)
  }

  it("has claws that reach out beside its body, one on each side", () => {
    const boss = poseIn(atLandedBoss(), "idle", "")
    const body = boxOf(boss)
    expect(clawsOf(boss)).toHaveLength(2)
    expect(clawOf(boss, 1).left).toBeLessThan(body.left)
    expect(clawOf(boss, -1).right).toBeGreaterThan(body.right)
  })

  it("hurts with a claw in a strike, and with none that only hangs there", () => {
    const touch = (mood: Foe["mood"], attack: string) => {
      const run = atLandedBoss()
      const boss = poseIn(run, mood, attack, 10)
      putAt(run, clawOf(boss, 1))
      touchFoes(run)
      return run.stats.health - run.hero.health
    }
    expect(touch("strike", "scuttle")).toBeGreaterThan(0)
    expect(touch("idle", "")).toBe(0)
    expect(touch("windup", "scuttle")).toBe(0)
    expect(touch("rest", "scuttle")).toBe(0)
  })

  it("is hurt by a blow at a claw that is stretched out", () => {
    const run = atLandedBoss()
    const boss = poseIn(run, "rest", "scuttle", 1)
    const claw = clawOf(boss, 1)
    const { hero, stats } = run
    // The body is out of reach from here, and the claw isn't.
    const x = claw.left - stats.reach + 20
    Object.assign(hero, { x, y: boss.y, facing: 1 })
    expect(x + stats.reach).toBeLessThan(boxOf(boss).left)
    playUntil(run, () => boss.health < tollcrab.health, { attack: true }, 30)
  })

  it("takes a blow that meets its body and a claw only once", () => {
    const run = atLandedBoss()
    const boss = poseIn(run, "rest", "scuttle", 1)
    const { hero, stats } = run
    Object.assign(hero, { x: boxOf(boss).left - 30, y: boss.y, facing: 1 })
    hero.safeSteps = 100
    const events = play(run, { attack: true }, 25)
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
    const { toughness } = mettleOf(run)
    expect(boss.health).toBeCloseTo(tollcrab.health - stats.damage / toughness)
  })

  it("has not lost the castle while there is another", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const other = createFoe("tollcrab", 99, boss.x, boss.y)
    run.rooms[run.at].foes.push(other)
    boss.mood = "rest"
    hurtFoe(run, boss, 10_000, 1)
    expect(run.ending).toBeNull()
    letRest(other)
    playUntil(run, () => other.safeSteps === 0 && other.isGrounded)
    letRest(other)
    hurtFoe(run, other, 10_000, 1)
    expect(run.ending).toBe("won")
  })

  it("wins the run when it falls, and its gold comes to the hero", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "rest"
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("won")
    playUntil(run, () => run.rooms[run.at].loot.length === 0)
    expect(run.gold).toBeGreaterThan(0)
  })
})
