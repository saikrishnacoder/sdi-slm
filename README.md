# SDI Building Performance Lab

A shared learning library for Solar Decathlon India teams. Read the 20 supplied Word documents as 12 learning modules, use 168 engineering calculators, and compare design alternatives. Four learning paths organise the library. Each module starts with a design question, a live numerical experiment, a knowledge check and a route into the full lesson. All 20 source readings are available as native web sections with their original tables.

## Run locally

Use Node.js 22.12 or later and npm. From this directory, run `npm ci` and `npm run dev`. Open the local URL printed by Next.js. To serve the production export, run `npm run build` followed by `npm start`. The production preview uses port 4173.

## Use the lab

1. Open any of the 12 modules in the SLM library to play its three design levels. Choose a design, test it against a measured target and replay to improve your stars. Your current run, unlocked levels and best scores are saved in this browser. The study notes and guided examples are available at every level.
2. Open a calculator from the library or engineering toolkit. Replace the labelled example inputs with the values for your exercise. Advanced mode supports available unit conversions, sensitivity and saved-run comparison. Learning mode exposes the procedure.
3. Save a run to keep its inputs and source. Study and revision exercises use the same equations.
4. Open the building analysis lab for a layered envelope study, critical services, monthly water balance, energy profiles, cash flow, system schematics and hazard screening. Import measured weather or external simulation outputs in the climate and analysis tools.
5. Add baseline and proposed scenarios using consistent units and boundaries. Record targets and assumptions. Export report tables as CSV or Excel, structured JSON, printable HTML or PDF using the browser print dialog.

Study progress, annotations and saved results are stored on this browser and origin using IndexedDB. Use Settings to export workspace data. Local and hosted copies have separate browser storage.

## Curriculum and engineering evidence

The original DOCX files are preserved in the repository under `source-materials`. The structured library and table contents are in `data/curriculum.json`. The reproducible ingestion utility is `scripts/ingest.py`. Use `python scripts/ingest.py --help` for paths. Rebuild the coverage documents with `node scripts/coverage.cjs`.

- [Source inventory and extraction coverage](docs/source-coverage.md)
- [Calculator register, equations and worked results](docs/calculator-coverage.md)
- [Source formula passages and learning module crosswalk](docs/source-formulas.md)
- [Architecture, assumptions and limitations](docs/architecture.md)
- [Verification and delivery checklist](docs/verification.md)

## Validation

Run `npm run lint`, `npm run test`, `npm run build`, `npm run typecheck` and `npm run e2e`. The browser suite serves the production export automatically on port 4173 if needed. It can use an installed Chrome via `CHROME_PATH`, or Playwright Chromium installed with `npx playwright install chromium`. Finish the Next build before running standalone type checks so generated route types are available.

## Deployment

For Vercel, import the project directory, select Next.js, use `npm ci` as the install command and `npm run build` as the build command. The project sets `output: 'export'` and emits `out/`. A static web host can serve that directory directly, including the generated per-route index files. Use HTTPS. Essential functions, fonts, course readings and calculations are self-contained.
