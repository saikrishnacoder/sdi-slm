# Verification and delivery checklist

| Deliverable | Check |
|---|---|
| Source ingestion | 20 original Word documents, 12 modules, 128 sections, 36 curriculum questions. Original downloads verified by file digest during ingestion. |
| Engineering engine | 168 registered deterministic tools, source crosswalk, typed inputs, validation and examples. |
| Workspace | 14 destinations including saved projects, calculations, annotated reading, BOQ, scenarios, materials and reports. |
| Analysis | Layered assemblies, linked envelope/occupancy calculations, monthly water, weather and simulation import, solar geometry and design studies. |
| Distribution | Next static production export plus local and Vercel instructions. |

The Vitest suites exercise default examples, invalid inputs, conversions and engineering scenarios, including the eight benchmark results in the project brief. The browser suite checks desktop routing, search, mobile navigation, original document access and saving and exporting a project-linked calculation. Run the commands in the README to reproduce the checks. Individual calculation tests do not establish regulatory compliance.

## Verified release

The production export, standalone TypeScript check and ESLint completed successfully. Vitest passed 199 tests. Playwright passed five browser tests, including saved scenario comparison, investment recovery and the interactive HVAC schematic.
