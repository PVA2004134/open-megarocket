# Launch tower (Starbase Pad 2 style)

<img src="pad2-tower.png" alt="Tower with the V3 stack on the launch mount" width="260" align="right">

A first prototype of the launch and catch tower ("Mechazilla") with its launch mount, modelled outer shape only. It sits in the project's world frame next to the V3 stack:

- **z = 0** is the launch mount deck, where the booster stands. The ground is at z = −`launch_mount_height`.
- The tower stands on the **+X** ("tower") side, `tower_offset` from the vehicle axis.

| File | What |
|---|---|
| `pad2-with-stack.sc` | SolidCraft scene: V3 stack + tower, mount and pad (19 bodies) |
| `pad2-with-stack.json` | Script that rebuilds the whole scene (146 steps) |
| `tower.json` | The tower steps only; run them after `cad/stack/starship-v3.json`, whose parameters they use |
| `build_pad2_tower.py` | Generates both scripts from `reference/dimensions.toml` |
| `pad2-tower.png`, `pad2-chopsticks.png` | Renders |

## What it contains

<img src="pad2-chopsticks.png" alt="Chopsticks holding the booster under its grid fins" width="360" align="right">

- **Tower:**
  - a 12 m square truss: 4 corner columns, and 10 sections of girts and X-bracing
  - a top platform and a lightning rod, 146 m above the ground
- **Chopsticks:**
  - a carriage ring around the tower
  - two lattice-truss arms, shown closed in the catch position. Their tops sit exactly under the booster's ±Y grid fins, which rest on them.
  - The arm height is tied to `booster_length − grid_fin_drop`, so the arms follow the booster when it changes.
- **Ship quick-disconnect arm** reaching from the tower to the ship's aft section.
- **Launch mount:** a square deck with a central opening, on four legs, as on Pad 2.
- **Pad slab with a flame trench** that leads the exhaust away from the tower (−X).

## Checks (passing)

- **Volumes:** the QD arm, launch mount and pad match their hand calculations exactly.
- **No collisions:** 0 interferences between the tower, chopsticks, QD arm, mount or pad and any part of the rocket.
- **Contacts and gaps:**
  - The booster stands on the mount deck (gap 0).
  - The grid fins rest on the arms (gap 0).
  - The arms clear the booster hull by 750 mm.
  - The QD arm meets the ship hull.
  - The tower clears the mount by 3 m and the hull by 11.8 m.
- **Parameter change:** with `booster_length` set to 71 000 mm, the arms drop 1.3 m with the fins, which still rest on them, and nothing collides.

## Sources and what is still estimated

- **Sourced:** the tower height is 146 m (479 ft), from the FAA determination and Guinness World Records, via [Wikipedia: SpaceX Starbase](https://en.wikipedia.org/wiki/SpaceX_Starbase).
- **Layout (qualitative):** steel truss sections, a lightning rod, two arms on a carriage driven by a winch, tracks on the arms, and a QD arm. From [Wikipedia: SpaceX Starship](https://en.wikipedia.org/wiki/SpaceX_Starship), Launch sites.
- **Pad 2 specifics:** a square launch mount with a water-cooled deck, a flame trench, and shorter arms than Pad 1. From [spaceexplored.com, Pad A vs Pad B](https://spaceexplored.com/2025/07/28/the-key-differences-between-starships-pad-a-and-b/).
- **Proportions:** tower width and section count were judged from [Wikimedia Commons photos](https://commons.wikimedia.org/w/index.php?search=Starbase+orbital+launch+tower&title=Special:MediaSearch&type=image).
- **Estimated:** tower width, offset, section count, rod height, mount size and height, and the arm and carriage sizes are all marked **PROVISIONAL**. Measuring them from aerial and side photos is a good first contribution.

## Not modelled yet

- opening and closing of the arms (a joint)
- the tracks on the arms
- the booster quick-disconnect and hold-down clamps
- the deluge plate
- the tank farm
- the Pad 2 "W" flame diverter shape
- the pulley housing on top
