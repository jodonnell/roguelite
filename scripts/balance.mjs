/*
 * Has bots play whole runs by the rules of the game, and tells how they fared.
 *
 *   npm run balance                 all of it, which takes long: rather ask for a part
 *   npm run balance legacies        heir after heir, until the boss is beaten
 *   npm run balance evenings        only the first six heirs of many families, and which
 *                                   of them get to the first lord
 *   npm run balance way             the first six heirs on their way to the first lord: as
 *                                   they live, if nobody went home, and if they only ran.
 *                                   `way 2 from=32` plays 32 more families than the first 32,
 *                                   and `heirs=1` only the first heir of each
 *   npm run balance early           each hero as heir 1, 4 and 8 of its family, up to the
 *                                   first lord, and how much of all harm comes from
 *                                   running into foes. Nobody goes home. `heir=4` is only
 *                                   about that one, and with `runners` they only run
 *   npm run balance stay            what an early heir brings home that goes as soon as it
 *                                   has 300 gold, once it is hurt as well, or never before
 *                                   the first lord is beaten
 *   npm run balance parts           how each part of the castle goes, on a way from the
 *                                   top, and for whoever sets out right there
 *   npm run balance deep            each part by itself, up to its lord and against it, for
 *                                   a family that has just got there and for a strong one,
 *                                   and for who only runs. `part=3` is only about that one,
 *                                   and `runners` only about young ones that run
 *   npm run balance climb           how hard each fight on the way to the boss is, and
 *                                   what the castle and the boss cost in all
 *   npm run balance heroes          each hero, with more and more gold spent
 *   npm run balance bosses          each boss by itself, also against mere mashing
 *   npm run balance matches         each hero against each boss, from its door on
 *   npm run balance weapons         each hero with each of its weapons, against three lords
 *   npm run balance spells          each found spell, against each boss
 *   npm run balance foes            what each foe and each room costs
 *   npm run balance upgrades        what each upgrade brings by itself
 *   npm run balance hen             families that go on until the whole tail of the hen is
 *                                   theirs: what they bring home, and when they buy
 *   npm run balance grind           what each of the first twenty heirs finds at the hen, and
 *                                   buys: `heirs=30` plays more of them. GRIND_LOG=file
 *                                   writes down each visit, as soon as it is over. With
 *                                   VOWS=hat, score, gold or first before it, each ringer
 *                                   promises that, and with VOWS=none nobody does
 *   npm run balance finds           what each find brings to whoever begins with it
 *   npm run balance candles         families that go on after the first win, with
 *                                   more and more candles at the gate
 *   npm run balance gear            what each set brings
 *   npm run balance pieces          what each piece brings, beside feathers for its price
 *   npm run balance tiers           the same for each tier, at the lord of its part
 *   npm run balance blueprints      which heir finds the first, brings it home and has it made,
 *                                   and where they are. `heirs=6` and `from=12` as with `way`,
 *                                   and with `plain` the family has none of them made
 *   npm run balance lures           what it brings to lure foes to a gong, an iron or a ram
 *   npm run balance unhurt          whether each boss can be beaten with no upgrade
 *                                   and without a scratch, by each hero
 *   npm run balance hunter          how often the hunter comes, by part and by gold, whom
 *                                   it fells and who beats it
 *   npm run balance gold            what a run brings, for who fights and for who runs past
 *                                   all that it can, by what was spent before
 *   npm run balance fair            how many seconds each kind of foe takes, for the table in
 *                                   src/sim/fairSeconds.ts. `gold` tells how fair it is
 *   npm run balance me              how like a player who was watched each level is, in the
 *                                   first part and at its lord, with what that player had.
 *                                   `me player '{"care":2}'` tries other knobs of `player`
 *   npm run balance journey         run after run as that player would: how many until each
 *                                   lord is met and beaten, what fells it, how it does with
 *                                   each hero, and what comes home. `runs=40` plays so many
 *                                   of each family, `timid` goes home with the first upgrade,
 *                                   and `JOURNEY_LOG=file` keeps all runs
 *   npm run balance tries           how often that player has to fight each lord until it has
 *                                   learnt to beat him, and how long the fights are
 *   npm run balance pacing          what the castles of a family hold, one after the
 *                                   other, and how long they take
 *
 * With `decent`, `beginner` or `expert` after it, only those families play.
 * With `bellChamber`, `organLoft`, `dryingLoft`, `topDrawer`, `weighHouse` or `recordHall` after it, families only meet
 * that boss, and `bosses` and `matches` are only about that one.
 * With the name of a hero after it, `heroes`, `matches`, `weapons` and `unhurt` only play that one.
 * With the name of a spell after `spells`, only that one is measured.
 * With `greedy` or `timid` after `legacies`, nobody goes home, or each as soon as it has
 * enough for an upgrade. Without, they go once they have, and half of their health is gone.
 * `BOT_OUT=name` in front of it lets two of these run at once.
 * A number after that plays so many times as much: `npm run balance foes 3`.
 * The bots are in test/bot/. The same rules give the same numbers every time.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"
import { build } from "vite"
import { waysFolder } from "./botWays.mjs"
// It lets Node read the code of the game as it is.
import "../test/setup/load.ts"

const root = fileURLToPath(new URL("..", import.meta.url))
const outDir = `${root}node_modules/.cache/${process.env.BOT_OUT ?? "bot"}`
/** What families have spent as they come to each part, and how many heirs they have lost. */
const FAMILIES = {
  young: [
    { spent: 300, gone: 2 },
    { spent: 3000, gone: 9 },
    { spent: 7000, gone: 10 },
    { spent: 14_000, gone: 14 },
    { spent: 20_000, gone: 15 },
  ],
  strong: [10_000, 15_000, 25_000, 35_000, 45_000].map((spent) => ({
    spent,
    gone: 20,
  })),
}

/** What the player who was watched had spent, about, as it first met a lord. */
const FOR_FIRST_LORD = 1500

const sections = [
  "legacies",
  "evenings",
  "way",
  "early",
  "stay",
  "parts",
  "deep",
  "climb",
  "heroes",
  "bosses",
  "matches",
  "weapons",
  "spells",
  "foes",
  "upgrades",
  "hen",
  "grind",
  "finds",
  "candles",
  "gear",
  "pieces",
  "tiers",
  "blueprints",
  "unhurt",
  "lures",
  "hunter",
  "hoard",
  "cunning",
  "gold",
  "fair",
  "pacing",
  "me",
  "journey",
  "tries",
]
const wanted = sections.filter((name) => process.argv.includes(name))
const isWanted = (name) => wanted.length === 0 || wanted.includes(name)
const times = Number(process.argv.find((word) => Number(word) > 0) ?? 1)
const numberAfter = (word, otherwise) =>
  Number(
    process.argv.find((one) => one.startsWith(word))?.slice(word.length) ??
      otherwise,
  )

const HEROES = [
  "angler",
  "beekeeper",
  "bellguard",
  "doorward",
  "foxglove",
  "grandmother",
  "magpie",
  "miller",
  "warhorse",
]
/** What an early heir has: it may have bought little by then. */
const EARLY = [
  { heir: 1, levels: {} },
  { heir: 4, levels: { porridge: 1, quiltedVest: 1, whetstone: 1 } },
  { heir: 8, levels: { porridge: 3, quiltedVest: 2, whetstone: 2 } },
]
const QUIRKS = [
  "featherlight",
  "hiccups",
  "holeInPocket",
  "mothFriend",
  "springHeels",
  "storyteller",
]
const OF_HEROES = {
  backPocket: "magpie",
  bakersDozen: "miller",
  barnacles: "angler",
  doorKnocker: "doorward",
  dripDrip: "beekeeper",
  evensong: "bellguard",
  leakySack: "miller",
  longLook: "grandmother",
  looseShoe: "warhorse",
  looseStitch: "grandmother",
  nestEgg: "magpie",
  politeHelm: "bellguard",
  rudeFlowers: "foxglove",
  secondHelpings: "foxglove",
  secondWave: "angler",
  sixthBee: "beekeeper",
  thunderHooves: "warhorse",
  welcomeMat: "doorward",
}
/** Each is a file. */
const UPGRADES = readdirSync(`${root}src/sim/upgrades`)
  .map((file) => file.replace(".ts", ""))
  .filter((name) => !["index", "tree", "upgrade"].includes(name))
/** Each has a picture under its own name. These beside them are of all. */
const NO_FINDS = [
  "colors",
  "crowds",
  "index",
  "look",
  "placed",
  "scenes",
  "stage",
]
const FINDS = readdirSync(`${root}src/draw/finds`)
  .map((file) => file.replace(".ts", ""))
  .filter((name) => !NO_FINDS.includes(name))
/** Each weapon that was made for a hero, which its file names. */
const WEAPONS = readdirSync(`${root}src/sim/weapons`).flatMap((file) => {
  if (!file.endsWith(".ts")) return []
  const text = readFileSync(`${root}src/sim/weapons/${file}`, "utf8")
  const hero = /^ {2}hero: "(\w+)"/m.exec(text)?.[1]
  return hero ? [{ name: file.replace(".ts", ""), hero }] : []
})
const SPELLS = [
  "afraidOfItsShadow",
  "downToTheWick",
  "flightOfStools",
  "paperDart",
  "secondBestTeeth",
  "somebodysBathtub",
  "springCabbage",
  "stillLife",
  "stitchInTime",
  "takeItBack",
  "wrongWayUp",
]
/** The pieces of each set, by where they are worn. */
const SETS = {
  nightPorter: {
    head: "knockerCap",
    body: "hingedWaistcoat",
    hand: "doorstopFist",
    keepsake: "wrongKeys",
  },
  latePost: {
    head: "envelopeHat",
    hand: "stampGlove",
    feet: "puddleSkippers",
    keepsake: "unpostedLetter",
  },
  sundayBell: {
    head: "bellBonnet",
    body: "ropeGirdle",
    hand: "clapperMitt",
    feet: "stoneClogs",
  },
  lamplighter: {
    head: "lanternHat",
    body: "mothCoat",
    feet: "ladderBoots",
    keepsake: "jarOfDusk",
  },
  lastFair: {
    head: "paperCrown",
    body: "barkersWaistcoat",
    hand: "quoitCuff",
    keepsake: "goldfishBowl",
  },
  smallHours: {
    head: "snufferHat",
    body: "drippingCloak",
    hand: "burntMitten",
    feet: "coldSlippers",
  },
  skittleAlley: {
    head: "kingpinHat",
    hand: "threeHoledMitten",
    feet: "borrowedSlippers",
    keepsake: "scoreSlate",
  },
  kiteWeather: {
    head: "windsockCap",
    body: "kiteJacket",
    feet: "tiptoeShoes",
    keepsake: "spoolOfString",
  },
}
const isNamed = HEROES.some((hero) => process.argv.includes(hero))
const PLAYED = HEROES.filter((hero) => !isNamed || process.argv.includes(hero))
const BOSSES = [
  "bellChamber",
  "organLoft",
  "wakingRoom",
  "dryingLoft",
  "topDrawer",
  "weighHouse",
  "longRoofs",
  "longTable",
  "recordHall",
  "lastWill",
]
// The rules import each other in circles, and have to be loaded from this end.
await import("../src/sim/run.ts")
const { partOfLord } = await import("../src/sim/parts.ts")
const PART_OF = Object.fromEntries(
  BOSSES.map((room) => [room, Math.max(0, partOfLord(room))]),
)
const boss = BOSSES.find((room) => process.argv.includes(room))
/** With five parts, a run of theirs takes long to play. */
const MOST_HEIRS = 16

