import { OPAL } from "../secrets/opal"
import type { Shows } from "./show"

/** What is found out, and what the guild does once its window is whole. */
export const secrets = {
  secret(event, { burst, ring, glow, glint, shakeBy }) {
    switch (event.what) {
      case "opens":
        ring(event, 150, OPAL)
        glow(event, 260, OPAL[1])
        burst(event, { count: 14, colors: OPAL, vy: -4, speed: 8, size: 20 })
        break
      case "pane":
      case "again":
        glint(event, 2.4, OPAL[0])
        ring(event, 110, OPAL)
        burst(event, { count: 10, colors: OPAL, vy: -7, speed: 6, size: 16 })
        break
      case "whole":
        for (const reach of [240, 460, 720]) ring(event, reach, OPAL)
        glow(event, 700, OPAL[3])
        burst(event, { count: 30, colors: OPAL, vy: -6, speed: 15, size: 26 })
        shakeBy(10)
        break
      case "ringers":
        for (const reach of [300, 560]) ring(event, reach, OPAL)
        glow(event, 800, OPAL[3])
        shakeBy(16)
        break
      case "strikes":
        ring(event, 420, OPAL)
        burst(event, { count: 12, colors: OPAL, vx: 8, speed: 14, size: 24 })
        shakeBy(9)
        break
    }
  },
  ownThing({ what, words, x, y }, { burst, ring, glow, say }) {
    say(words, { x, y }, { color: OPAL[3] })
    if (what !== "found") return
    ring({ x, y }, 130, OPAL)
    glow({ x, y }, 240, OPAL[3])
    burst({ x, y }, { count: 14, colors: OPAL, vy: -5, speed: 8, size: 18 })
  },
  oddment(event, { burst, ring, glow, glint, say }) {
    switch (event.what) {
      case "opens":
        ring(event, 110, OPAL)
        glow(event, 200, OPAL[3])
        burst(event, { count: 10, colors: OPAL, vy: -5, speed: 7, size: 16 })
        // Nothing else shows what is in the cup.
        if (event.secret === "fullCup")
          say(
            "you hit harder!",
            { x: event.x, y: event.y - 90 },
            { color: OPAL[3] },
          )
        break
      case "whole":
        for (const reach of [200, 380]) ring(event, reach, OPAL)
        glow(event, 460, OPAL[3])
        break
      case "spoon":
        glint(event, 1.8, OPAL[3])
        break
    }
  },
} satisfies Partial<Shows>
