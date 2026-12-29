# DMA 2026-12-29 — tester pack

Improvements since 2026-12-27.

**Adventures in their own window (multi window)**
- With the game client's own option **multi window** on, DMA plays an adventure in its own window while your home island keeps going in the other. A run you start at home goes over to its adventure window by itself, repeated runs too. DMA never opens two windows for one adventure, reuses its own idle adventure window for the next run, never closes a window itself and leaves a window on another player's island alone. After a lost adventure that window sends the generals home and presses Return. With the option off, nothing changes. See `docs/09-adventures.md` in the zip, or **? Manual** in the console.

**You choose per kind of geologist and explorer**
- On the **SPEC** page every kind of geologist you own has a row. Per resource you choose *yes*, *first* or *no*. So you can keep your Sooty Geologists for coal.
- Every kind of explorer has a search of its own, for normal days and for during an event, or *Stay home*. Your choice goes before every template.
- A button fills in DMA's advice.

**You choose which trades you see, and which DMA buys**
- The **TRADE** page has a table with four situations: you cannot pay it yet, you pay with a good you are short of, you get a good you are short of, any other. For each you choose what DMA shows, what it asks you on Discord and what it buys without asking, and from which advantage. Buying without asking is off until you tick it.
- A good on the STOCK page that is below its lowest, with trade ticked, is looked for first.
- **Event goods stay in the guild.** While an event runs, DMA trades goods of that event only with members of your own guild. You can switch this off on the TRADE page.
- After DMA bought something itself, it closes the game's "Transaction successful" window. Your own trades keep theirs.
- A question on Discord stays open until you answer it or its offers are gone from the Trade Office. Several questions can stand at once.

**Adventures**
- When the generals you had sent out are back home while the run still goes on, DMA sends them out again. It now tells you so. You need to do nothing, unless you took them home yourself and want them to stay there: then press **Stop** on the run.

**A new manual**
- **? Manual** in the console now opens with what DMA does for you, and shows how to set up wishes of other players.
