export type GuidedStudy = {
  title:string; scene:string; tool:string; variable:string; start:number; comparison:number;
  min:number; max:number; step:number; inputs?:Record<string,number>; measure:string;
  prompt:string; choices:[string,string,string]; correct:number; explanation:string; boundary:string;
};
export const guidedStudies:Record<string,GuidedStudy>={
 energy:{
  title:'Can the roof power the office?',scene:'A 2,000 m² office expects its rooftop PV to generate 90,000 kWh a year. The team needs an energy budget it can design toward.',
  tool:'target-epi',variable:'generation',start:90000,comparison:60000,min:30000,max:150000,step:5000,measure:'Annual energy budget per square metre',
  prompt:'The usable roof shrinks. What must happen to keep the same annual net-zero target?',
  choices:['Allow more electricity per square metre','Reduce annual demand','Reduce battery capacity only'],correct:1,
  explanation:'With floor area fixed, less annual renewable generation leaves a smaller annual energy budget. Shading and efficient equipment can help the design meet it.',
  boundary:'An annual balance says nothing about whether power is available during a nighttime outage.'},
 'heat-transfer':{
  title:'Choose a wall for a Jaipur afternoon',scene:'The indoor and outdoor air are 20 K apart. Compare the conductive heat gain through 10 m² of wall as you change its U-value.',
  tool:'conduction',variable:'u',start:2.6,comparison:0.5,min:0.2,max:3,step:0.1,inputs:{area:10,delta:20},measure:'Heat entering through the wall',
  prompt:'Which change reduces conduction under the same conditions?',choices:['Raise the wall U-value','Lower the wall U-value','Increase the exposed area'],correct:1,
  explanation:'Higher assembly resistance means lower U-value. At fixed area and temperature difference, the conductive heat gain falls in direct proportion.',
  boundary:'This steady-state wall estimate excludes the roof, windows, infiltration and thermal storage.'},
 'passive-design':{
  title:'Size a shade for a two-metre window',scene:'Draw a line from the sill to the edge of an overhang. Its profile angle sets the depth needed to shade the full window at that instant.',
  tool:'overhang',variable:'profile',start:55,comparison:35,min:25,max:75,step:1,measure:'Required overhang depth',
  prompt:'What happens when the design sun angle is lower?',choices:['A deeper overhang is needed','The window height becomes irrelevant','A shallower overhang is enough'],correct:0,
  explanation:'A low ray travels farther horizontally while descending the same window height. A deeper projection intercepts it.',
  boundary:'The geometry assumes an overhang at the head of the window. Seasonal coverage requires a local sun path.'},
 'thermal-comfort':{
  title:'Keep an eye on the people in the room',scene:'Two occupied rooms share clothing, activity, humidity and air movement assumptions. Change air temperature to see how the predicted share of dissatisfied occupants responds.',
  tool:'ppd',variable:'air',start:25,comparison:28,min:21,max:29,step:0.5,measure:'Predicted percentage dissatisfied',
  prompt:'What does the result describe?',choices:['The exact vote of each occupant','The room’s relative humidity','Expected dissatisfaction across a group'],correct:2,
  explanation:'Thermal sensation varies between people. PPD converts the modelled group mean vote into an expected fraction dissatisfied.',
  boundary:'Use the model within its documented limits. Clothing, activity and radiant environment also affect the result.'},
 'operative-temperature':{
  title:'Cool the surfaces around a desk',scene:'Air at the desk stays at 28 °C. Shading the adjacent glazing changes the surfaces the occupant sees. Explore what happens when mean radiant temperature falls.',
  tool:'operative-temperature',variable:'mrt',start:28,comparison:24,min:18,max:34,step:0.5,measure:'Operative temperature',
  prompt:'Why does the reading change while air temperature stays fixed?',choices:['Radiant exchange also contributes to comfort','The floor area has changed','The occupant produces less metabolic heat'],correct:0,
  explanation:'Operative temperature combines convective exchange with air and radiant exchange with surrounding surfaces.',
  boundary:'The example holds the radiative and convective coefficients equal. At other air speeds their weights can differ.'},
 'indoor-air-quality':{
  title:'Ventilate a room as people arrive',scene:'A 60 m² room hosts a group session. The example allows 5 L/s per person and 0.6 L/s per square metre. Watch what changes as seats fill.',
  tool:'outdoor-air',variable:'people',start:30,comparison:15,min:0,max:50,step:1,measure:'Breathing-zone outdoor airflow',
  prompt:'With zero occupants, which term still appears in this example?',choices:['The occupant component','The floor-area component','The compressor power'],correct:1,
  explanation:'The two terms represent different pollutant sources. The area-related component is independent of the number of people entered.',
  boundary:'These are illustrative rates. Real designs need the space classification, standard edition and system effectiveness.'},
 'hvac-design':{
  title:'Find the load the cooling coil must serve',scene:'A design-hour estimate separates 28 kW of sensible cooling from moisture removal. Vary the latent load to inspect the change in total capacity.',
  tool:'total-cooling-load',variable:'latent',start:7.17,comparison:12,min:0,max:15,step:0.01,measure:'Coincident total cooling load',
  prompt:'What is missing if the engineer counts only sensible heat?',choices:['The entire lighting schedule','The floor area','The load from moisture removal'],correct:2,
  explanation:'Cooling air and condensing moisture both require capacity. Add their simultaneous loads for the selected design condition.',
  boundary:'Equipment selection must also consider manufacturer performance and actual design conditions.'},
 'mechanical-hvac':{
  title:'Deliver the same cooling with less electricity',scene:'A cooling system delivers 12 kW of useful cooling. Keep that useful output fixed and change the measured electrical input.',
  tool:'cop',variable:'inputPower',start:3,comparison:4,min:2,max:6,step:0.1,inputs:{capacity:12},measure:'Cooling coefficient of performance',
  prompt:'At the same cooling output, what raises COP?',choices:['More compressor input','Less electrical input','More hours of operation'],correct:1,
  explanation:'COP divides useful thermal output by electrical input. Keep the equipment boundary consistent when comparing alternatives.',
  boundary:'A single operating-point COP does not describe annual performance or all plant auxiliaries.'},
 water:{
  title:'Follow the rain from roof to tank',scene:'A storm brings 100 mm of rain to a 500 m² catchment. Some rain runs off and some is lost at the surface. Compare the collectable volumes.',
  tool:'rainwater-harvest',variable:'runoff',inputs:{rain:100,area:500},start:0.8,comparison:0.5,min:0,max:1,step:0.05,measure:'Theoretical rainwater yield',
  prompt:'Why could the tank deliver less than this yield?',choices:['A full tank can overflow','Runoff has no units','The roof area is fixed'],correct:0,
  explanation:'Catchment yield is an inflow. Tank capacity, timing, system losses and demand determine how much water the building can use.',
  boundary:'This experiment fixes rainfall and catchment area. Use the monthly water balance to examine shortages and overflow.'},
 resilience:{
  title:'Keep critical services running through an outage',scene:'The building starts with 12,000 litres of usable water. Decide how daily critical demand changes the number of days it can operate independently.',
  tool:'water-autonomy',variable:'critical',start:3000,comparison:2000,min:1000,max:6000,step:250,measure:'Water autonomy',
  prompt:'Which input belongs in this outage calculation?',choices:['Total rainfall across the year','The purchase price of the tank','Daily demand for critical functions'],correct:2,
  explanation:'Usable storage divided by critical daily use gives autonomy. Protecting supply for essential services can extend it.',
  boundary:'This estimate assumes no replenishment during the outage and constant critical demand.'},
 cost:{
  title:'Decide when an upgrade pays for itself',scene:'A proposed upgrade adds ₹10 lakh to construction cost. Change the annual savings to see how long the team waits to recover that investment.',
  tool:'simple-payback',variable:'savings',start:200000,comparison:125000,min:50000,max:400000,step:25000,measure:'Simple payback period',
  prompt:'Two designs have the same payback. What could still make their life-cycle costs differ?',choices:['The spelling of the design name','Future replacement costs','The order in which the options were entered'],correct:1,
  explanation:'Simple payback only counts the time required to recover the incremental investment. Replacement schedules and later cash flows matter to life-cycle cost.',
  boundary:'The example assumes constant annual savings. Discounting and replacement costs require cash-flow analysis.'},
 'embodied-carbon':{
  title:'Compare two material quantities on the same boundary',scene:'A quantity takeoff lists 1,000 kg of material. Test the influence of supplier emission factors while holding mass and performance assumptions fixed.',
  tool:'material-carbon',variable:'factor',start:0.8,comparison:0.5,min:0.1,max:1.5,step:0.05,measure:'Material embodied emissions',
  prompt:'What makes two emission factors comparable?',choices:['Matching declared units and life-cycle boundaries','A matching product colour','The same purchase price'],correct:0,
  explanation:'A mass-based comparison requires compatible units, scope and performance. Region, production method and publication year also matter.',
  boundary:'The slider uses illustrative factors. A real assessment uses sourced data for functionally equivalent products.'}
};
