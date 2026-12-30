"""Build the SLM library from the supplied Word files, using only Python's standard library.

Run python scripts/ingest.py --source-dir PATH. With no argument, use source-materials.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import re
import shutil
import textwrap
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
M = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"

# The order within each source family follows its original teaching sequence.
SOURCES = {
    "energy": ["Energy_Performance_Complete_Guide", "Energy_Performance_Module_Notes"],
    "heat-transfer": ["Heat_Transfer_Study_Guide", "Heat_Transfer_Module_Notes"],
    "passive-design": ["Passive_Design_Complete_Guide", "Passive_Design_Module_Notes"],
    "thermal-comfort": ["Thermal_Comfort_Complete_Study_Guide", "Thermal_Comfort_Module_Notes"],
    "hvac-design": ["HVAC_All_Modules_In_Order", "HVAC_Complete_Study_Guide"],
    "mechanical-hvac": ["Mechanical_HVAC_Integrated_Study_Guide_Part_11", "HVAC_Energy_Conservation_Module_Notes"],
    "water": ["Water_Sufficiency_Module_Notes", "Water_Sufficiency_Study_Guide"],
    "resilience": ["Resilience_Study_Guide", "Resilience_Module_Notes"],
    "cost": ["Cost_Affordability_Study_Guide", "Cost_Affordability_Module_Notes"],
    "embodied-carbon": ["Embodied_Carbon_Study_Guide", "Embodied_Carbon_Module_Notes"],
}

# Study summaries and practice prompts paraphrase the named source family.
# A focus module reuses selected cited passages from the original sequence.
def lines(text):
    return [line.strip() for line in textwrap.dedent(text).strip().splitlines() if line.strip()]


def lesson(title, short, description, objectives, revision, applications, mistakes, glossary, quiz):
    questions = []
    for i, line in enumerate(lines(quiz)):
        prompt, correct, wrong1, wrong2, why = line.split(" | ")
        choices = [correct, wrong1, wrong2]
        shift = (i + len(short)) % len(choices)
        questions.append(dict(
            prompt=prompt, answer=correct, choices=choices[shift:] + choices[:shift],
            explanation=why, difficulty=["Foundation", "Applied", "Advanced"][i % 3],
        ))
    return dict(title=title, shortTitle=short, description=description,
                objectives=lines(objectives), revision=lines(revision), applications=lines(applications),
                commonMistakes=lines(mistakes), glossary=[dict(zip(("term", "definition"), line.split(" | "))) for line in lines(glossary)],
                sections=[], questions=questions, sourceIds=[])


MODULES = {
    "energy": lesson("Energy performance", "Energy", "Connect annual building demand, renewable generation and an achievable energy target.",
        """Set an EPI target from usable floor area and renewable potential.
        Compare site and source energy within a documented boundary.
        Use operating schedules to compare energy conservation measures.""",
        """Annual EPI divides energy consumed by the floor area used in the comparison.
        Annual demand and generation can balance even when electricity must be imported after sunset.
        Test envelope, lighting and equipment measures before committing roof area to PV.""",
        """Use scheduled office end uses to establish annual electricity demand and report the floor area used.
        Compare the roof's estimated annual PV generation with office consumption. Track outage operation separately.""",
        """Combining electrical capacity in kW with annual generation in kWh.
        Comparing offices with different operating hours without recording that difference.""",
        """Energy Performance Index | Annual energy consumption per unit of defined floor area, commonly kWh/m²/year.
        Capacity factor | Annual output divided by the energy the generator would produce at rated capacity all year.""",
        """Which quantity is the denominator in an area-based EPI? | Applicable floor area | Installed PV capacity | Daily operating hours | EPI expresses annual consumption per unit of floor area. Specify which floor area is counted.
        Which input controls the annual energy use of a fixed-power lighting circuit? | Operating hours | Floor-to-floor height | Water tariff | Multiplying the connected power by its operating hours gives energy.
        An office generates as much electricity as it uses annually. What else determines whether it can operate during a grid outage? | Available power, storage and islanding capability | Annual generation alone | Gross floor area alone | Generation and demand can occur at different times. The critical loads need a supply that works during the outage."""),
    "heat-transfer": lesson("Heat transfer and the building envelope", "Heat transfer", "Trace conduction, infiltration and solar gain across a building envelope.",
        """Build the thermal resistance of a layered assembly.
        Estimate steady-state conductive, solar and infiltration gains.
        Explain when a surface can reach the air's dew point.""",
        """Add layer and surface film resistances in series, then take the reciprocal for assembly U-value.
        Conductive heat flow depends on U-value, area and the temperature difference.
        Glazing solar gain uses irradiance on the glazing plane and its solar heat gain coefficient.""",
        """Compare an existing office wall with an insulated assembly at the same area and temperature difference.
        Track conduction, solar gain and incoming-air loads separately when explaining a preliminary room heat balance.""",
        """Applying the incidence-angle correction twice to radiation already measured in the glazing plane.
        Treating a short air-only warming calculation as a prediction of the occupied room's temperature.""",
        """Thermal resistance | Opposition to steady heat flow per unit area, in m²·K/W.
        U-value | Heat flow per unit area and temperature difference through an entire assembly, in W/(m²·K).""",
        """What happens to U-value when a continuous insulation layer increases total resistance? | It decreases | It increases | It stays fixed | For layers in series, U is the reciprocal of total thermal resistance.
        Which glazing property belongs in an estimate of solar heat entering the office? | Solar heat gain coefficient | Wall conductivity | Air density | SHGC expresses the fraction of incident solar energy entering through the glazing.
        Why does a calculation using room air mass alone overstate sustained warming? | Building surfaces and furnishings also store heat | Sunlight has no energy indoors | Air absorbs only latent heat | The envelope and furnishings add thermal mass and the gains change as indoor temperature changes."""),
    "passive-design": lesson("Passive design and shading", "Passive design", "Use sun paths, form, thermal mass and natural heat sinks to reduce building loads.",
        """Read sun-path and shading-mask diagrams for a specified location.
        Select passive heating and cooling strategies for climate and season.
        Relate overhang and fin geometry to window exposure.""",
        """Assess orientation, form and envelope first, then passive systems and the residual mechanical load.
        External shading intercepts solar radiation before it crosses the glazing.
        Evaporation has greater cooling potential when dry-bulb and wet-bulb temperatures are farther apart.""",
        """Compare office façade exposures at the actual latitude and occupancy hours before fixing window size.
        Size an overhang with a section profile and review unwanted summer gains alongside desired winter sun.""",
        """Using a solar azimuth convention from one chart with another convention in the model.
        Assuming night flushing works equally well in every climate.""",
        """Vertical shadow angle | Solar profile angle in the section plane used to study horizontal shading.
        Night flushing | Operating ventilation when outdoor air is cooler to remove heat stored in building mass.""",
        """Which component can intercept direct sun before it passes through glass? | External shading | Internal fluorescent lighting | Wall paint behind occupants | An exterior shading device blocks incoming radiation ahead of the glazing.
        Which condition favors night flushing? | Cool nights and accessible thermal mass | Persistently warm nights and sealed rooms | High daytime humidity alone | Night ventilation removes stored heat when outdoor air offers a useful temperature difference.
        Where on a psychrometric chart does ideal direct evaporative cooling move the air? | Toward lower dry-bulb temperature and higher humidity ratio | Toward higher dry-bulb temperature and lower humidity ratio | Toward lower dry-bulb temperature at constant humidity ratio | Evaporation increases moisture content while converting sensible energy to latent energy."""),
    "thermal-comfort": lesson("Thermal comfort", "Thermal comfort", "Relate comfort to personal factors, the radiant environment, airflow and adaptation.",
        """Identify six inputs to a PMV assessment.
        Interpret the difference between predicted thermal sensation and dissatisfaction.
        Choose a comfort model consistent with the building's operating mode.""",
        """Record air temperature, radiant temperature, air speed, humidity, clothing and metabolic rate.
        Adaptive comfort reflects occupant adjustment and the influence of recent outdoor conditions.
        Comfort at a particular air temperature changes with surface temperatures and occupant activity.""",
        """Document the office operating mode and local prevailing outdoor conditions before applying an adaptive model.
        Compare an external shading or fan scenario at the same cooling setpoint and review occupant exposure.""",
        """Assuming one fixed air temperature guarantees comfort for everyone.
        Applying an adaptive model outside the building and operating conditions it supports.""",
        """PMV | Predicted Mean Vote expresses average group thermal sensation on a seven-point scale.
        PPD | Predicted Percentage Dissatisfied estimates the share of a group likely to find the thermal environment unsatisfactory.""",
        """Which factor describes clothing insulation? | Clo | Met | ACH | Clo measures clothing insulation. Met measures metabolic activity.
        Two workers sit at the same air temperature. Which change can increase the warmth felt by one? | A nearby sunlit surface | Larger desk numbering | A different energy tariff | A hotter surface with a large view factor raises the worker's radiant exposure.
        What input is especially relevant when selecting an adaptive comfort range? | Prevailing outdoor temperature and building operating mode | Wall price alone | Annual rainfall alone | Adaptive ranges depend on prior outdoor conditions and the model's eligibility criteria."""),
    "operative-temperature": lesson("Operative temperature", "Operative temperature", "Combine air temperature and the temperature of surrounding surfaces to understand occupant exposure.",
        """Explain how mean radiant temperature differs from air temperature.
        Recognize the conditions for a simple average of air and radiant temperature.
        Relate radiant cooling to comfort at a higher air temperature.""",
        """MRT reflects the surface temperatures and the occupant's view of those surfaces.
        At low air speed with similar convective and radiative coefficients, average air and radiant temperatures as an approximation.
        Increased air movement changes the weighting between convection and radiation.""",
        """Compare perimeter and core desks. A sunlit window can increase radiant exposure near the façade.
        Evaluate radiant ceiling temperatures together with indoor humidity and dew point.""",
        """Equating a thermostat's air reading with the occupant's operative temperature.
        Applying the equal-weight approximation without checking air speed.""",
        """Mean radiant temperature | Temperature of an equivalent uniform enclosure exchanging the same net radiant heat with an occupant.
        Operative temperature | Combined effect of the air and radiant environment on occupant heat exchange.""",
        """Which two temperatures enter an operative-temperature estimate? | Air and mean radiant temperatures | Dew-point and wet-bulb temperatures | Indoor and outdoor dry-bulb temperatures | Operative temperature combines convective exchange with air and radiant exchange with surrounding surfaces.
        Where could the equal-weight average of air and radiant temperature be a useful approximation? | A low-air-speed room with similar transfer coefficients | A room with strong directed air jets under any conditions | Inside any refrigeration line | With similar convective and radiative coefficients, the terms have approximately equal weights.
        An office adds external shading while holding air temperature fixed. How might comfort improve? | Lower radiant exposure near the windows | Higher glazing solar gain | A fixed reduction in metabolic rate | Lower surface temperatures and less radiation from the façade can reduce the mean radiant temperature."""),
    "indoor-air-quality": lesson("Indoor air quality and ventilation", "Air quality", "Connect pollutant sources, outdoor air requirements and room air change rates.",
        """Separate people-based and area-based outdoor-air requirements.
        Convert airflow into air changes per hour.
        Distinguish contaminant source control, dilution and filtration.""",
        """Calculate breathing-zone outdoor airflow from people and area rates for the applicable space type.
        Divide airflow in m³/h by room volume in m³ to obtain changes per hour.
        Under ideal mixing, excess concentration decays exponentially when clean air is supplied and the source stops.""",
        """Classify meeting rooms and open-plan offices separately, using their own populations and floor areas.
        Pass required outdoor airflow to the cooling calculation and account for both heat and moisture.""",
        """Counting all recirculated supply air as fresh outdoor air.
        Treating an indoor CO₂ reading as a complete assessment of all pollutants.""",
        """Breathing-zone outdoor airflow | Outdoor airflow assigned to a zone from the people and floor-area components.
        Air changes per hour | Hourly volumetric flow divided by the room volume, with the type of airflow identified.""",
        """What does one air change per hour mean in a well-mixed room? | Hourly airflow equals one room volume | Every molecule is replaced once | Pollutants disappear after exactly one hour | Incoming air mixes with existing air. Some original air remains after one nominal exchange.
        Which ventilation component scales directly with room population? | The outdoor-air rate per person times the number of people | The area-only component | The room height alone | The people term addresses occupancy-related sources and is added to the floor-area term.
        Why must office outdoor airflow also enter the energy model? | Incoming air can impose sensible and latent loads | Outdoor air always needs heating only | All supplied air has the same humidity as room air | The system may need to condition both temperature and moisture in the incoming outdoor air."""),
    "hvac-design": lesson("HVAC design and cooling loads", "HVAC design", "Estimate coincident loads and compare office equipment-sizing methods.",
        """Separate envelope, internal and outdoor-air loads.
        Compare preliminary estimates, detailed loads and reported simulation results.
        Trace equipment selection from calculated load to available capacity.""",
        """Occupants and incoming air can add both heat and moisture.
        Use the maximum coincident total cooling load when the component peaks occur at different times.
        Verify actual equipment capacity at design conditions against manufacturer data.""",
        """Recreate the Bangalore office comparison with the standard and efficient envelopes and schedules.
        Keep equipment savings separate from the cost of the envelope and other building upgrades.""",
        """Adding every component's maximum even when those maxima occur at different times.
        Applying the lecture's illustrative 15% equipment allowance to every project.""",
        """Sensible cooling load | Heat removal needed to maintain air or surface temperature.
        Coincident peak | Highest combined load at one time for the zones or systems under study.""",
        """Which load captures moisture that must be removed? | Latent load | Wall conduction alone | Lighting power density | Condensation and dehumidification impose latent loads.
        Which pair should be checked to avoid counting the same incoming air twice? | Infiltration and intentional ventilation | Occupants and lamps | Roof and floor areas | Separate uncontrolled leakage from deliberate outdoor supply and examine the airflow boundary.
        Why can a system serving several zones be smaller than the sum of their individual peaks? | The zone peaks may occur at different times | All zones always have identical schedules | A shared system has no envelope load | The plant serves the simultaneous load. Diversity must be supported by schedules or simulation."""),
    "mechanical-hvac": lesson("Mechanical HVAC and low-energy cooling", "Mechanical HVAC", "Compare refrigeration, chilled water, radiant systems, heat recovery and distribution energy.",
        """Trace the four stages of vapour-compression refrigeration.
        Compare energy, water, humidity and maintenance implications across systems.
        Identify conservation measures for equipment and distribution.""",
        """A refrigeration cycle moves heat using a compressor, condenser, expansion device and evaporator.
        Assess pump, fan and tower loads alongside chiller electricity.
        Radiant systems primarily handle sensible loads. Outdoor-air equipment handles ventilation and dehumidification.""",
        """Compare central plant, VRF and mixed-mode office scenarios using common schedules and comfort targets.
        Document humidity control and the dew-point safety margin when comparing radiant ceiling alternatives.""",
        """Assuming a chiller's COP describes all electricity consumed by the central plant.
        Selecting a chilled radiant surface temperature below the indoor dew point.""",
        """Coefficient of performance | Useful cooling or heating output divided by electrical input using a consistent system boundary.
        Dedicated outdoor air system | A system that supplies and conditions outdoor air for ventilation and humidity control.""",
        """Where does refrigerant absorb heat from the space being cooled? | Evaporator | Condenser | Expansion-valve housing alone | Evaporation absorbs heat at the cold side of the cycle. The condenser rejects heat.
        Which equipment is usually included when assessing a water-cooled plant's electricity use? | Chiller, pumps and tower fans | Chiller compressor alone | Occupants and domestic water heaters | Cooling distribution and heat rejection also consume power.
        What condition creates condensation risk at a radiant ceiling? | Surface temperature below the indoor dew point | Surface temperature above the dew point | Higher chilled-water temperature alone | At or below the dew point, moisture can condense on the surface. Humidity control and a margin are needed."""),
    "water": lesson("Water sufficiency", "Water sufficiency", "Build a seasonal water balance for demand, rainfall, wastewater recovery and storage.",
        """Assign daily and monthly end-use demands to the office water balance.
        Estimate runoff from multiple collection surfaces.
        Check storage, overflow and shortages over time.""",
        """For each connected surface, multiply its area by its runoff coefficient and sum the effective areas.
        One millimetre of effective rain over one square metre yields one litre before subsequent losses.
        Carry available stored water from one period to the next. Report overflow, unmet demand and backup supply.""",
        """Separate office occupancy, fixture use, landscape demand and cooling water before comparing supply options.
        Check dry-month shortages and wet-month overflow for each available tank size, including the starting storage.""",
        """Counting the area below a projecting roof twice when estimating runoff.
        Choosing tank capacity from annual total rainfall without assessing seasonal demand.""",
        """Runoff coefficient | Fraction of rainfall on a surface that becomes runoff under the stated conditions.
        Water recovery | Fraction of a wastewater stream available after treatment for a defined use.""",
        """How is effective rainwater catchment area calculated? | Sum each surface area multiplied by its runoff coefficient | Add runoff coefficients without area | Multiply total floor area by occupancy | Different connected surfaces shed different fractions of rainfall.
        Which design input explains why annual rainwater volume cannot determine tank size on its own? | Timing of inflow and demand | Pipe colour | Gross floor area alone | Wet-season overflow and dry-season shortages depend on the storage trajectory.
        What must be checked before treated greywater replaces potable water for an end use? | Treatment quality, availability and suitability for that use | Only total annual volume | Only tank capacity | Water quality and quantity must both support the proposed use and the balance must avoid double counting."""),
    "resilience": lesson("Building resilience", "Resilience", "Screen hazards and estimate how long critical building functions can continue during disruption.",
        """Relate hazard, exposure, vulnerability and preparedness to design interventions.
        Estimate autonomy from usable stored resources and critical demands.
        Interpret passive comfort hours within a chosen assessment period.""",
        """Map the people, services and equipment exposed to each site hazard.
        Convert usable stored water or energy and critical daily demand into days of autonomy.
        Assess passive comfort, hazard interventions and critical-function autonomy separately.""",
        """Identify loads that must continue during an office outage, including water pumps and communications.
        Compare shaded zones and ventilation options during a power interruption using suitable indoor conditions.""",
        """Using annual net-zero energy as evidence of uninterrupted critical power.
        Treating a qualitative hazard matrix as a structural safety assessment.""",
        """Autonomy | Duration for which critical functions can be supported from available resources.
        Passive performance | Period during which the building provides defined comfort without mechanical conditioning or ventilation.""",
        """Which demand belongs in a critical water-autonomy assessment? | Daily water needed for essential functions | The largest historical rainfall | Annual renewable electricity generation | Usable stored water is divided by the daily critical water requirement.
        Why elevate electrical equipment in a flood-exposed site? | To reduce exposure of essential services | To increase the rainfall available for storage | To replace site hazard mapping | Raising critical equipment can reduce direct flood damage and support continuity.
        What additional evidence is needed to estimate passive comfort hours? | Indoor conditions over time and defined comfort criteria | The power tariff alone | Roof area alone | Passive performance depends on how often indoor conditions satisfy the selected comfort limits."""),
    "cost": lesson("Cost estimation and affordability", "Cost and affordability", "Compare initial costs, operating savings, replacement schedules and whole-life financial value.",
        """Choose an estimate method appropriate to the design stage.
        Build quantity takeoffs with documented unit rates.
        Compare alternatives using payback, NPV and life-cycle cost.""",
        """Item amounts multiply measured quantities by rates with a declared date and scope.
        Evaluate incremental cash flows against a common baseline.
        Life-cycle cost includes discounted operation, replacement, disposal and residual value as applicable.""",
        """Compare office envelope upgrades with the change in installed HVAC capacity and annual utility costs.
        Record when equipment is replaced and test the sensitivity of discounted results to the rate and study period.""",
        """Treating identical simple payback periods as evidence of identical life-cycle costs.
        Adding a cost item again when it is already included in a quoted rate.""",
        """CAPEX | Initial capital expenditure for acquisition, construction or upgrades.
        Net present value | Sum of discounted incremental cash flows including the initial investment.""",
        """What distinguishes a budget from an estimate? | A budget authorizes spending and an estimate predicts cost | A budget always equals the final contract | An estimate applies only after construction | The owner uses estimates to make and revise budgeting decisions.
        Why can equal simple payback periods hide different financial outcomes? | Later replacements and the timing of cash flows can differ | Equal payback guarantees equal NPV | Payback already discounts every future outlay | Simple payback uses initial cost and savings and omits subsequent cash flows.
        Which comparison best accounts for a major replacement in year six? | Discounted life-cycle cost over a common period | Only initial purchase price | Only the first year's OPEX | The discounted replacement cost enters at its actual timing and can change the ranking."""),
    "embodied-carbon": lesson("Embodied carbon", "Embodied carbon", "Use quantities, emission factors and life-cycle boundaries to compare materials and assemblies.",
        """Calculate material emissions in consistent units.
        Compare assemblies that deliver equivalent function over a common life.
        Distinguish product, delivery and site construction impacts.""",
        """Multiply material quantity by an emission factor compatible with its unit.
        Record geography, publication year and life-cycle stages for each factor.
        Include delivery and construction separately when the product-stage factor excludes them.""",
        """Link the office bill of quantities to documented factors and identify the largest contributors.
        Compare wall alternatives per square metre at equivalent functional performance, then scale to the project.""",
        """Mixing product-stage and whole-life factors as if their boundaries were identical.
        Treating temporary biogenic carbon storage as permanent removal without considering end of life.""",
        """Functional unit | Quantified reference service used for a like-for-like environmental comparison.
        Environmental Product Declaration | A documented declaration of quantified product impacts for stated units and life-cycle boundaries.""",
        """Which two inputs determine embodied emissions for a material? | Material quantity and applicable emission factor | Occupancy and cooling setpoint | Rainfall and roof area | Multiplication gives emissions when the factor's declared unit matches the material quantity.
        Why compare wall assemblies using the same function and study period? | To ensure both alternatives deliver an equivalent service | To guarantee identical emission factors | To exclude replacement impacts in every case | Differences in performance or service life can invalidate a simple comparison per unit of material.
        Which impacts are added to A1–A3 to calculate upfront embodied carbon in the notes? | A4 delivery and A5 construction | Only use-stage electricity | Only benefits beyond the system boundary | Product, transport-to-site and construction stages together form A1–A5."""),
}


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def displayed(text):
    # Preserve clock times used in engineering examples. Only remove a leading
    # transcript locator if it explicitly appears in square brackets.
    return re.sub(r"^\[(?:\d{1,2}:)?\d{1,2}:\d{2}\]\s*", "", text)


