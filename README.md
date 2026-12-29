# SDI Building Performance Lab

A project workspace for Solar Decathlon India teams. Read the 20 supplied Word documents as 12 learning modules, use 168 engineering calculators, and compare design alternatives with a common set of building inputs.

## Run locally

Use Node.js 22.12 or later and npm. From this directory, run `npm ci` and `npm run dev`. Open the local URL printed by Next.js. To serve the production export, run `npm run build` followed by `npm start`. The production preview uses port 4173.

## Use the lab

1. Create a project and enter its area, climate, occupancy, schedules, floor zones and dated utility assumptions.
2. Open a calculator from the library or engineering toolkit. Replace the labelled example inputs or load applicable project values. Advanced mode supports available unit conversions, sensitivity and saved-run comparison. Learning mode exposes the procedure.
3. Save a run to keep its inputs and source. Where a compatible downstream input exists, explicitly approve the result for that project. Reopen affected calculations after a project revision and save the recalculated result.
4. Open the building analysis lab for a layered envelope study, critical services, monthly water balance, energy profiles, cash flow, system schematics and hazard screening. Import measured weather or external simulation outputs in the climate and analysis tools.
5. Add baseline and proposed scenarios using consistent units and boundaries. Record targets and assumptions. Export report tables as CSV or Excel, structured JSON, printable HTML or PDF using the browser print dialog.

Project records, annotations and saved results are stored on this browser and origin using IndexedDB. Use Settings to export workspace data. Local and hosted copies have separate browser storage.

## Curriculum and engineering evidence

The original DOCX downloads are in `public/sources`. The structured library and table contents are in `data/curriculum.json`. The reproducible ingestion utility is `scripts/ingest.py`. Use `python scripts/ingest.py --help` for paths. Rebuild the coverage documents with `node scripts/coverage.cjs`.

- [Source inventory and extraction coverage](docs/source-coverage.md)
- [Calculator register, equations and worked results](docs/calculator-coverage.md)
- [Source formula passages and learning module crosswalk](docs/source-formulas.md)
- [Architecture, assumptions and limitations](docs/architecture.md)
- [Verification and delivery checklist](docs/verification.md)

## Validation

Run `npm run lint`, `npm run test`, `npm run build`, `npm run typecheck` and `npm run e2e`. The browser suite serves the production export automatically on port 4173 if needed. It can use an installed Chrome via `CHROME_PATH`, or Playwright Chromium installed with `npx playwright install chromium`. Finish the Next build before running standalone type checks so generated route types are available.

## Deployment

For Vercel, import the project directory, select Next.js, use `npm ci` as the install command and `npm run build` as the build command. The project sets `output: 'export'` and emits `out/`. A static web host can serve that directory directly, including the generated per-route index files. Use HTTPS. Essential functions, fonts, source downloads and calculations are self-contained.
