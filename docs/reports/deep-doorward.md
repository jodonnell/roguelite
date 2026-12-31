# The doorward, played to the bottom

![The cellar hatch](../shots/deep-doorward/hatch.jpg)
![The revolving door](../shots/deep-doorward/revolving.jpg)
![The spare room](../shots/deep-doorward/spare-room.jpg)

All of it moves in [doors.mp4](../shots/deep-doorward/doors.mp4), without sound: hatch, hatch with him on it, revolving door, spare room, shove, lean.

## What is his alone

He fights where he is not: he is the bait, and his door strikes. The choice in each fight is when to come out of it. Each slam that hits
winds it up, and one blow to him unwinds it.

## Three weak things, mended

1. **The door stood where nobody came any more.** Dash into it from outside, and he shoves it along. It stops at walls and edges.
2. **One didn't see whom a slam would get.** While it creaks, light lies on the floor exactly as far as it hits.
3. **He slams from anywhere, but lost sight of the door.** A small lamp beside him now points to one that is off the screen.

## Three finds, for him only

He has one door, so he is offered these until he has one of them. The card shows him using it.

- **The Cellar Hatch:** the door lies flat. A slam flings up whoever stands on it, and the floor hurts them. It flings him too, and he
  comes out of it high enough to strike them in the air. It is narrower than the door, and stops hardly any shots.
- **A Door That Can't Decide:** hold attack, and it spins and pulls them in, up to six turns. Letting go or being hurt stops it.
- **The Spare Room:** small enemies that it slams are locked up, three at most, and look out of its windows. Come out, and they fly to both
  sides over the others. Wait too long or get hurt, and they break out: they hammer at the door before.

**A gesture:** once a room is won, he leans on his door if it stands beside him, one foot crossed.

## How to see it

`npm run film doorward-` films all of it. In the console of `/?debug`, with the doorward: `game.screen.run.finds.has.push("spareRoom")`,
or `"cellarHatch"`, `"revolvingDoor"`.

## Balance

`npm run balance matches doorward`, before and after the shove: he is 54% behind with 2000 gold both times, and 23% then 25% behind with
10000. He won 10% then 8%, and 30% then 25%. With 8 fights a boss that is chance. The finds themselves are **not measured**: the bot doesn't know them.

## What is weak

- I watched him in scripted fights in the browser, frame by frame, and bots fought the bosses. Nobody has played this with their hands.
- The sounds are made, but I haven't heard them.
- Against a boss alone, the hatch flings only him, nobody can be locked up, and nobody is pulled in. The hatch is the weakest there.
- The hatch lies level on a slope too. In his hands the door looks as ever, whatever he has found.
- The spin may be too strong against a crowd of small ones, as it hardly lets them strike while it turns.

## For whoever joins the branches

- A find may say `only: "doorward"` (`find.ts`), and `canTurnUp` heeds it. Other heroes' branches may have their own way: keep one.
- `absurd.test.ts` leaves such finds out of its pairs, as they do nothing without the knack.
- AGENTS.md could say, under "Adding to the game": "A find for one hero says `only`, and its rules are in that hero's knack."
