# Measuring a dimension from public photos

Most of the values still marked `unverified` in `reference/dimensions.toml` can be measured from good public photos. No CAD is needed: an image viewer that shows pixel coordinates is enough (GIMP, Photoshop, Preview's inspector, or an online pixel ruler).

## 1. Pick a good photo

- **A side view**, taken as square-on as possible and from far away (a long lens), so perspective distorts less.
- The thing you measure and a **known reference size** should be at about the same distance from the camera, ideally on the same object.
- High resolution. Note the **link**, the **photographer or outlet**, and the **date**. The date tells us which vehicle version it shows.

Do **not** add the photo to the repository unless its licence allows it (for example CC-BY or CC-BY-SA on Wikimedia Commons). A link is enough.

## 2. Use a known reference

Good references, in order of preference:

| Reference | Size | Status |
|---|---|---|
| Hull diameter (booster or ship) | 9000 mm | sourced |
| Booster length (V3) | 72 300 mm | sourced |
| Tower height (ground to lightning rod tip) | 146 000 mm | sourced |

Measure the reference **across the same direction** as your target where possible. For a vertical size, scale against a vertical reference.

## 3. Measure

1. Measure the reference in pixels, for example the hull width: `ref_px`.
2. Measure your target in pixels: `target_px`.
3. Calculate `target_mm = target_px / ref_px × reference_mm`.
4. **Repeat on at least two different photos.** If they disagree by more than ~5 %, note both values.

Example: the hull is 40 px wide and the tower face is 54 px wide, so the tower width is 54 / 40 × 9000 = **12 150 mm**.

## 4. Submit

Open a **Dimension correction** issue, or edit `reference/dimensions.toml` directly in a pull request:

```toml
[tower.width]
value = 12150
unit = "mm"
source = "Pixel scaling from <link 1> and <link 2>, against the 9 m hull diameter"
status = "derived"
note = "Photo 1: 12 150 mm, photo 2: 11 900 mm. Side view, long lens."
```

- Use `status = "derived"` for a measurement from photos.
- Use `status = "sourced"` only when a source states the number outright.

After changing a value, run the generators and the checker, and commit the updated `.json` scripts with your change. CI fails if you forget:

```bash
python3 scripts/check_dimensions.py
python3 cad/stack/build_starship_v3.py
python3 cad/ground/tower/build_pad2_tower.py
```

## Which values need measuring?

```bash
grep -B4 'status = "unverified"' reference/dimensions.toml | grep '^\['
```

Each one also has an open issue with the `dimension` label.