await build({
  root,
  logLevel: "error",
  build: { ssr: "test/bot/worker.ts", outDir, emptyOutDir: true },
})
process.env.BOT_WAYS = waysFolder(root)

const { habitsOf } = await import("../test/bot/habits.ts")

const workers = Array.from(
  { length: availableParallelism() },
  // One that fails takes everything down with it, and says why.
  () =>
    new Worker(`${outDir}/worker.js`).on("error", (error) => {
      throw error
    }),
)

/** Has all the workers play these, and gives what came of each. */
const playAll = async (jobs, tell = () => {}) => {
  const results = []
  let next = 0
  await Promise.all(
    workers.map(
      (worker) =>
        new Promise((resolve) => {
          let job
          const go = () => {
            job = next
            next += 1
            if (job < jobs.length) worker.postMessage(jobs[job])
            else {
              worker.off("message", take)
              resolve()
            }
          }
          const take = (found) => {
            results[job] = found
            tell(found, job)
            go()
          }
          worker.on("message", take)
          go()
        }),
    ),
  )
  return results
}

const runs = (
  count,
  { hero, spent = 0, level = "decent", levels = {}, from = 0, ...more },
) =>
  Array.from({ length: count * times }, (_, i) => ({
    kind: "run",
    spent,
    setting: {
      random: 1000 + (from + i) * 7919,
      heir: {
        name: "Bot",
        hero: hero ?? HEROES[i % HEROES.length],
        quirk: QUIRKS[i % QUIRKS.length],
      },
      levels,
      level,
      ...more,
    },
  }))

const sum = (list) => list.reduce((a, b) => a + b, 0)
const mean = (list) => (list.length > 0 ? sum(list) / list.length : NaN)
const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1]
const part = (list, is) => mean(list.map((one) => (is(one) ? 1 : 0)))
const percent = (value) =>
  Number.isNaN(value) ? "-" : `${Math.round(value * 100)}%`
const round = (value, digits = 0) =>
  Number.isNaN(value) ? "-" : value.toFixed(digits)

const print = (title, rows) => {
  console.log(`\n### ${title}\n`)
  const heads = Object.keys(rows[0])
  const lines = [heads, ...rows.map((row) => heads.map((h) => String(row[h])))]
  const wide = heads.map((_, i) => Math.max(...lines.map((l) => l[i].length)))
  const line = (cells) =>
    `| ${cells.map((cell, i) => cell.padEnd(wide[i])).join(" | ")} |`
  const [first, ...rest] = lines
  console.log(line(first))
  console.log(line(wide.map((width) => "-".repeat(width))))
  for (const one of rest) console.log(line(one))
}

const didWin = ({ ending }) => ending === "won"
const countBy = (list, keyOf) => {
  const groups = new Map()
  for (const one of list) {
    const key = keyOf(one)
    groups.set(key, [...(groups.get(key) ?? []), one])
  }
  return [...groups].sort((a, b) => b[1].length - a[1].length)
}
const touchOf = (hits) =>
  sum(hits.filter((hit) => hit.isTouch).map((hit) => hit.damage)) /
  sum(hits.map((hit) => hit.damage))

const killersOf = (list) =>
  countBy(
    list.filter(({ killer }) => killer),
    ({ killer }) => killer,
  )
    .slice(0, 4)
    .map(([killer, { length }]) => `${killer} ${length}`)
    .join(", ")

/** How a group of runs went, in one row. */
/** What each part of the castle does to those who come into it. */
const printParts = (title, list) => {
  const legs = list.flatMap((run) => run.legs)
  const rows = BOSSES.flatMap((_, at) => {
    const here = legs.filter((leg) => leg.part === at)
    const through = here.filter(({ hasBeaten }) => hasBeaten)
    const lords = here.filter(({ isAtBoss }) => isAtBoss)
    const shareOf = (all, valueOf) => percent(mean(all.map(valueOf)))
    if (here.length === 0) return []
    return {
      part: at + 1,
      "come in": `${here.length} of ${list.length}`,
      "with health": shareOf(here, ({ healthAtStart }) => healthAtStart),
      "at its boss": percent(part(here, ({ isAtBoss }) => isAtBoss)),
      "health there": shareOf(lords, ({ healthAtBoss }) => healthAtBoss),
      "beat it": percent(part(lords, ({ hasBeaten }) => hasBeaten)),
      "health left": shareOf(through, ({ healthLeft }) => healthLeft),
      "get through": percent(part(here, ({ hasBeaten }) => hasBeaten)),
      "minutes if through": round(
        mean(through.map(({ steps }) => steps / 3600)),
        1,
      ),
      "gold if through": round(mean(through.map(({ gold }) => gold))),
    }
  })
  print(title, rows)
}

const summary = (list) => ({
  won: percent(part(list, didWin)),
  "at the boss": percent(part(list, ({ isAtBoss }) => isAtBoss)),
  "rooms cleared": round(mean(list.map((run) => run.roomsCleared)), 1),
  "rooms fought in": round(mean(list.map((run) => run.fights)), 1),
  "seconds fought": round(mean(list.map((run) => run.foughtSteps / 60))),
  minutes: round(mean(list.map((run) => run.steps / 3600)), 1),
  gold: round(mean(list.map((run) => run.gold))),
  "health at boss": percent(
    mean(list.filter((run) => run.isAtBoss).map((run) => run.healthAtBoss)),
  ),
  "boss left": percent(
    mean(list.filter((run) => run.isAtBoss).map((run) => run.bossLeft)),
  ),
  "boss fight, won": `${round(
    mean(list.filter(didWin).map((run) => run.bossSteps / 60)),
  )} s`,
  "felled by": killersOf(list),
})

if (isWanted("hunter")) {
  const levels = ["beginner", "decent", "expert"]
  const named = levels.filter((level) => process.argv.includes(level))
  for (const level of named.length > 0 ? named : ["decent"]) {
    // Families take long, so these are heirs of some that have spent more and more.
    const all = [700, 2500, 7000, 16000].flatMap((spent, i) =>
      runs(9, { spent, level, gone: 2 + i * 3 }),
    )
    const heirs = (await playAll(all)).flat()
    const legs = heirs.flatMap((run) => run.legs).filter(({ hunter }) => hunter)
    const tell = (list) => ({
      times: list.length,
      minutes: round(mean(list.map(({ steps }) => steps / 3600)), 1),
      "it comes": round(mean(list.map(({ hunter }) => hunter.came.length)), 2),
      "takes its shape": round(mean(list.map(({ hunter }) => hunter.met)), 2),
      "is shaken off": round(mean(list.map(({ hunter }) => hunter.shaken)), 2),
      "health it takes": round(mean(list.map(({ hunter }) => hunter.lost))),
      beaten: list.filter(({ hunter }) => hunter.isBeaten).length,
    })
    print(
      `${level}: the hunter, part by part`,
      BOSSES.flatMap((_, at) => {
        const here = legs.filter((leg) => leg.part === at)
        return here.length > 0 ? { part: at + 1, ...tell(here) } : []
      }),
    )
    const golds = legs.flatMap(({ hunter }) => hunter.came)
    const shares = [0, 300, 800, 1500, 2500, Infinity]
    console.log(
      `\nGold when it came: ${shares
        .slice(1)
        .map((to, i) => {
          const count = golds.filter((g) => g >= shares[i] && g < to).length
          return `${shares[i]}${to === Infinity ? "+" : `-${to}`}: ${count}`
        })
        .join(", ")}`,
    )
    const fallen = heirs.filter(({ ending }) => ending === "fallen")
    const its = fallen.filter(({ killer }) => killer === "vespergilt")
    console.log(
      `It felled ${its.length} of ${heirs.length} heirs, ${heirs.filter((run) => run.ending === "lost").length} got lost, ${heirs.filter(didWin).length} won. Felled by: ${killersOf(heirs)}.`,
    )
  }
}

if (isWanted("cunning")) {
  // Whether it can still be beaten once it knows all of its tricks.
  const rows = []
  for (const isTaught of [false, true]) {
    for (const cunning of isTaught ? [3, 6] : [0, 1, 3, 4, 6]) {
      const spent = 5000
      const kept = HEROES.slice(0, cunning).map((hero) => {
        return { hero, name: "Bot", gold: 300 }
      })
      const hoard = { gold: 300 * cunning, kept, cunning }
      const more = { felled: cunning, taken: 300 * cunning, returned: [] }
      const jobs = runs(81, { spent, hoard: { ...hoard, ...more } }).map(
        (job) => ({
          ...job,
          kind: "duel",
          hands: "decent",
          gold: 400,
          isTaught,
        }),
      )
      const duels = (await playAll(jobs)).flat()
      const by = {}
      for (const duel of duels) {
        for (const [attack, count] of Object.entries(duel.by)) {
          by[attack] = (by[attack] ?? 0) + count
        }
      }
      rows.push({
        "knows the trap": isTaught,
        cunning,
        "beat it": percent(part(duels, ({ isWon }) => isWon)),
        "left of it": percent(mean(duels.map(({ left }) => left))),
        hits: round(mean(duels.map(({ hits }) => hits)), 1),
        seconds: round(mean(duels.map(({ steps }) => steps / 60))),
        "hit by": Object.entries(by)
          .map(([name, count]) => `${name} ${count}`)
          .join(", "),
      })
      console.log(JSON.stringify(rows.at(-1)))
    }
  }
  print(
    "decent: duels to the end with the hunter, by what it has learned",
    rows,
  )
}

