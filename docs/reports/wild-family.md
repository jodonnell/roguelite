# Caring for the heirs, and for those who fell

Two ideas can be played, both rough. Each has a save and a family of its own: yours is left alone. Without the flag nothing is different,
and a test holds that. **Nobody has felt either of them:** I saw them in films and pictures, and have heard no sound. Bots played the same 16
castles for 5 minutes each: 12 fell in the plain game, 11 with the first idea and 7 with the second. None was made to go home.

**1. Carry them home:** `/?debug&fun=piggyback` ([clip](../shots/wild-family/piggyback.mp4))
![Two heirs on the shoulders of a third](../shots/wild-family/piggyback.jpg)

Who fell isn't dead. They sit in the next castle and call you. Walk up, and one climbs on your shoulders and hits what comes from behind.
The next stands on that one and hits what is ahead. One hit on you, and the tower tumbles. Whoever is up there when you get home lives,
and can be sent out again. After three castles they are gone for good.
- _Try first:_ walk to Odalys, find the other two in the next rooms, and get hit once on purpose.
- _Why it may be fun:_ not being hit gets a face, and the way home becomes a rescue.
- _Against it:_ blows that you didn't strike, in a game about striking. A hit costs twice. Low rooms squeeze the tower.
- _To build it properly:_ middle. Poses for sitting and holding on, a voice for each, and a sign on the map for who waits where.

**2. Change places by the rope:** `/?debug&fun=relief` ([clip](../shots/wild-family/relief.mp4))
![The fresh heir fights, and the tired one goes up in the basket](../shots/wild-family/relief.jpg)

Who came home lives, and two of them stand by the rope. Hold up, and the basket comes down into the fight. The fresh one jumps out, hits
all around as it lands, and the tired one goes home alive. But whoever falls is gone for good.
- _Try first:_ hold up in the first fight, to see it. Keep the second one until it hurts.
- _Why it may be fun:_ two heroes that fight differently in one run, and a choice under pressure: one more blow, or save this one?
- _Against it:_ it is more health in another form, and the bots fell much less: too easy so far. People may send only their favorites.
- _To build it properly:_ middle to big. The fresh one brings its own weapon, and what was found is lost: that needs a rule.

**I would take the first.** It answers the fall itself, which the report on fun calls the least fun moment, and it is funny to look at.

**The eight:** (1) and (2) above; the second grew from "Send out who came home". (3) The fallen call "Mind!" before the blow that felled them:
good but small, it could join the first. (4) They cheer from the windows of a won room: nothing to do. Struck as known from other games:
(5) one takes the deadly blow for you, (6) some seconds to fight on after the fall (Borderlands), (7) a ghost shows your last heir's last
fight (Souls). Struck as one more thing to find: (8) a keepsake of each who fell.

**Left to do:** who is left behind in one part is met again only in the next castle. Whoever is sent out twice is counted twice in the family.
In the clips the hero has far more health than in play, and the script takes some of it away.
**Shared files:** "Draw the hero and its quirks anew…" stands alone; "Try out two ideas…" hooks into the state, run, legacy, events, game and
view; "Say at the end…" into the summary page. **AGENTS.md should say** that an idea on trial lives behind `/?debug&fun=<name>` with a save of
its own (see `src/session/kin.ts`), and that a bot thinks on a shallow copy of the run: new state in `Run` has to be copied in `test/bot/bot.ts`.
