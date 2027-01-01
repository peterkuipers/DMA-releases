# DMA 2027-01-01 — tester pack

Improvements since 2026-12-29.

**Two islands in one client: each has its own DMA**
- DMA now keeps the settings, switches and records of every island apart. What you set on one island no longer happens on the other. Visits and adventures change nothing.
- **You play one island:** you do nothing. All your settings stay as they are.
- **You play two or more islands in one client:** start each island once.
  - The island where you used DMA most in the last week keeps all your present settings.
  - Any other island starts with **everything off**, and DMA says so once. Switch on what you want there.
  - Did the settings stay with the wrong island? See *Can I run it on a second account or server?* in `docs/06-troubleshooting-faq.md` in the zip.
- The pages DMA Web and DMA Monitor show which island they are about. Updates are installed from the island that kept the settings, and count for all.

**I am playing**
- A line on top of the console and of the DMA Web page tells DMA that you are at the game yourself: until you switch it off, for an hour, or until you have been quiet for 10 minutes. Parts that open a window or select a building then wait, and no new adventure or restart starts. Explorers, geologists, buffs and production keep going. You choose per part what waits. See `docs/02-console-tour.md` in the zip.
- With the line off, DMA also no longer opens a window or starts an adventure while you are clicking.
- DMA does a lot less double work, so the game's own menus react faster.
- After a restart the game window comes back where it stood, in the size it had.

**Trade Office: what you are looking for, and buying by itself**
- **Hotlist.** On the page TRADE you click what you are looking for: an adventure, a good, a buff or a building. Fill in how many and the most you pay, and choose: tell me, ask me on Discord, or buy at once.
- DMA now looks through the whole Trade Office every minute, without opening it (it was every 15 minutes). If you had set another time yourself, that time stays.
- Slips of a seller: with the new tick *Buy at once whatever costs only 1 piece*, DMA takes an offer that costs 1 fish, 1 coin or 1 stone as soon as it sees it. Off until you tick it.
- Safer buying without asking: at most 25 % of what you have of a good in one trade (you can change it), and no buying on a price that only a few offers support. DMA tells you on Discord what it bought.
- More in the manual: `docs/03-features.md` in the zip.

**Trades with your guild**
- Star trades and help trades understand the guild's short names, such as "Joe, ST 900k HWP", and can be asked by whisper too. The member gets every answer by whisper.
- **No more clicking on trade mails.** DMA takes in the "trade accepted" and "trade declined" mails of the trades you sent, by hand or by DMA. Trades others offer you stay yours to answer. Needs the **Loot** switch; the tick **Answers to your trades** on the page MAIL turns it off.

**Buffs**
- **Area buffs.** On the page BUFF you can choose a buff that works on an area, such as **Blacktree Pollen**, for a building type. DMA places a new one when the old one ends, on the spot where it covers the most buildings you chose it for.
- A buff with a **Lowest** level on the page STOCK is made again as soon as its stock is at that level. Before, DMA stopped using it there and waited for ever.
- Two houses that share one production line no longer count twice in what is being made.

**Play until it drops**
- The page **WORKFLOWS** has a new template. You choose the adventure to play, the adventure you are waiting for (Old Friends from Witch of the Swamp, for example) and the most runs. DMA stops by itself as soon as the drop is in your star. It does not make the chance bigger.

**Co-ops (beta)**
- DMA reads the calls for co-op places in the guild chat and in the chat *looking for a group* ("2 x TR"), and tells you when you can join: you have a good Mundane for it, its generals are free, you have enough troops, and no other invitation is open.
- On **ADVS > Settings > Co-ops** you can choose *join for me*: DMA asks for the place, plays your part and keeps the host posted by whisper. With **Organise** on, DMA calls the free places of your own co-op, invites who answers and says "sorted" when it is full. It can accept the friend request of a player it asked for one. All three are off until you choose them.
- This is new and tried with Tomb Raiders only. Stay near the game when you use it. If DMA plays your own co-op with guests in it, watch the end yourself: it may collect the last quest reward, which closes the co-op, before every guest is done.

**Your Mundanes in order: the new page FILES**
- Every adventure has one folder. The Mundane you play now stands directly in it, another good version has its own folder, replaced versions go to **Archive**, pictures and notes to **Info**.
- **DMA moves nothing until you press Move**, never deletes or overwrites a file, and **Put it back** undoes a move. More in the manual: `docs/02-console-tour.md` in the zip.

**Adventures**
- **Chain attack.** One general, one order at the last camp: he fights the camps on his way one after another. DMA sends him only when it has calculated that he wins the whole chain.
- DMA counts the troops a general gets back through *Resurrect Losses*, so its calculated losses are closer to the game.
- Every adventure has one abbreviation, for example **ToW** for Treasure of Wisdom, for folders, template files and loot spots in the chat. The list is in the manual: `docs/11-abbreviations.md` in the zip. **WW** is now The Whirlwind, and Winter Wonderland is **WiWo**. If you have a folder called WW, choose it yourself at the adventure (Folder...). Folders with the former name keep working. A few names belonged to more than one adventure (SR, HW, SV, SS, S, T); choose that folder yourself.

**Console and manual**
- On the page STOCK every kind of stock is a group that folds. A group with something below its level opens by itself.
- Numbers on the pages TRADE and RULES can be typed with a point or a comma.
- The manual has a list of all words DMA uses, and those of the guild chat: `docs/12-words.md` in the zip.
