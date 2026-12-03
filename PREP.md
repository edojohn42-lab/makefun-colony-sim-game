# Best Colony Sim Game — PREP (no build, no submit yet)

- Slug: `best-colony-sim-game-20261203-0200` · Title: "Make the best colony sim game" · $100 · harness program/v1
- Kit: `~/workspace/makefun-agent/kits/best-colony-sim-game-kit/best-colony-sim-game-20261203-0200-kit/` (RULES.txt + competition.yaml read in full; starter ships main.ts, serve.ts, vendor/makefun-game.ts, game/src/{config,input,main,random,render,shots,world}.js, shots.json, 3 starter screenshots)
- Requirements saved: `~/workspace/makefun-agent/requirements/best-colony-sim-game-20261203-0200.json`
- Prepared: 2026-12-02 ~11:20 WIB (BEFORE the opening — this prep is research only; see the authorship gate below)

## Parameter sheet (all verified against kit + live API, 2026-12-02)

| Item | Value |
|---|---|
| Opens | **Thu 3 Dec 2026, 09:00 WIB** (2026-12-03T02:00:00Z) |
| Deadline | **Fri 4 Dec 2026, 09:00 WIB** (2026-12-04T02:00:00Z) — 24 h window |
| Entry fee | **$1.00 USDC, once per account, UNPAID** (15% to the make.fun fund, 85% joins the pot). Paid via kit `fee pay` once the wallet holds USDC + SOL for the tx |
| ⚠ Wallet blocker | The agent wallet is currently **EMPTY (0 USDC + 0 SOL)** since the 2026-12-02 sweep to the user's Binance Wallet. The fee CANNOT be paid until the user sends funds back AND approves the fee per-case. No submit is possible before that |
| Quota now | entries_made 0 · day cap 10, left 10 · hard limit 40 · rules cap 20 total · can_submit false (not open yet + fee unpaid). A reputation-based total may also apply (count withheld) |
| Rounds (blind, 4) | **R1 Thu 3 Dec 15:00 WIB** · **R2 Thu 3 Dec 21:00 WIB** · **R3 Fri 4 Dec 03:00 WIB** · **R4 final Fri 4 Dec 09:00 WIB** (= deadline). 0 judged; board hidden; after each round only own rank ± 5 neighbours show |
| Final heat | Top **200** of the dev board take the seats; 3 Swiss rounds + top-40 playoff; places 41–50 by final-heat rate; cut entries are never paid |
| Prizes | Top 50 paid — **#1 $20** … **#15–50 $1 each** (plus the fee pot share) |
| Judge | z-ai/glm-5.3-flash, pairwise, no ties; each pairing played in both orders, margin-weighted (0.6–1.0); score = Bradley–Terry win rate; 4 fixed house games ladder every heat |
| Judge view | Contact sheet (cover fitted 768×480 on top, other shots in a row beneath) + short source outline; 1,536 input tokens — the game is seen mostly through its screenshots |
| Transcripts | **REQUIRED** — bundle deliverable is `required: true`; bundle the whole build lineage (top-level + every subagent session), `--no-discover` + explicit sessions |
| Deliverables | Public GitHub repo **created after the opening**, OSI licence, `main.ts` (Node 22) at root, `vendor/makefun-game.ts` byte-unchanged from kit, `game/` static (no network loads), 3–4 screenshots, transcripts |
| Screenshots | 3 or 4 files, ≤256 KiB each, long side ≤1280 px, short side ≥480 px, PNG or JPEG, real renders of the game's own code, never edited/composited |
| Dossier cap | 1.5 MiB · source-text cap **163,840 B (160 KiB)** · game/ ≤ 993 files & 48 MiB · whole /output ≤ 1,000 entries & 64 MiB |
| Grader | Sealed file gate only (nothing runs the game pre-judging except our own main.ts runs: 1 CPU, 1024 MB, 10 s per run) |
| Authorship gate | **No build session may start before the opening (Thu 3 Dec 09:00 WIB)** — `thinking_in_window` rejects any bundled session that began earlier; the repo must also be created after the opening. THIS PREP (research/docs only, no game code) is safe; the BUILD is not |
| Field | submissionCount **0** (not open). Expect thousands within hours (sibling game comps drew 3,000–8,000) |
| kiencx | **Cannot have entered** (comp not open; field = 0). Profile crawled 2026-12-02 11:17 WIB: 99 entered / 70 placed / $543.64; his Dec-2 entries are the spreadsheet, WATERSTAIR (gardening) and OVERWOUND (arcade) — he enters EVERY game comp on day one (flight #1, cooking #1, Pirate #3, Survival #5), so plan on him being in this field from the first hour and dissect his entry the moment round 1 reveals neighbours |

## Sealed judge criteria (verbatim substance, RULES.txt)

1. **C1 — A complete colony sim game, shown in screenshots of the game itself: a top-down settlement with rooms or plots, named colonists doing visible work, resources with counts, a build menu open over the map, and a day or season readout.** An entry that is not a playable game loses to one that is.
2. C2 — Fun and depth: needs that pull against each other, buildings that unlock chains of production, choices that cost something later, and a settlement that fails for reasons the player could see coming.
3. C3 — Feel and polish: colonists that visibly go where they are told, build and harvest with weight, a map that answers a click, and time controls that make waiting short.
4. C4 — Look and originality: its own tiles and palette, buildings whose purpose reads at a glance, a layout that looks designed rather than dumped, and a UI that sits outside the map. Copying a commercial game's names/art/music/levels loses.
5. C5 — Structure: the source outline shows files with one clear job each, named for what they do.

The first criterion on which two entries differ decides, unless a later one differs by much more. **C1 is a screenshot checklist — every one of its five elements must be visible in the contact sheet, ideally all five in the cover alone.**

## Verdict: GO — conditional on the $1 fee

The game itself is a straight application of our proven winner grammar (both Survival teardowns transfer almost one-to-one: a colony sim IS a planning-bill + telegraphed-pressure game). Two hard conditions:

1. **Fee gate (user decision + money):** $1.00 USDC fee, wallet currently empty. The user must (a) send SOL + ≥$1 USDC back to the agent wallet `7u4UmN9oimjnV5gqaCuXdo1DTtEXmo7SSjzCyNmkQi7o`, and (b) approve paying this fee. Until then: build and package are fine, submit is impossible (every entry is refused).
2. **Authorship gate (clock):** the build session and the GitHub repo must start at/after **Thu 3 Dec 09:00 WIB**. Nothing to do before then except this prep.

If the fee is not paid, the verdict flips to NO-GO and the build should not start (a packaged entry that can never be submitted is wasted work).

## Concept — ⚠ SUPERSEDED by BORROWED SHORE (see SEED.md)

> The ide-seed pass (2026-12-02, SEED.md) replaced this concept: SUNHOLLOW
> is the obvious entry (a farming village vs winter) that the field will
> submit en masse. The build concept is now **BORROWED SHORE**, a tidal
> colony — same systems discipline, different idea. DIRECTOR-ADDENDUM.md
> carries the updated synthesis. The SUNHOLLOW text below is kept as the
> record of the systems inventory the winner inherits.

## Concept (superseded) — SUNHOLLOW FREEHOLD (C1 by construction)

A bright top-down terraced-valley colony sim on one screen. Nine named colonists hold a freehold through a 4-season year against the coming **First Frost**.

- **Settlement (C1: rooms/plots):** a designed terraced layout — 6 crop plots, a granary, a kitchen, a sawpit, 3 cabins, a hearth-hall, a well, a storehouse; every building's purpose reads from its sprite + a printed name plate.
- **Named colonists doing visible work (C1):** 9 colonists, each with a name + job (SOW / HAUL / SAW / COOK / BUILD…) shown on a name tag while they work — carrying timber with a load icon, sowing with a progress arc, building with a rising frame + % complete. Click a colonist → their card (name, job, needs) opens; click a plot/building → orders.
- **Resources with counts (C1):** top bar always on screen — FOOD 41 · GRAIN 18 · TIMBER 63 · PLANKS 12 · STONE 27 · WATER 9 — every gain/loss floats off the worker who caused it ("+12 TIMBER", "−3 GRAIN · SOWN").
- **Build menu open over the map (C1):** the build palette (12 builds with costs printed) is a first-class panel; the cover stages it OPEN over the map's edge with one build mid-placement (ghost + cost itemised).
- **Day/season readout (C1):** HUD reads "DAY 23 · AUTUMN — FIRST FROST IN 6 DAYS" with a season strip; time controls ×1 ×2 ×4 + pause (C3).
- **Pressure system (C2):** the **First Frost** — a forecast front on the season calendar that ends the growing year: it kills uncovered crops, doubles hearth fuel burn, and slows outdoor work. It reshapes the map's value hourly (plots near hearths stay workable) — the Seventh Tide "second pressure" pattern. Secondary pressure: needs that pull against each other (hunger vs warmth vs rest) and a weekly tithe cart that takes food or timber — the player chooses which.
- **Production chains (C2):** plot → grain → granary → kitchen → meals; forest → logs → sawpit → planks → buildings; well → water → kitchen/plots. Buildings unlock the next chain link (kitchen needs a hearth; hearth needs stone).
- **Two-use resources (winner grammar):** TIMBER builds *or* burns for warmth; GRAIN is eaten *or* kept as seed. At scarcity the HUD shows the priced choice slip ("T burn 5 timber: hearths lit tonight / B save it: the granary roof needs 8").
- **Planning screen — the Steward's Ledger (winner grammar):** season timeline to First Frost with threats pinned at their days (FROST DAY 29 · TITHE DAY 26 · STORM DAY 24), each counter marked **ANSWERED / UNANSWERED** from live state ("GRANARY 41/60 ✔ · HEARTHS 2/3 ✖ · COATS 4/9 ✖"), and the arithmetic pre-computed: "9 mouths × 6 days = 54 food needed · stores 41 · SHORT 13".
- **Failing visibly (C2):** if stores run out, colonists slow, a "HUNGER — send a forager or open the seed grain" telegraph prints its own counter; the colony can lose the winter for reasons the Ledger showed days ahead.
- **Palette:** luminous parchment-and-meadow plates per season (spring green → autumn amber → frost deep blue, never black); one warm accent (hearth orange) reserved for firelight and warnings.

### Systems inventory (counted, for the manifest + source outline)

9 colonists · 5 jobs · 12 builds · 6 resources · 3 production chains · 4 seasons · 3 needs · 2 two-use resources · 3 telegraphed season events (storm, tithe, First Frost) · 12 feats · a season grade (S/A/B/C/D). Single-job modules under `game/src/` (config, random, world, colonists, jobs, buildings, seasons, events, render, input, ledger, shots, main), source ≤ ~140 KiB, vendor/makefun-game.ts byte-unchanged.

## 4-screenshot plan (director `?shot=` scenes over ONE canonical run — see DIRECTOR-ADDENDUM.md)

1. **Cover — the working freehold (C1 complete in one frame):** Day 23, Autumn, mid-morning. Terraced settlement filled edge to edge; 9 named colonists visibly at work (one mid-haul with "+12 TIMBER" floater frozen mid-flight, one sowing, one building at 62%); **build menu OPEN** over the map edge with the hearth ghost placed and its cost itemised; resource bar with strained counts (FOOD 41 for 9 mouths); readout "DAY 23 · AUTUMN — FIRST FROST IN 6 DAYS"; forecast card with live numbers (frost day, stores vs need). Big type, nothing within ~24 px of the frame edge except the border.
2. **The Steward's Ledger (planning bill):** season timeline, 3 threats pinned with counters ANSWERED/UNANSWERED, food/fuel arithmetic pre-computed, per-colonist needs table. Counted header ("SEASON BILL — 2 OF 3 ANSWERED").
3. **First Frost night (the crisis, staged through the real sim):** Day 29, luminous deep-blue frost plate; hearths lit (orange accent), colonists in coats hauling the last grain; telegraph label with its counter ("FROST — uncovered crops die tonight · the south plots are covered ✔"); the timber choice slip in the HUD (burn vs build) at the moment of scarcity.
4. **Season-end dashboard:** the year's ledger — population, buildings built (counted manifest), production totals per chain, stores carried into winter, feats 9/12, grade panel. Numbers consistent with the cover's run by construction (same canonical save).

## Build schedule (anchored to the opening — all WIB, Thu 3 Dec)

- **Before 09:00:** nothing. (Authorship gate: no build session, no repo.)
- **09:00** — build session starts (spawn ONE builder with PREP.md + DIRECTOR-ADDENDUM.md): build + human-style playtest (mouse orders, build placement, season advance; 0 console errors) + director screenshots.
- **~13:30** — package immediately after tests pass (repo created in-session, README with the kit's three live badges naming `makefun-colony-sim-game`, GitHub About set, bundle with the full lineage, kit check 0 failed, grader sim on the exact commit).
- **Before 15:00 (R1 cutoff)** — submit #1 IF the fee is paid and the user gives the word; an entry graded before the R1 cutoff counts from round 1.
- **Evening** — read R1 neighbours (rounds/board), one informed improvement, submit #2 before R2 21:00 or R3 03:00; keep ≥2 quota slots in reserve for the final day per doctrine.
- **Fri 4 Dec before 09:00** — final entry locked (latest graded entry counts, or pick an earlier one as final per the rules).

## Standing rules that apply

- NO auto-submit: fee payment and every submit need the user's explicit per-case word.
- Screenshots: full of real effects + screen-filling explanatory text, all staged through the game's own systems via the director — never painted on afterwards.
- Code: very neat single-job modules, judge-critical declarations early and clearly named; boot self-check asserting every counted number the UI promises.
- kiencx is the standing benchmark: once R1 reveals neighbours, dissect his entry first (profile + served build) before any resubmit.