if (isWanted("fair")) {
  const words = (path) =>
    readdirSync(`${root}src/sim/${path}`).map((file) => file.replace(".ts", ""))
  const table = readFileSync(`${root}src/sim/fairSeconds.ts`, "utf8")
  const kinds = [...table.matchAll(/^ {2}(\w+): \{ alone/gm)].map(([, k]) => k)
  const lords = words("champions").filter((name) => kinds.includes(name))
  const cases = [
    ...kinds.map((foe) => ({ foe, isCrowned: false })),
    ...lords.map((foe) => ({ foe, isCrowned: true })),
  ]
  const named = cases.filter(({ foe }) => process.argv.includes(foe))
  const chosen = named.length > 0 ? named : cases
  const jobs = chosen.flatMap((one) =>
    runs(18, {}).map(({ setting }) => ({ kind: "fair", setting, ...one })),
  )
  const all = (await playAll(jobs)).map((seconds, i) => ({
    ...jobs[i],
    seconds,
    hero: jobs[i].setting.heir.hero,
  }))
  const won = all.filter(({ seconds }) => seconds !== null)
  const timeOf = ({ foe, isCrowned }) =>
    middle(
      won
        .filter((one) => one.foe === foe && one.isCrowned === isCrowned)
        .map(({ seconds }) => seconds),
    ) ?? NaN
  print(
    "Seconds for each kind, alone, in the middle",
    chosen.map((one) => {
      const its = all.filter(
        ({ foe, isCrowned }) => foe === one.foe && isCrowned === one.isCrowned,
      )
      const times = its.flatMap(({ seconds }) => seconds ?? [])
      return {
        foe: one.foe,
        crowned: one.isCrowned ? "yes" : "",
        seconds: round(timeOf(one), 1),
        mean: round(mean(times), 1),
        won: `${times.length} of ${its.length}`,
      }
    }),
  )
  print(
    "How many times as long each hero takes",
    HEROES.map((hero) => {
      const its = won.filter((one) => one.hero === hero)
      const shares = its.map((one) => one.seconds / timeOf(one))
      return {
        hero,
        fights: its.length,
        "in the middle": round(middle(shares), 2),
        mean: round(mean(shares), 2),
      }
    }),
  )
}

if (isWanted("gold")) {
  const rows = []
  const cleared = []
  const spents = process.argv.flatMap((word) =>
    word.startsWith("spent=") ? Number(word.slice(6)) : [],
  )
  for (const isRunner of [false, true]) {
    for (const [spent, gone] of [
      [0, 1],
      [700, 2],
      [2500, 5],
      [7000, 8],
      [16_000, 11],
    ]) {
      if (spents.length > 0 && !spents.includes(spent)) continue
      const list = (await playAll(runs(27, { spent, gone, isRunner }))).flat()
      if (!isRunner) {
        for (const run of list) {
          for (const visit of run.visits.filter(({ took }) => took !== null))
            cleared.push({ ...visit, hero: run.hero, spent })
        }
      }
      const from = (what) => mean(list.map(({ sources }) => sources[what]))
      const hunts = list
        .flatMap(({ legs }) => legs)
        .flatMap(({ hunter }) => hunter?.came ?? [])
      const minutes = sum(list.map(({ steps }) => steps / 3600))
      rows.push({
        who: isRunner ? "runs past" : "fights",
        "spent before": spent,
        gold: round(mean(list.map((run) => run.gold))),
        "in a minute": round(sum(list.map((run) => run.gold)) / minutes),
        "in the first part": round(mean(list.map(({ legs }) => legs[0].gold))),
        minutes: round(minutes / list.length, 1),
        parts: round(mean(list.map(({ legs }) => legs.length)), 1),
        "rooms cleared": round(mean(list.map((run) => run.roomsCleared)), 1),
        "hunter comes": round(hunts.length / list.length, 2),
        "minutes between": round(minutes / hunts.length, 1),
        "from foes": round(from("foes")),
        "from things": round(from("things")),
        "of these, where foes are": round(from("held")),
        "for clearing": round(from("cleared")),
        "for being quick": round(from("quick")),
      })
      console.log(JSON.stringify(rows.at(-1)))
    }
  }
  print("decent: what a run brings", rows)
  const fairness = (title, keyOf) =>
    print(
      `How long a room takes, in fair times, by ${title}`,
      countBy(cleared, keyOf)
        .sort(([a], [b]) => (a > b ? 1 : -1))
        .map(([key, list]) => {
          const times = list.map(({ took, fair }) => took / fair)
          return {
            [title]: key,
            rooms: list.length,
            "fair seconds": round(mean(list.map(({ fair }) => fair))),
            seconds: round(mean(list.map(({ took }) => took))),
            "in the middle": round(middle(times), 2),
            "full bonus": percent(part(times, (time) => time <= 1)),
            "no bonus": percent(part(times, (time) => time >= 2)),
          }
        }),
    )
  fairness("foes", ({ foes }) => Math.min(foes, 12))
  fairness("screens", ({ screens }) => screens)
  fairness("hero", ({ hero }) => hero)
  fairness("gold spent", ({ spent }) => spent)
}

if (isWanted("hoard")) {
  const levels = ["beginner", "decent", "expert"]
  const named = levels.filter((level) => process.argv.includes(level))
  const MOST = 12
  for (const level of named.length > 0 ? named : ["decent"]) {
    const jobs = Array.from({ length: 8 * times }, (_, i) => ({
      kind: "legacy",
      seed: 300 + i * 104729,
      level,
      most: MOST,
    }))
    const beat = (run) => run.legs.some(({ hunter }) => hunter?.isBeaten)
    // A family takes minutes, so each is told of as soon as it is done.
    const families = await playAll(jobs, (heirs, i) => {
      const of = heirs.map((run) => {
        const what = beat(run) ? "+" : run.killer === "vespergilt" ? "-" : ""
        return `${what}${run.hoard.after}`
      })
      console.log(`Family ${i + 1}, what it holds: ${of.join(" ")}`)
    })
    print(
      `${level}: what the hunter has of ${families.length} families`,
      Array.from({ length: MOST }, (_, heir) => {
        const list = families.map((heirs) => heirs[heir]).filter(Boolean)
        const sums = list.map(({ hoard }) => hoard.after).sort((a, b) => a - b)
        return {
          heir: heir + 1,
          families: list.length,
          "it felled": list.filter(({ killer }) => killer === "vespergilt")
            .length,
          "beat it": list.filter(beat).length,
          "took gold back": list.filter(
            (run) => beat(run) && run.hoard.before > 0,
          ).length,
          "it holds, in the middle": sums[Math.floor(sums.length / 2)],
          "and at most": sums.at(-1),
          cunning: round(mean(list.map(({ hoard }) => hoard.cunning)), 1),
        }
      }).filter(({ families }) => families > 0),
    )
    const first = families.map(
      (heirs) =>
        1 + heirs.findIndex((run) => beat(run) && run.hoard.before > 0),
    )
    console.log(`First taken back by heir: ${first.join(", ")} (0: by none)`)
  }
}

if (isWanted("evenings")) {
  const levels = [
    ["beginner", 32],
    ["decent", 16],
  ]
  const EVENINGS = [1, 2, 3, 4, 5, 6]
  const named = levels.filter(([level]) => process.argv.includes(level))
  for (const [level, count] of named.length > 0 ? named : levels) {
    const jobs = Array.from({ length: count * times }, (_, i) => ({
      kind: "legacy",
      seed: 100 + i * 104729,
      level,
      most: EVENINGS.length,
    }))
    const legacies = await playAll(jobs)
    const byHeir = EVENINGS.map((heir) =>
      legacies.map((heirs) => heirs[heir - 1]).filter(Boolean),
    )
    print(
      `${level}: the first evenings of ${legacies.length} families`,
      byHeir.map((list, i) => ({
        heir: i + 1,
        families: list.length,
        "at the first lord": percent(
          part(list, ({ legs }) => legs[0].isAtBoss),
        ),
        "past it": percent(part(list, ({ legs }) => legs[0].hasBeaten)),
        "fell in the first room": percent(
          part(list, (run) => run.roomsSeen < 2 && run.ending === "fallen"),
        ),
        "fell within a minute": percent(
          part(list, (run) => run.steps < 3600 && run.ending === "fallen"),
        ),
        "rooms cleared": round(mean(list.map((run) => run.roomsCleared)), 1),
        upgrades: round(mean(list.map((run) => run.upgrades)), 1),
        gold: round(mean(list.map((run) => run.gold))),
        "felled by": killersOf(list),
      })),
    )
    const early = legacies.flat()
    print(
      `${level}: the same, by hero`,
      countBy(early, ({ hero }) => hero).map(([hero, list]) => ({
        hero,
        heirs: list.length,
        "at the first lord": percent(
          part(list, ({ legs }) => legs[0].isAtBoss),
        ),
        "fell within a minute": percent(
          part(list, (run) => run.steps < 3600 && run.ending === "fallen"),
        ),
      })),
    )
  }
}

if (isWanted("way")) {
  const level = ["beginner", "expert"].find((l) => process.argv.includes(l))
  const from = numberAfter("from=", 0)
  const most = numberAfter("heirs=", 6)
  const jobs = Array.from({ length: 16 * times }, (_, i) => ({
    kind: "way",
    seed: 100 + (from + i) * 104729,
    level: level ?? "decent",
    most,
  }))
  const families = await playAll(jobs)
  const there = (list, how) => percent(part(list, (run) => run[how].isAtBoss))
  const left = (list, how) => {
    const arrived = list.filter((run) => run[how].isAtBoss)
    return percent(mean(arrived.map((run) => run[how].healthAtBoss)))
  }
  const alone = Array.from({ length: most }, (_, heir) => [heir])
  const groups = [...alone, [1, 2], [3, 4, 5], [2, 3, 4, 5, 6, 7]].filter(
    (heirs) => heirs.every((heir) => heir < most),
  )
  const rows = groups.map((heirs) => ({
    name: heirs.map((heir) => heir + 1).join(", "),
    list: families.flatMap((all) => heirs.map((heir) => all[heir])),
  }))
  print(
    `${level ?? "decent"}: the way to the first lord, ${families.length} families`,
    rows.map(({ name, list }) => ({
      heir: name,
      upgrades: round(mean(list.map((run) => run.upgrades)), 1),
      "there, if on": there(list, "goesOn"),
      "health there": left(list, "goesOn"),
      "lost, in healths": round(
        mean(list.map(({ goesOn: { lost, health } }) => lost / health)),
        2,
      ),
      healed: round(
        mean(list.map(({ goesOn: { healed, health } }) => healed / health)),
        2,
      ),
      "in cakes": round(
        mean(list.map(({ goesOn: { byCakes, health } }) => byCakes / health)),
        2,
      ),
      "there, as they live": there(list, "lives"),
      "home before": percent(
        part(list, (r) => r.lives.ending === "home" && !r.lives.isAtBoss),
      ),
      "beat the lord": percent(part(list, (run) => run.hasBeaten)),
      brought: round(mean(list.map((run) => run.brought))),
      "gold, if on": round(mean(list.map(({ goesOn }) => goesOn.gold))),
      "gold of runner": round(mean(list.map(({ runs }) => runs.gold))),
      "runner there": there(list, "runs"),
      "its health": left(list, "runs"),
      "its seconds": round(
        mean(
          list
            .filter(({ runs }) => runs.isAtBoss)
            .map(({ runs }) => runs.steps / 60),
        ),
      ),
      hunted: percent(part(list, (run) => run.hunted > 0)),
      "by hunter": percent(
        part(list, (run) => run.lives.killer === "vespergilt"),
      ),
    })),
  )
  for (const how of ["goesOn", "runs"]) {
    print(
      `Who felled them, and where: ${how}`,
      rows.map(({ name, list }) => ({
        heir: name,
        by: killersOf(list.map((run) => run[how])),
        where: countBy(
          list.map((run) => run[how]).filter(({ fell }) => fell),
          ({ fell }) => fell,
        )
          .slice(0, 6)
          .map(([place, { length }]) => `${place} ${length}`)
          .join(", "),
      })),
    )
  }
  const halls = countBy(
    families.flat().flatMap(({ goesOn }) => goesOn.cakesIn),
    (room) => room,
  )
  console.log(
    `\nRooms with cakes: ${halls.map(([room, { length }]) => `${room} ${length}`).join(", ")}.`,
  )
  if (most > 1) {
    // The second heir spends what the first had in its boots.
    const firsts = families.map((all) => {
      const at = all.findIndex(({ upgrades }) => upgrades > all[1].upgrades)
      return at < 0 ? most + 1 : at + 1
    })
    console.log(
      `\nHeir who first set out with more than the gold in the boots has bought: ${firsts.sort().join(" ")} (${most + 1}: none).`,
    )
  }
}

if (isWanted("legacies")) {
  const levels = [
    ["beginner", 4],
    ["decent", 8],
    ["expert", 4],
  ]
  const named = levels.filter(([level]) => process.argv.includes(level))
  for (const [level, count] of named.length > 0 ? named : levels) {
    const jobs = Array.from({ length: count * times }, (_, i) => ({
      kind: "legacy",
      seed: 100 + i * 104729,
      level,
      most: MOST_HEIRS,
      boss,
      greed: ["greedy", "timid"].find((one) => process.argv.includes(one)),
    }))
    const legacies = await playAll(jobs)
    const wins = legacies.map((heirs) =>
      didWin(heirs.at(-1)) ? heirs.length : Infinity,
    )
    print(
      `${level}: heir after heir, ${legacies.length} families${boss ? `, ${boss}` : ""}`,
      [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]
        .map((heir) => [heir, legacies.map((l) => l[heir - 1]).filter(Boolean)])
        .filter(([, list]) => list.length > 0)
        .map(([heir, list]) => ({
          heir,
          families: list.length,
          upgrades: round(mean(list.map((run) => run.upgrades)), 1),
          "bought some": percent(
            part(
              legacies.filter((l) => l[heir - 1]),
              (l) => l[heir - 1].upgrades > (l[heir - 2]?.upgrades ?? 0),
            ),
          ),
          "came home": percent(part(list, ({ ending }) => ending === "home")),
          "brought some": percent(part(list, ({ brought }) => brought > 0)),
          brought: round(mean(list.map(({ brought }) => brought))),
          ...summary(list),
        })),
    )
    console.log(
      `\nFirst win with heir: ${[...wins]
        .sort((a, b) => a - b)
        .map((win) => (win === Infinity ? `over ${MOST_HEIRS}` : win))
        .join(", ")}. In the middle: ${middle(wins)}.`,
    )
    const deepest = legacies.map((heirs) =>
      BOSSES.map((_, at) => {
        const heir = heirs.findIndex((run) =>
          run.legs.some((leg) => leg.part === at && leg.hasBeaten),
        )
        return heir < 0 ? Infinity : heir + 1
      }),
    )
    console.log(
      `First past each lord, in the middle: ${BOSSES.map((room, at) => `${room} with heir ${middle(deepest.map((l) => l[at]))}`).join(", ")}.`,
    )
    print(
      `${level}: the first heir of a family that comes to each part`,
      BOSSES.map((_, at) => {
        const firsts = legacies.flatMap((heirs) => {
          const heir = heirs.findIndex(({ legs }) =>
            legs.some((leg) => leg.part === at),
          )
          return heir < 0 ? [] : [{ ...heirs[heir], heir: heir + 1 }]
        })
        const middleOf = (tell) => middle(firsts.map(tell))
        return {
          part: at + 1,
          families: firsts.length,
          heir: middleOf(({ heir }) => heir),
          upgrades: middleOf(({ upgrades }) => upgrades),
          "gold spent": middleOf(({ spent }) => Math.round(spent)),
          pieces: round(mean(firsts.map(({ worn }) => worn.length)), 1),
          worn: countBy(
            firsts.flatMap(({ worn }) => worn),
            (piece) => piece.split(" ").at(-1),
          )
            .map(([tier, { length }]) => `${tier} ${length}`)
            .join(", "),
        }
      }),
    )
    const minutes = (list) => middle(list.map((run) => run.steps / 3600))
    const winners = legacies.map((heirs) => heirs.at(-1)).filter(didWin)
    console.log(
      `\nMinutes in the middle: ${round(minutes(legacies.flat()), 1)} for a run, ${round(minutes(winners), 1)} for one that wins, ${round(middle(legacies.map((heirs) => sum(heirs.map((run) => run.steps)) / 3600)))} for a whole family.`,
    )
    printParts(`${level}: part after part`, legacies.flat())
    // The first heir has a castle of its own.
    const later = legacies.flatMap((heirs) => heirs.slice(1))
    print(
      "Heirs from the second on, by what their castles held",
      [...new Set(later.flatMap(({ holds }) => holds))].sort().map((name) => {
        const having = later.filter(({ holds }) => holds.includes(name))
        const others = later.filter(({ holds }) => !holds.includes(name))
        const atBoss = (list) => percent(part(list, (run) => run.isAtBoss))
        return {
          name,
          heirs: having.length,
          "at the boss": atBoss(having),
          "of the others": atBoss(others),
          "fell besieged": percent(part(having, (run) => run.fellBesieged)),
        }
      }),
    )
    const fights = legacies.map((heirs) => heirs.at(-1)).filter(didWin)
    const seconds = fights.map((run) => Math.round(run.bossSteps / 60))
    const byHero = countBy(legacies.flat(), ({ hero }) => hero)
    console.log(
      `Won, of all that went as each hero: ${byHero
        .map(
          ([hero, all]) => `${hero} ${all.filter(didWin).length}/${all.length}`,
        )
        .join(", ")}.`,
    )
    console.log(
      `Seconds that a won fight took: ${[...seconds].sort((a, b) => a - b).join(", ")}. In the middle: ${middle(seconds)}.`,
    )
  }
}

if (isWanted("parts")) {
  for (const spent of [0, 1800, 6000, 15_000]) {
    const list = (await playAll(runs(24, { spent }))).flat()
    printParts(`Part after part, with ${spent} gold spent`, list)
    console.log(`\nOf all: ${JSON.stringify(summary(list))}`)
  }
  // Whoever sets out deeper has a family that has been there.
  for (const spent of [6000, 15_000]) {
    for (let first = 1; first < BOSSES.length; first += 1) {
      const setting = { spent, part: first }
      const list = (await playAll(runs(16, setting))).flat()
      printParts(`Straight into part ${first + 1}, with ${spent} spent`, list)
    }
  }
}

if (isWanted("early")) {
  const level = ["beginner", "expert"].find((l) => process.argv.includes(l))
  const named = process.argv.find((word) => word.startsWith("heir="))
  const early = EARLY.filter(
    ({ heir }) => !named || heir === Number(named.slice(5)),
  )
  const isRunner = process.argv.includes("runners")
  const rows = []
  const all = {}
  const healths = (list) =>
    sum(
      list.flatMap(({ hurts, health }) => hurts.map((h) => h.damage / health)),
    )
  for (const [nth, hero] of HEROES.entries()) {
    const row = { hero }
    for (const { heir, levels } of early) {
      const gone = heir - 1
      // Each hero has castles of its own, or chance would be the same for all.
      const from = nth * 8 * times
      const more = { from, until: "hall", isRunner }
      const jobs = runs(8, { hero, level, levels, gone, ...more })
      const list = (await playAll(jobs)).flat()
      const hits = list.flatMap((run) => run.hurts)
      row[`there, heir ${heir}`] = percent(part(list, (run) => run.isAtBoss))
      row[`hits to fall, ${heir}`] = round(hits.length / healths(list), 1)
      row[`touch, ${heir}`] = percent(touchOf(hits))
      all[heir] = [...(all[heir] ?? []), ...list]
    }
    rows.push(row)
  }
  print(`${level ?? "decent"}: early heirs up to the first lord, by hero`, rows)
  print(
    "All of them together",
    Object.entries(all).map(([heir, list]) => ({
      heir,
      there: percent(part(list, (run) => run.isAtBoss)),
      "health there": percent(
        mean(list.filter((r) => r.isAtBoss).map((run) => run.healthAtBoss)),
      ),
      "rooms cleared": round(mean(list.map((run) => run.roomsCleared)), 1),
      minutes: round(mean(list.map((run) => run.steps / 3600)), 1),
      "harm by touch": percent(touchOf(list.flatMap((run) => run.hurts))),
      "met the hunter": percent(
        part(list, (run) => run.legs[0].hunter?.came.length > 0),
      ),
      "felled by": killersOf(list),
    })),
  )
}

if (isWanted("stay")) {
  const level = ["beginner", "expert"].find((l) => process.argv.includes(l))
  const rows = []
  for (const { heir, levels } of EARLY.slice(1)) {
    for (const greed of ["timid", "sensible", "greedy"]) {
      const jobs = runs(4 * HEROES.length, {
        level,
        levels,
        gone: heir - 1,
        until: "beaten",
        lacks: 300,
        greed,
      })
      const list = (await playAll(jobs)).flat()
      // Of who falls, a quarter gets home by itself.
      const brought = list.map(({ ending, gold }) =>
        ending === "home" ? gold : gold / 4,
      )
      const minutes = list.map((run) => run.steps / 3600)
      rows.push({
        heir,
        greed,
        "gets home": percent(part(list, (run) => run.ending === "home")),
        "at the lord": percent(part(list, (run) => run.isAtBoss)),
        "beats it": percent(part(list, (run) => run.legs[0].hasBeaten)),
        "gold at the end": round(mean(list.map((run) => run.gold))),
        "gold brought": round(mean(brought)),
        minutes: round(mean(minutes), 1),
        "in a minute": round(sum(brought) / sum(minutes)),
      })
    }
  }
  print(`${level ?? "decent"}: going home with 300 gold, or going on`, rows)
}

if (isWanted("deep")) {
  const named = process.argv.find((word) => word.startsWith("part="))
  const onlyRuns = process.argv.includes("runners")
  const only = named ? Number(named.slice(5)) - 1 : null
  const rows = []
  const fallen = []
  for (const [who, spents] of Object.entries(FAMILIES)) {
    if (onlyRuns && who !== "young") continue
    for (const [part, { spent, gone }] of spents.entries()) {
      if (only !== null && part !== only) continue
      const jobs = runs(2 * HEROES.length, { spent, part, gone }).map(
        (job) => ({
          ...job,
          kind: "deep",
          onlyRuns,
        }),
      )
      const list = (await playAll(jobs)).flat()
      const arrived = (how) => list.filter((run) => run[how].isAtBoss)
      const health = (how) =>
        percent(mean(arrived(how).map((run) => run[how].healthAtBoss)))
      const won = list.filter(({ hasBeaten }) => hasBeaten)
      const seconds = won.map((run) => Math.round(run.bossSteps / 60))
      const healths = (what) =>
        round(mean(list.map(({ goesOn }) => goesOn[what] / goesOn.health)), 2)
      const family = `${who} ${part + 1}`
      rows.push({
        family,
        spent,
        "at the lord": percent(arrived("goesOn").length / list.length),
        "health there": health("goesOn"),
        "lost, in healths": healths("lost"),
        healed: healths("healed"),
        "beat the lord": percent(won.length / list.length),
        "of those there": percent(won.length / arrived("goesOn").length),
        "seconds, won": `${Math.min(...seconds)}, ${middle(seconds)}, ${Math.max(...seconds)}`,
        minutes: round(mean(list.map(({ goesOn }) => goesOn.steps / 3600)), 1),
        stuck: list.filter(({ goesOn }) => goesOn.ending === "lost").length,
        "runner there": percent(arrived("runs").length / list.length),
        "its health": health("runs"),
        "its seconds": round(
          mean(arrived("runs").map(({ runs }) => runs.steps / 60)),
        ),
      })
      for (const how of ["goesOn", "runs"]) {
        const all = list.map((run) => run[how])
        fallen.push({
          family,
          how,
          by: killersOf(all),
          where: countBy(
            all.filter(({ fell }) => fell),
            ({ fell }) => fell,
          )
            .slice(0, 6)
            .map(([place, { length }]) => `${place} ${length}`)
            .join(", "),
        })
      }
    }
  }
  print(
    "Each part, for a family that has just got there, and a strong one",
    rows,
  )
  print("Who felled them on the way, and where", fallen)
}

if (isWanted("climb")) {
  const totals = []
  for (const [level, spent] of [
    ["decent", 0],
    ["decent", 2000],
    ["expert", 0],
    ["expert", 2000],
  ]) {
    const all = (await playAll(runs(40, { spent, level }))).flat()
    // One that stands before a foe for minutes would tell nothing of the fights.
    const list = all.filter((run) => run.ending !== "lost")
    const rows = [1, 2, 3, 4, 5, 6, 7, 8].map((fight) => {
      const met = list.flatMap((run) => {
        const visit = run.visits.find((one) => one.fight === fight)
        const isLast = run.visits.at(-1) === visit
        return visit ? [{ ...visit, isLast, run }] : []
      })
      return {
        fight,
        heirs: met.length,
        foes: round(mean(met.map(({ foes }) => foes)), 1),
        "of its health lost": percent(
          mean(met.map(({ lost, run }) => lost / run.health)),
        ),
        "lost in a minute of fighting": percent(
          sum(met.map(({ lost, run }) => lost / run.health)) /
            sum(met.map(({ fought }) => fought / 3600)),
        ),
        "fell there": percent(
          part(met, ({ isLast, run }) => isLast && run.ending === "fallen"),
        ),
      }
    })
    const lords = list.flatMap((run) => {
      const lost = run.visits.at(-1).lost / run.health
      return run.isAtBoss ? [{ lost, minutes: run.bossSteps / 3600 }] : []
    })
    const costs = ({ lost }) => lost
    print(`The way to the boss, ${level}, with ${spent} gold spent`, rows)
    console.log(`\nOf all: ${JSON.stringify(summary(list))}`)
    console.log(
      `Lost in a minute with the boss: ${percent(sum(lords.map(costs)) / sum(lords.map(({ minutes }) => minutes)))}`,
    )
    console.log(`Got stuck: ${percent(1 - list.length / all.length)}`)
    const each = (sumOf) => percent(mean(list.map((r) => sumOf(r) / r.health)))
    const costOf = (r, isBoss, what) =>
      sum(r.visits.filter((one) => one.isBoss === isBoss).map((v) => v[what]))
    const atBoss = list.filter(({ isAtBoss }) => isAtBoss)
    totals.push({
      level,
      "gold spent": spent,
      "castle, all": each((r) => costOf(r, false, "lost")),
      healed: each((r) => costOf(r, false, "healed")),
      boss: percent(
        mean(atBoss.map((r) => costOf(r, true, "lost") / r.health)),
      ),
      "fell before the boss": percent(1 - atBoss.length / list.length),
      "health at boss": percent(mean(atBoss.map((r) => r.healthAtBoss))),
      won: percent(part(list, didWin)),
      seconds: round(
        mean(list.filter(didWin).map((run) => run.bossSteps / 60)),
      ),
    })
  }
  print("What the castle and the boss cost, as a part of all health", totals)
}

if (isWanted("heroes")) {
  const rows = []
  for (const spent of [0, 600, 1800]) {
    for (const hero of PLAYED) {
      const list = (await playAll(runs(14, { hero, spent }))).flat()
      rows.push({ hero, "gold spent": spent, ...summary(list) })
    }
  }
  print("Each hero, played decently", rows)
}

if (isWanted("bosses")) {
  const rows = []
  const wanted = {
    decent: [0, 700, 2500, 8000],
    expert: [0, 2500],
    mashing: [2500],
  }
  for (const [hands, golds] of Object.entries(wanted)) {
    for (const spent of golds) {
      for (const room of BOSSES.filter((one) => one === (boss ?? one))) {
        const jobs = runs(30, { spent }).map((job) => ({
          ...job,
          kind: "boss",
          hands,
          setting: { ...job.setting, boss: room },
        }))
        const list = (await playAll(jobs)).flat()
        const won = list.filter(({ isWon }) => isWon)
        const seconds = ({ steps }) => steps / 60
        const byHero = HEROES.map((hero, i) => {
          const his = list.filter((_, at) => at % HEROES.length === i)
          const wins = percent(part(his, ({ isWon }) => isWon))
          const left = percent(mean(his.map((fight) => fight.left)))
          return `${hero.slice(0, 2)} ${wins}/${left}`
        })
        rows.push({
          hands,
          "gold spent": spent,
          room,
          won: percent(part(list, ({ isWon }) => isWon)),
          "boss left": percent(mean(list.map(({ left }) => left))),
          hits: round(mean(list.map(({ hits }) => hits)), 1),
          seconds: round(mean(list.map(seconds))),
          "seconds, won": round(mean(won.map(seconds))),
          "won/left, by hero": byHero.join(", "),
        })
      }
    }
  }
  print("Each boss, from its door on and unhurt", rows)
}

if (isWanted("matches")) {
  // As much as a family has when it first wins, and long after that.
  const spents = [2000, 10000]
  const cases = PLAYED.flatMap((hero) =>
    spents.flatMap((spent) =>
      BOSSES.filter((one) => one === (boss ?? one)).map((room) => {
        return { hero, spent, room }
      }),
    ),
  )
  const each = cases.map(({ hero, spent, room }) =>
    runs(8, { hero, spent }).map((job) => ({
      ...job,
      kind: "boss",
      hands: "decent",
      setting: { ...job.setting, boss: room },
    })),
  )
  // All at once, so that no worker waits for the last fight of a row.
  const played = await playAll(each.flat())
  const listOf = (at) =>
    played.slice(at * each[0].length, (at + 1) * each[0].length).flat()
  const rowsOf = (tell) =>
    PLAYED.map((hero) => {
      const row = { hero }
      cases.forEach((one, at) => {
        if (one.hero !== hero) return
        row[`${one.room}, ${one.spent} gold`] = tell(listOf(at))
      })
      return row
    })
  const wonAndLeft = (list) => {
    const won = percent(part(list, ({ isWon }) => isWon))
    return `${won} (${percent(mean(list.map(({ left }) => left)))} left)`
  }
  print(
    "Each hero against each boss, won, and what was left of it",
    rowsOf(wonAndLeft),
  )
  // This says more than who won, when there are few fights.
  print(
    "How far ahead each hero is: its health left, less that of the boss",
    PLAYED.map((hero) => {
      const row = { hero }
      for (const spent of spents) {
        const lists = cases.flatMap((one, at) =>
          one.hero === hero && one.spent === spent ? [listOf(at)] : [],
        )
        const aheads = lists.map((list) =>
          mean(list.map(({ kept, left }) => kept - left)),
        )
        const won = percent(part(lists.flat(), ({ isWon }) => isWon))
        row[`${spent} gold`] =
          `${percent(mean(aheads))} (won ${won}, by boss ${aheads.map(percent).join(" ")})`
      }
      return row
    }),
  )
  const keptAndTime = (list) => {
    const won = list.filter(({ isWon }) => isWon)
    if (won.length === 0) return "-"
    const kept = percent(mean(won.map((fight) => fight.kept)))
    return `${kept}, ${Math.round(mean(won.map(({ steps }) => steps)) / 60)} s`
  }
  print(
    "The health that was left once it was won, and how long it took",
    rowsOf(keptAndTime),
  )
}

if (isWanted("weapons")) {
  // Lords who are beaten about every second time tell the most.
  const spent = 5000
  const lords = BOSSES.slice(0, 3)
  const cases = PLAYED.flatMap((hero) => [
    { hero },
    ...WEAPONS.filter((one) => one.hero === hero).map(({ name }) => ({
      hero,
      weapon: name,
    })),
  ])
  // The same fights for each of them, so that nothing but the weapon differs.
  const each = cases.map(({ hero, weapon }) =>
    lords.flatMap((room) =>
      runs(12, { hero, spent }).map((job) => ({
        ...job,
        kind: "boss",
        hands: "decent",
        setting: { ...job.setting, boss: room, weapon },
      })),
    ),
  )
  const played = await playAll(each.flat())
  const won = ({ isWon }) => isWon
  print(
    "Each hero with each of its weapons, against the first three lords",
    cases.map(({ hero, weapon }, at) => {
      const list = played
        .slice(at * each[0].length, (at + 1) * each[0].length)
        .flat()
      return {
        hero,
        weapon: weapon ?? "its own",
        won: percent(part(list, won)),
        "boss left": percent(mean(list.map(({ left }) => left))),
        "ahead by": percent(mean(list.map(({ kept, left }) => kept - left))),
        hits: round(mean(list.map(({ hits }) => hits)), 1),
        seconds: round(mean(list.map(({ steps }) => steps / 60))),
      }
    }),
  )
}

if (isWanted("spells")) {
  const chosen = SPELLS.filter((spell) => process.argv.includes(spell))
  const each = chosen.length > 0 ? chosen : [undefined, ...SPELLS]
  const jobs = each.flatMap((spell) =>
    BOSSES.flatMap((room) =>
      runs(40, { spent: 2500 }).map((job) => ({
        ...job,
        kind: "boss",
        hands: "decent",
        spell,
        setting: { ...job.setting, boss: room },
      })),
    ),
  )
  const fights = (await playAll(jobs)).flat()
  print(
    "Each found spell, from the door of a boss on, with 2500 gold spent",
    each.map((spell = "none", i) => {
      const count = jobs.length / each.length
      const list = fights.slice(i * count, (i + 1) * count)
      const wonIn = (at) =>
        percent(
          part(
            list.filter((_, one) => jobs[one].setting.boss === BOSSES[at]),
            ({ isWon }) => isWon,
          ),
        )
      return {
        spell,
        fights: count,
        won: percent(part(list, ({ isWon }) => isWon)),
        ...Object.fromEntries(BOSSES.map((room, at) => [room, wonIn(at)])),
        "boss left": percent(mean(list.map(({ left }) => left))),
        hits: round(mean(list.map(({ hits }) => hits)), 1),
      }
    }),
  )
}

if (isWanted("foes")) {
  const list = (await playAll(runs(120, { spent: 700 }))).flat()
  const hurts = list.flatMap((run) => run.hurts)
  const met = {}
  for (const run of list) {
    for (const [kind, count] of Object.entries(run.met)) {
      met[kind] = (met[kind] ?? 0) + count
    }
  }
  print(
    "What each foe costs, with 700 gold spent",
    countBy(hurts, ({ by }) => by).map(([by, all]) => {
      const lost = sum(all.map(({ damage }) => damage))
      return {
        by,
        met: met[by] ?? "-",
        "health lost to each": met[by] ? round(lost / met[by], 1) : "-",
        "of all health lost": percent(
          lost / sum(hurts.map(({ damage }) => damage)),
        ),
        "heroes felled": list.filter(({ killer }) => killer === by).length,
      }
    }),
  )
  const visits = list.flatMap((run) => run.visits)
  print(
    "What each room costs, with 700 gold spent",
    countBy(visits, ({ room }) => room)
      .map(([room, all]) => ({
        room,
        visits: all.length,
        cleared: percent(part(all, ({ isCleared }) => isCleared)),
        "seconds, in the middle": round(
          middle(all.map(({ steps }) => steps / 60)),
        ),
        "health lost": round(mean(all.map(({ lost }) => lost)), 1),
        "given up": list.filter((run) => run.givenUp.includes(room)).length,
      }))
      .sort((a, b) => b["health lost"] - a["health lost"]),
  )
}

if (isWanted("upgrades")) {
  // What is for one hero is measured against that hero without it.
  const heroes = [undefined, ...new Set(Object.values(OF_HEROES))]
  const rows = [
    ...heroes.map((hero) => ({ upgrade: `none, ${hero ?? "anybody"}`, hero })),
    ...UPGRADES.map((name) => ({
      upgrade: `${name}, 3 levels`,
      hero: OF_HEROES[name],
      levels: { [name]: 3 },
    })),
  ]
  const jobs = rows.map(({ hero, levels }) => runs(27, { hero, levels }))
  const played = await playAll(jobs.flat())
  const each = jobs[0].length
  print(
    "What an upgrade brings by itself",
    rows.map(({ upgrade }, i) => ({
      upgrade,
      ...summary(played.slice(i * each, (i + 1) * each).flat()),
    })),
  )
}

if (isWanted("hen")) {
  const jobs = Array.from({ length: Math.ceil(8 * times) }, (_, i) => ({
    kind: "hen",
    seed: 100 + i * 104729,
    level: "decent",
    most: 90,
  }))
  const families = await playAll(jobs)
  const upTo = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90]
  print(
    "Families that go on, with all the candles that they may light",
    upTo.map((heir, i) => {
      const from = i > 0 ? upTo[i - 1] : 0
      const these = families.flatMap((heirs) => heirs.slice(from, heir))
      const so = families.map((heirs) =>
        sum(heirs.slice(0, heir).map((h) => h.steps)),
      )
      return {
        heirs: from + 1 === heir ? heir : `${from + 1} to ${heir}`,
        gold: round(mean(these.map((h) => h.gold))),
        minutes: round(mean(these.map((h) => h.steps / 3600)), 1),
        won: percent(part(these, (h) => h.hasWon)),
        candles: round(mean(these.map((h) => h.lit)), 1),
        "bought something": percent(part(these, (h) => h.bought > 0)),
        "levels by then": round(
          mean(families.map((l) => l[heir - 1].levels)),
          1,
        ),
        "cheapest next": round(middle(families.map((l) => l[heir - 1].next))),
        "hours by then": round(mean(so) / 216000, 1),
      }
    }),
  )
}

