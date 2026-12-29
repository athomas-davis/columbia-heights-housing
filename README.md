# Columbia Heights Housing

Homes, costs, affordable housing, building and zoning inside ANC 1A. Static files for GitHub Pages.

- **Figures:** `scripts/refresh.js` saves `data/housing.json`. The "Housing figures" action runs it every day.
  - `scripts/records.js`: DC's address, lot, sales, permit, license, affordable housing, vacant building and zoning records. Everything is placed by its location inside the ten district lines. Owner names are never saved.
  - `scripts/census.js`: five-year survey for the neighborhood, one-year survey for DC and its Central area, from data.census.gov.
  - `scripts/tenants.js`: rent control (DHCD RentRegistry exports, about weekly), housing code violations (Department of Buildings dashboard, daily) and evictions (Office of the Tenant Advocate PDFs, daily). Those files name owners and tenants' unit numbers. They are read and counted in the job, and neither is saved. Eviction addresses are never saved.
- If a source is down or looks incomplete, the saved figures stay. After two weeks without a clean run the action fails and GitHub emails the owner.
- **What is measured:** `js/config.js`. **Page:** `index.html`, `js/app.js`, `css/app.css`. `node scripts/bundle.js out.html` makes one file.

## Kept by hand
- `SPELL` in `js/app.js` corrects a misspelled commissioner name on DC's map.
- Plain-language names for zones and land use categories (`ZW` and `LU` in `js/app.js`). A new zone shows the Office of Zoning's own description until one is added.
- `permits` in `js/config.js` needs DC's layer number for each new year. 2027 is in.
