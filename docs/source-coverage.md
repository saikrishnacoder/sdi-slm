# Source content coverage

All 20 original Word documents are available under `source-materials/`. The library contains 12 learning modules. Two focus modules reuse selected parts of the thermal comfort series for operative temperature and indoor air quality.

## Source inventory

| Original document | Learning module IDs | Body paragraphs | Tables | Repeated blocks consolidated | Embedded media |
| --- | --- | ---: | ---: | ---: | ---: |
| Energy_Performance_Complete_Guide.docx | energy | 72 | 0 | 0 | 0 |
| Energy_Performance_Module_Notes.docx | energy | 51 | 0 | 37 | 0 |
| Heat_Transfer_Study_Guide.docx | heat-transfer | 66 | 0 | 0 | 0 |
| Heat_Transfer_Module_Notes.docx | heat-transfer | 51 | 0 | 44 | 0 |
| Passive_Design_Complete_Guide.docx | passive-design | 63 | 0 | 0 | 0 |
| Passive_Design_Module_Notes.docx | passive-design | 47 | 0 | 30 | 0 |
| Thermal_Comfort_Complete_Study_Guide.docx | thermal-comfort, operative-temperature, indoor-air-quality | 76 | 0 | 0 | 0 |
| Thermal_Comfort_Module_Notes.docx | thermal-comfort, operative-temperature, indoor-air-quality | 58 | 0 | 44 | 0 |
| HVAC_All_Modules_In_Order.docx | hvac-design | 103 | 7 | 0 | 0 |
| HVAC_Complete_Study_Guide.docx | hvac-design | 39 | 6 | 0 | 0 |
| Mechanical_HVAC_Integrated_Study_Guide_Part_11.docx | mechanical-hvac | 210 | 7 | 0 | 0 |
| HVAC_Energy_Conservation_Module_Notes.docx | mechanical-hvac | 28 | 0 | 26 | 0 |
| Water_Sufficiency_Module_Notes.docx | water | 164 | 12 | 0 | 0 |
| Water_Sufficiency_Study_Guide.docx | water | 58 | 4 | 20 | 0 |
| Resilience_Study_Guide.docx | resilience | 113 | 0 | 0 | 0 |
| Resilience_Module_Notes.docx | resilience | 96 | 0 | 76 | 0 |
| Cost_Affordability_Study_Guide.docx | cost | 59 | 3 | 0 | 0 |
| Cost_Affordability_Module_Notes.docx | cost | 40 | 3 | 30 | 0 |
| Embodied_Carbon_Study_Guide.docx | embodied-carbon | 50 | 0 | 0 | 0 |
| Embodied_Carbon_Module_Notes.docx | embodied-carbon | 39 | 0 | 30 | 0 |

## Organization and provenance

Original text follows the order of the module or integrated guide. The main notes and study guides share a section where their headings match. Repeated passages and entire matching tables retain both source IDs. Distinct passages, case studies, revision questions and table cells are preserved. The water series follows the detailed eight-module notes before its shorter revision companion. The HVAC design series and the separate eleven-part mechanical HVAC series have their own modules.

Each source record carries its byte size and SHA-256 digest. Titles and publication subtitles retained separately from lesson content are available in the source record's frontMatter field. The original DOCX retains all formatting. Paragraph counts exclude paragraphs within the separately counted tables.

Objectives, summaries, glossary entries, office applications and multiple-choice questions are study aids adapted from the corresponding documents. The full lessons preserve the supplied notes, including their own distinctions between lecture examples and supplementary explanations.

## Extraction limits

Ingestion checks every extracted block against its cited reading section or document front matter. All twenty files passed this check. The supplied files contain text and native Word tables. No embedded media were found. References within the notes to lecture videos, spreadsheets, data books and weather files do not supply those underlying datasets. Results reported from those references remain attributed to the source. Computational tools must use documented inputs before reproducing them.

Run `python scripts/ingest.py` to regenerate the curriculum from the bundled originals, or `python scripts/ingest.py --source-dir PATH` to read all twenty named documents from another directory.