if (isWanted("grind")) {
  const levels = [
    ["beginner", 3],
    ["decent", 6],
    ["expert", 3],
  ]
  const tastes = ["tricks", "numbers", "any"]
  const heirs = process.argv.find((word) => word.startsWith("heirs="))
  const most = Number(heirs?.split("=")[1] ?? 20)
  const named = levels.filter(([level]) => process.argv.includes(level))
  const jobs = (named.length > 0 ? named : levels).flatMap(([level, count]) =>
    Array.from({ length: count * times }, (_, i) => ({
      kind: "grind",
      seed: 100 + i * 104729,
      level,
      taste: tastes[i % 3],
      most,
    })),
  )
  const families = await playAll(jobs)
  for (const level of new Set(jobs.map((job) => job.level))) {
    const these = families.filter((_, i) => jobs[i].level === level)
    print(
      `${level}: heir after heir at the hen, ${these.length} families`,
      Array.from({ length: most }, (_, i) => these.map((f) => f[i])).map(
        (visits, i) => ({
          heir: i + 1,
          "gold there": round(middle(visits.map(({ gold }) => gold))),
          "could buy": round(mean(visits.map(({ could }) => could)), 1),
          "bought some": percent(part(visits, (v) => v.bought.length > 0)),
          bought: round(mean(visits.map((v) => v.bought.length)), 1),
          owns: round(mean(visits.map((v) => v.levels)), 1),
          carried: round(middle(visits.map((v) => v.carried))),
          "got home": round(middle(visits.map((v) => v.home))),
          "kept word": percent(part(visits, (v) => v.hasKept)),
          paid: round(mean(visits.map((v) => v.paid))),
          hoard: round(middle(visits.map((v) => v.hoard))),
          hunter: percent(part(visits, (v) => v.ending === "hunter")),
          minutes: round(middle(visits.map((v) => v.minutes)), 1),
        }),
      ),
    )
  }
}

