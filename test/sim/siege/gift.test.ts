import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"

const gatedIn = ({ rooms }: Run) =>
  rooms.flatMap(({ siege }, room) => (siege?.gates.length ? [room] : []))

/** Goes into a room, and fights until its gates are open again. */
const winRoom = (run: Run, at: number) => {
  const { exits } = run.castle.rooms[at]
  const exit = exits.find(({ to }) => to !== run.castle.boss) ?? exits[0]
  enterRoom(run, at, exit.door)
  run.hero.safeSteps = 1e6
  const room = run.rooms[at]
  const home = room.siege?.homes.find(
    ({ isGrounded, vy }) => !isGrounded && !vy,
  )
  Object.assign(run.hero, { x: home?.x, y: home?.y, vx: 0, vy: 0 })
  playUntil(run, () => room.siege?.state === "shut")
  const isOpen = () => {
    for (const foe of room.foes) {
      Object.assign(foe, { safeSteps: 0, isWarded: false, mood: "rest" })
      hurtFoe(run, foe, 1000, foe.facing)
    }
    return room.siege?.state === "won"
  }
  playUntil(run, isOpen)
  play(run, {}, 1)
}
const chestIn = (run: Run, at: number) =>
  run.rooms[at].props.find(({ kind }) => kind === "chest")
/** The treasure rooms with a chest. */
const treasuresIn = (run: Run) =>
  run.castle.rooms.flatMap(({ template }, at) =>
    rooms[template].kind === "treasure" && chestIn(run, at) ? [at] : [],
  )

/** Goes to the chest of a treasure room, and strikes until it breaks. */
const breakChest = (run: Run, at: number) => {
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  const room = run.rooms[at]
  const chest = chestIn(run, at)
  if (!chest) throw new Error("There is no chest")
  Object.assign(chest, { hits: 1 })
  playUntil(
    run,
    () => {
      Object.assign(run.hero, { x: chest.x - 30, y: chest.y, facing: 1 })
      return !room.props.includes(chest)
    },
    { attack: true },
  )
  play(run, {}, 1)
}
const bundlesIn = (run: Run, at: number) =>
  run.finds.bundles.filter(({ room }) => room === at)

/** The ringers for whom finds are open, and whose castle isn't all open yet. */
const YOUNG = [2, 3, 5, 7]
const runsOf = (gone: number, part = 0) =>
  [1, 2, 3, 4].map((seed) => newRun({ gone, seed, part }))

describe("the first hall that shuts", () => {
  it("leaves a bundle of finds, and no other hall does", () => {
    for (const run of YOUNG.flatMap((gone) => runsOf(gone))) {
      const [first, ...others] = gatedIn(run)
      winRoom(run, first)
      expect(bundlesIn(run, first)).toHaveLength(1)
      for (const room of others) {
        winRoom(run, room)
        expect(bundlesIn(run, room)).toEqual([])
      }
    }
  })

  it("is there for every ringer who can have one", () => {
    for (const run of YOUNG.flatMap((gone) => runsOf(gone))) {
      expect(gatedIn(run)).not.toEqual([])
    }
  })

  it("has it lie where it is opened, clear of the hoard", () => {
    for (const run of YOUNG.flatMap((gone) => runsOf(gone))) {
      const [first] = gatedIn(run)
      winRoom(run, first)
      const [bundle] = bundlesIn(run, first)
      const hoard = run.rooms[first].props.find(({ kind }) => kind === "hoard")
      if (hoard) {
        const away = Math.hypot(hoard.x - bundle.x, hoard.y - bundle.y)
        expect(away).toBeGreaterThan(run.hero.width)
      }
      play(run, {}, 60)
      Object.assign(run.hero, { x: bundle.x, y: bundle.y, isGrounded: true })
      play(run, {}, 2)
      play(run, { up: true }, 1)
      expect(run.finds.offer?.cards).toHaveLength(3)
    }
  })

  it("leaves none if the chest of a treasure room had one before", () => {
    const all = YOUNG.flatMap((gone) => runsOf(gone))
    const some = all.filter((run) => treasuresIn(run).length > 0)
    expect(some).not.toEqual([])
    for (const run of some) {
      const [at] = treasuresIn(run)
      const [first] = gatedIn(run)
      breakChest(run, at)
      expect(bundlesIn(run, at)).toHaveLength(1)
      winRoom(run, first)
      expect(bundlesIn(run, first)).toEqual([])
    }
  })

  it("leaves none for the first ringers, nor further in", () => {
    for (const run of [...runsOf(0), ...runsOf(1), ...runsOf(9, 1)]) {
      for (const room of gatedIn(run).slice(0, 1)) {
        winRoom(run, room)
        expect(bundlesIn(run, room)).toEqual([])
      }
    }
  })
})
