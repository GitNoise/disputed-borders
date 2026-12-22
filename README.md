![Disputed borders and territories, a magazine spread of 99 disputed areas](disputed-borders-3200.png)

# Disputed borders and territories

A two-page magazine spread mapping the 99 disputed areas in Natural Earth, with
military and conflict figures from SIPRI as context. Built with Svelte 5, SVG
and d3-geo.

## Run

Needs Node 24.

```bash
npm install
npm run dev                                        # view in the browser
npm run build                                      # static page in dist/
npm run render -- 3200 disputed-borders-3200.png   # export an image
```

After a render, `node check-overlap.mjs` checks that no pins overlap.

## Data

- `public/disputed.json` and `src/lib/parties.ts` are generated from Natural
  Earth 5.1.2 (May 2022): `python3 prepare-data.py <folder>`, where the folder
  holds `ne_10m_admin_0_disputed_areas.geojson`.
- The script swaps Serranilla Bank and Bajo Nuevo back to their own positions
  ([natural-earth-vector#1022](https://github.com/nvkelso/natural-earth-vector/issues/1022)).
- `kinds.csv` holds the kind of each dispute, with notes and sources. States
  that hold or claim an area but are missing from Natural Earth are listed in
  `OMITTED` in `prepare-data.py`.
- `src/lib/sipri.ts` holds the SIPRI figures: Trends in World Military
  Expenditure, 2025; Trends in International Arms Transfers, 2025; SIPRI
  Yearbook 2026.
