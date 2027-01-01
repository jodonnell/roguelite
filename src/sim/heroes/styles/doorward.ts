import { goesDown, isAsked, startBlow, startPlunge } from "@/src/sim/hero"
import type { Style } from "./style"

/*
 * The one who fights where he is not. With his door in his hands he is slow, and lets
 * them in. Without it he doesn't strike at all: he runs, and his key calls the door.
 */

export const doorward: Style = {
  attack: {
    press(now) {
      const { hero, events } = now
      if (!isAsked(now) || hero.move !== "free") return
      const door = hero.knack?.of === "doorward" ? hero.knack.door : null
      if (door) {
        // A press that comes too soon waits for a moment, as it does for a swing.
        if (door.slam || door.comes || hero.attackWait === 0) return
        hero.attackWait = 0
        door.slam = { steps: 0, struck: [], spins: 0 }
        const { x, y } = door
        const what = { type: "knack", hero: "doorward", what: "creak" } as const
        events.push({ ...what, force: 0, x, y })
        return
      }
      if (goesDown(now)) startPlunge(now)
      else startBlow(now)
    },
  },
}
