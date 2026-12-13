# DMA 2026-12-13 — tester pack

Improvements since 2026-12-12:

**Quests: DMA does the quest tasks it can do**
- A quest task that asks for adventures (for example the Ghost Ship weekly *Vacation*: complete any adventure 3 times)
  is now played by DMA's adventure completer. For "any adventure" DMA picks the fastest version you have kept that
  has won before, and one that is already in your star first.
- A task no DMA role can do is shown as **needs you**, with the reason (for example "no version won before" or "not in
  the star"). Tasks the game counts by itself are still shown as such.

**Adventures: your own Mundane**
- Before the start, every version gets a verdict: ready, or what is missing.
- New switch: **Let DMA fix what it can before the start** (off by default). Today it fixes one thing: a Mundane whose
  first turn lands every general on a landing field is played as they land, even when your switch B is off. DMA tells
  you, and your switch B stays as it is.
- With switch B off on such a Mundane, you are warned before the start.
- When generals block each other's spots, you are told.
- The run no longer hangs after landing while the battle simulation runs.
- A stopped run can be taken up again with **Run**.
- With switch A on, a general that blocks a spot is freed via the star.

**Your island is read on a fixed rhythm**
- With the *Island* switch on, DMA reads your home island in one place, on a fixed rhythm. A wait at home (troops that
  should be back, a speed-up, a troop count) can take up to about 4 minutes, usually less than 2.
- Guild chat replies, help and star-trade asks and loot-spot posts go out as quickly as before.

**Test advice:** turn on the quest completer and open the Ghost Ship (or Christmas) quests: adventure tasks should show
which adventure DMA will play, the rest should say "needs you" and why. Run your own Mundane once with the new switch
on and once off, and read the verdict before the start.