def node_text(node):
    chunks = []
    for child in node.iter():
        if child.tag in (W + "t", M + "t"):
            chunks.append(child.text or "")
        elif child.tag in (W + "br", W + "cr"):
            chunks.append("\n")
        elif child.tag == W + "tab":
            chunks.append("\t")
    return "".join(chunks).strip()


def fingerprint(block):
    if block["type"] == "table":
        return ("table", tuple(tuple(re.sub(r"\s+", " ", c).strip() for c in row) for row in block["rows"]))
    return (block["type"], re.sub(r"\s+", " ", block["text"]).strip())


def extract(path):
    with zipfile.ZipFile(path) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))
        bodies = [root.find(W + "body")]
        # These optional parts can contain substantive notes just like the body.
        extras = [name for name in archive.namelist()
                  if re.fullmatch(r"word/(footnotes|endnotes|comments|header\d+|footer\d+)\.xml", name)]
        bodies.extend(ET.fromstring(archive.read(name)) for name in extras)
        media = sum(name.startswith("word/media/") and not name.endswith("/") for name in archive.namelist())
    result = []
    paragraphs = tables = 0

    def visit(parent):
        nonlocal paragraphs, tables
        for child in parent:
            if child.tag == W + "p":
                value = node_text(child)
                if not value:
                    continue
                style = child.find(W + "pPr/" + W + "pStyle")
                result.append((style.get(W + "val", "Normal") if style is not None else "Normal",
                               {"type": "paragraph", "text": displayed(value)}))
                paragraphs += 1
            elif child.tag == W + "tbl":
                rows = []
                for row in child.findall(W + "tr"):
                    rows.append(["\n".join(t for p in cell.iter(W + "p") if (t := node_text(p)))
                                 for cell in row.findall(W + "tc")])
                result.append(("Table", {"type": "table", "text": "\n".join(" | ".join(row) for row in rows), "rows": rows}))
                tables += 1
            elif child.tag in (W + "sdt", W + "sdtContent", W + "customXml", W + "footnote",
                               W + "endnote", W + "comment", W + "ins"):
                visit(child)

    for body in bodies:
        if body is not None:
            visit(body)
    return result, paragraphs, tables, media


