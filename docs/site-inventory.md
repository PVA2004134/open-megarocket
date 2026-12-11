# Site inventory: factories, test sites and pads

Open Megarocket models the Starship vehicles **and the places that build, test and launch them**. This page lists every facility and production step we plan to model, what is publicly known about each, and where to find it.

**Scope, as everywhere in this project:**
- **Outer shapes only:** buildings, stands, tanks, transport vehicles. No process engineering, tooling internals or propulsion detail (see [SAFETY.md](../SAFETY.md)).
- **Public sources only** (see [SOURCING.md](../SOURCING.md)). Photos are linked, never copied.

**Status** in the tables:
- `sourced`: a public source states it
- `estimate`: a rough value that still needs measuring
- `unknown`: nothing found yet

Each facility has a GitHub issue under the matching milestone. Measured values go into [`reference/dimensions.toml`](../reference/dimensions.toml) before they go into a model.

## How a Starship is built (production flow)

This is the order of the steps as publicly reported. Each step names the facility on this page where it happens.

1. **Steel coils → rings:** stainless steel is rolled and welded into 9 m rings in the **Starfactory**. Standard rings are about 1.83 m tall; the booster's aft rings are about 1.4 m ([Wikipedia: SpaceX Super Heavy](https://en.wikipedia.org/wiki/SpaceX_Super_Heavy)).
2. **Rings → barrel sections:** rings are stacked into multi-ring barrel sections, and domes are fitted, in the **Starfactory**. Test tanks are also built here.
3. **Sub-assemblies:** nosecones, flaps, grid fins, the hot-stage ring and engine sections, plus heat-shield tiles on the ship.
4. **Stacking:** sections are lifted into place in a **Mega Bay**. Mega Bay 1 stacks boosters and Mega Bay 2 stacks ships. The **Gigabay** will take over.
5. **Proof testing:** vehicles roll to **Massey's** for cryogenic proof tests. Boosters are tested on the thrust simulator stand.
6. **Static fire:** ships fire on the static-fire stand at **Massey's**; boosters fire on a launch pad.
7. **Rollout:** vehicles travel on self-propelled modular transporters (**SPMTs**) carrying **transport stands** along the road to the launch site.
8. **Integration and launch:** the **chopsticks** lift the booster onto the **launch mount** and the ship onto the booster.
9. **Return:** the booster, and since Flight 15 also the ship, is caught by the tower ([Wikipedia: SpaceX Starship](https://en.wikipedia.org/wiki/SpaceX_Starship)).

Sources for the flow in general: [Wikipedia: SpaceX Starship](https://en.wikipedia.org/wiki/SpaceX_Starship) and [Starship SpaceX Wiki: Gigabay (Starbase)](https://starship-spacex.fandom.com/wiki/Gigabay_(Starbase)). Step-by-step photo coverage is published by NASASpaceflight, space.com and others; link specific articles in issues.

## Starbase, Texas: production site

| Facility | What to model (outer shape) | Known sizes | Status | Sources |
|---|---|---|---|---|
| **Starfactory** | Main production building: makes rings, barrels and test tanks | none yet | unknown | [Starship SpaceX Wiki](https://starship-spacex.fandom.com/wiki/Gigabay_(Starbase)), [space.com tour](https://space.com/space-exploration/private-spaceflight/i-got-to-tour-spacexs-starfactory-facility-in-starbase-texas-and-what-i-saw-blew-my-mind) |
| **Mega Bay 1** | Booster stacking bay: tall door, crane, stacking cells | about 6 workstations across both Mega Bays | unknown | [What About It](https://www.whataboutit.space/news/article/4f47c035-3be5-4c30-9546-169dfbcf53f3) |
| **Mega Bay 2** | Ship stacking bay | see Mega Bay 1 | unknown | as above |
| **Gigabay (Starbase)** | New stacking building on the old High Bay / Stargate site | ~115.8 m (380 ft) tall; ~361 ft long × ~427 ft wide; 24+ stations; finish targeted end 2026 | sourced (secondary) | [Skyscraper Center](https://www.skyscrapercenter.com/building/gigabay-starbase/51134), [Starship SpaceX Wiki](https://starship-spacex.fandom.com/wiki/Gigabay_(Starbase)) |
| **Parking garage** | Large garage next to the production site, used as a site landmark | none | unknown | [Starship SpaceX Wiki: Map](https://starship-spacex.fandom.com/wiki/Map:Starbase) |
| **Rocket garden / storage** | Stored or retired boosters and ships on stands | none | unknown | photos only |
| **Historic buildings** (High Bay, Mid Bay, Low Bay, Stargate) | Demolished or retired; useful for a "Starbase 2023" diorama | none | unknown | [Starship SpaceX Wiki](https://starship-spacex.fandom.com/wiki/Gigabay_(Starbase)) |

## Starbase: Massey's test site

| Facility | What to model | Known sizes | Status | Sources |
|---|---|---|---|---|
| **Ship static-fire stand** | Stand with a flame trench. Destroyed by the Ship 36 explosion in June 2025 and rebuilt; Ship 39 fired there in April 2026 | none | unknown | [spaceexplored.com, Apr 2026](https://spaceexplored.com/2026/04/18/starship-flight-12-inches-closer-to-launch-with-booster-and-ship-static-fires/) |
| **Cryo-proof stands** | Stands where ships and test tanks are proof-tested with cryogenic liquids | none | unknown | [NASASpaceflight, Feb 2026](https://www.nasaspaceflight.com/2026/02/booster-19-testing-upgraded-masseys/) |
| **Booster thrust simulator stand** | Stand that loads a booster's thrust structure during tests | none | unknown | as above |
| **Massey's tank farm** | Storage tanks supplying the test stands | none | unknown | [NASASpaceflight, Aug 2023](https://www.nasaspaceflight.com/2023/08/starship-booster-9-critical-testing-phase/) |

## Starbase: launch site

| Facility | What to model | Known sizes | Status | Sources |
|---|---|---|---|---|
| **Pad 2 (OLP-2): tower, chopsticks, mount, trench** | ✅ prototype in [`cad/ground/tower`](../cad/ground/tower) | tower 146 m | sourced / estimate | [Wikipedia: SpaceX Starbase](https://en.wikipedia.org/wiki/SpaceX_Starbase), [spaceexplored.com, Pad A vs B](https://spaceexplored.com/2025/07/28/the-key-differences-between-starships-pad-a-and-b/) |
| **Pad 1 (OLP-1)** | Original tower with longer chopsticks, round "donut" mount, being rebuilt for Block 3 (water-cooled mount, flame trench, new catch system) | tower 146 m | sourced (height) | [Wikipedia: SpaceX Starship](https://en.wikipedia.org/wiki/SpaceX_Starship), [NASASpaceflight, Jan 2026](https://www.nasaspaceflight.com/2026/01/pad-1-tower-launch-mount-future/) |
| **Launch-site tank farms** | 8 tanks per pad (methane, oxygen, nitrogen…), plus subcoolers | 8 tanks per pad | sourced (count) | [Wikipedia: SpaceX Starship](https://en.wikipedia.org/wiki/SpaceX_Starship) |
| **Booster QD and hold-down clamps** | Quick-disconnect on the mount; 20 clamps on Pad A | 20 clamps (Pad A) | sourced (count) | as above |
| **Deluge / water-cooled deck** | Steel deck under the mount | none | unknown | as above |

## Transport

| Item | What to model | Known sizes | Status | Sources |
|---|---|---|---|---|
| **SPMT** | Self-propelled modular transporter units | none | unknown | photos |
| **Booster transport stand** | Ring stand the booster rides on | none | unknown | photos |
| **Ship transport stand** | Stand the ship rides on | none | unknown | photos |
| **Rollout road** | Route from the production site to Massey's and the launch site (for a diorama map) | none | unknown | [Starship SpaceX Wiki: Map](https://starship-spacex.fandom.com/wiki/Map:Starbase) |

## Florida sites (later milestone)

| Facility | What to model | Known sizes | Status | Sources |
|---|---|---|---|---|
| **Gigabay Florida (Roberts Road)** | Stacking building | 380 ft tall, 815,000 sq ft workspace, 46.5 million cu ft of processing space | sourced (secondary) | [Skyscraper Center](https://www.skyscrapercenter.com/building/gigabay-florida/51133), [WFTV](https://www.wftv.com/news/local/spacexs-gigabay-taking-shape-kennedy-space-center/HBKVFODEJ5GIRA2IMLORXT5N4Q/) |
| **LC-39A Starship pad** | Tower and mount next to the Falcon pad | none | unknown | [Wikipedia: SpaceX Starship](https://en.wikipedia.org/wiki/SpaceX_Starship) |
| **SLC-37** | New Starship launch complex (EIS for up to 76 launches a year) | none | unknown | as above |

## How to help

1. **Pick a facility issue** under the *Starbase production site* or *Florida sites* milestone.
2. **Measure first:** find public side views and aerial images. Scale them against a known size, such as the 9 m vehicle diameter, the 146 m tower or the Gigabay's reported height. Follow the [photo measuring guide](guides/measuring-from-photos.md).
3. **Record the sizes** in `reference/dimensions.toml` with sources.
4. **Model the outer shape** as a block-out first: walls, roof, doors. Add detail later.
