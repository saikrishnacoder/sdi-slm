# Calculator and formula coverage

168 working calculator definitions. Each reference calculation uses the default example inputs. Calculator IDs are stable links from the formula library, revision tools and saved runs.

| Module | Calculator | Equation | Source | Worked output | ID |
|---|---|---|---|---|---|
| energy | Energy Performance Index | annual ÷ area | Energy Performance Complete Guide | 60 kWh/m²/year | epi |
| energy | Energy use intensity | annual ÷ area | Energy Performance Complete Guide | 60 kWh/m²/year | eui |
| energy | Annual energy consumption | power × hoursPerDay × days | Energy Performance Complete Guide | 4000 kWh/year | annual-energy |
| energy | Monthly energy consumption | power × hoursPerDay × days | Energy Performance Complete Guide | 352 kWh/month | monthly-energy |
| energy | Lighting power density | watts ÷ area | Energy Performance Complete Guide | 4 W/m² | lpd |
| energy | Equipment power density | watts ÷ area | Energy Performance Complete Guide | 6 W/m² | epd |
| energy | Occupancy-based energy | people × watts × hours ÷ 1000 | Energy Performance Complete Guide | 7200 kWh/year | occupancy-energy |
| energy | Appliance energy | quantity × watts × hours ÷ 1000 | Energy Performance Complete Guide | 1404 kWh | appliance-energy |
| energy | Equivalent full-load hours | days × hours × fraction | Energy Performance Complete Guide | 1875 h/year | schedule-hours |
| energy | Annual energy savings | baseline - proposed | Energy Performance Complete Guide | 30000 kWh/year | energy-savings |
| energy | Percentage energy reduction | 100 × (baseline - proposed) ÷ baseline | Energy Performance Complete Guide | 25 % | energy-reduction |
| energy | Source energy | annual × factor | Energy Performance Complete Guide | 300000 kWh primary/year | source-energy |
| energy | Electricity cost | consumption × tariff | Energy Performance Complete Guide | 80000 ₹ | electricity-cost |
| energy | Solar PV generation | capacity × yieldPerKw | Energy Performance Complete Guide | 90000 kWh/year | pv-generation |
| energy | Solar PV capacity | target ÷ yieldPerKw | Energy Performance Complete Guide | 60 kWp | pv-capacity |
| energy | PV roof capacity | roof ÷ areaPerKw | Energy Performance Complete Guide | 60 kWp | pv-roof-capacity |
| energy | Annual net energy balance | generation - annual | Energy Performance Complete Guide | -30000 kWh/year | net-zero-energy |
| energy | Renewable generation contribution | 100 × generation ÷ demand | Energy Performance Complete Guide | 75 % | renewable-share |
| energy | Battery storage sizing | demand × days ÷ (depth × efficiency) | Energy Performance Complete Guide | 55.55555555555555 kWh | battery-sizing |
| energy | Energy-related operational carbon | annual × factor | Energy Performance Complete Guide | 84000 kgCO₂e/year | operational-carbon |
| energy | Wind generation | rated × factor × hours | Energy Performance Complete Guide | 1401.6000000000001 kWh/year | wind-generation |
| energy | Solar thermal yield | area × irradiation × efficiency | Energy Performance Complete Guide | 27.500000000000004 kWh thermal | solar-thermal |
| energy | Useful biomass heat | mass × calorific × efficiency | Energy Performance Complete Guide | 88000 kWh thermal | biomass-yield |
| heat-transfer | Thermal conductivity | gain × thickness ÷ (area × delta) | Heat Transfer Study Guide | 0.25 W/(m·K) | conductivity |
| heat-transfer | Material thermal resistance | thickness ÷ conductivity | Heat Transfer Study Guide | 2.5 m²·K/W | layer-r |
| heat-transfer | Multilayer thermal resistance | inside + t1 ÷ k1 + t2 ÷ k2 + outside | Heat Transfer Study Guide | 1.67 m²·K/W | assembly-r |
| heat-transfer | Wall U-value | 1 ÷ resistance | Heat Transfer Study Guide | 0.4 W/(m²·K) | wall-u |
| heat-transfer | Roof U-value | 1 ÷ resistance | Heat Transfer Study Guide | 0.4 W/(m²·K) | roof-u |
| heat-transfer | Floor U-value | 1 ÷ resistance | Heat Transfer Study Guide | 0.4 W/(m²·K) | floor-u |
| heat-transfer | Conductive heat transfer | u × area × delta | Heat Transfer Study Guide | 500 W | conduction |
| heat-transfer | Glazing heat transfer | u × area × delta | Heat Transfer Study Guide | 2500 W | glazing-conduction |
| heat-transfer | Convective heat transfer | coefficient × area × delta | Heat Transfer Study Guide | 4800 W | convection |
| heat-transfer | Net longwave radiation | emissivity × 5.670374419e-8 × area × ((surface + 273.15)^4 - (surroundings + 273.15)^4) | Heat Transfer Study Guide | 6759.810163731683 W | radiation |
| heat-transfer | Solar heat gain | area × irradiance × shgc | Heat Transfer Study Guide | 20000 W | solar-gain |
| heat-transfer | Solar heat gain coefficient | gain ÷ incident | Heat Transfer Study Guide | 0.5 0–1 | shgc |
| heat-transfer | Window-to-wall ratio | 100 × glazing ÷ gross | Heat Transfer Study Guide | 40 % | wwr |
| heat-transfer | Roof-to-wall ratio | roof ÷ walls | Heat Transfer Study Guide | 0.5 m²/m² | roof-wall-ratio |
| heat-transfer | Envelope heat gain | (opaqueU × opaqueArea + glassU × glassArea) × delta + glassArea × irradiance × shgc | Heat Transfer Study Guide | 5000 W | envelope-gain |
| heat-transfer | Linear thermal bridge loss | psi × length × delta | Heat Transfer Study Guide | 30 W | thermal-bridge |
| heat-transfer | Interior surface temperature | inside - (inside - outside) × film ÷ resistance | Heat Transfer Study Guide | 25.168 °C | surface-temperature |
| heat-transfer | Surface condensation margin | surface - dew | Heat Transfer Study Guide | 2 K | condensation-margin |
| heat-transfer | Additional insulation thickness | max(0, 1 ÷ target - existing) × conductivity | Heat Transfer Study Guide | 0.08 m | insulation-thickness |
| heat-transfer | Assembly heat-flow difference | (base - proposed) × area × delta | Heat Transfer Study Guide | 2100 W | assembly-comparison |
| heat-transfer | Sensible thermal storage | mass × heat × delta | Heat Transfer Study Guide | 840 kJ | thermal-storage |
| passive-design | Solar altitude | atan2(up, horizontal) | Supplementary · NOAA General Solar Position Calculations · https://gml.noaa.gov/grad/solcalc/solareqns.PDF | 71.57347435279316 ° | solar-altitude |
| passive-design | Solar azimuth | atan2(east, north) | Supplementary · NOAA General Solar Position Calculations · https://gml.noaa.gov/grad/solcalc/solareqns.PDF | 160.80735439301134 ° | solar-azimuth |
| passive-design | Horizontal overhang depth | height ÷ tan(profile) | Passive Design Complete Guide | 1.4004150764194196 m | overhang |
| passive-design | Vertical fin depth | width ÷ tan(angle) | Passive Design Complete Guide | 0.6928203230275511 m | fin-depth |
| passive-design | Ground shadow length | height ÷ tan(altitude) | Passive Design Complete Guide | 3.0000000000000004 m | shadow-length |
| passive-design | Façade beam exposure | beam × max(0, cos(altitude) × cos(azimuth − facade)) | Passive Design Complete Guide | 428.6607049870562 W/m² | facade-exposure |
| passive-design | Wind-driven ventilation potential | discharge × area × speed × sqrt(pressureDifference) | Supplementary · steady wind pressure and orifice flow; Passive Design Complete Guide §9 | 2.276839915321233 m³/s | cross-ventilation |
| passive-design | Daylight opening ratio | 100 × glazing ÷ floor | Passive Design Complete Guide | 20 % | daylight-opening |
| passive-design | Surface-area-to-volume ratio | area ÷ volume | Passive Design Complete Guide | 0.5 m⁻¹ | compactness |
| operative-temperature | Operative temperature | (hc × air + hr × mrt) ÷ (hc + hr) | Thermal Comfort Complete Study Guide · Indian Model for Adaptive Comfort | 26 °C | operative-temperature |
| thermal-comfort | Mean radiant temperature | [view × (first + 273.15)⁴ + (1 − view) × (second + 273.15)⁴]¼ − 273.15 | Thermal Comfort Complete Study Guide | 27.276955893164825 °C | mean-radiant |
| thermal-comfort | Adaptive neutral temperature | 0.31 × prevailing + 17.8 | Supplementary · ASHRAE Standard 55-2023 adaptive method · https://comfort.cbe.berkeley.edu/ | 26.17 °C | adaptive-neutral |
| thermal-comfort | Dew-point temperature | inverse saturation(rh × saturation(air) ÷ 100) | Supplementary · ASHRAE Handbook—Fundamentals (2017), ch. 1 · https://psychrometrics.github.io/psychrolib/api_docs.html | 13.863973269509785 °C | dew-point |
| thermal-comfort | Relative humidity | 100 × saturation(dew) ÷ saturation(air) | Supplementary · ASHRAE Handbook—Fundamentals (2017), ch. 1 · https://psychrometrics.github.io/psychrolib/api_docs.html | 47.26123498981061 % | relative-humidity |
| thermal-comfort | Humidity ratio | 1000 × 0.621945 × pv ÷ (pressure − pv) | Supplementary · ASHRAE Handbook—Fundamentals (2017), ch. 1 · https://psychrometrics.github.io/psychrolib/api_docs.html | 9.881043690749623 g/kg dry air | humidity-ratio |
| thermal-comfort | Moist-air enthalpy | 1.006 × air + W × (2501 + 1.86 × air) | Supplementary · ASHRAE Handbook—Fundamentals (2017), ch. 1 · https://psychrometrics.github.io/psychrolib/api_docs.html | 50.32195880218467 kJ/kg dry air | moist-enthalpy |
| thermal-comfort | Predicted mean vote | Fanger heat balance: (0.303 exp(−0.036 M) + 0.028) × thermal load | Supplementary · Fanger PMV, ISO 7730:2005 · reference vectors from pythermalcomfort · https://pythermalcomfort.readthedocs.io/en/stable/_modules/pythermalcomfort/models/pmv_ppd_iso.html | 0.4111183207002558 PMV | pmv |
| thermal-comfort | Predicted percentage dissatisfied | 100 − 95 exp(−0.03353 PMV⁴ − 0.2179 PMV²) | Supplementary · Fanger PMV, ISO 7730:2005 · reference vectors from pythermalcomfort · https://pythermalcomfort.readthedocs.io/en/stable/_modules/pythermalcomfort/models/pmv_ppd_iso.html | 8.522782487779097 % | ppd |
| thermal-comfort | Comfort-hour percentage | 100 × comfortable ÷ occupied | Thermal Comfort Complete Study Guide | 80 % | comfort-hours |
| thermal-comfort | Indoor temperature difference | proposed - baseline | Thermal Comfort Complete Study Guide | -3 K | indoor-difference |
| indoor-air-quality | Air changes per hour | flow ÷ volume | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 3.3333333333333335 h⁻¹ | ach |
| indoor-air-quality | Breathing-zone outdoor airflow | people × personRate + area × areaRate | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 186 L/s | outdoor-air |
| indoor-air-quality | Occupancy ventilation component | people × personRate | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 150 L/s | people-ventilation |
| indoor-air-quality | Floor-area ventilation component | area × areaRate | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 36 L/s | area-ventilation |
| indoor-air-quality | Room volume | length × width × height | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 180 m³ | room-volume |
| indoor-air-quality | Airflow unit conversion | flow × 3.6 | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 360 m³/h | airflow-conversion |
| indoor-air-quality | Steady-state CO₂ concentration | outdoor + 1000000 × generation ÷ flow | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 1420 ppm | co2-steady |
| indoor-air-quality | CO₂ buildup and decay | equilibrium + (initial − equilibrium) × exp(−3.6 × flow × time ÷ volume) | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 1781.958011098655 ppm | co2-transient |
| indoor-air-quality | Ventilation heat gain or loss | density × flow × 1.006 × delta | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 2.4143999999999997 kW | ventilation-heat |
| indoor-air-quality | Equivalent clean airflow | flow × efficiency | Thermal Comfort Complete Study Guide · Fresh air and ventilation | 800 m³/h | filtration |
| hvac-design | Sensible cooling load | density × flow × 1.006 × delta | HVAC Complete Study Guide | 2.4143999999999997 kW | sensible-load |
| hvac-design | Latent cooling load | dryFlow × deltaW × latentHeat | HVAC Complete Study Guide | 12.505 kW | latent-load |
| hvac-design | Total cooling load | sensible + latent | HVAC Complete Study Guide | 35.17 kW | total-cooling-load |
| hvac-design | Occupant heat gain | people × (sensible + latent) | HVAC Complete Study Guide | 3900 W | occupant-gain |
| hvac-design | Lighting heat gain | area × density × diversity × fraction | HVAC Complete Study Guide | 432 W | lighting-gain |
| hvac-design | Equipment heat gain | area × density × diversity × fraction | HVAC Complete Study Guide | 432 W | equipment-gain |
| hvac-design | Envelope cooling load | u × area × delta ÷ 1000 | HVAC Complete Study Guide | 0.3 kW | envelope-cooling |
| hvac-design | Ventilation cooling load | dryFlow × (outside - inside) | HVAC Complete Study Guide | 7.5 kW | ventilation-cooling |
| hvac-design | Infiltration cooling load | dryFlow × (outside - inside) | HVAC Complete Study Guide | 7.5 kW | infiltration-cooling |
| hvac-design | Refrigeration tonnage | capacity ÷ 3.517 | HVAC Complete Study Guide | 10 TR | cooling-tons |
| mechanical-hvac | Coefficient of performance | capacity ÷ inputPower | Mechanical HVAC Integrated Study Guide Part 11 | 3.996590909090909 W/W | cop |
| mechanical-hvac | Energy efficiency ratio | cop × 3.412141633 | Mechanical HVAC Integrated Study Guide Part 11 | 13.648566532 Btu/(W·h) | eer |
| mechanical-hvac | HVAC electricity consumption | capacity × hours ÷ cop + auxiliary × hours | Mechanical HVAC Integrated Study Guide Part 11 | 19585 kWh | hvac-electricity |
| mechanical-hvac | Chiller plant electricity | capacity × hours ÷ cop + auxiliary × hours | Mechanical HVAC Integrated Study Guide Part 11 | 19585 kWh | chiller-electricity |
| mechanical-hvac | Fan power | flow × pressure ÷ efficiency ÷ 1000 | Mechanical HVAC Integrated Study Guide Part 11 | 0.9230769230769231 kW | fan-power |
| mechanical-hvac | Pump power | flow × pressure ÷ efficiency ÷ 1000 | Mechanical HVAC Integrated Study Guide Part 11 | 0.9230769230769231 kW | pump-power |
| mechanical-hvac | Heat-pump input energy | heat ÷ cop | Mechanical HVAC Integrated Study Guide Part 11 | 75 kWh | heat-pump |
| mechanical-hvac | Evaporative cooler outlet temperature | dry - effectiveness × (dry - wet) | Mechanical HVAC Integrated Study Guide Part 11 | 24.6 °C | evaporative-cooling |
| mechanical-hvac | Refrigerant leakage emissions | charge × leak × gwp | Mechanical HVAC Integrated Study Guide Part 11 | 1000 kgCO₂e | refrigerant-leak |
| mechanical-hvac | Affinity-law shaft power | power × ratio³ | Mechanical HVAC Integrated Study Guide Part 11 | 1 kW | part-load-power |
| mechanical-hvac | Heat recovery outlet temperature | outside - effectiveness × (outside - exhaust) | Mechanical HVAC Integrated Study Guide Part 11 | 28 °C | heat-recovery |
| water | Daily water demand | people × rate | Water Sufficiency Module Notes | 3600 L/day | daily-water |
| water | Annual water demand | people × rate × days | Water Sufficiency Module Notes | 900000 L/year | annual-water |
| water | Fixture-based water consumption | people × uses × seconds × flow ÷ 60 | Water Sufficiency Module Notes | 640 L/day | fixture-use |
| water | Domestic end-use water demand | people × (washing + drinking + other) | Water Sufficiency Module Notes | 2000 L/day | domestic-demand |
| water | Flushing demand | people × uses × litres | Water Sufficiency Module Notes | 1080 L/day | flushing-water |
| water | Landscape irrigation demand | area × rate ÷ efficiency | Water Sufficiency Module Notes | 1058.8235294117646 L/day | landscape-water |
| water | Cooling system water demand | tons × factor × use | Water Sufficiency Module Notes | 1285.5 L/day | cooling-water |
| water | Rainwater harvesting | rain × area × runoff | Water Sufficiency Module Notes | 400000 L | rainwater-harvest |
| water | Effective catchment area | roof × roofC + paving × pavingC + green × greenC | Water Sufficiency Module Notes | 1445 m² | effective-catchment |
| water | Composite runoff coefficient | effective ÷ area | Water Sufficiency Module Notes | 0.6282608695652174 – | runoff-coefficient |
| water | Monthly closing tank storage | min(capacity, max(0, opening + inflow − demand)) | Water Sufficiency Module Notes | 3000 L | tank-closing |
| water | Monthly tank overflow | max(0, opening + inflow − demand − capacity) | Water Sufficiency Module Notes | 0 L | tank-overflow |
| water | Monthly backup supply requirement | max(0, demand − opening − inflow) | Water Sufficiency Module Notes | 0 L | tank-shortage |
| water | Dry-period storage sizing | demand × days ÷ usable | Water Sufficiency Module Notes | 23333.333333333332 L | storage-screen |
| water | Greywater generation | demand × fraction | Water Sufficiency Module Notes | 1980.0000000000002 L/day | greywater-generation |
| water | Blackwater generation | demand × fraction | Water Sufficiency Module Notes | 1080 L/day | blackwater-generation |
| water | Wastewater generation | demand × fraction | Water Sufficiency Module Notes | 3060 L/day | wastewater-generation |
| water | STP capacity screening | waste × factor ÷ 1000 | Water Sufficiency Module Notes | 7.2 m³/day | stp-capacity |
| water | Usable treated water | min(generated × efficiency, demand) | Water Sufficiency Module Notes | 2400 L/day | treated-reuse |
| water | Freshwater reduction | 100 × (baseline - proposed) ÷ baseline | Water Sufficiency Module Notes | 50 % | freshwater-reduction |
| water | Net-zero water balance | alternative + returned - consumption | Water Sufficiency Module Notes | -110000 L/year | net-zero-water |
| resilience | Water storage autonomy | stored ÷ critical | Resilience Study Guide | 4 days | water-autonomy |
| resilience | Critical electrical load | count × watts × factor ÷ 1000 | Resilience Study Guide | 2 kW | critical-load |
| resilience | Emergency energy demand | power × hours × days | Resilience Study Guide | 80 kWh | emergency-energy |
| resilience | Battery autonomy | stored ÷ critical | Resilience Study Guide | 4 days | battery-autonomy |
| resilience | Emergency water demand | people × rate × days | Resilience Study Guide | 4800 L | emergency-water |
| resilience | Passive comfort performance | 100 × comfortable ÷ total | Resilience Study Guide | 75 % | passive-performance |
| resilience | External resource dependence | 100 × imported ÷ demand | Resilience Study Guide | 80 % | resource-dependency |
| cost | Preliminary area-based cost | area × unitRate | Cost and Affordability Study Guide | 60000000 ₹ | area-cost |
| cost | Item-rate bill of quantities | quantity × (material + labour + equipment) | Cost and Affordability Study Guide | 600000 ₹ | item-rate |
| cost | Material quantity takeoff | length × width × thickness × count | Cost and Affordability Study Guide | 30 m³ | takeoff |
| cost | Capital expenditure | hard + soft + other | Cost and Affordability Study Guide | 30000000 ₹ | capex |
| cost | Annual operating expenditure | utilities + maintenance + other | Cost and Affordability Study Guide | 1350000 ₹/year | opex |
| cost | Annual utility expenditure | energy × tariff + water × waterRate | Cost and Affordability Study Guide | 1000000 ₹/year | utilities |
| cost | Life-cycle cost | capital + annual × annuity(rate, years) + replacement ÷ (1 + rate ÷ 100)^event − residual ÷ (1 + rate ÷ 100)^years | Cost and Affordability Study Guide | 16388249.741788618 ₹ | life-cycle-cost |
| cost | Net present value | −investment + savings × annuity(rate ÷ 100, years) | Cost and Affordability Study Guide | 228913.42114093644 ₹ | npv |
| cost | Internal rate of return | find r where investment = savings × annuity(r, years) | Cost and Affordability Study Guide | 15.098414477112565 % | irr |
| cost | Net return on investment | 100 × (savings × years - investment - replacement) ÷ investment | Cost and Affordability Study Guide | 100 % | roi |
| cost | Simple payback | investment ÷ savings | Cost and Affordability Study Guide | 5 years | simple-payback |
| cost | Discounted payback | −ln(1 − investment × r ÷ savings) ÷ ln(1 + r) | Cost and Affordability Study Guide | 7.2725408973417185 years | discounted-payback |
| cost | Incremental investment | proposed - baseline | Cost and Affordability Study Guide | 2000000 ₹ | incremental-investment |
| cost | Cost per square metre | total ÷ area | Cost and Affordability Study Guide | 30000 ₹/m² | cost-intensity |
| cost | Cost escalation | initial × (1 + escalation ÷ 100)^years | Cost and Affordability Study Guide | 1628894.626777442 ₹ | cost-escalation |
| cost | Discounted benefit-cost ratio | benefit ÷ cost | Cost and Affordability Study Guide | 1.4 ₹/₹ | benefit-cost |
| cost | Debt service coverage | noi ÷ debt | Cost and Affordability Study Guide | 1.5 × | dscr |
| embodied-carbon | Material embodied carbon | quantity × factor | Embodied Carbon Study Guide | 800 kgCO₂e | material-carbon |
| embodied-carbon | Assembly embodied carbon | (massA × factorA + massB × factorB) ÷ area | Embodied Carbon Study Guide | 45 kgCO₂e/m² | assembly-carbon |
| embodied-carbon | Building upfront embodied carbon | product + transport + site | Embodied Carbon Study Guide | 535000 kgCO₂e | building-carbon |
| embodied-carbon | Embodied carbon intensity | emissions ÷ area | Embodied Carbon Study Guide | 267.5 kgCO₂e/m² | carbon-intensity |
| embodied-carbon | Material transport emissions | mass × distance × factor | Embodied Carbon Study Guide | 100 kgCO₂e | transport-carbon |
| embodied-carbon | Delivery fuel emissions | distance ÷ efficiency × factor | Embodied Carbon Study Guide | 54 kgCO₂e | truck-carbon |
| embodied-carbon | Construction-stage emissions | diesel × dieselFactor + electricity × gridFactor | Embodied Carbon Study Guide | 9700 kgCO₂e | construction-carbon |
| embodied-carbon | Replacement emissions | emissions × replacements | Embodied Carbon Study Guide | 4000 kgCO₂e | replacement-carbon |
| embodied-carbon | End-of-life emissions | removal + transport + processing + disposal | Embodied Carbon Study Guide | 1400 kgCO₂e | end-of-life |
| embodied-carbon | Whole-life carbon | upfront + use + operation + end | Embodied Carbon Study Guide | 1837000 kgCO₂e | whole-life-carbon |
| embodied-carbon | Carbon reduction | 100 × (baseline - proposed) ÷ baseline | Embodied Carbon Study Guide | 30 % | carbon-reduction |
| embodied-carbon | Carbon payback | upfront ÷ avoided | Embodied Carbon Study Guide | 5 years | carbon-payback |
| energy | Renewable-constrained target EPI | generation ÷ area | Energy Performance Complete Guide | 45 kWh/m²/year | target-epi |
| energy | Annual demand from EPI | intensity × area | Energy Performance Complete Guide | 200000 kWh/year | annual-from-epi |
| heat-transfer | Air mass flow | density × flow | Heat Transfer Study Guide | 0.0129 kg/s | mass-flow |
| heat-transfer | Initial air-only heating rate | 60 × gain ÷ (mass × heat) | Heat Transfer Study Guide | 3.32 K/min | air-heating-rate |
| heat-transfer | Beam solar gain through glazing | beam × area × cos(angle) × shgc | Heat Transfer Study Guide | 453.153893518325 W | beam-glazing |
| hvac-design | Cooling equipment allowance | load × (1 + allowance ÷ 100) | HVAC Complete Study Guide | 1.59045 TR | design-condition-sizing |
| water | Effective rainfall | max(0, rain − loss) | Water Sufficiency Module Notes | 145 mm | effective-rainfall |
| water | Monthly water demand | domestic + cooling + irrigation | Water Sufficiency Module Notes | 60400 L/month | monthly-water-demand |
| cost | Present value | future ÷ (1 + rate ÷ 100)^years | Cost and Affordability Study Guide | 3855432.894295314 ₹ | present-value |
| cost | Future value | present × (1 + rate ÷ 100)^years | Cost and Affordability Study Guide | 25937424.601000022 ₹ | future-value |
| cost | Weighted financing rate | debt × debtRate + (1 − debt) × equityRate | Cost and Affordability Study Guide | 13.399999999999999 % | weighted-capital-rate |
| embodied-carbon | Freight emissions per delivered kilogram | distance × fuelFactor ÷ (economy × payload) | Embodied Carbon Study Guide | 0.0054 kgCO₂e/kg | transport-factor |
| mechanical-hvac | Diameter sensitivity at fixed flow | (original ÷ revised)^5 | Mechanical HVAC Integrated Study Guide Part 11 | 0.03125 × | duct-friction-ratio |
| hvac-design | HVAC electricity comparison | cooling × (1 ÷ baseCOP − 1 ÷ newCOP) + baseAux − newAux | HVAC Complete Study Guide | 7333.333333333332 kWh/year | hvac-comparison |
| mechanical-hvac | Chiller electricity per refrigeration ton | power ÷ tons | Mechanical HVAC Integrated Study Guide Part 11 | 0.7 kW/TR | chiller-kw-per-ton |
| heat-transfer | Temperature drop across one layer | difference × layer ÷ total | Heat Transfer Study Guide | 10 K | series-resistance-share |