def major_heading(stem, style, value):
    if stem == "Mechanical_HVAC_Integrated_Study_Guide_Part_11":
        return style == "Title" or (style == "Heading1" and not re.match(r"^\d+\.", value))
    if stem == "HVAC_All_Modules_In_Order" or stem == "HVAC_Energy_Conservation_Module_Notes":
        return style == "Title"
    if stem == "Water_Sufficiency_Module_Notes":
        return bool(re.match(r"^Module \d{2}\s*\|", value)) and style in ("Title", "Heading1")
    if stem == "Water_Sufficiency_Study_Guide":
        return (style == "Title" and "Supplement" in value) or style == "Heading1"
    return style == "Heading1"


def source_sections(stem, blocks):
    current = None
    front_matter = []
    groups = []
    supplement = False
    for index, (style, raw) in enumerate(blocks):
        block = dict(raw)
        text = block["text"]
        # Body text from a repeated module is kept in its original sequence.
        # Heading levels in the integrated documents are inconsistent across chapters.
        if text.startswith("Module 08 | Supplement"):
            supplement = True
        major = major_heading(stem, style, text)
        if supplement and not text.startswith("Module 08 | Supplement"):
            major = False
        if major:
            current = {"title": text, "blocks": []}
            groups.append(current)
            continue
        if current is None:
            # Distinguish document identity/genre from genuine teaching content.
            if (style in ("Title", "Subtitle") or
                (index < 2 and len(text) < 110 and not text.endswith("."))):
                front_matter.append(text)
                continue
            current = {"title": "Introduction" if not stem.endswith("_Study_Guide") else "Study overview", "blocks": []}
            groups.append(current)
        if style.startswith("Heading") or style == "Title":
            block["type"] = "heading"
        current["blocks"].append(block)

    return groups, front_matter


