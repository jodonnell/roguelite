/*
 * Which words the rules say of what happens, read out of their files: so what is new
 * is on the page of sounds, and in its test, without being told.
 */

const read = import.meta.glob<string>(
  [
    "/src/sim/furniture/*.ts",
    "/src/sim/folk/*.ts",
    "/src/sim/heroes/knacks/**/*.ts",
    "/src/sim/heroes/styles/*.ts",
    "/src/sim/trinkets/*.ts",
    "/src/sim/flour.ts",
    "/src/sim/foes/*.ts",
    "/src/sim/hoot.ts",
    "/src/sim/chick.ts",
    "/src/sim/candles/*.ts",
    "/src/sim/champions/*.ts",
    "/src/sim/gear/powers/*.ts",
    "/src/sim/tricks/*.ts",
  ],
  { query: "?raw", import: "default", eager: true },
)

/** All that is told in a file, by calls such as `tell(run, piece, "falls")`. */
const wordsIn = (code: string, call: RegExp): string[] =>
  [...code.matchAll(call)].flatMap(([, told]) =>
    [...told.matchAll(/"([\w ]+)"/g)].map(([, word]) => word),
  )

const unique = (words: readonly string[]) => [...new Set(words)].sort()

const filesOf = (part: string) =>
  Object.entries(read).filter(([path]) => path.includes(part))

const nameOf = (path: string) => path.replace(/^.*\/|\.ts$/g, "")

/** What each champion does besides, as "slipsmith takes". */
export const featWords = (): string[] =>
  filesOf("/champions/").flatMap(([path, code]) =>
    wordsIn(
      code,
      /(?:type: "feat", kind[^,]*, |tell\(run, foe, |tell\(foe, run, )([^)}]*)/g,
    ).map((what) => `${nameOf(path).replace("tapes", "tapewyrm")} ${what}`),
  )

/** These are a few names for one kind. */
const NAMESAKES: Readonly<Record<string, readonly string[]>> = {
  dangler: [
    "deskBell",
    "ham",
    "pan",
    "pocketWatch",
    "supperBell",
    "weddingBells",
    "windChime",
  ],
  answers: ["pocketWatch"],
  drawer: ["drawer", "stuckDrawer"],
  thinWall: ["thinWall", "farDoor", "litDoor", "sealedDoor"],
  /** What all that fights has in common. */
  fight: ["dinnerGong", "flatIron", "toyRam"],
}

/** Every "piece word" of the furniture. */
export const furnitureWords = (): string[] =>
  unique(
    filesOf("/furniture/").flatMap(([path, code]) => {
      const words = wordsIn(
        code,
        /\btell\(\s*run,\s*\w+,((?:[^(){}]|\([^()]*\))*?)[),;{]/g,
      )
      const name = nameOf(path)
      return (NAMESAKES[name] ?? [name]).flatMap((piece) =>
        words.map((word) => `${piece} ${word}`),
      )
    }),
  )

/** Where each hero's knack is told of, beside the file of its own name. */
const KNACK_FILES: Readonly<Record<string, readonly string[]>> = {
  angler: ["/boat/"],
  beekeeper: ["/bees/"],
  bellguard: ["/bell/"],
  doorward: ["/door/"],
  foxglove: ["/garden/"],
  grandmother: ["/yarn/"],
  magpie: ["/trinkets/"],
  miller: ["/flour.ts"],
  warhorse: [],
}
/** What isn't written out there. */
const MADE_UP: Readonly<Record<string, readonly string[]>> = {
  angler: ["heave", "throw", "drop", "dive"],
  bellguard: ["toll", "mighty", "tolled"].flatMap((word) =>
    [1, 2, 3].map((count) => `${word} ${count}`),
  ),
  doorward: ["turn", "unwind", "burst"].flatMap((word) =>
    [0, 1, 2, 3, 4, 5]
      .filter((count) => count > 0 || word === "burst")
      .map((count) => `${word} ${count}`),
  ),
  foxglove: ["full"],
  miller: ["wound", "full", "quake", "crash", "bowled"],
  warhorse: ["rear", "wheel", "shy"],
}

/** Every "hero word" of the knacks. */
export const knackWords = (): string[] =>
  unique(
    Object.entries(KNACK_FILES).flatMap(([hero, places]) => {
      const own = [`/knacks/${hero}.ts`, ...places]
      const told = own.flatMap(filesOf).flatMap(([, code]) => [
        ...wordsIn(
          code,
          /\btell(?:Of)?\(\s*(?:run,\s*)?(?:cloud,\s*)?([^{}`]*?)[),{]/g,
        ),
        // One that is chosen just before it is told.
        ...wordsIn(code, /const what = ([^{}\n]*)\n/g),
      ])
      return [...told, ...(MADE_UP[hero] ?? [])].map(
        (word) => `${hero} ${word}`,
      )
    }),
  )

const FOLK = ["bristow", "eft", "ajar", "husband", "selvage", "nearly"]
const OF_ALL_FOLK = [
  "speaks",
  "poked",
  "chooses",
  "refuses",
  "keepsake",
  "warms",
]

/** Every "name word" of the folk. */
export const folkWords = (): string[] =>
  unique(
    FOLK.flatMap((name) => {
      const own = filesOf(`/folk/${name}.ts`).flatMap(([, code]) => [
        ...wordsIn(code, /\bsay\(\s*run,\s*guest,([^{}]*?)[),{]/g),
        ...wordsIn(code, /\bdid = ([^{}\n]*)\n/g),
      ])
      return [...OF_ALL_FOLK, ...own].map((word) => `${name} ${word}`)
    }),
  )

/** Every "foe word" of what foes do beside their attacks. */
export const anticWords = (): string[] => [
  "battledore returned",
  "battledore swats",
  "dandelord blown",
  "dandelord puffs",
  "eavesdropper echoes",
  "eavesdropper startled",
  "huffkin hics",
  "lonesole treads",
  "rubric aghast",
  "rubric flops",
  "rubric hops",
  "skylurk blinks",
  "rodomontade shuts",
  "rodomontade startled",
  "rodomontade strikes",
  "rodomontade struck",
  "sockdolager bursts",
  "tapewyrm hooks",
  "tapewyrm snaps",
]

/** Every "candle word", "set word" and "upgrade word". */
export const candleWords = (): string[] =>
  unique(
    filesOf("/candles/").flatMap(([, code]) =>
      [
        ...code.matchAll(
          /\btellOf\(\s*run,\s*"(\w+)",\s*(?:"(\w+)"|[^"]*"(\w+)"[^"]*"(\w+)")/g,
        ),
      ].flatMap(([, candle, ...words]) =>
        words.filter(Boolean).map((word) => `${candle} ${word}`),
      ),
    ),
  )
export const powerWords = (): string[] =>
  unique(
    filesOf("/powers/").flatMap(([, code]) =>
      [
        ...code.matchAll(/\btellPower\(\s*run,\s*"(\w+)",\s*([^{}]*?)[,)]/g),
      ].flatMap(([, set, told]) =>
        [...told.matchAll(/"(\w+)"/g)].map(([, word]) => `${set} ${word}`),
      ),
    ),
  )