if (isWanted("finds")) {
  const names = ["none", ...FINDS]
  const jobs = names.map((find) =>
    runs(12, { spent: 700, finds: find === "none" ? [] : [find] }),
  )
  // All at once, so that no worker waits for the last run of a row.
  const played = await playAll(jobs.flat())
  const each = jobs[0].length
  print(
    "What a find brings by itself, with 700 gold spent",
    names.map((find, i) => ({
      find,
      ...summary(played.slice(i * each, (i + 1) * each).flat()),
    })),
  )
}

if (isWanted("candles")) {
  const jobs = Array.from({ length: Math.ceil(8 * times) }, (_, i) => ({
    kind: "candles",
    seed: 100 + i * 104729,
    level: "decent",
    most: 40,
  }))
  const families = await playAll(jobs)
  const rows = Array.from({ length: 11 }, (_, lit) => {
    const tried = families.map((heirs) => heirs.filter((h) => h.lit === lit))
    const all = tried.flat()
    return {
      candles: lit,
      "heirs, in the middle": middle(tried.map((heirs) => heirs.length)),
      upgrades: round(mean(all.map(({ upgrades }) => upgrades))),
      ...summary(all.map(({ result }) => result)),
    }
  })
  print("Families that go on, with all the candles that they may light", rows)
}

