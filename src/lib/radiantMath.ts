
export type BuildingTypology = 'Residential' | 'Office' | 'Institutional' | 'Commercial' | 'Mixed-use' | 'Hospitality' | 'Healthcare' | 'Industrial';
export type EnvelopeType = 'Brick wall' | 'AAC wall' | 'Insulated wall' | 'Cool roof' | 'Green roof' | 'Double Glazing' | 'Triple Glazing' | 'High Performance Facade';
export type RadiantSystemType = 'Radiant ceiling' | 'Radiant floor' | 'Radiant wall' | 'Hybrid radiant + DOAS';
export type VentilationStrategy = 'Natural ventilation' | 'Mechanical ventilation' | 'Hybrid ventilation' | 'DOAS';

export interface RadiantInputs {
  // Project Info
  typology: BuildingTypology;
  
  // Geometry
  area: number;
  height: number;
  numFloors: number;
  wwr: number; // Window-to-wall ratio (%)
  orientation: 'North' | 'South' | 'East' | 'West';
  
  // Climate
  outdoorTemp: number;
  indoorTemp: number;
  humidity: number;
  outdoorHumidity: number;
  climateZone: string;
  
  // Envelope
  envelopeType: EnvelopeType;
  manualUValue: boolean;
  wallU: number;
  roofU: number;
  
  // Radiant System
  systemType: RadiantSystemType;
  manualCoverage: boolean;
  coverageFactor: number;
  heatTransferCoeff: number;
  
  // Hydronic
  supplyTemp: number;
  returnTemp: number;
  pipeSpacing: number;
  surfaceMaterial: string;
  
  // Internal Loads
  autoInternalLoads: boolean;
  lightingLoad: number;
  equipmentLoad: number;
  occupancyDensity: number;
  
  // Ventilation
  ventStrategy: VentilationStrategy;
  freshAirRate: number; // L/s/person
  
  // Energy Benchmarks
  hvacCop: number;
  radiantCop: number;
  gridEmissionFactor: number; // kgCO2/kWh
}

export interface RadiantOutputs {
  sensiblePeakKW: number;
  traditionalSizeKW: number;
  optimizedRadiantSizeKW: number;
  doasLatentKW: number;
  savingsPercentage: number;
  annualEnergySavingMWh: number;
  annualCarbonSavingTonnes: number;
  dewPointTemp: number;
  radiantCapacityPerSqm: number;
  condensationRisk: boolean;
  totalWaterFlowLPH: number;
  dailyHeatRemovedKWh: number;
  internalGainTotal: number;
  envelopeGainTotal: number;
}

// Defaults
export const TYPOLOGY_DEFAULTS: Record<BuildingTypology, { light: number, equip: number, occ: number }> = {
  'Residential': { light: 5, equip: 3, occ: 0.05 },
  'Office': { light: 12, equip: 15, occ: 0.1 },
  'Institutional': { light: 10, equip: 8, occ: 0.2 },
  'Commercial': { light: 20, equip: 10, occ: 0.15 },
  'Mixed-use': { light: 10, equip: 10, occ: 0.1 },
  'Hospitality': { light: 15, equip: 8, occ: 0.2 },
  'Healthcare': { light: 18, equip: 25, occ: 0.25 },
  'Industrial': { light: 8, equip: 40, occ: 0.05 }
};

export const ENVELOPE_DEFAULTS: Record<EnvelopeType, { wall: number, roof: number }> = {
  'Brick wall': { wall: 1.8, roof: 1.5 },
  'AAC wall': { wall: 0.6, roof: 1.2 },
  'Insulated wall': { wall: 0.3, roof: 0.25 },
  'Cool roof': { wall: 1.2, roof: 0.4 },
  'Green roof': { wall: 1.2, roof: 0.35 },
  'Double Glazing': { wall: 1.2, roof: 1.5 },
  'Triple Glazing': { wall: 1.2, roof: 1.5 },
  'High Performance Facade': { wall: 0.45, roof: 0.8 }
};

export const SYSTEM_DEFAULTS: Record<RadiantSystemType, { coverage: number, h: number }> = {
  'Radiant ceiling': { coverage: 0.8, h: 11 },
  'Radiant floor': { coverage: 0.85, h: 7 },
  'Radiant wall': { coverage: 0.6, h: 8 },
  'Hybrid radiant + DOAS': { coverage: 0.7, h: 11 }
};

