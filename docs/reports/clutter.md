# Less in the way in a fight

**What a hero brings along now stays behind foes and is duller than they are. What lands on a foe is as bright as it was.**
No rule, health, harm or price has changed.

![Left before, right now: the same moments of four fights](../shots/clutter/fights.jpg)

**The worst, and how each holds back** ([three more moments](../shots/clutter/more.jpg)):

1. **Fire on burning foes** was the worst: five flames lay over each of them. Now there are three, behind the foe.
2. **The miller's boom** was a wheel of bright panes over everyone. It goes out behind foes, and is over sooner.
3. **His flour** is duller, and thinner where a foe stands. What else lies over a heap of foes pales too.
4. **The bellguard's tolls** go out behind foes and fade as they grow.
5. **Guests, guards and other finds**, spells and quirks lose nearly half their light while a fight lasts.
6. **The ring of a guarded foe** is behind it, at half its light.
7. **Splinters** end sooner when there are many. The ring round a fallen foe is gone, as it looked like danger.
8. **Small numbers** are smaller, and the lines that show where a known shot goes are fewer and fainter.
9. **Wind** has a third fewer slivers, and fainter ones.
10. **The grandmother's ripostes:** of several at once only the last blade is wide.

**The order of loudness** is in `docs/art/standard.md`. **`npm run loud`** (new, 2.5 minutes) measures the fullest fights, with three
finds, a spell and two quirks, and fails if something breaks the order, as the game did before. All heroes in all parts and five lords,
50 fights taken together, now keep to it. How loud things are in nine of them, before and now: spells 64 to 49, knacks 57 to 49,
finds 49 to 39, quirks 50 to 39. Blows stay at 52, foes at 53 and 52, the hero at 63. Finds hid 5.1% of the foes, and now 2.0%.

**Foes lost, by `npm run clear`:** in ordinary fights 13.1% to 12.5%, which is little. `twinTowers` 22% to 16%, `chimneyRow` 17% to 15%,
`bookStairs` 26% to 23%, in three fights each. It says that the hero is lost more (10.5% to 12.6%), as it now counts the boom and the
tolls behind the hero, which it left out. Counted as before, the miller went from 13% to 8%, and the bellguard from 16% to 17%.

**`npm run warned` is no better:** 5 of 20 wind-ups missed before and now. It can measure full fights too now (`full-`): there 2 of 16
were missed, and now 4. Both new ones are at the start of one fight, where foes that the fire had hidden can now be seen to move.
I think that it's no loss, but only a player can tell.

**What is left:** the grandmother who answers several foes at once is still too loud if her two fullest fights are measured alone: most of
it is the light where she hits, so I left it. A large number, or "BOOOM", still covers a foe for a moment. Rings and signs are `calm`'s,
so I left them. Only pictures and bots have judged all this, and no real TV.
