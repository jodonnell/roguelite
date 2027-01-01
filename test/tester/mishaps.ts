import { enterRoom } from "@/src/sim/doors"
import { wayHomeIn, waysHomeOf } from "@/src/sim/homeward"
import { callHunter, canCall } from "@/src/sim/hunter/bell"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { arrive } from "@/src/sim/hidden/goIn"
import { lordDoorIn, sillOf } from "@/src/sim/lordDoors"
import { draw, type Keeper, pick } from "@/src/sim/random"
import { quirksOf } from "@/src/sim/quirks"
import { type Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * What a run may have ready for somebody, one after the other and soon, so that two of
 * these things meet. Each is done as the rules do it, and only the way there is left out.
 */

/** Takes the hero to another room, unless the gates are shut or it is over. */
const goTo = (run: Run, room: number) => {
  const [exit] = run.castle.rooms[room].exits
  if (isHeld(run) || !exit || room === run.at) return
  enterRoom(run, room, exit.door)
}

/** Whether nobody gets out of here just now. */
const isHeld = (run: Run) =>
  run.rooms[run.at].siege?.state === "shut" ||
  run.at === run.castle.boss ||
  run.ending !== null ||
  run.passing !== null ||
  run.hidden.going !== null ||
  // Time stands still over the cards and while somebody talks.
  run.finds.offer !== null ||
  !!run.folk.talk ||
  lordDoorIn(run)?.state === "opening"

const putBy = (run: Run, { x, y }: Readonly<{ x: number; y: number }>) =>
  Object.assign(run.hero, { x, y, wasX: x, wasY: y, vx: 0, vy: 0 })

const MISHAPS: Record<string, (run: Run, keeper: Keeper) => void> = {
  basket(run, keeper) {
    const ways = waysHomeOf(run)
    if (isHeld(run) || ways.length === 0) return
    goTo(run, pick(keeper, ways).room)
    const basket = wayHomeIn(run)
    if (basket) putBy(run, basket)
    Object.assign(run.hero, { isGrounded: true, move: "free", takeWait: 6 })
  },
  hunts(run) {
    const hunter = hunterOf(run)
    if (hunter) hunter.appetite = 1
  },
  rings(run) {
    const bell = run.rooms[run.at].pieces.find(
      ({ kind }) => kind === "purseBell",
    )
    if (canCall(run) && bell) callHunter(run, bell)
  },
  bell(run) {
    const at = run.rooms.findIndex(({ pieces }) =>
      pieces.some(({ kind }) => kind === "purseBell"),
    )
    if (at >= 0) goTo(run, at)
  },
  siege(run, keeper) {
    const all = run.rooms.flatMap(({ siege }, at) =>
      siege?.gates.length && siege.state === "open" ? [at] : [],
    )
    if (all.length > 0) goTo(run, pick(keeper, all))
  },
  hides(run, keeper) {
    const { ways } = run.hidden
    if (ways.length > 0 && !isHeld(run)) arrive(run, pick(keeper, ways))
  },
  strays: (run, keeper) => goTo(run, draw(keeper, run.castle.rooms.length)),
  fells(run) {
    for (const foe of run.rooms[run.at].foes) {
      if (kindOf(foe.kind).isBoss) continue
      hurtFoe(run, foe, 1e6, 1, { isMighty: true })
    }
  },
  wounds: (run) => hurtHero(run, run.hero.health * 0.9, 0, "other"),
  knocks(run) {
    const door = run.lordDoors[0]
    if (!door || isHeld(run)) return
    goTo(run, door.room)
    const way = door.side === "left" ? 1 : -1
    putBy(run, { x: sillOf(door) + way * 90, y: door.box.bottom })
    Object.assign(run.hero, { isGrounded: true, move: "free", takeWait: 6 })
  },
  lord(run) {
    const lords = run.rooms[run.at].foes.filter(
      ({ kind }) => kindOf(kind).isBoss,
    )
    for (const lord of lords) {
      hurtFoe(run, lord, lord.health * 0.7, 1, { isMighty: true })
    }
  },
  ends(run) {
    // Whoever falls as the lord does.
    const lords = run.rooms[run.at].foes.filter(
      ({ kind }) => kindOf(kind).isBoss,
    )
    if (lords.length === 0) return
    for (const lord of lords) hurtFoe(run, lord, 1e6, 1, { isMighty: true })
    hurtHero(run, 1e6, 0, "other")
  },
  goes(run) {
    const { way } = run
    if (!way?.isOpen || run.at !== run.castle.boss) return
    const { left, right, bottom } = way.box
    putBy(run, { x: (left + right) / 2, y: bottom })
    run.hero.vx = way.side === "left" ? -12 : 12
  },
}
const mishapNames = Object.keys(MISHAPS)

/** Has one of them happen now and then. Its `step` tells whether one has. */
export const createMishaps = (keeper: Keeper) => {
  let waits = 30
  const told: string[] = []
  return {
    told,
    step(run: Run): boolean {
      if (run.ending) return false
      waits -= 1
      if (waits > 0) return false
      waits = pick(keeper, [1, 3, 10, 40, 120, 250])
      const name = pick(keeper, mishapNames)
      // What has happened in the last step was looked at already.
      run.events = []
      told.push(`${run.step} ${name}`)
      const was = run.at
      MISHAPS[name](run, keeper)
      // What is lying about in the last room is told that the hero has left it.
      if (run.at !== was)
        for (const { react } of quirksOf(run.ringer)) react?.(run)
      return true
    },
  }
}
