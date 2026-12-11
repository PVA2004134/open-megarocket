# Modelling conventions

Every part must follow these so the pieces assemble into one stack.

## Units and scale

- **Millimetres**, **1:1 scale**, in all source models. Scale kits are generated later.
- Angles in degrees.

## Coordinate frame (world)

| Axis | Direction |
|---|---|
| Origin | Centre of the booster's engine gimbal plane (the plane the engine mounts sit on) |
| **+Z** | Up the stack, along the vehicle's centreline |
| **+X** | Towards the launch tower ("tower side") |
| **+Y** | Completes a right-handed frame |

The ship's parts are modelled in the same world frame, at their stacked height, using `stack.booster_length` from the reference file.

## Parameters

- Any size that exists in `reference/dimensions.toml` must come from there (as a model parameter), never typed as a number. Parameter names are the reference name with dots replaced by underscores: `vehicle.diameter` → `vehicle_diameter`.
- New shared sizes go into the reference file first, with a source.

## Naming

- Folders: `cad/<subsystem>/<part-name>/` in kebab-case (`cad/booster/grid-fin/`).
- Bodies and features: readable names (`Grid fin`, `Hot-stage ring`).
- Vehicle version in the file name when a part differs by version: `grid-fin_v2.sc`.

## Files to commit

| Commit | Don't commit |
|---|---|
| Editable source (`.sc`) | Generated exports (`exports/`) |
| Command script (`.json`) that rebuilds it, where possible | Huge meshes (> 20 MB) |
| A small render (`.png`) for the README of the part | Leaked or unsourced data |

## Interfaces

Where subsystems meet (ring joints, booster–ship interface, tower catch points), the interface geometry is defined once in `cad/stack/` and referenced by both sides.
