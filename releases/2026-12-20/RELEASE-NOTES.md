# DMA 2026-12-20 — tester pack

Improvements since 2026-12-18-3:

**Co-op adventures**
- DMA can now play your own side of a co-op adventure. Open the co-op island, press **Analyse** on the ADVENTURES page, then **Run**. DMA plans only the camps of your side and never attacks a camp of your partner.
- Waves go first, and a main attack is sent only once its wave is seen attacking. A path where a camp would intercept the general waits instead of attacking.
- If a fight goes badly, DMA may retreat by itself. It then makes a new plan and goes on. After a second retreat in the same turn it stops and tells you.
- On the ADVENTURES page you set after how many measured fights DMA trusts the battle simulator for a combination (default 5).

**Skilling**
- The online skill sets from the Settlers Online wiki are now DMA's default skill standard: 78 builds for geologists, explorers and generals. With **Skilling** switched on, DMA skills your specialists by these builds unless you set your own standard.
- A specialist that has already spent all its skill points counts as done. DMA does not reset skills and no longer keeps trying to add a point the game refuses.

**Explorers during events**
- Per event you can now choose your own explorer template ("During <event>: [template]" on the SPEC page). Without your own choice, DMA uses its best template for that event, as before.

**Event calendar**
- At a special calendar door where you choose a reward, DMA can now pick the reward with the highest value (setting on the EVENT page, off by default).

**More than one game window**
- DMA now knows which game windows you have open and what each one shows. It tells you once when two windows show the same island or adventure, and once when your computer runs short of memory. Nothing else changes yet.
