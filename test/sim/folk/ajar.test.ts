import { describe, expect, it } from "vitest"
import { homeOf, wayHome } from "@/src/sim/folk/ajar"
import type { Guest } from "@/src/sim/folk/folk"
import { createGuest } from "@/src/sim/folk/guests"
import { CELL, cellAt } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { comeInto, newRun, play, playUntil } from "../play"
import { answer, besieged, listen, meet, press, wound } from "./meet"

const gapOf = ({ hero }: Run, { x, y }: Guest) =>
  Math.hypot(hero.x - x, hero.y - y)

const led = (seed = 1) => {
  const { run, guest } = meet("ajar", { seed })
  answer(run, "come")
  return { run, guest }
}
type Led = ReturnType<typeof led>
/** The hero in the room of the wall, which is won, away from the wall itself. */
const atItsWall = (seed = 1): Led & { home: ReturnType<typeof homeOf> } => {
  const { run, guest } = led(seed)
  const home = homeOf(guest)
  comeInto(run, home.room)
  Object.assign(run.rooms[home.room], { foes: [], siege: null })
  run.hero.safeSteps = Infinity
  play(run, {}, 2)
  // In some castles a door is right beside it.
  return guest.state === "home" ? atItsWall(seed + 1) : { run, guest, home }
}
const goTo = (run: Run, { x, y }: { x: number; y: number }) => {
  Object.assign(run.hero, { x, y, vx: 0, vy: 0, isGrounded: true })
  run.hero.wasX = x
  run.hero.wasY = y
}

describe("Ajar", () => {
  it("has a wall in some hall, on firm ground, and another each time", () => {
    const homes = Array.from({ length: 20 }, (_, seed) => {
      const { run, guest } = meet("ajar", { seed })
      const { room, x, y } = homeOf(guest)
      expect(rooms[run.castle.rooms[room].template].kind).toBe("hall")
      const below = cellAt(run.rooms[room].grid, Math.floor(x / CELL), y / CELL)
      expect(["solid", "platform"]).toContain(below)
      return `${room} ${x}`
    })
    expect(new Set(homes).size).toBeGreaterThan(5)
  })

  it.each([0, 50, 100])("isn't at home at the seller's, from %i on", (from) => {
    for (let seed = from; seed < from + 50; seed += 1) {
      const run = newRun({ seed })
      const { seller } = run.finds
      const guest = createGuest(run, "ajar", { room: run.at, x: 0, y: 0 })
      const home = homeOf(guest)
      if (seller?.room !== home.room || seller.y !== home.y) continue
      expect(Math.abs(seller.x - home.x)).toBeGreaterThan(3 * CELL)
    }
  })

  it("follows only who asked it to come along", () => {
    const { run, guest } = meet("ajar")
    const { x } = guest
    play(run, { left: true }, 40)
    expect(guest.x).toBe(x)
  })

  it("walks where the hero has walked, and stops behind it", () => {
    const { run, guest } = led()
    play(run, { left: true }, 40)
    play(run, { right: true, jump: true }, 10)
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, { right: true }, 30)
    play(run, {}, 90)
    expect(gapOf(run, guest)).toBeLessThan(3 * CELL)
    expect(gapOf(run, guest)).toBeGreaterThan(CELL / 2)
    expect(guest.y).toBe(run.hero.y)
  })

  it("comes along through doors", () => {
    const { run, guest } = led()
    comeInto(run, 2)
    run.hero.safeSteps = Infinity
    play(run, {}, 5)
    expect(guest.room).toBe(2)
  })

  it("sits down when the hero is hurt, until that comes back", () => {
    const { run, guest } = led()
    play(run, { left: true }, 30)
    wound(run)
    expect(guest.state).toBe("sits")
    playUntil(run, ({ hero }) => hero.isGrounded && hero.move === "free")
    const { x } = guest
    goTo(run, { x: 2 * CELL, y: run.hero.y })
    play(run, {}, 90)
    expect(guest.x).toBe(x)
    goTo(run, guest)
    play(run, {}, 2)
    expect(guest.state).toBe("follows")
  })

  it("can still be asked in again where it sits", () => {
    const { run, guest } = led()
    guest.state = "sits"
    guest.room = -1
    play(run, {}, 5)
    expect(guest.state).toBe("sits")
  })

  it("leaves the up key alone while it follows", () => {
    const { run } = led()
    press(run, "up")
    expect(run.folk.talk).toBeNull()
  })

  it("is home once it is led to its wall, and opens", () => {
    const { run, guest, home } = atItsWall()
    expect(guest.state).toBe("follows")
    goTo(run, home)
    playUntil(run, () => guest.state === "home", {}, 120)
    expect(guest).toMatchObject({ x: home.x, y: home.y, did: "home" })
    play(run, {}, 200)
    expect(run.gold).toBeGreaterThan(0)
    expect(run.folk.known.ajar?.deeds).toBe(1)
    goTo(run, home)
    expect(listen(run).offers).toEqual([])
  })

  it("isn't put up in the middle of a fight", () => {
    const { run, guest, home } = atItsWall()
    const { rooms: all } = run
    const [somebody] = all.flatMap(({ foes }) => foes)
    all[run.at].foes = [somebody]
    goTo(run, home)
    play(run, {}, 40)
    expect(guest.state).not.toBe("home")
  })

  it("knows the way: each door it points to leads nearer to its wall", () => {
    for (let seed = 0; seed < 10; seed += 1) {
      const run = newRun({ seed })
      const guest = createGuest(run, "ajar", { room: run.at, x: 0, y: 0 })
      const home = homeOf(guest)
      for (let room = 0; room < run.castle.rooms.length; room += 1) {
        // A room behind a room has no way out until one gets into it.
        if (run.rooms[room].doors.length === 0) continue
        let at = room
        for (let doors = 0; at !== home.room; doors += 1) {
          expect(doors).toBeLessThan(run.castle.rooms.length)
          run.at = at
          const way = wayHome(run, guest)
          const next = run.rooms[at].doors.findIndex(({ box }) => {
            const across = (box.left + box.right) / 2
            const down = (box.top + box.bottom) / 2
            return across === way.x && down === way.y
          })
          at = run.castle.rooms[at].exits[next].to
        }
        run.at = at
        expect(wayHome(run, guest)).toMatchObject({ x: home.x })
      }
    }
  })

  it("isn't home while more foes are on their way there", () => {
    const { run, guest, home } = atItsWall()
    const room = run.rooms[home.room]
    room.siege = besieged(room)
    goTo(run, home)
    play(run, {}, 3)
    expect(guest.state).toBe("follows")
    room.siege = null
    goTo(run, home)
    play(run, {}, 3)
    expect(guest.state).toBe("home")
  })
})
