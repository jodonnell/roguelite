# The monsters of The Quiet Floor, together

Looked at: 50 real fights in all 12 rooms, picture by picture, at full size and as small as on a far TV.
Counted: the same 206 fights of the `player` bot (castles 0 to 47), its health filled up all the time.

| in 206 fights                              | 7c88690fe | as I got it | now    |
| ------------------------------------------ | --------- | ----------- | ------ |
| two strikes within a third of a second     | 153       | 39          | **11** |
| a wind-up that another monster covers      | 99        | 92          | **28** |
| two large ones in sight stand in each other | 15.6%    | 16.6%       | 10.3%  |
| a wind-up mostly out of the picture        | 4         | 12          | 11     |
| a wind-up with much of it before a wall    | 33        | 37          | 50     |
| health lost in a fight                     | 43 ± 3    | 28 ± 2      | 28 ± 2 |
| fights that would have killed              | 10%       | 6%          | 3%     |

Ten things I found. All are mended, but the table tells that a few still happen:

1. Ghosts came in twos and swept as one heap. Now one comes down, and the others wait above it.
2. Two gloves stood in each other and raised two fingers at once. Now who walks stops behind another.
3. The old lamp had no turn, and put the light out while others struck. Now it waits for its turn as well.
4. Foes began an attack inside one that was attacking. In `turns.ts` nobody may do that any more, in any area.
5. Who winds up could be hidden behind somebody idle. Now it is drawn before all others.
6. The lamp's dark was a bright net, and hid ledges. It is fainter, and only its rim is clear.
7. Biters opened up inside the hero, or over the top of the picture. They hang lower, and back off first.
8. Two eavesdroppers slid down into each other. Now the second one hangs over the first.
9. "The last wave" put large ones into each other. Now they come side by side (`siege.ts`, in all areas).
10. The large ones stood about: halfway through this job a ghost did for 36% of its time in sight and a lamp for 40% (at 7c88690fe 20% and 30%). They come on faster and begin sooner: now 31% for both. No warning got shorter. The Desk of Last Reminders, one screen, lost its lamp.

Each wind-up begins with a sound of its own (a tongue clicked twice, a gasp, a bell, a clap). I read that in the code, and didn't listen to it.

**How hard it is:** a third easier than 7c88690fe, and as hard as when I got it. Most of what is missing are the biters, who warn for 78 steps instead of 54 and hit 56 times instead of 114. I left it there: easier is the better mistake here.

**Left:** Ghosts and biters still wind up before walls, as they fly through narrow rooms: that got worse, 37 to 50 times. Two waiting ghosts lie half over each other. The map and "Go home with ... gold" lie over monsters. The pieces of large fallen ones fly through the next fight.

![Two ghosts and a lamp: the same fight](../shots/crowd-2/ghosts.jpg)
![Two gloves: the same fight](../shots/crowd-2/gloves.jpg)
![A glove among others: two fights](../shots/crowd-2/glove.jpg)
![The six best pictures of the area as it is now](../shots/crowd-2/best.jpg)
