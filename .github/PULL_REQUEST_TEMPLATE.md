<!-- Title: what changes, in plain words, for someone who hasn't read the issue.
     Example: "Booster: add the V3 grid fins at their measured size" -->

## What changes

<!-- One or two sentences a newcomer would understand. Then link the issue: -->

Closes #

## Render or screenshot

<!-- Required for any model or website change: drag an image here. Before and after is best. -->

## Sources

<!-- Every new or changed size: a public link, or the photo you measured from and the known size you scaled against.
     Example: booster.grid_fin_span = 3600 mm, measured from <photo link> against the 9 m hull. -->

## Checks I ran

- [ ] `python3 scripts/check_dimensions.py` passes
- [ ] Generators re-run and any changed `.json` committed
- [ ] Shared sizes come from `reference/dimensions.toml`
- [ ] 1:1, millimetres, shared frame; closed solids with named bodies
- [ ] Outer shape only; no logos or markings; nothing in `exports/`

<!-- Measured numbers help reviewers: bounding box, volume, clearance to neighbouring parts. -->
