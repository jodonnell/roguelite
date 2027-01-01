import type { Direction } from "./body"
import type { CandleName } from "./candles"
import type { DeedName } from "./deeds"
import type { Feller } from "./feller"
import type { FindName } from "./finds"
import type { FoeName } from "./foes"
import type { FolkName } from "./folk"
import type { FunWhat } from "./fun/fun"
import type { Fall } from "./foes/eiderdowagerFalls"
import type { Bonk } from "./foes/tollcrabMind"
import type { HeroName } from "./heroes"
import type { BlowKind } from "./heroes/knacks/knack"
import type { FurnitureName } from "./furniture"
import type { SetName } from "./gear"
import type { Print } from "./gear/arms"
import type { KinEvent } from "./kin/kin"
import type { PropName } from "./props"
import type { RoomName } from "./rooms"
import type { OddmentName, SecretName } from "./secrets/names"
import type { LowName } from "./secrets/low/names"
import type { QuirkEvent } from "./quirks/events"
import type { ShotLook } from "./shots"
import type { Sweep } from "./sweep"
import type { TrapName } from "./traps"
import type { TrapAct } from "./traps/trap"
import type { SpellName } from "./spells"
import type { Saying } from "./lucky/lucky"
import type { Deed } from "./spells/spell"
import type { UpgradeName } from "./upgrades"
import type { WeaponName } from "./weapons"
import type { WildWhat } from "./wild/wild"

/**
 * What happened in a step, for whoever shows it. Of the rules, only the finds and
 * gear read these: see `finds/stepFinds.ts` and `gear/stepGear.ts`.
 */
