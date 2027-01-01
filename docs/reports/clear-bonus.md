# A bonus for clearing a room, and one for being quick

![Swift](../shots/clear-bonus/swift.jpg)

**What there is.** The last foe falls, the color comes back, and in the same step gold bursts out and flies to the hero: "Cleared", with its sum. A quarter of a second later comes a second burst: "Swift" for who was in time, "In good time" for who was a little slow. It pays 30% of the gold that its foes carry, and up to 25% more for speed. Once for each room, nothing without foes, nothing in a hall of a lord. What finds more gold (quirks, bargains, feathers) counts here too.

**The clock** begins with the first blow, landed or wound up for, and stands still with the game, between waves, and while the hunter is in the room. All of the speed gold is there up to the fair time, and none at twice that. It shows as a small window of eight gold panes at the tip of the health, which go out one by one. Nobody reads a second. Who leaves before any foe has fallen starts afresh. Once one has, the clock runs on outside, so stepping out doesn't help.

**How to see it.** Play, or `npm run film cleared`. Pictures and a clip are in `docs/shots/clear-bonus/`. `npm run balance fair` measures the seconds, `npm run balance gold` the gold.

**The fair time** of a room: the hardest foe of each wave takes its whole time, each other half of it, and each screen after the first adds 6 seconds. A plain sum gave large groups far too long and wide rooms too little. Seconds alone, and with a crown (`src/sim/fairSeconds.ts`; a test fails if a kind has none):

| battledore 3 | biter 2 / 9 | buttress 3 / 6 | candleback 2 / 6.5 | circumspect 4 | crumbailiff 3 / 8 | dandelord 4.5 / 17.5 | dingle 3 / 15 | eavesdropper 3 | fortywink 3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gavelkind 3 | hatboa 2.5 | hushpuppet 2 | inglecrook 1 | leaflet 1.5 / 7.5 | lonesole 3 / 9 | lumbago 2 | moonbob 7.5 / 19 | omnibus 3 / 9 | overdue 3 / 13.5 |
| pewter 1.5 | puddlewick 2 / 7.5 | rodomontade 3 | rubric 3.5 | skylurk 2.5 | slipsmith 2.5 / 10 | sloshpot 2 / 8.5 | sockdolager 5.5 | tapewyrm 3.5 / 14 | yolkel 2 |

**Heroes.** Doorward gets 1.35 times as long, miller 1.3, bellguard 1.2, angler 1.15. A decent family that has spent 700 then gets the whole bonus in 75% of the rooms it clears, and nothing in 6%. By hero the whole bonus comes in 58% (foxglove) to 100%, with only 4 to 14 rooms each.

**Gold for each run**, 27 runs each way, with a decent player. What foes and things gave, and what was paid, was written down in the same runs, and from that the same run without all this is worked out ("same run"). Two separate sets of runs differ a lot by luck, so the same run tells more.

| | spent | before | now | same run, before | now | hunter, minutes between, before | now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fights | 700 | 534 | 400 | 492 | 508 (**+3%**) | 6.1 | 5.4 |
| fights | 2500 | 727 | 710 | 964 | 1050 (**+9%**) | 4.6 | 3.7 |
| runs past | 700 | 538 | 357 | 386 | 380 (**-2%**) | 6.3 | 25 |
| runs past | 2500 | 457 | 648 | 599 | 651 (**+9%**) | 7.3 | 7.3 |

Jars and chests in rooms with foes hold 30% of what they did; the trove and the hoard of a siege keep all. Who clears no room at all gets nothing back for that, and loses about half of what things gave. The runner of the bots clears about three rooms a run, as gates make it fight, and is paid for those: so at 2500 it gains as much as the fighter.

**Mended after looking at the film:** the wheel covered the gauge that some heroes have beside the gold; the coins were a clump on the hero; the words lay on its head, with a gap before the coin; "Swift" was said to who was slow; the flare of the wheel was grey.

**Still weak**
- The bots aim better than people, so 75% may be less for you. `SECONDS_FOR_SCREEN` and `EACH_OF_MANY` in `clearing.ts` are the two to turn.
- Small rooms bring few coins early on (10 to 20), so the burst is small there.
- The sounds were measured (`npm run sounds clearing`), and no one has listened to them yet.
- The hunter may come a little sooner for who fights: the numbers are within luck, but point that way.
- While the hunter is in the room no time counts at all, so a whole fight can be free.

**For AGENTS.md:** under "A foe", add: "It needs its seconds in `src/sim/fairSeconds.ts`: put in a guess, run `npm run balance fair <foe>`, and round the mean to a half." Also: films run in a browser, so they can't use `test/bot/bot.ts`.
