# Contributing to Open Megarocket

Thanks for helping build the replica! This guide covers everything you need for your first contribution.

## 1. Before you start

- Read [SOURCING.md](SOURCING.md) (where dimensions may come from) and [SAFETY.md](SAFETY.md) (what we do and don't model).
- Read [docs/conventions.md](docs/conventions.md) — units, coordinate frame and naming. Parts that don't follow it can't be assembled.
- Look for an open issue, or open one first for anything bigger than a small fix, so two people don't model the same part.

## 2. Ways to contribute

| You want to… | Do this |
|---|---|
| Model a new part | Open or claim a **New part** issue, then send a pull request with the model. |
| Fix a dimension | Open a **Dimension correction** issue with your source, or edit `reference/dimensions.toml` directly in a PR. |
| Report a print | Open a **Print report** with photos, scale, printer and what went wrong or right. |
| Improve docs or tooling | Just send a pull request. |

## 3. Workflow

1. Fork the repository and create a branch: `part/booster-grid-fin`, `dim/ship-flap-span`, `docs/…`.
2. Make your change.
   - **Dimensions** go in `reference/dimensions.toml` — never hard-code a number in a model that belongs in the reference file.
   - **Models** go in the right `cad/<subsystem>/` folder. Commit the **editable source** (SolidCraft `.sc` and, where possible, a command script `.json` that rebuilds it). Do **not** commit files to `exports/` — CI generates them.
3. Run the checks locally. If you changed a reference value or a generator, regenerate the model scripts and commit them too:
   ```bash
   python3 scripts/check_dimensions.py
   python3 cad/stack/build_starship_v3.py
   python3 cad/ground/tower/build_pad2_tower.py
   ```
   New to measuring? Follow [docs/guides/measuring-from-photos.md](docs/guides/measuring-from-photos.md).
4. Open a pull request using the template. Include:
   - a render or screenshot of the part,
   - the source for every new or changed dimension,
   - which issue it closes.
5. A maintainer of that subsystem (see `.github/CODEOWNERS`) reviews it. CI must pass before merge.

## 4. Model checklist

- [ ] 1:1 scale, millimetres, shared coordinate frame (see conventions).
- [ ] Every size that has a reference value uses it as a parameter.
- [ ] The part is a closed solid (no open surfaces).
- [ ] Features and bodies are named (`Grid fin`, not `Body3`).
- [ ] Outer shape only — no internal engine or propulsion detail.
- [ ] No SpaceX logos, flags or markings.

## 5. Commit messages

Short imperative summary, e.g. `Add booster grid fin (V2)` or `Correct ship flap span from IFT-5 photos`.

## 6. Licence of your contribution

By submitting a pull request you agree that your contribution is licensed under the project's licences: CERN-OHL-S-2.0 for hardware/CAD, CC-BY-SA-4.0 for docs and reference data, MIT for scripts. See the README.
