# Architecture and model boundaries

The Next.js App Router exports a learning dashboard and 12 library and tool routes. The shared shell provides full-text search and keyboard navigation. Topic screens load on demand. The browser stores study progress and saved calculations. Core calculations and file parsers can run independently of React.

| Layer | Responsibility |
|---|---|
| app and components | App Router, responsive workspace, light/dark appearance, accessible dialogs, readers and report views |
| app/theme.css, lib/brand.ts and components/BrandLogo.tsx | Light and dark theme colours, chart colours and the supplied SDI logo used by navigation and page metadata |
| data/curriculum.json and source-materials | Extracted, attributed passages and tables plus repository-only original files |
| lib/calculations | Declarative formula registry, input domains, deterministic functions, assumptions, worked values and references |
| lib/units | Explicit supported unit conversions |
| lib/analysis | Layered wall, water storage, solar geometry, weather and external result processing |
| lib/model.ts and lib/store.tsx | Zod project validation and transactional IndexedDB updates, with cross-tab notification |
| lib/project-links.ts | Directed output-to-input relationships, explicit project approval and recorded source runs |
| components/Reports.tsx | Printable and downloadable reports retaining values, units, dates, sources and assumptions |

## Source use

The curriculum preserves the supplied study notes and identifies their original documents. Study aids and office applications organise the instructional material. Example calculator inputs are editable and labelled illustrative. Project inputs and dated supplier records have separate data-entry workflows. Blank factors or weather data require an input from the user.

## Engineering limits and external data

- Steady-state wall heat transfer, monthly energy estimates and water storage balance depend on the entered boundary, period and assumptions. Design-hour cooling results require equipment selection and validation against project conditions.
- The lab supports import and visualisation of external simulation results. EnergyPlus, OpenStudio, Radiance, Ladybug and Honeybee execution require separate installations and validated external models.
- Comfort calculations expose model assumptions. The adaptive chart permits an illustrative tolerance. Standards-based acceptability depends on operating mode, standard edition and applicability.
- Source-specific weather, tariffs, CPWD or supplier rates, equipment curves and regional material EPDs must be supplied for project use. Material imports keep year, geography, declared unit and system boundary. Stage D must be reported separately in whole-life studies.
- Hazard registers support qualitative screening. Structural, flood and emergency decisions require local investigations and appropriate professional assessment.
- This edition stores learner records per origin and browser. Shared accounts, multi-user editing and cross-device synchronisation require additional infrastructure. Export project and analysis data to retain independent copies.
- The IFC/BIM and specialist simulation workflows currently exchange parameters and external results via CSV and JSON. Native authoring of simulation or IFC models is outside this release.