/** What one of lead costs, and what each has spent before. */
const [LEAD, BEFORE] = [180, 500]
/** Heirs who set out in all of these in turn, told of in a table. */
const tellWorn = async (title, all) => {
  const jobs = all.map(({ worn = {}, spent = BEFORE }) =>
    runs(15, { worn, spent }),
  )
  const found = await playAll(jobs.flat())
  const each = jobs[0].length
  const rows = all.map(({ gear }, i) => ({
    gear,
    ...summary(found.slice(i * each, (i + 1) * each).flat()),
  }))
  print(title, rows)
}
const bare = [{ gear: "nothing" }]

if (isWanted("pieces")) {
  // Whole runs take too long for so many: each fights the lord of its castle, unhurt.
  const all = [
    ...bare,
    { gear: "feathers for that", spent: BEFORE + LEAD },
    ...Object.values(SETS).flatMap((set) =>
      Object.entries(set).map(([slot, piece]) => ({
        gear: piece,
        worn: { [slot]: { piece, tier: 0 } },
      })),
    ),
  ]
  const fights = ({ worn = {}, spent = BEFORE }) =>
    runs(18, { worn, spent }).map((job) => ({
      ...job,
      kind: "boss",
      hands: "decent",
    }))
  const jobs = all.map(fights)
  const found = (await playAll(jobs.flat())).flat()
  const each = jobs[0].length
  const rows = all.map(({ gear }, i) => {
    const list = found.slice(i * each, (i + 1) * each)
    return {
      gear,
      won: percent(part(list, ({ isWon }) => isWon)),
      "boss left": percent(mean(list.map(({ left }) => left))),
      seconds: round(mean(list.map(({ steps }) => steps / 60))),
    }
  })
  print("What one piece of lead brings, beside feathers for its price", rows)
}

if (isWanted("tiers")) {
  /** What a piece of each tier costs, and what a family has spent before it. */
  const ladder = [
    [180, 500],
    [420, 1500],
    [850, 4000],
    [1500, 8000],
    [2500, 14000],
  ]
  const pieces = Object.values(SETS).flatMap((set) => Object.entries(set))
  const wearing = (i, tier) => {
    const [slot, piece] = pieces[(i * 7) % pieces.length]
    return { [slot]: { piece, tier } }
  }
  const fights = (tier, spent, isWorn) =>
    runs(36, { spent, part: tier }).map((job, i) => ({
      ...job,
      kind: "boss",
      hands: "decent",
      setting: { ...job.setting, worn: isWorn ? wearing(i, tier) : {} },
    }))
  const jobs = ladder.flatMap(([cost, before], tier) => [
    { tier, with: "nothing", list: fights(tier, before, false) },
    { tier, with: "feathers", list: fights(tier, before + cost, false) },
    { tier, with: "one piece", list: fights(tier, before, true) },
  ])
  const found = (await playAll(jobs.flatMap(({ list }) => list))).flat()
  let at = 0
  const rows = jobs.map(({ tier, with: what, list }) => {
    const mine = found.slice(at, (at += list.length))
    return {
      tier,
      with: what,
      won: percent(part(mine, ({ isWon }) => isWon)),
      "boss left": percent(mean(mine.map(({ left }) => left))),
      "health kept": percent(mean(mine.map(({ kept }) => kept))),
    }
  })
  print(
    "A piece of each tier, or feathers for its price, at the lord there",
    rows,
  )
}

