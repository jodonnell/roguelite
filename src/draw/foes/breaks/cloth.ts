import type { Break } from "./break"
import { feather } from "./scraps"

/** All that it was stuffed with gets out, and it falls in on itself. */
export const cloth: Break = {
  body: "crumples",
  scraps: [
    {
      glass: feather,
      manner: "flutters",
      count: 8,
      size: 0.85,
      colors: ["#fffaf0", 0, "#fff0dc", 1],
    },
  ],
}
