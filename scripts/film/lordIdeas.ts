import { CELL } from "@/src/sim/grid"
import type { IdeaOf } from "@/src/sim/ideas"
import { rooms } from "@/src/sim/rooms"
import { gridWith, readPicture } from "@/src/sim/rooms/template"
import { withIdea } from "../../test/sim/play"
import { inRoom, OF_BOSS, type Press, type Scene } from "./stage"

/* What lords have thought of since they were last met, and somebody who knows the answer. */

/** What Huffkin and Dame Treble have thought of, and somebody who knows the answer. */
const ideaFilms = Object.fromEntries(
  (["rope", "umbrella"] as const).map((idea) => [
    `idea-${idea}`,
    () =>
      inRoom({
        room: "organLoft",
        ...OF_BOSS,
        column: 9,
        skips: 20,
        steps: 560,
        stage(run) {
          withIdea(run, idea)
          run.ringer = { ...run.ringer, quirk: "storyteller" }
          Object.assign(run.castle, { boss: run.at })
        },
        after(_, run) {
          for (const foe of run.rooms[run.at].foes) {
            // They come to it at once.
            foe.turns = Math.max(foe.turns, 1)
          }
        },
        press(_, run) {
          const { foes: both } = run.rooms[run.at]
          const him = both.find(({ kind }) => kind === "huffkin")
          if (!him) return {}
          const away = him.x - run.hero.x
          const left = him.aimY - (him.moodSteps % (him.aimY || 1))
          if (him.attack === "rope" && him.mood === "strike") {
            return { jump: left < 14 && left > 4 }
          }
          const isOpen = him.mood === "rest"
          const isWanted = him.attack === "umbrella" || isOpen
          const near = isOpen ? 150 : 50
          const isFar = isWanted && Math.abs(away) > near
          return {
            left: isFar && away < 0,
            right: isFar && away > 0,
            attack: isOpen && !isFar && run.step % 24 < 3,
          }
        },
      }),
  ]),
)

/** What the eiderdowager has thought of, from when she wakes. */
const againFilm = (idea: IdeaOf<"dryingLoft">, press?: Press) => () =>
  inRoom({
    room: "dryingLoft",
    ...OF_BOSS,
    column: 11,
    steps: 700,
    isEntry: true,
    stage(run) {
      withIdea(run, idea)
      run.ringer = { ...run.ringer, quirk: "storyteller" }
      run.hero.safeSteps = 1e5
    },
    press,
  })

/** Jumps over her each time that she comes, and cuts it before, or doesn't. */
const overElastic =
  (cuts: boolean): Press =>
  (_, run) => {
    const [her] = run.rooms[run.at].foes
    const isNear = Math.abs(her.x - run.hero.x) < 7 * CELL
    const isTight = her.attack === "recoil" && her.mood === "windup"
    return {
      jump: her.mood === "strike" && isNear,
      attack: cuts && isTight && her.moodSteps > 18,
    }
  }

/** The Hundredwight once he has thought about it, and somebody who has the answer. */
const weighFilm = (idea: IdeaOf<"weighHouse">): Scene =>
  inRoom({
    room: "weighHouse",
    ...OF_BOSS,
    column: 3,
    steps: 620,
    isEntry: true,
    stage: (run) => withIdea(run, idea),
    after(at, run) {
      if (at > 0) return
      // Whoever walks in on him is walled in with him.
      run.rooms[run.at].grid = gridWith(readPicture(rooms.weighHouse), [])
      // One that naps would sleep through it.
      run.ringer = { ...run.ringer, quirk: "storyteller" }
    },
    press(at, { hero, rooms: all, at: room, shots }) {
      const [him] = all[room].foes
      if (!him || at < 150) return {}
      const rolling = shots.find(
        ({ look, x, vx, isFriendly }) =>
          (look === "hoop" || look === "wave") &&
          !isFriendly &&
          (hero.x - x) * vx > 0 &&
          Math.abs(hero.x - x) < Math.abs(vx) * 15,
      )
      // It lets the ring go by once, and strikes it as that comes back.
      const isBack = rolling?.look === "hoop" && rolling.vx > 0
      if (rolling) return isBack ? { attack: at % 8 < 3, left: true } : JUMPS
      if (idea === "bowls") return hero.isGrounded ? {} : JUMPS
      // It waits in the pan until Plumb hangs still, and steps out of it.
      const isAimed = him.attack === "plumb" && him.mood !== "windup"
      const to = isAimed ? 5 * CELL : 11 * CELL
      if (Math.abs(hero.x - to) < 12) return {}
      return { left: hero.x > to, right: hero.x < to, jump: !isAimed }
    },
  })

const JUMPS = { jump: true } as const

const againFilms = Object.fromEntries(
  (["bowls", "plumb"] as const).map((idea) => [
    `boss-again-${idea}`,
    () => weighFilm(idea),
  ]),
)

export const lordIdeaFilms: Readonly<Record<string, () => Scene>> = {
  ...ideaFilms,
  ...againFilms,
  ...Object.fromEntries(
    (["stop", "stays"] as const).map((idea) => [
      `again-${idea}`,
      () =>
        inRoom({
          room: "recordHall",
          ...OF_BOSS,
          column: 9,
          steps: 600,
          isEntry: true,
          stage(run) {
            withIdea(run, idea)
            run.ringer = { ...run.ringer, quirk: "storyteller" }
            run.hero.safeSteps = 1e5
          },
        }),
    ]),
  ),
  "again-elastic": againFilm("elastic", overElastic(false)),
  "again-elastic-cut": againFilm("elastic", overElastic(true)),
  "again-springs": againFilm("springs", (at, run) => {
    const [her] = run.rooms[run.at].foes
    const flies = run.shots.some(
      ({ look, isDown, x, y }) =>
        look === "pillow" &&
        !isDown &&
        Math.abs(x - run.hero.x) < 2.4 * CELL &&
        y > run.hero.y - 2 * CELL,
    )
    const isDropping = her.attack === "tuck" && her.mood !== "rest"
    return {
      right: her.attack === "pillows" && her.mood === "strike",
      left: isDropping && her.moodSteps > 8 && her.mood === "windup",
      attack: her.attack === "tuck" && flies && at % 12 < 3,
    }
  }),
}
