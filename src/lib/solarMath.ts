
export type PanelQuality = 'standard' | 'premium' | 'ultra';
export type SystemType = 'ballasted' | 'railed' | 'elevated';
export type PanelOrientation = 'portrait' | 'landscape';

export interface PanelSize {
  name: string;
  width: number;
  height: number;
  watts: number;
}

export const STANDARD_PANELS: PanelSize[] = [
  { name: '330W (1.65m x 1.0m)', width: 1.0, height: 1.65, watts: 330 },
  { name: '450W (2.1m x 1.05m)', width: 1.05, height: 2.1, watts: 450 },
  { name: '550W (2.28m x 1.13m)', width: 1.13, height: 2.28, watts: 550 },
  { name: '650W (2.38m x 1.3m)', width: 1.3, height: 2.38, watts: 650 },
];

export interface SolarInputs {
  roofWidth: number;
  roofLength: number;
  azimuth: number; // Array Azimuth Relative to North (180 = South)
  buildingAzimuth: number; // Building Rotation Relative to North
  tilt: number; 
  panelQuality: PanelQuality;
  panelOrientation: PanelOrientation;
  systemType: SystemType;
  selectedPanelIndex: number;
  lat: number;
  lng: number;
  city?: string;
  dayOfYear: number;
  hourOfDay: number;
  unitPrice: number;
  ambientTemp: number;
  irradiation: number; 
  shadingFactor: number; 
  projectName?: string;
  userName?: string;
  buildingType?: string;
  roofShape?: string;
  isOptimized?: boolean;
}

export interface SolarOutputs {
  panelCount: number;
  installedCapacityKWp: number;
  annualGenerationKWh: number;
  dailyGenerationKWh: number;
  performanceRatio: number;
  annualSavings: number;
  dailySavings: number;
  paybackYears: number;
  roi25Years: number;
  co2OffsetTons: number;
  equivalentTrees: number;
  summerKWh: number;
  monsoonKWh: number;
  winterKWh: number;
  rowPitch: number;
  countX: number;
  countY: number;
  panelWidth: number;
  panelHeight: number;
  usableArea: number;
  southFeasibility: number;
  tempLoss: number;
  estimatedCapex: number;
  netRoofArea: number;
}

export const parseEPW = (content: string) => {
  const firstLine = content.split('\n')[0];
  if (firstLine.startsWith('LOCATION')) {
    const parts = firstLine.split(',');
    return {
      city: parts[1] || 'Unknown',
      lat: parseFloat(parts[6]) || 0,
      lng: parseFloat(parts[7]) || 0
    };
  }
  return null;
};