def add_groups(module, groups, source_id):
    previous = {s["title"]: s for s in module["sections"]}
    repeats = 0
    for group in groups:
        title = group["title"]
        if title not in previous:
            ident = f"{module['id']}-{len(module['sections']) + 1:02d}"
            previous[title] = {"id": ident, "title": title, "blocks": [], "sourceIds": []}
            module["sections"].append(previous[title])
        section = previous[title]
        if source_id not in section["sourceIds"]:
            section["sourceIds"].append(source_id)
        # Never collapse two independent rows or repeated phrases within a
        # source. Match entire tables, otherwise preserve every row and cell.
        existing = {}
        for item in section["blocks"]:
            if source_id not in item["sourceIds"]:
                existing.setdefault(fingerprint(item), []).append(item)
        for block in group["blocks"]:
            key = fingerprint(block)
            matches = existing.get(key, [])
            if matches:
                matches.pop(0)["sourceIds"].append(source_id)
                repeats += 1
            else:
                section["blocks"].append({**block, "sourceIds": [source_id]})
    return repeats


def add_focus_modules(modules):
    main = modules["thermal-comfort"]
    for mid, numeric in (("operative-temperature", ("05 ", "08 ")),
                         ("indoor-air-quality", ("09 ", "10 ", "11 ", "12 "))):
        focus = modules[mid]
        focus["sourceIds"] = main["sourceIds"].copy()
        for section in main["sections"]:
            if section["title"].startswith(numeric):
                duplicate = copy.deepcopy(section)
                duplicate["id"] = mid + "-" + section["id"].rsplit("-", 1)[1]
                focus["sections"].append(duplicate)
        if not focus["sections"]:
            raise ValueError(f"Missing source sections for {mid}")


