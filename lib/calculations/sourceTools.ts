import { count, definition, fraction, input, pos, requireValue } from "./core";
const energy = definition("energy");
const heat = definition("heat-transfer");
const water = definition("water");
const cost = definition("cost");
const hvac = definition("hvac-design");
const mechanical = definition("mechanical-hvac");
const carbon = definition("embodied-carbon");
const life = count("years", "Number of years", "years", 10, 0, 500);
const rate = input("rate", "Annual discount or return rate", "%", 10, -99, 1000);
const area = pos("area", "Applicable floor area", "m²", 2000);
const mass = pos("mass", "Material mass", "kg", 36);
const basis = "Use the same reporting period and physical boundary.";
const finance = "Single lump sum. Rates and monetary inputs share the same inflation basis.";
export const sourceTools = [
  energy("target-epi", "Renewable-constrained target EPI", "Annual demand intensity compatible with an annual renewable generation budget.", "kWh/m²/year", "generation ÷ area",
    [input("generation","Annual renewable generation","kWh/year",90000),area], v=>v.generation/v.area,
    basis,"Annual balance does not establish outage resilience."),
  energy("annual-from-epi","Annual demand from EPI","Convert a design energy performance index to total annual energy.","kWh/year","intensity × area",
    [input("intensity","Energy Performance Index","kWh/(m²·year)",100),area],v=>v.intensity*v.area,
    basis,"A design target requires verification against simulated or measured energy."),
  heat("mass-flow","Air mass flow","Convert volumetric flow to mass flow at the stated density.","kg/s","density × flow",
    [pos("density","Air density","kg/m³",1.29),input("flow","Volumetric flow","m³/s",0.01)],v=>v.density*v.flow,
    "The stated density describes air at the measurement condition.","Density changes with temperature, pressure and humidity."),
  heat("air-heating-rate","Initial air-only heating rate","Calculate the instantaneous temperature-rise rate for an isolated, well-mixed air mass.","K/min","60 × gain ÷ (mass × heat)",
    [input("gain","Net heat rate","W",1992,-1e12),mass,pos("heat","Specific heat capacity","J/(kg·K)",1000)],v=>60*v.gain/(v.mass*v.heat),
    "Only the room air stores heat.","This initial slope cannot predict sustained room warming. Furnishings and surfaces also store heat."),
  heat("beam-glazing","Beam solar gain through glazing","Project direct normal irradiance onto the glass before applying the SHGC.","W","beam × area × cos(angle) × shgc",
    [input("beam","Direct normal irradiance","W/m²",500),input("area","Glazing area","m²",2),input("angle","Angle from surface normal","°",25,0,90),fraction("shgc","Solar heat gain coefficient",0.5)],
    v=>v.beam*v.area*Math.cos(v.angle*Math.PI/180)*v.shgc,"Angles are measured from the surface normal.","Do not project irradiance a second time if supplied on the glazing plane."),
  hvac("design-condition-sizing","Cooling equipment allowance","Apply an explicitly documented size allowance to the design load.","TR","load × (1 + allowance ÷ 100)",
    [input("load","Calculated design load","TR",1.383),input("allowance","Documented sizing allowance","%",15)],v=>v.load*(1+v.allowance/100),
    "The 15% default reproduces a lecture example.","Check actual manufacturer derating and capacity at design conditions; avoid stacked safety factors."),
  water("effective-rainfall","Effective rainfall","Subtract a specified first-flush or period loss from precipitation before applying the effective catchment area.","mm","max(0, rain − loss)",
    [input("rain","Period rainfall","mm",150),input("loss","Documented period loss","mm",5)],v=>Math.max(0,v.rain-v.loss),
    "The 5 mm deduction comes from one monthly lecture example.","Document climatic, conveyance and diversion losses. Apply each adjustment once."),
  water("monthly-water-demand","Monthly water demand","Add distinct monthly domestic, cooling and irrigation demands.","L/month","domestic + cooling + irrigation",
    [input("domestic","Domestic demand","L/month",32400),input("cooling","Cooling demand","L/month",20000),input("irrigation","Irrigation demand","L/month",8000)],v=>v.domestic+v.cooling+v.irrigation,
    basis,"Enter actual demand for the selected month."),
  cost("present-value","Present value","Discount a single future receipt or payment to the valuation date.","₹","future ÷ (1 + rate ÷ 100)^years",
    [input("future","Future amount","₹",10000000,-1e15),rate,life],v=>v.future/(1+v.rate/100)**v.years,finance,"Repeated cash flows must be discounted at their respective dates."),
  cost("future-value","Future value","Compound a single current amount to the end of the selected term.","₹","present × (1 + rate ÷ 100)^years",
    [input("present","Current amount","₹",10000000,-1e15),rate,life],v=>v.present*(1+v.rate/100)**v.years,finance,"The rate is constant over the study period."),
  cost("weighted-capital-rate","Weighted financing rate","Calculate a simple pretax blend of debt and equity opportunity costs.","%","debt × debtRate + (1 − debt) × equityRate",
    [fraction("debt","Fraction financed with debt",0.3),input("debtRate","Annual debt rate","%",5),input("equityRate","Required equity return","%",17)],v=>v.debt*v.debtRate+(1-v.debt)*v.equityRate,
    "Debt and equity shares sum to one.","Tax shields, changing leverage and project-specific risk are outside this simple blend."),
  carbon("transport-factor","Freight emissions per delivered kilogram","Allocate total vehicle emissions to the delivered mass.","kgCO₂e/kg","distance × fuelFactor ÷ (economy × payload)",
    [input("distance","Vehicle travel including applicable return","km",100),pos("economy","Fuel economy","km/L",5),input("fuelFactor","Illustrative fuel emission factor","kgCO₂e/L",2.7),pos("payload","Delivered mass","kg",10000)],
    v=>v.distance*v.fuelFactor/(v.economy*v.payload),"Replace the example factor with the documented fuel- and region-specific factor.","Avoid double counting the trip or allocating the full load to each product."),
  mechanical("duct-friction-ratio","Diameter sensitivity at fixed flow","Estimate the ratio of friction-related fluid power after changing a circular duct or pipe diameter.","×","(original ÷ revised)^5",
    [pos("original","Original internal diameter","m",0.2),pos("revised","Revised internal diameter","m",0.4)],v=>(v.original/v.revised)**5,
    "Unchanged flow, length, friction factor, fluid density and machine efficiency.","Fittings, static pressure and other system losses do not follow this ratio."),
  hvac("hvac-comparison","HVAC electricity comparison","Compare annual consumption for the same delivered cooling using two operating COPs and auxiliary energy totals.","kWh/year","cooling × (1 ÷ baseCOP − 1 ÷ newCOP) + baseAux − newAux",
    [input("cooling","Annual cooling delivered","kWh thermal/year",100000),pos("baseCOP","Baseline operating COP","W/W",3),pos("newCOP","Proposed operating COP","W/W",4),input("baseAux","Baseline auxiliary electricity","kWh/year",10000),input("newAux","Proposed auxiliary electricity","kWh/year",11000)],v=>v.cooling*(1/v.baseCOP-1/v.newCOP)+v.baseAux-v.newAux,
    "Positive savings indicate less electricity in the proposed case.","Use load-weighted effective COPs at matching conditions; separate auxiliary energy from COP."),
  mechanical("chiller-kw-per-ton","Chiller electricity per refrigeration ton","Normalize real chiller power by coincident delivered cooling.","kW/TR","power ÷ tons",
    [input("power","Electrical input","kW",70),pos("tons","Measured thermal capacity","TR",100)],v=>v.power/v.tons,
    basis,"Include pumps and cooling-tower fans only inside a clearly defined plant boundary."),
  heat("series-resistance-share","Temperature drop across one layer","Distribute the total air-to-air temperature difference in proportion to a series layer’s thermal resistance.","K","difference × layer ÷ total",
    [input("difference","Inside minus outside air temperature","K",20,-1000,1000),input("layer","Selected layer resistance","m²·K/W",1.25),pos("total","Total resistance including films","m²·K/W",2.5)],
    v=>{requireValue(v.layer<=v.total,"Layer resistance exceeds the total.");return v.difference*v.layer/v.total;},
    "Constant steady-state heat flow through series layers.","Parallel paths, thermal bridges and moisture are excluded.")
];

