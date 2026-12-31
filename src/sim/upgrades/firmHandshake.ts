import type { Upgrade } from "./upgrade"

export const firmHandshake: Upgrade = {
  name: "The Firm Handshake",
  does: "Swing just as they strike: they reel back.",
  joke: "Some people never know when to let go.",
  brings: ["You aren’t hurt, and what was thrown flies back."],
  branch: "hide",
  place: 3,
  isGreat: true,
  levels: 1,
  cost: 2300,
  growth: 1,
  needs: { type: "before", level: 3 },
}
