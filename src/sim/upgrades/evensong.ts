import type { Upgrade } from "./upgrade"

export const evensong: Upgrade = {
  name: "Evensong",
  blurb: "After a great toll, the Bellguard’s sword goes on ringing.",
  brings: [
    "The next two blows ring out, and are felt by all around.",
    "The next four do.",
    "Six do, and no shot gets through the sound.",
  ],
  branch: "bellguard",
  place: 1,
  levels: 3,
  cost: 680,
  growth: 1.52,
}