def build(source_dir):
    modules = {mid: dict(id=mid, **copy.deepcopy(content)) for mid, content in MODULES.items()}
    records = []
    statistics = []
    target_dir = ROOT / "source-materials"
    target_dir.mkdir(parents=True, exist_ok=True)
    for mid, filenames in SOURCES.items():
        module = modules[mid]
        for stem in filenames:
            filename = stem + ".docx"
            path = source_dir / filename
            destination = target_dir / filename
            blocks, paragraphs, tables, media = extract(path)
            if path.resolve() != destination.resolve():
                shutil.copyfile(path, destination)
            original = path.read_bytes()
            if destination.read_bytes() != original:
                raise ValueError(f"Original copy differs for {filename}")
            sid = slug(stem)
            groups, front = source_sections(stem, blocks)
            repeats = add_groups(module, groups, sid)
            accounted = set(front)
            for section in module["sections"]:
                if sid in section["sourceIds"]:
                    accounted.add(section["title"])
                accounted.update(block["text"] for block in section["blocks"] if sid in block["sourceIds"])
            missing = [block["text"] for _, block in blocks if block["text"] not in accounted]
            if missing:
                raise ValueError(f"{filename} has {len(missing)} unaccounted source blocks")
            module["sourceIds"].append(sid)
            mids = [mid]
            if mid == "thermal-comfort":
                mids.extend(["operative-temperature", "indoor-air-quality"])
            name = stem.replace("_", " ").replace("Cost Affordability", "Cost and Affordability")
            records.append(dict(
                id=sid, title=name, filename=filename, url="/library/?item=source-" + sid,
                moduleIds=mids, paragraphs=paragraphs, tables=tables, bytes=len(original),
                sha256=hashlib.sha256(original).hexdigest(), frontMatter=front, media=media,
            ))
            statistics.append((filename, ", ".join(mids), paragraphs, tables, repeats, media))
    add_focus_modules(modules)
    assert len(records) == 20
    assert all(m["sections"] and m["sourceIds"] and m["questions"] for m in modules.values())
    known_sources = {s["id"] for s in records}
    for m in modules.values():
        for section in m["sections"]:
            for block in section["blocks"]:
                assert block["sourceIds"] and set(block["sourceIds"]) <= known_sources
                if block["type"] == "table":
                    assert block["rows"]
    data = {"modules": list(modules.values()), "sources": records}
    (ROOT / "data").mkdir(exist_ok=True)
    (ROOT / "data" / "curriculum.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    report = [
        "# Source content coverage", "",
        f"All {len(records)} original Word documents are available under `source-materials/`. "
        f"The library contains {len(modules)} learning modules. Two focus modules reuse selected "
        "parts of the thermal comfort series for operative temperature and indoor air quality.", "",
        "## Source inventory", "",
        "| Original document | Learning module IDs | Body paragraphs | Tables | Repeated blocks consolidated | Embedded media |",
        "| --- | --- | ---: | ---: | ---: | ---: |",
    ]
    report.extend("| " + " | ".join(map(str, row)) + " |" for row in statistics)
    report.extend(["", "## Organization and provenance", "",
        "Original text follows the order of the module or integrated guide. The main notes and study "
        "guides share a section where their headings match. Repeated passages and entire matching tables "
        "retain both source IDs. Distinct passages, case studies, revision questions and table cells are preserved. "
        "The water series follows the detailed eight-module notes before its shorter revision companion. "
        "The HVAC design series and the separate eleven-part mechanical HVAC series have their own modules.", "",
        "Each source record carries its byte size and SHA-256 digest. Titles and publication subtitles retained "
        "separately from lesson content are available in the source record's frontMatter field. The original DOCX "
        "retains all formatting. Paragraph counts exclude paragraphs within the separately counted tables.", "",
        "Objectives, summaries, glossary entries, office applications and multiple-choice questions are study aids "
        "adapted from the corresponding documents. The full lessons preserve the supplied notes, including "
        "their own distinctions between lecture examples and supplementary explanations.", "",
        "## Extraction limits", "",
        "Ingestion checks every extracted block against its cited reading section or document front matter. "
        "All twenty files passed this check. The supplied files contain text and native Word tables. No embedded media were found. References within "
        "the notes to lecture videos, spreadsheets, data books and weather files do not supply those underlying "
        "datasets. Results reported from those references remain attributed to the source. Computational tools "
        "must use documented inputs before reproducing them.", "",
        "Run `python scripts/ingest.py` to regenerate the curriculum from the bundled originals, or "
        "`python scripts/ingest.py --source-dir PATH` to read all twenty named documents from another directory.", ""])
    (ROOT / "docs").mkdir(exist_ok=True)
    (ROOT / "docs" / "source-coverage.md").write_text("\n".join(report), encoding="utf-8")
    print(f"{len(records)} sources, {len(modules)} modules, {sum(row[3] for row in statistics)} source tables")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, default=ROOT / "source-materials")
    build(parser.parse_args().source_dir)