if (isWanted("gear")) {
  /** So many pieces of a set, all of lead. */
  const some = (set, count) =>
    Object.fromEntries(
      Object.entries(SETS[set])
        .slice(0, count)
        .map(([slot, piece]) => [slot, { piece, tier: 0 }]),
    )
  await tellWorn("What a set of lead brings, with 500 gold spent", [
    ...bare,
    ...Object.keys(SETS).flatMap((set) =>
      [2, 4].map((count) => ({
        gear: `${set}, ${count} of lead`,
        worn: some(set, count),
      })),
    ),
  ])
}

if (isWanted("blueprints")) {
  const most = numberAfter("heirs=", 8)
  const from = numberAfter("from=", 0)
  const isPlain = process.argv.includes("plain")
  const jobs = Array.from({ length: 12 * times }, (_, i) => ({
    kind: "legacy",
    seed: 100 + (from + i) * 104729,
    level: "decent",
    most,
    isPlain,
  }))
  const began = Date.now()
  const legacies = await playAll(jobs, (_, job) =>
    console.error(
      `family ${job} at ${Math.round((Date.now() - began) / 1000)} s`,
    ),
  )
  const all = legacies.flat()
  const brings = (l) => (l.isSafe ? l.prints : 0)
  /** Which heir is the first of each family of whom this is true. */
  const firstOf = (is) =>
    legacies
      .map((list) => list.findIndex(is) + 1 || Infinity)
      .sort((a, b) => a - b)
  const told = (heirs) =>
    heirs.map((heir) => (heir === Infinity ? "-" : heir)).join(" ")
  const first = {
    found: firstOf((l) => l.prints > 0),
    "brought home": firstOf((l) => brings(l) > 0),
    "made, and set out in": firstOf((l) => l.made > 0),
  }
  print(
    `Which heir of ${legacies.length} families was the first`,
    Object.entries(first).map(([what, heirs]) => ({
      what,
      "in the middle": told([middle(heirs)]),
      all: told(heirs),
    })),
  )
  const later = legacies.flatMap((list) => {
    const at = list.findIndex((l) => brings(l) > 0)
    return at < 0 ? [] : list.slice(at + 1)
  })
  print("After the first came home", [
    {
      runs: later.length,
      "that bring one": percent(part(later, (l) => brings(l) > 0)),
      "runs for each that comes home": round(
        later.length / sum(later.map(brings)),
        1,
      ),
    },
  ])
  const legs = all.flatMap((l) => l.legs).filter((leg) => leg.print)
  print(
    "Where they are",
    countBy(legs, (leg) => `part ${leg.part + 1}, ${leg.print.by}`)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([where, list]) => ({
        where,
        castles: list.length,
        "rooms away": round(mean(list.map((leg) => leg.print.away)), 1),
        "came there": percent(part(list, (leg) => leg.print.isSeen)),
        "had it": percent(part(list, (leg) => leg.print.isFound)),
      })),
  )
  print(
    isPlain
      ? "Families that wear nothing"
      : "Families that have made what they bring home",
    Array.from({ length: most }, (_, i) => i + 1)
      .map((heir) => [heir, legacies.map((l) => l[heir - 1]).filter(Boolean)])
      .filter(([, list]) => list.length > 0)
      .map(([heir, list]) => ({
        heir,
        families: list.length,
        found: round(mean(list.map((l) => l.prints)), 2),
        "brought home": round(mean(list.map(brings)), 2),
        "made before it": round(mean(list.map(({ made }) => made)), 2),
        "worn at the end": round(mean(list.map(({ worn }) => worn.length)), 1),
        ...summary(list),
      })),
  )
}

if (isWanted("lures")) {
  const names = [
    "cellarBend",
    "eggTimer",
    "longShelves",
    "ribbonShelves",
    "sunkenKitchen",
    "toadstools",
    "giantTable",
    "greatSpine",
    "pageWell",
    "splitPantry",
    "toothyPassage",
    "twinTowers",
    "atticBeams",
    "dryDock",
    "fineDesk",
    "lowGallery",
    "paperBridge",
    "spikeWell",
    "threeLofts",
    "twoStairs",
    "wickWalk",
    "hangingLamps",
    "inkDrip",
    "bellRopes",
    "bookStairs",
    "crookedClimb",
    "danceFloor",
    "flueClimb",
  ]
  const jobs = [false, true].flatMap((hasLures) =>
    names.flatMap((room) =>
      runs(5, { spent: 700 }).map((job) => ({
        ...job,
        kind: "room",
        room,
        setting: { ...job.setting, hasLures },
      })),
    ),
  )
  const all = (await playAll(jobs)).map((fight, i) => ({
    ...fight,
    hasLures: jobs[i].setting.hasLures,
  }))
  const row = (list) => {
    const harm = sum(list.map((one) => one.harm.all))
    return {
      "harm by it": percent(sum(list.map((one) => one.harm.byThings)) / harm),
      "to dazed foes": percent(sum(list.map((o) => o.harm.toDazed)) / harm),
      "set off": round(mean(list.map(({ setOff }) => setOff)), 1),
      felled: round(mean(list.map(({ felled }) => felled)), 1),
      "health lost": round(mean(list.map(({ lost }) => lost)), 1),
      cleared: percent(part(list, ({ isCleared }) => isCleared)),
      seconds: round(mean(list.map(({ steps }) => steps / 60))),
    }
  }
  const [without, luring] = [false, true].map((is) =>
    all.filter(({ hasLures }) => hasLures === is),
  )
  print("What luring foes brings, with 700 gold spent", [
    { player: "never lures", ...row(without) },
    { player: "lures now and then", ...row(luring) },
  ])
  print(
    "Room by room, for who lures",
    names.map((room) => ({
      room,
      ...row(luring.filter((one) => one.room === room)),
    })),
  )
}

if (isWanted("unhurt")) {
  const tries = 2 * times
  const jobs = ["tollcrab", "eiderdowager", "hundredwight"].flatMap((boss) =>
    PLAYED.flatMap((hero) =>
      Array.from({ length: tries }, (_, i) => ({
        kind: "unhurt",
        boss,
        hero,
        seed: i + 1,
      })),
    ),
  )
  const fights = await playAll(jobs)
  print(
    "Whether a hero with no upgrade beats a boss without being hit",
    Array.from({ length: jobs.length / tries }, (_, i) => {
      const { boss, hero } = jobs[i * tries]
      const list = fights.slice(i * tries, (i + 1) * tries)
      return {
        boss,
        hero,
        fights: list.length,
        won: list.filter(({ hasWon }) => hasWon).length,
        "won, never hit": list.filter((f) => f.hasWon && f.hits === 0).length,
        "times hit": list.map(({ hits }) => hits).join(", "),
        seconds: list.map(({ seconds }) => Math.round(seconds)).join(", "),
      }
    }),
  )
}

if (isWanted("pacing")) {
  const HEIRS = 25
  const families = await playAll(
    Array.from({ length: 40 * times }, (_, i) => ({
      kind: "castles",
      seed: 500 + i * 104729,
      heirs: HEIRS,
    })),
  )
  const castles = families.flatMap((family) =>
    family.map((castle, gone) => ({ ...castle, gone, last: family[gone - 1] })),
  )
  const spans = [
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((heir) => [heir, heir]),
    [11, HEIRS],
  ]
  const nameOf = ([from, to]) => (from === to ? from : `from ${from}`)
  const inSpan = (list, [from, to]) =>
    list.filter(({ gone }) => gone + 1 >= from && gone + 1 <= to)
  const SYSTEMS = [
    "weapon",
    "siege",
    "gear",
    "champion",
    "folk",
    "lectern",
    "traps",
    "seller",
  ]
  const sharedOf = ({ systems, last }) =>
    systems.filter((name) => last?.systems.includes(name)).length
  print(
    `In how many castles there is what, ${families.length} families`,
    spans.map((span) => {
      const list = inSpan(castles, span)
      const has = (name) =>
        percent(part(list, ({ systems }) => systems.includes(name)))
      return {
        heir: nameOf(span),
        ...Object.fromEntries(SYSTEMS.map((name) => [name, has(name)])),
        "in one castle": round(mean(list.map((one) => one.systems.length)), 1),
        "as in the last": round(mean(list.map(sharedOf)), 1),
        rooms: round(mean(list.map(({ count }) => count)), 1),
      }
    }),
  )
  const late = inSpan(castles, spans.at(-1))
  const halls = countBy(
    late.flatMap((one) => [...new Set(one.halls)]),
    (name) => name,
  )
  print(
    `In how many of ${late.length} later castles each hall is`,
    halls.map(([hall, { length }]) => ({
      hall,
      castles: percent(length / late.length),
    })),
  )
  console.log(
    `\nHalls that the last castle had too: ${round(
      mean(
        late.map(
          ({ halls: here, last }) =>
            here.filter((name) => last.halls.includes(name)).length,
        ),
      ),
      1,
    )} of ${round(mean(late.map(({ halls: here }) => here.length)), 1)}.`,
  )
  const MOST = 14
  const played = await playAll(
    Array.from({ length: 12 * times }, (_, i) => ({
      kind: "family",
      seed: 900 + i * 7919,
      level: "decent",
      heirs: MOST,
    })),
  )
  const runsOfAll = played.flatMap((family) =>
    family.map((run, gone) => ({ ...run, gone })),
  )
  const parts = [...[1, 2, 3, 4, 5, 6].map((heir) => [heir, heir]), [7, 9]]
  print(
    `decent: ${played.length} families of ${MOST} heirs`,
    [...parts, [10, MOST]].map((span) => {
      const list = inSpan(runsOfAll, span)
      return {
        heir: span[0] === span[1] ? span[0] : span.join(" to "),
        upgrades: round(mean(list.map((run) => run.upgrades)), 1),
        ...summary(list),
      }
    }),
  )
  const firsts = played.map((family) => family.findIndex(didWin) + 1)
  console.log(
    `\nFirst win with heir: ${firsts
      .map((win) => win || `over ${MOST}`)
      .sort((a, b) => (Number(a) || 99) - (Number(b) || 99))
      .join(", ")}.`,
  )
}

/** What a player did with the same starts, on 2027-01-01, as far as it was counted. */
const WATCHED = {
  ways: {
    bellguard: ["1 of 1", 310, 1.9, 25, 11.2, "7%"],
    magpie: ["0 of 2", 68, 4.4, 84, 6.6, "20%"],
    miller: ["0 of 1", 206, 4.1, 70, 3.8, "26%"],
    foxglove: ["0 of 1", 238, 3.0, 30, 3.3, "12%"],
  },
  lord: ["0 of 1", "45%", 64, 8.4, "33%", "44%", "57%", "25%"],
  habits: ["12 20 35", "33%", 2.8, "32%", "19%"],
}

