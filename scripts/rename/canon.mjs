/*
 * For as long as names change: says the old and the new words of them in one way, so that
 * what is played, drawn and heard can be held against what it was before the names changed.
 */
const SAME = [
  [
    "ringers",
    "heir|family|families|legacy|legacies|ancestor|relative|ringer|guild",
  ],
  ["fellows", "kin|fellows"],
  ["chairwoman", "greatAunt|chairwoman"],
  ["treasurer", "cousin|treasurer"],
  ["keepsake", "heirloom|keepsake"],
]
const cap = (one) => one[0].toUpperCase() + one.slice(1)
const RULES = SAME.flatMap(([to, from]) => {
  const words = from.split("|")
  const capitals = words.map((one) =>
    one.replace(/[A-Z]/g, "_$&").toUpperCase(),
  )
  return [
    [new RegExp(`(?<![A-Za-z])(${words.join("|")})s?(?![a-z])`, "g"), to],
    [new RegExp(`(${words.map(cap).join("|")})s?(?![a-z])`, "g"), cap(to)],
    [
      new RegExp(`(?<![A-Z])(${capitals.join("|")})S?(?![A-Z])`, "g"),
      to.toUpperCase(),
    ],
  ]
})
export const canon = (text) =>
  typeof text === "string"
    ? RULES.reduce((now, [from, to]) => now.replace(from, to), text)
    : text