export const calculateSolarDynamics = (inputs: SolarInputs): SolarOutputs => {
  const panel = STANDARD_PANELS[inputs.selectedPanelIndex] || STANDARD_PANELS[1];
  const pW_base = panel.width;
  const pH_base = panel.height;
  
  const pWidth = inputs.panelOrientation === 'portrait' ? pW_base : pH_base;
  const pHeight = inputs.panelOrientation === 'portrait' ? pH_base : pW_base;
  
  // Winter Solstice (Dec 21) 9:00 AM logic
  // Spacing = Panel Height / tan(Winter Solar Altitude Angle)
  // We'll use the formula for total pitch: Footprint + Shaded Gap
  const tiltRad = (inputs.tilt * Math.PI) / 180;
  const delta = -23.44 * (Math.PI / 180); 
  const phi = (inputs.lat * Math.PI) / 180; 
  const omega = -45 * (Math.PI / 180); 
  
  const sinAlpha = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(omega);
  const sunAltWinter = Math.asin(Math.max(0.1, sinAlpha)); 

  const projH = pHeight * Math.cos(tiltRad);
  const shadowLength = (pHeight * Math.sin(tiltRad)) / Math.tan(sunAltWinter);
  const rowPitch = projH + shadowLength;
  
  // Setbacks
  const marginX = 1.8;
  const marginZ = 0.5;

  // Rotation logic
  const globalAzRad = ((inputs.azimuth - 180) * Math.PI) / 180;
  const bAzRad = (inputs.buildingAzimuth * Math.PI) / 180;
  const relRot = globalAzRad + bAzRad;

  const cosR = Math.cos(relRot);
  const sinR = Math.sin(relRot);

  let panelCount = 0;
  // Increase search area to cover rotated grid
  const maxDim = Math.max(inputs.roofWidth, inputs.roofLength) * 1.5;
  const gridRows = Math.floor(maxDim / rowPitch) + 10;
  const gridCols = Math.floor(maxDim / (pWidth + 0.05)) + 10;

  for (let r = 0; r < gridRows; r++) {
    const zPos = (r - (gridRows-1)/2) * rowPitch;
    for (let c = 0; c < gridCols; c++) {
      const xPos = (c - (gridCols-1)/2) * (pWidth + 0.05);

      // Rotate point to building-local
      const bX = xPos * cosR - zPos * sinR;
      const bZ = xPos * sinR + zPos * cosR;

      if (Math.abs(bX) <= (inputs.roofWidth/2 - marginX) && 
          Math.abs(bZ) <= (inputs.roofLength/2 - marginZ)) {
        panelCount++;
      }
    }
  }

  const usableArea = panelCount * (pW_base * pH_base);
  const efficiencies = {
    standard: 17,
    premium: 21,
    ultra: 24,
  };
  const baseEfficiency = efficiencies[inputs.panelQuality];
  const panelWatts = panel.watts * (baseEfficiency / 21); // Adjust based on our efficiency rating
  
  const tempLoss = Math.max(0, (inputs.ambientTemp - 25) * 0.4);
  
  const orientationLoss = Math.abs(inputs.azimuth - 180) / 180;
  const tiltLoss = Math.abs(inputs.tilt - inputs.lat) / 90;
  const southFeasibility = 1 - (orientationLoss * 0.7 + tiltLoss * 0.3);
  
  const installedCapacityKWp = (panelCount * panelWatts) / 1000;

  let pr = 0.75;
  if (inputs.systemType === 'elevated' || inputs.isOptimized) pr += 0.05; 
  if (inputs.systemType === 'ballasted') pr += 0.02; 
  pr *= (0.8 + 0.2 * southFeasibility); 

  const annualGenerationKWh = installedCapacityKWp * inputs.irradiation * pr * (1 - tempLoss / 100) * (1 - inputs.shadingFactor / 100);
  const dailyGenerationKWh = annualGenerationKWh / 365;

  const annualSavings = annualGenerationKWh * inputs.unitPrice;
  const dailySavings = annualSavings / 365;
  
  const estimatedCapex = installedCapacityKWp * 55000; 
  const paybackYears = estimatedCapex / (annualSavings || 1);
  const roi25Years = ((annualSavings * 25 - estimatedCapex) / estimatedCapex) * 100;

  const summerKWh = annualGenerationKWh * 0.45; 
  const monsoonKWh = annualGenerationKWh * 0.20; 
  const winterKWh = annualGenerationKWh * 0.35; 
  
  const co2OffsetTons = (annualGenerationKWh / 1000) * 0.82;
  const equivalentTrees = co2OffsetTons * 40;

  return {
    panelCount,
    installedCapacityKWp,
    annualGenerationKWh,
    dailyGenerationKWh,
    performanceRatio: pr,
    annualSavings,
    dailySavings,
    paybackYears,
    roi25Years,
    co2OffsetTons,
    equivalentTrees,
    summerKWh,
    monsoonKWh,
    winterKWh,
    rowPitch,
    countX: 0, 
    countY: 0,
    panelWidth: pWidth,
    panelHeight: pHeight,
    usableArea,
    southFeasibility,
    tempLoss,
    estimatedCapex,
    netRoofArea: usableArea
  };
};