if (isWanted("me")) {
  const levels = ["player", "beginner", "decent", "expert"]
  const named = levels.filter((level) => process.argv.includes(level))
  const who = named.length > 0 ? named : levels
  const starts = Object.keys(WATCHED.ways)
  const knobs = JSON.parse(
    process.argv.find((word) => word.startsWith("{")) ?? "{}",
  )
  const jobs = who.flatMap((level) =>
    [...starts, "lord"].flatMap((what) => {
      // The good ones are only there to compare, and castles take long.
      const isGood = level === "decent" || level === "expert"
      if (isGood && what !== "bellguard" && what !== "lord") return []
      const count = what === "lord" ? 6 : what === "bellguard" ? 3 : 2
      const more = level === "player" ? 3 : 1
      return Array.from({ length: count * more * times }, (_, i) => ({
        kind: "me",
        what,
        level,
        knobs: level === "player" ? knobs : undefined,
        random: 1000 + i * 7919,
      }))
    }),
  )
  const all = await playAll(jobs)
  const listOf = (level, is) =>
    all.filter((_, i) => jobs[i].level === level && is(jobs[i].what))
  const seconds = (list) => round(mean(list.map(({ steps }) => steps / 60)))
  const tell = (list, ...names) => {
    const habits = habitsOf(list)
    return names.map((name) =>
      name.includes("minute") || name.includes("second")
        ? round(habits[name], 1)
        : percent(habits[name]),
    )
  }
  const rowsOf = (heads, rows) =>
    rows.map((row) => Object.fromEntries(heads.map((h, i) => [h, row[i]])))
  const ways =
    "start,who,at the lord,seconds,hits a minute,health a minute,felled a minute,swings missed"
  print(
    "Through the first part, until it falls or is at the door of the lord",
    rowsOf(
      ways.split(","),
      starts.flatMap((start) => [
        [start, "THE PLAYER", ...WATCHED.ways[start]],
        ...who.flatMap((level) => {
          const list = listOf(level, (what) => what === start)
          if (list.length === 0) return []
          const row = [
            start,
            level,
            `${list.filter(({ isThere }) => isThere).length} of ${list.length}`,
            seconds(list),
            ...tell(
              list,
              "hits a minute",
              "health a minute",
              "felled a minute",
              "swings that missed",
            ),
          ]
          return [row]
        }),
      ]),
    ),
  )
  const lord =
    "who,won,taken off,seconds,hits a minute,from behind,swings at iron,far away,near it when open"
  print(
    "The Tollcrab, from its door on and with 88 health",
    rowsOf(lord.split(","), [
      ["THE PLAYER", ...WATCHED.lord],
      ...who.map((level) => {
        const list = listOf(level, (what) => what === "lord")
        return [
          level,
          `${list.filter(({ isWon }) => isWon).length} of ${list.length}`,
          percent(mean(list.map(({ left }) => 1 - left))),
          seconds(list),
          ...tell(
            list,
            "hits a minute",
            "hit from behind",
            "swings at iron",
            "far from a lord",
            "near an open lord",
          ),
        ]
      }),
    ]),
  )
  const habits =
    "who,steps to answer a wind-up,never answered,presses a second,hit while it swung,hit from behind"
  print(
    "Habits, in all of these",
    rowsOf(habits.split(","), [
      ["THE PLAYER", ...WATCHED.habits],
      ...who.map((level) => {
        const list = listOf(level, () => true)
        const answers = list.flatMap((one) => one.answers)
        const given = answers.filter(Number.isFinite).sort((a, b) => a - b)
        const at = (part) => given[Math.floor(given.length * part)]
        return [
          level,
          `${at(0.25)} ${at(0.5)} ${at(0.75)}`,
          ...tell(
            list,
            "wind-ups without an answer",
            "presses a second",
            "hit while it swung",
            "hit from behind",
          ),
        ]
      }),
    ]),
  )
}

if (isWanted("journey")) {
  const levels = ["player", "beginner", "decent", "expert"]
  const [level = "player"] = levels.filter((one) => process.argv.includes(one))
  const most = numberAfter("runs=", 30)
  const greed = ["greedy", "timid"].find((one) => process.argv.includes(one))
  const word = process.argv.find((one) => one.startsWith("{"))
  const jobs = Array.from({ length: 12 * times }, (_, i) => ({
    kind: "journey",
    seed: 100 + i * 104729,
    level,
    most,
    greed,
    knobs: word && JSON.parse(word),
  }))
  const families = await playAll(jobs)
  const log = process.env.JOURNEY_LOG
  if (log) writeFileSync(log, JSON.stringify(families))
  const trips = families.flat()
  const seconds = (list, key) => mean(list.map((one) => one[key]))
  const firstWith = (key, at) =>
    families.map((all) => {
      const i = all.findIndex((trip) => trip[key].includes(at))
      return i < 0 ? Infinity : i + 1
    })
  const tellFirst = (firsts) => {
    const done = firsts.filter(Number.isFinite)
    const mid = middle(firsts)
    return `${done.length} of ${firsts.length}, ${mid === Infinity ? `middle over ${most}` : `middle ${mid}`}${done.length > 0 ? `, soonest ${Math.min(...done)}` : ""}`
  }
  print(
    `${level}: ${families.length} games of up to ${most} runs. After how many runs each lord is met, and beaten`,
    FAMILIES.young.flatMap((_, at) => {
      const here = trips.filter(({ part }) => part === at)
      const met = trips.filter((trip) => trip.met.includes(at))
      if (here.length + met.length === 0) return []
      return {
        part: at + 1,
        met: tellFirst(firstWith("met", at)),
        beaten: tellFirst(firstWith("beat", at)),
        "won, of all fights": `${met.filter((trip) => trip.beat.includes(at)).length} of ${met.length}`,
        "runs that end here": here.length,
        "fell here by": killersOf(here),
      }
    }),
  )
  const fights = trips.flatMap((trip) => trip.fights)
  print(
    "Each fight with a lord",
    countBy(fights, ({ lord }) => lord).map(([lord, list]) => {
      const won = list.filter(({ left }) => left === 0)
      const all = sum(list.map((fight) => fight.seconds))
      return {
        lord,
        fights: list.length,
        won: percent(won.length / list.length),
        "taken off": percent(mean(list.map(({ left }) => 1 - left))),
        seconds: round(seconds(list, "seconds")),
        "seconds, won": round(seconds(won, "seconds")),
        "nothing counts": percent(sum(list.map((one) => one.shut)) / all),
        "it is far off": percent(sum(list.map((one) => one.away)) / all),
      }
    }),
  )
  print(
    "Each hero",
    countBy(trips, ({ hero }) => hero).map(([hero, list]) => {
      const met = list.filter((trip) => trip.met.includes(0))
      return {
        hero,
        runs: list.length,
        "at the first lord": percent(met.length / list.length),
        "past it": percent(part(list, ({ beat }) => beat.includes(0))),
        "came home": percent(part(list, ({ ending }) => ending === "home")),
        minutes: round(seconds(list, "minutes"), 1),
        "gold home": round(mean(list.map(({ brought }) => brought))),
      }
    }),
  )
  const steps = [0, 5, 10, 15, 20, 30, 40, 60].filter((from) => from < most)
  print(
    "What comes home",
    steps.map((from, i) => {
      const to = Math.min(steps[i + 1] ?? most, most)
      const list = families.flatMap((all) => all.slice(from, to))
      const bought = mean(
        families.map(
          (all) =>
            (all[Math.min(to, all.length - 1)]?.upgrades ?? 0) -
            (all[from]?.upgrades ?? 0),
        ),
      )
      const count = Math.min(to, most - 1) - from
      return {
        runs: `${from + 1} to ${to}`,
        "gold found": round(middle(list.map(({ gold }) => gold))),
        "gold home": round(middle(list.map(({ brought }) => brought))),
        "came home": percent(part(list, ({ ending }) => ending === "home")),
        "nothing home": percent(part(list, ({ brought }) => brought === 0)),
        "upgrades a run": round(bought / count, 1),
        minutes: round(seconds(list, "minutes"), 1),
        "at the first lord": percent(part(list, ({ met }) => met.includes(0))),
      }
    }),
  )
}

if (isWanted("tries")) {
  const levels = ["player", "beginner", "decent", "expert"]
  const [level = "player"] = levels.filter((one) => process.argv.includes(one))
  const word = process.argv.find((one) => one.startsWith("{"))
  const knobs = word && JSON.parse(word)
  const most = 8
  const cases = BOSSES.filter((one) => one === (boss ?? one)).map((room) => ({
    room,
    spent: Math.max(FOR_FIRST_LORD, FAMILIES.young[PART_OF[room]].spent),
  }))
  const jobs = cases.flatMap(({ room, spent }) =>
    runs(9, { spent, level, boss: room, knobs }).map(({ setting }) => ({
      kind: "tries",
      setting,
      spent,
      most,
    })),
  )
  const all = await playAll(jobs)
  const size = jobs.length / cases.length
  print(
    `${level}: how often each lord is fought until he is beaten, at most ${most} times`,
    cases.map(({ room, spent }, i) => {
      const games = all.slice(i * size, (i + 1) * size)
      const fights = games.flat()
      const won = fights.filter(({ left }) => left === 0)
      const time = sum(fights.map((fight) => fight.seconds))
      const tries = games.map((list) =>
        list.at(-1).left === 0 ? list.length : Infinity,
      )
      const mid = middle(tries)
      return {
        room,
        "gold spent": spent,
        "beaten at last": `${won.length} of ${games.length}`,
        "fights, in the middle": mid === Infinity ? `over ${most}` : mid,
        "won at once": tries.filter((count) => count === 1).length,
        "won, of all fights": percent(won.length / fights.length),
        // One that was won counts as won in those that weren't fought any more.
        "taken off in fight 1, 2, 4, 8": [1, 2, 4, 8]
          .map((n) => mean(games.map((list) => 1 - (list[n - 1]?.left ?? 0))))
          .map(percent)
          .join(" "),
        seconds: round(mean(fights.map((fight) => fight.seconds))),
        "seconds, won": round(mean(won.map((fight) => fight.seconds))),
        "nothing counts": percent(sum(fights.map((one) => one.shut)) / time),
        "it is far off": percent(sum(fights.map((one) => one.away)) / time),
      }
    }),
  )
  print(
    "The same by hero. What counts is how much of a lord is taken off in a fight",
    HEROES.flatMap((hero) => {
      const games = all.filter((_, i) => jobs[i].setting.heir.hero === hero)
      const fights = games.flat()
      if (fights.length === 0) return []
      const first = games.map(([fight]) => 1 - fight.left)
      return {
        hero,
        fights: fights.length,
        won: fights.filter(({ left }) => left === 0).length,
        "lords beaten at last": `${games.filter((list) => list.at(-1).left === 0).length} of ${games.length}`,
        "taken off in the first fight": percent(mean(first)),
        "taken off": percent(mean(fights.map(({ left }) => 1 - left))),
        seconds: round(mean(fights.map((fight) => fight.seconds))),
      }
    }),
  )
}

for (const worker of workers) worker.terminate()
