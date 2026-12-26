# DMA 2026-12-27 — tester pack

Improvements since 2026-12-25. Everything new is off, or set to 0, until you choose it.

**Your stock on one page**
- The page VALUE is now called **STOCK**. It shows adventures, goods, buffs and books in one table. You choose which kinds you see.
- Per item you set two numbers: **Lowest** and **Fill up to**. When you have less than the lowest, DMA makes or buys up to the second. Per item you tick what DMA may do: make it, or trade for it.
- DMA can buy **adventures at the merchant for map pieces**. It never uses gems.
- **Pause a building:** tick a kind of building under a good, and it stands still while that good is below its lowest.
- When DMA chooses a buff by itself, it leaves your lowest number of that buff in the star.

**Which trades are good for you**
- **Favourable trades** on the STOCK page lists the Trade Office offers that are worth it for you, and why. This is advice: nothing is bought there.
- **Value of goods** shows for every good how long it takes you to make it, what it costs you, how full your store is, and the market price.

**A good trade on Discord**
- DMA can send you a private message on Discord when there are very good offers. You tick the lots you want and press **Buy**. Without your answer nothing is bought.
- To use it, link your own Discord on the page **CHAT** and tick **Ask me about a very good trade**. Both are off until you do this. You must share a Discord server with the bot DMA Assistant and allow private messages from its members.

**Christmas buildings**
- On the **BUFF** page you tick your Christmas Markets, Bakeries, Snowglobes, Giant Trees of Hope and Ice Skating Lakes. DMA starts the buff of each one as soon as the cooldown is over, one after the other, with the strongest buff of its level.
- It uses goods, never gems, and your lowest stock stays. Workyards that such a building will buff soon get no single buff from DMA in the meantime.
- A start of the Love Tree is no longer recorded as failed while it worked.

**Adventures**
- **Keep running until I stop** no longer ends by itself after one or two runs.
- While one run is played, DMA already trains the troops for the next one.
- A won adventure is closed by DMA after the last quest is claimed, and the next run can start.
- When DMA picks up a run again after a restart, it switches the speed-up of your generals on.
- When the game does not open a new adventure, DMA names the other adventures of yours that are still open.
- The **Play** page says how many of your adventures it lists and why the others are missing. It has a search box. Winter Wonderland is found in every level band.

**Troops**
- The barracks refuses far fewer orders: DMA now counts only the settlers that are free. When these are short, the troops of your run go first, then quests, then your troop targets.

**Smoother game**
- After DMA started the buff of a Love Tree or an Observatory, the game could freeze until you restarted it. It probably caused many of the freezes we saw. This is fixed for all these buildings. We tried the fix in the game with a Christmas building, not yet with the Love Tree or the Observatory: tell us if you still see a freeze.
- The game no longer stands still for seconds while a run waits for troops, or when many of your quests are closed. It can still pause for about a second when a run starts, and a few seconds right after you start the game.

**Good to know**
- If you let DMA pay in the Trade Office (`supply.office.on`, off by default), it may also pay with goods that are below their lowest. Use `supply.office.neverPay` for goods it must never give away.
- When you stop a run yourself, **Keep running** waits as long as that adventure is still open.
- If the game freezes while an adventure is opening, DMA cannot restart the game itself. Press **Stop** on the run and then restart the game.
