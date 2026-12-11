# Full-stack envelope

<img src="stack-envelope.png" alt="Stack envelope render" width="240" align="right">

The proportions reference for the whole project: the booster and ship as plain 9 m cylinders plus a provisional nosecone, built from `reference/dimensions.toml`. Every subsystem part is positioned against this envelope.

| File | What |
|---|---|
| `stack-envelope.sc` | SolidCraft source with parameters |
| `stack-envelope.json` | Command script that rebuilds it from scratch |

## Parameters

| Parameter | Value | From reference |
|---|---|---|
| `vehicle_diameter` | 9000 mm | `vehicle.diameter` |
| `booster_length` | 71000 mm | `booster.length` |
| `ship_length` | 52100 mm | `ship.length` |
| `ship_nosecone_length` | 18000 mm | **provisional** — `ship.nosecone_length` not measured yet |
| `nose_tip_radius` | 450 mm | **provisional** |

## Checks (passing)

- 3 closed bodies; overall 9000 × 9000 × 123100 mm (matches `stack.height`).
- Volume 7.1099 × 10¹² mm³, equal to the analytic value.
- Changing `booster_length` to 69000 mm moves the ship down 2000 mm and the stack top to 121100 mm.

## Next

Replace the provisional nosecone with a measured ogive, then split the hull into the booster and ship subsystem models.
