
export interface WasteInputs {
  population: number;
  wastePerCapita: number; // kg/day
  recyclingRate: number; // Percentage
  organicRate: number; // Percentage
}

export interface WasteOutputs {
  totalDailyWasteKG: number;
  compostableKG: number;
  recyclableKG: number;
  landfillKG: number;
  energyPotentialKWh: number; // from organic waste
}

export const calculateWasteDynamics = (inputs: WasteInputs): WasteOutputs => {
  const totalDailyWasteKG = inputs.population * inputs.wastePerCapita;
  
  const compostableKG = totalDailyWasteKG * (inputs.organicRate / 100);
  const rawRecyclable = totalDailyWasteKG * (inputs.recyclingRate / 100);
  
  // Landfill is what's left after organics and recyclables are taken out
  const landfillKG = Math.max(0, totalDailyWasteKG - compostableKG - rawRecyclable);
  const recyclableKG = rawRecyclable;

  // Bio-energy potential (approx 0.5 kWh per kg of organic waste)
  const energyPotentialKWh = compostableKG * 0.5;

  return {
    totalDailyWasteKG,
    compostableKG,
    recyclableKG,
    landfillKG,
    energyPotentialKWh
  };
};