export type GameEvent = Readonly<
  { x: number; y: number } & (
    | {
        type:
          | "jump"
          | "airJump"
          | "land"
          | "slam"
          | "bounce"
          /** A lord has had enough of being bounced on, and shakes the hero off. */
          | "fedUp"
          | "shakenOff"
          /** It has kept away for so long that it has no breath left, and flops. */
          | "winded"
          | "crack"
          | "thud"
          | "hiccup"
          | "honk"
          | "moth"
          | "ring"
          | "wardBroke"
          /** Two that fight together fall out with each other. */
          | "quarrel"
          /** One of them was stopped in what it did, and is out of tune. */
          | "flat"
          /** One of them gets out of the way of the other. */
          | "wary"
          /** A bellows pumps, and a pipe sounds. */
          | "pump"
          | "room"
          /** The way into the next part of the castle opens. */
          | "wayOpened"
          /** A ball of ink hits the floor, and goes on. */
          | "bounced"
          /** Two that charged have run into each other. */
          | "crash"
          /** A bell rings on the back of another foe. */
          | "chime"
          /** A whole pot of ink has come down. */
          | "splash"
          /** The gates of a room come down, and rise again. */
          | "gatesShut"
          | "gatesOpened"
          /** Those whom the hero ran past have come along to this hall. */
          | "followed"
          /** More foes are about to come, and each of them has come. */
          | "waveComes"
          | "arrived"
          /** The hero, or a foe, has fallen off a roof. */
          | "fellOff"
          /** The spikes of a room that is won fold away. */
          | "spikesFold"
          /** The hero has stood still long enough for a harder blow. */
          | "calm"
          | "seam"
          /** A bundle of finds comes out of a chest. */
          | "bundle"
          /** Its cards are shown, or those of the seller. */
          | "cards"
          | "browse"
          | "tooDear"
          /** The seller opens her umbrella. */
          | "umbrella"
          /** A blow that is held back is as strong now as it gets. */
          | "charged"
          /** And now it comes down, and rings. */
          | "toll"
          /** The floor flies up here, as a gavel said so. */
          | "verdict"
          /** Something heavy rolls into a wall. */
          | "bonk"
          /** A foe is oiled, or slips as that wears off. */
          | "oiled"
          | "slip"
          /** What was thrown is in the hand again. */
          | "catch"
          /** The ladle is full. */
          | "scoop"
      }
    | { type: "cast" }
    /** A lord begins with what has felled one of the family, and how that went. */
    | { type: "revenge"; what: "comes" | "avenged" | "pleased" }
    /** The hero has answered the eiderdowager so well that she is down. */
    | { type: "floored"; how: Fall }
    /** The Tollcrab has come to grief by its own doing, and lies there open. */
    | { type: "grief"; what: Bonk }
    /** A lock of the Tallboyar gives way, or somebody has taken his breath. */
    | { type: "tall"; what: "breaks" | "covers" | "gasps" | "throws" | "pulls" }
    /** The great door of a lord begins to open, for one who knows that lord or not. */
    | { type: "lordDoor"; lord: RoomName; isKnown: boolean }
    /** What a found spell does, and how far around that place. */
    | { type: "spell"; spell: SpellName; deed: Deed; reach: number }
    /** The helm rings back, and so far around. */
    | { type: "helm"; reach: number }
    /** Fireflies get out by themselves. */
    | { type: "stray" }
    | { type: "swing"; direction: Direction }
    /** Soup flies out of the ladle. */
    | { type: "serve"; direction: Direction }
    /** A blow that did nothing to this foe, and from where one would, if from anywhere. */
    | {
        type: "clang"
        direction: Direction
        foe: number
        opens: "behind" | "above" | null
      }
    /** A guard has met one blow too many: that foe stands open for a while. */
    | { type: "guardBroke"; foe: number }
    /** The hero has hit a shot back to where it came from. */
    | { type: "sentBack"; direction: Direction }
    /** A muffled one counts only a little, as the foe was ready for it. */
    | {
        type: "foeHit"
        foe: number
        damage: number
        direction: Direction
        /** What kind of blow it was, if the hero struck it. */
        by?: BlowKind
        isMuffled?: true
        /** It did little, whatever the reason: a lord was not open to it. */
        isDull?: true
        /** It was a pinprick, which the foe hardly notices. */
        isLight?: boolean
        /** The foe goes on with what it does, as it is bent on it. */
        isBorne?: true
        /** It did twice as much, or more. */
        isCrit?: true
      }
    /** From now on no blow stops this foe until it has struck. */
    | { type: "stubborn"; foe: number }
    | {
        type: "foeFell"
        kind: FoeName
        direction: Direction
        /** What it was, if it wasn't just one of its kind. */
        rank?: "champion" | "copy"
      }
    /** A champion has fallen. A "foeFell" comes with it. */
    | { type: "crownFell"; kind: FoeName }
    /** A champion lifts its crown to the hero. */
    | { type: "hails"; kind: FoeName }
    /** A champion does something beside its moods, by the word that it has for it. */
    | { type: "feat"; kind: FoeName; what: string }
    | {
        type: "heroHurt"
        damage: number
        /** The number of the foe that has hit it, or that has thrown what did. */
        foe?: number
        /** Who or what did it, and what flew, if that was something thrown. */
        by?: Feller | null
        shot?: ShotLook
      }
    | { type: "propHit"; prop: PropName; isBroken: boolean }
    | { type: "coin" | "cake" | "fine"; value: number }
    /** A room is cleared, here where its last foe fell, and then: it was done fast. */
    | { type: "cleared"; gold: number }
    | { type: "quick"; gold: number; isWhole: boolean }
    /** A sleeper has opened one more eye, and so many are open now. */
    | { type: "peep"; value: number }
    /** The hero gets up again where it would have fallen, with this much health. */
    | { type: "hatch"; value: number }
    | { type: "burst"; shot: ShotLook }
    /** A leaf, this many cells long, begins to give way, or is gone. */
    | { type: "rustle" | "tear"; length: number }
    | { type: "dash"; direction: Direction }
    /** What a foe did beside its moods, in a word of its own. */
    | { type: "antic"; foe: FoeName; what: string }
    /** Something that only this hero's knack does. Its `force` is from 0 to 1. */
    | { type: "knack"; hero: HeroName; what: string; force: number }
    /**
     * What a found weapon does by a way of its own, in a word of that way. Its `force`
     * is from 0 to 1.
     */
    | {
        type: "craft"
        weapon: WeaponName
        what: string
        force: number
        reach: number
      }
    /** What a piece of furniture did, in a word of its own. */
    | { type: "furniture"; piece: FurnitureName; id: number; what: string }
    /**
     * A secret opens, a pane of the great window was found, it was found before, or the
     * window is whole. Then the family comes, and strikes.
     */
    | {
        type: "secret"
        what: "opens" | "pane" | "again" | "whole" | "family" | "strikes"
        secret: SecretName | null
        /** Which of the two panes of its chapter it is, from 0. */
        pane: number
      }
    /**
     * A small secret is answered. It has a new line of the recipe, or that is whole, and
     * from then on each comes with a spoonful of soup.
     */
    | {
        type: "oddment"
        what: "opens" | "line" | "whole" | "spoon"
        secret: OddmentName
      }
    /** What the great thing of a room says to who does as its story has it. */
    | { type: "ownThing"; what: "goesOn" | "found"; words: string }
    /** One of the secrets of the two lowest parts is found out. */
    | { type: "lowSecret"; what: LowName }
    /** What the one who came along from the quilt hills does. */
    | { type: "friend"; what: "inhales" | "yawns" }
    /** The first who fell is swept out. */
    | { type: "sweep"; what: Sweep }
    /** A gong sounds, for all in sight. What helps in a fight does so again. */
    | { type: "bong" | "readied" }
    /** Something heavy has come down, and shakes the floor as far as this. */
    | { type: "slammed"; reach: number }
    /** A ram has run into a wall. */
    | { type: "butted"; way: Direction }
    /** A great thing in the room has hit a foe, and took this much of its health. */
    | { type: "crushed"; foe: number; harm: number; direction: Direction }
    | { type: "trap"; trap: TrapName; act: TrapAct }
    /** A blow at a piece of furniture, or one that just missed what it asks for. */
    | { type: "knock"; id: number; isHit: boolean }
    /** An upgrade does something here, as far as this, in a word of its own. */
    | {
        type: "upgrade"
        upgrade: UpgradeName
        what: string
        reach: number
        /** Where it goes to from there, if it goes anywhere. */
        to?: Readonly<{ x: number; y: number }>
      }
    /** A find does something here, as far as this, and may give or take some health. */
    | { type: "find"; find: FindName; reach: number; value?: number }
    /** What a candle of the gate does here, in a word of its own, as far as this. */
    | { type: "candle"; candle: CandleName; what: string; reach: number }
    /** Something was done that goes into the chronicle. */
    | { type: "deed"; deed: DeedName }
    /**
     * What one of the folk did, in a word of its own, and the gold and the health that
     * came of it.
     */
    | {
        type: "folk"
        folk: FolkName
        what: string
        gold: number
        health: number
      }
    /** A card was taken. */
    | { type: "gained"; find: FindName }
    /** A blueprint comes down, or the hero has it. */
    | ({ type: "printLeft" | "printTaken" } & Print)
    /** The heir sets out with so much of a set on that it does something, or more. */
    | { type: "setWoke"; set: SetName; count: number }
    /** What a set did, in a word of its own, and how far it got. */
    | { type: "power"; set: SetName; what: string; reach: number }
    /** Something of a find takes a little health, and doesn't stop the foe. */
    | { type: "nip"; foe: number; damage: number }
    /** What an idea does that is only tried out: see `wild/`. */
    | { type: "wild"; what: WildWhat }
    /** What the lucky one says or does, and a number to choose the words by. */
    | {
        type: "lucky"
        what: Saying | "beaten"
        x: number
        y: number
        pick: number
      }
    /** There is enough gold for a promise, or it is kept, and so much is at home for it. */
    | { type: "vow"; what: "enough" | "kept"; gold: number }
    /**
     * What the hunter is up to: it has made up its mind, is a room away, comes in, is
     * startled by who comes in, is off, has lost the trail, has had enough blows for now, mends by a hit
     * of its own, takes the purse of who has fallen to it, or was beaten.
     */
    | {
        type: "hunter"
        what:
          | "calls"
          | "nears"
          | "comes"
          | "shies"
          | "leaves"
          | "loses"
          | "flees"
          | "feeds"
          | "takes"
          | "beaten"
        /** What it takes from who has fallen, or gives back of the family's. */
        gold?: number
      }
    /** What an idea does that is only tried out, and to which foe. */
    | { type: "fun"; what: FunWhat; force: number; foe: number | undefined }
    | QuirkEvent
    /** Only where an idea is tried out: see `kin/`. */
    | KinEvent
  )
>
