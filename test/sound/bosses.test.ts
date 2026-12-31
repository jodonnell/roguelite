import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import { newRun, atBoss, enterBoss } from "../sim/play"
import { earOn, only } from "./earOn"

/** Has a boss begin an attack at once, against a hero that nothing hurts. */
const attack = (foe: Foe, name: string) =>
  Object.assign(foe, { attack: name, mood: "windup", moodSteps: 0 })

describe("the Eiderdowager", () => {
  const atHer = () => {
    const run = atBoss("dryingLoft")
    run.hero.safeSteps = 1e6
    const [lady] = run.rooms[run.at].foes
    return { run, lady, ...earOn(run) }
  }

  it("is known as the hero comes in, and then says who she is", () => {
    const run = newRun()
    const { cues, listen, hear } = earOn(run)
    enterBoss(run, "dryingLoft")
    listen()
    expect(only(cues, "bossWoke")).toMatchObject([{ foe: "eiderdowager" }])
    hear(300, () => only(cues, "honk").length > 0)
    expect(only(cues, "honk")).toMatchObject([{ how: "grand" }])
  })

  it("honks low for what is to be jumped, and high for what is not", () => {
    const { run, lady, hear, cues } = atHer()
    attack(lady, "honk")
    const heights = new Map<string, number>()
    hear(600, () => {
      const shots = run.shots.filter(({ look }) => look === "honk")
      const how = only(cues, "honk").at(-1)?.how
      const newest = shots.at(-1)
      if (how && newest) heights.set(how, newest.y)
      return heights.size > 1
    })
    expect(heights.get("high")).toBeLessThan(heights.get("low") ?? 0)
  })

  it("throws all her quills in one sound", () => {
    const { lady, hear, cues } = atHer()
    attack(lady, "quills")
    hear(120, () => lady.mood === "rest")
    const thrown = only(cues, "shot").filter(({ look }) => look === "quill")
    expect(thrown[0].does).toBe("flies")
    expect(thrown[0].count).toBeGreaterThan(1)
  })

  it("comes down as herself, and not as stone", () => {
    const { lady, hear, cues } = atHer()
    attack(lady, "tuck")
    hear(300, () => lady.mood === "rest")
    expect(only(cues, "thud")).toMatchObject([{ foe: "eiderdowager" }])
  })

  it("counts her seams as they burst", () => {
    const { run, lady, hear, cues } = atHer()
    hear(300, () => lady.mood === "windup")
    for (const part of [0.6, 0.3]) {
      lady.safeSteps = 0
      hurtFoe(run, lady, Math.max(0, lady.health - part * 1100), 1)
      hear(100)
    }
    expect(only(cues, "seam").map(({ seams }) => seams)).toEqual([1, 2])
  })
})

describe("Huffkin and Dame Treble", () => {
  const atThem = () => {
    const run = atBoss("organLoft")
    run.hero.safeSteps = 1e6
    const { foes } = run.rooms[run.at]
    const of = (kind: string) => {
      const foe = foes.find((one) => one.kind === kind)
      if (!foe) throw new Error(kind)
      return foe
    }
    const [him, her] = [of("huffkin"), of("treble")]
    return { run, him, her, ...earOn(run) }
  }
  const strike = (foe: Foe, name: string) =>
    Object.assign(foe, { attack: name, mood: "strike", moodSteps: 0 })

  it("are less in tune each time that he pumps, and begin anew", () => {
    const { him, her, hear, cues } = atThem()
    for (let i = 0; i < 2; i += 1) {
      strike(him, "chord")
      strike(her, "chord")
      hear(400, () => him.mood === "rest")
    }
    const pumps = only(cues, "pump").map(({ nth }) => nth)
    expect(pumps).toEqual([0, 1, 2, 0, 1, 2])
  })

  it("are both heard to quarrel, until they are done", () => {
    const { him, her, hear, cues } = atThem()
    him.x = her.x - 300
    him.facing = 1
    strike(him, "barge")
    hear(400, () => him.attack === "quarrel")
    const grumbling = only(cues, "foeRest").map(({ foe }) => foe)
    expect(new Set(grumbling)).toEqual(new Set(["huffkin", "treble"]))
  })

  it("yodel low for what is to be jumped, and high for what is not", () => {
    const { run, her, hear, cues } = atThem()
    strike(her, "yodel")
    hear(400, () => her.mood === "rest")
    const yodels = only(cues, "shot").filter(({ does }) => does === "hangs")
    expect(yodels.length).toBe(4)
    expect(new Set(yodels.map(({ look }) => look))).toEqual(
      new Set(["groan", "squeal"]),
    )
    expect(run.ending).toBe(null)
  })

  it("clang where she falls, and not where he stands", () => {
    const { run, her, hear, cues } = atThem()
    her.isGrounded = true
    run.hero.x = her.x + 200
    strike(her, "timber")
    hear(60, () => her.mood === "rest")
    expect(only(cues, "thud")).toMatchObject([
      { foe: "treble", attack: "timber" },
    ])
  })

  it("are in tune only when both are gone", () => {
    const { run, him, her, hear, listen, cues } = atThem()
    hear(200)
    him.mood = "rest"
    hurtFoe(run, him, 1e5, 1)
    listen()
    hear(200)
    expect(only(cues, "foeFell").length).toBe(1)
    expect(only(cues, "inTune")).toEqual([])
    her.mood = "rest"
    hurtFoe(run, her, 1e5, 1)
    listen()
    expect(only(cues, "inTune").length).toBe(1)
  })
})
