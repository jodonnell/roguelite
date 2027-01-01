import { backtalker } from "./backtalker"
import type { Candle } from "./candle"
import { treasurersCandle } from "./treasurersCandle"
import { dimRelation } from "./dimRelation"
import { fullHouse } from "./fullHouse"
import { hungryRoom } from "./hungryRoom"
import { lastWord } from "./lastWord"
import { lodger } from "./lodger"
import { secondHelping } from "./secondHelping"
import { shortWick } from "./shortWick"
import { soreLoser } from "./soreLoser"
import { stubbornStub } from "./stubbornStub"
import { timidTaper } from "./timidTaper"
import { turnkey } from "./turnkey"

/** Every candle, in the order in which they can be lit: the hardest come last. */
export const candles = {
  timidTaper,
  treasurersCandle,
  soreLoser,
  secondHelping,
  stubbornStub,
  dimRelation,
  turnkey,
  fullHouse,
  shortWick,
  backtalker,
  hungryRoom,
  lodger,
  lastWord,
} satisfies Record<string, Candle>

export type CandleName = keyof typeof candles

export const candleNames = Object.keys(candles) as CandleName[]
export const candleOf = (name: CandleName): Candle => candles[name]

/** How many times as rich a castle is with these. */
export const richesOf = (lit: readonly CandleName[]): number =>
  lit.reduce((sum, name) => sum + candles[name].riches, 1)