export const calculateRadiantDynamics = (inputs: RadiantInputs): RadiantOutputs => {
  // 1. Resolve Auto-Defaults
  const typo = inputs.autoInternalLoads ? TYPOLOGY_DEFAULTS[inputs.typology] : { light: inputs.lightingLoad, equip: inputs.equipmentLoad, occ: inputs.occupancyDensity };
  const env = inputs.manualUValue ? { wall: inputs.wallU, roof: inputs.roofU } : ENVELOPE_DEFAULTS[inputs.envelopeType];
  const sys = inputs.manualCoverage ? { coverage: inputs.coverageFactor, h: inputs.heatTransferCoeff } : SYSTEM_DEFAULTS[inputs.systemType];

  // 2. Dew Point Calculation (Magnus-Tetens)
  const a = 17.625;
  const b = 243.04;
  const alpha = Math.log(inputs.humidity / 100) + (a * inputs.indoorTemp) / (b + inputs.indoorTemp);
  const dewPointTemp = (b * alpha) / (a - alpha);
  const condensationRisk = inputs.supplyTemp <= (dewPointTemp + 1.5);

  // 3. Internal Gain (W)
  const internalGainTotal = (typo.light + typo.equip + (typo.occ * inputs.area * 75)); // Assumes 75W sensible per person
  
  // 4. Envelope Gain (W) - Simplified approximation
  const dT = Math.max(0, inputs.outdoorTemp - inputs.indoorTemp);
  const envelopeArea = inputs.area / inputs.numFloors; 
  const wallArea = Math.sqrt(inputs.area) * 4 * (inputs.height * inputs.numFloors); 
  const envelopeGainTotal = (env.roof * envelopeArea * dT) + (env.wall * wallArea * dT * (1 - inputs.wwr/100)) + (inputs.wwr/100 * wallArea * 3 * dT); 
  
  // 5. Sensible Load (KW)
  const sensiblePeakKW = (internalGainTotal + envelopeGainTotal + (inputs.area * 10)) / 1000; 

  // 6. Radiant Capacity (W/sqm)
  // Incorporate pipe spacing and surface material effects
  // Effectiveness factor typically ranges from 0.7 to 1.0 based on spacing (100-300mm)
  const spacingEffect = Math.max(0.6, 1.0 - ((inputs.pipeSpacing - 100) / 1000));
  const materialEffect = inputs.surfaceMaterial.toLowerCase().includes('concrete') ? 1.0 : 0.85;
  
  const dTWater = inputs.indoorTemp - ((inputs.supplyTemp + inputs.returnTemp) / 2);
  const radiantCapacityPerSqm = Math.max(0, sys.h * dTWater * sys.coverage * spacingEffect * materialEffect);
  
  // 7. Plant Sizing (KW)
  const traditionalSizeKW = sensiblePeakKW * 1.2; // Safety factor
  const optimizedRadiantSizeKW = (sensiblePeakKW * 0.7) + (radiantCapacityPerSqm * inputs.area / 1000 * 0.3); 

  // 8. DOAS Latent (KW)
  const occCount = typo.occ * inputs.area;
  const doasLatentKW = (occCount * inputs.freshAirRate * 1.2 * 12) / 1000; 

  // 9. Energy & CO2 Savings
  const hours = 2500; 
  const avgLoadFactor = 0.6;
  const traditionalConsumption = (sensiblePeakKW * avgLoadFactor / inputs.hvacCop) * hours;
  const radiantConsumption = (optimizedRadiantSizeKW * avgLoadFactor / inputs.radiantCop) * hours;
  const annualEnergySavingMWh = (traditionalConsumption - radiantConsumption) / 1000;
  const annualCarbonSavingTonnes = (annualEnergySavingMWh * 1000 * inputs.gridEmissionFactor) / 1000;

  // 10. Water Flow (LPH)
  const waterDeltaT = Math.max(1, inputs.returnTemp - inputs.supplyTemp);
  const totalWaterFlowLPH = ((inputs.area * radiantCapacityPerSqm) / 1000) / (4.187 * waterDeltaT) * 3600;

  // 11. Daily Heat Removed (kWh/day)
  const dailyHeatRemovedKWh = (optimizedRadiantSizeKW * 0.8) * 12; // Assuming 12 hours operation at 80% avg load

  const savingsPercentage = ((traditionalSizeKW - optimizedRadiantSizeKW) / traditionalSizeKW) * 100;

  return {
    sensiblePeakKW,
    traditionalSizeKW,
    optimizedRadiantSizeKW,
    doasLatentKW,
    savingsPercentage,
    annualEnergySavingMWh,
    annualCarbonSavingTonnes,
    dewPointTemp,
    radiantCapacityPerSqm,
    condensationRisk,
    totalWaterFlowLPH,
    dailyHeatRemovedKWh,
    internalGainTotal,
    envelopeGainTotal
  };
};
