
export interface HydroInputs {
  projectName: string;
  location: string;
  floors: number;
  occupancy: number;
  visitors: number;
  lpcd: number; // Liters Per Capita Day
  complianceLevel: 'NBC' | 'ECBC' | 'ECBC+' | 'SuperECBC';
  irrigationArea: number; // sqm
  irrigationFactor: number; // 0.4 to 1.0
  recycleGreyForFlushing: boolean;
  recycleGreyForIrrigation: boolean;
  stpEfficiency: number; // 0.9 default
  fireReserve: number; // Liters
}

export interface HydroOutputs {
  dailyIndoorDemand: number;
  dailyVisitorDemand: number;
  dailyIrrigationDemand: number;
  totalDailyDemand: number;
  
  totalWastewater: number;
  greywaterGenerated: number;
  blackwaterGenerated: number;
  
  stpDesignCapacity: number;
  treatedWaterAvailable: number;
  selfSufficiencyPercentage: number;
  
  flushingDemand: number;
  potableTankVolume: number;
  treatedTankVolume: number;
  fireTankVolume: number;
  
  freshWaterNeeded: number;
}

export const calculateHydroDynamics = (inputs: HydroInputs): HydroOutputs => {
  // Constants
  const VISITOR_LPCD = 15;
  const IRRIGATION_BASE = 6; // L/sqm
  const FLUSHING_RATIO = 0.35; // 35% of indoor demand is flushing
  const WASTEWATER_RATIO = 0.80; // 80% of indoor/visitor demand becomes waste
  const GREYWATER_RATIO = 0.60; // 60% of wastewater is grey
  const STP_BUFFER = 1.10; // 10% peak flow buffer
  const STORAGE_HOURS = 24; // 24-hour buffer

  // Calculations
  const dailyIndoorDemand = inputs.occupancy * inputs.lpcd;
  const dailyVisitorDemand = inputs.visitors * VISITOR_LPCD;
  const dailyIrrigationDemand = inputs.irrigationArea * inputs.irrigationFactor * IRRIGATION_BASE;
  const totalDailyDemand = dailyIndoorDemand + dailyVisitorDemand + dailyIrrigationDemand;

  const totalWastewater = (dailyIndoorDemand + dailyVisitorDemand) * WASTEWATER_RATIO;
  const greywaterGenerated = totalWastewater * GREYWATER_RATIO;
  const blackwaterGenerated = totalWastewater * (1 - GREYWATER_RATIO);

  const stpDesignCapacity = totalWastewater * STP_BUFFER;
  const treatedWaterAvailable = greywaterGenerated * (inputs.stpEfficiency / 100);

  const flushingDemand = dailyIndoorDemand * FLUSHING_RATIO;
  
  let treatedWaterUsed = 0;
  if (inputs.recycleGreyForFlushing) {
    treatedWaterUsed += flushingDemand;
  }
  if (inputs.recycleGreyForIrrigation) {
    treatedWaterUsed += dailyIrrigationDemand;
  }

  // Cap usage by availability
  const actualTreatedWaterUsed = Math.min(treatedWaterAvailable, treatedWaterUsed);
  const selfSufficiencyPercentage = (actualTreatedWaterUsed / totalDailyDemand) * 100;
  const freshWaterNeeded = totalDailyDemand - actualTreatedWaterUsed;

  // Tank sizing (Liters)
  // Potable: Indoor - used flushing (if recycled)
  const nonFlushingIndoor = dailyIndoorDemand * (1 - FLUSHING_RATIO);
  const potableRequired = nonFlushingIndoor + (inputs.recycleGreyForFlushing ? 0 : flushingDemand) + dailyVisitorDemand;
  const potableTankVolume = potableRequired * 1.5; // 1.5 day buffer for potable

  const treatedTankVolume = (flushingDemand + dailyIrrigationDemand) * 1.0;
  const fireTankVolume = inputs.fireReserve;

  return {
    dailyIndoorDemand,
    dailyVisitorDemand,
    dailyIrrigationDemand,
    totalDailyDemand,
    totalWastewater,
    greywaterGenerated,
    blackwaterGenerated,
    stpDesignCapacity,
    treatedWaterAvailable,
    selfSufficiencyPercentage,
    flushingDemand,
    potableTankVolume,
    treatedTankVolume,
    fireTankVolume,
    freshWaterNeeded
  };
};
