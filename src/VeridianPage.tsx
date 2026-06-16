import React, { useState, useEffect, useMemo } from 'react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend as ChartLegend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  ChartLegend,
  Filler
);
import { 
  Calculator, 
  Wind,
  Droplets, 
  Trash2, 
  Sun, 
  Thermometer, 
  CloudRain, 
  Sprout,
  ArrowRight,
  Info,
  ChevronDown,
  ChevronLeft,
  LucideIcon,
  Waves,
  Layout,
  FileText,
  RefreshCw,
  X,
  Shield,
  TrendingUp,
  TrendingDown,
  Zap,
  Activity,
  Download,
  AlertCircle,
  CheckCircle,
  Plus,
  Minus,
  Upload,
  Calendar,
  Clock,
  Building2,
  Bot,
  Sparkles,
  Cpu,
  Brain,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import { downloadISOVISTReport } from './lib/reportGenerator';
import { saveCalculationResult } from './services/calculationService';
import { RadiantInputs } from './lib/radiantMath';
import { SolarInputs } from './lib/solarMath';
import WastewaterTool from './components/WastewaterTool';
import VermicompostingTool from './components/VermicompostingTool';
import RainwaterTool from './components/RainwaterTool';
import SolarPVTool from './components/SolarPVTool';
import PassiveDesignTool from './components/PassiveDesignTool';
import HydroDesignPro from './components/HydroDesignPro/HydroDesignPro';
import MaterialEconomicsTool from './components/MaterialEconomicsTool';
import { EarthTubeCalculator } from './components/EarthTubeCalculator';
import { RadiantCooling } from './components/HydroDesignPro/RadiantCooling';
import { SolarPV } from './components/HydroDesignPro/SolarPV';
import { WasteManagement } from './components/HydroDesignPro/WasteManagement';
import { RadiantMasterPro } from './components/RadiantMasterPro';
import { AquaFlowTool } from './components/AquaFlowTool';
import SuperEngineView from './components/SuperEngineView';

interface Tool {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  category: string;
}

const TOOLS: Tool[] = [
  {
    id: 'hydro-pro',
    title: 'Water Balance Calculator',
    description: 'Comprehensive 3D fluid dynamics and water management calculator with STP analysis.',
    icon: Droplets,
    color: '#3C3633',
    category: 'Water'
  },
  {
    id: 'radiant-cooling',
    title: 'Radiant Cooling System',
    description: 'High-Exergy Chilled Water Plant Optimization leveraging building thermal mass benchmarks (IBPC 2015).',
    icon: Thermometer,
    color: '#3C3633',
    category: 'Ventilation'
  },
  {
    id: 'solar-pro',
    title: 'Solar PV Calculator',
    description: 'Professional-grade rooftop solar potential benchmarking with multi-decadal yield and carbon offset metrics.',
    icon: Sun,
    color: '#A9B388',
    category: 'Solar'
  },
  {
    id: 'waste-circularity',
    title: 'Waste Stream Analytics',
    description: 'Circular economy modeling focusing on source-bifurcation, recycling yield, and bio-energy potential.',
    icon: Trash2,
    color: '#A9B388',
    category: 'Waste'
  },
  {
    id: 'earth-tube',
    title: 'Earth Tube Cooling',
    description: 'Calculate cooling/heating potential of underground earth tubes (Earth-to-Air Heat Exchangers).',
    icon: Wind,
    color: '#3C3633',
    category: 'Ventilation'
  },
  {
    id: 'rainwater',
    title: 'Rainwater & Stormwater',
    description: 'Calculate runoff potential and storage requirements for rainwater harvesting.',
    icon: CloudRain,
    color: '#3C3633',
    category: 'Water'
  },
  {
    id: 'vermicompost',
    title: 'Vermicompost Potential',
    description: 'Estimate organic waste conversion and compost yield for on-site management.',
    icon: Sprout,
    color: '#A9B388',
    category: 'Waste'
  },
  {
    id: 'wastewater-stp',
    title: 'Wastewater & STP Sizing',
    description: 'Compare building water fixtures and calculate optimal Sewage Treatment Plant sizing.',
    icon: Waves,
    color: '#3C3633',
    category: 'Water'
  },
  {
    id: 'passive-design',
    title: 'Passive Design Strategies',
    description: 'Explore global passive design principles, schematics, and climate zone applications.',
    icon: Layout,
    color: '#A9B388',
    category: 'Design'
  },
  {
    id: 'material-economics',
    title: 'Material & Structural Economics',
    description: 'Evaluate embodied carbon and optimize facade panel layouts for minimum waste.',
    icon: Building2,
    color: '#3C3633',
    category: 'Materials'
  },
  {
    id: 'radiant-master-pro',
    title: 'Radiant Master PRO',
    description: 'Advanced ASHRAE-compliant radiant cooling sizing and seasonal efficiency simulator.',
    icon: Thermometer,
    color: '#22d3ee',
    category: 'Ventilation'
  },
  {
    id: 'aquaflow',
    title: 'AquaFlow Master',
    description: 'Dynamic water balance calculator with real-time STP, RWH, and firefighting hydraulics simulation.',
    icon: Droplets,
    color: '#06b6d4',
    category: 'Water'
  }
];

const SUPER_ENGINES: Tool[] = [
  {
    id: 'arch-con',
    title: 'Arch-Con',
    description: 'Generative AI consultant for structural feasibility and regulatory compliance auditing.',
    icon: Bot,
    color: '#3C3633',
    category: 'AI Engine'
  },
  {
    id: 'inter-mat',
    title: 'Inter-Mat',
    description: 'Advanced material property simulator using neural networks for multi-stress behavior prediction.',
    icon: Sparkles,
    color: '#A9B388',
    category: 'AI Engine'
  },
  {
    id: 'cerebro-drift',
    title: 'Cerebro-Drift',
    description: 'Predictive occupant flow engine analyzing psychological drift and spatial bottlenecking.',
    icon: Brain,
    color: '#22d3ee',
    category: 'AI Engine'
  }
];

const COMPLIANCE_FRAMEWORKS = [
  { id: 'ecbc', name: 'ECBC (1-Star)', label: 'ECBC' },
  { id: 'ecbc_plus', name: 'ECBC+ (2-Star)', label: 'ECBC+' },
  { id: 'super_ecbc', name: 'Super ECBC (3-Star)', label: 'Super ECBC' },
];

const FIXTURE_STANDARDS: Record<string, Record<string, number>> = {
  ecbc: { wc: 6.0, urinal: 3.0, ablution: 6.0, sink: 8.0, basin: 8.0, cleaning: 10.0, landscape: 5.0, custom: 100, shower: 10.0 },
  ecbc_plus: { wc: 4.8, urinal: 2.0, ablution: 4.0, sink: 6.0, basin: 6.0, cleaning: 8.0, landscape: 4.0, custom: 100, shower: 8.0 },
  super_ecbc: { wc: 4.0, urinal: 1.0, ablution: 3.0, sink: 4.0, basin: 4.0, cleaning: 6.0, landscape: 3.0, custom: 100, shower: 6.0 },
};

const FIXTURE_CATEGORIES = [
  { id: 'wc', name: 'Flushing (WC)', unit: 'LPF', type: 'black' },
  { id: 'urinal', name: 'Urinal', unit: 'LPF', type: 'black' },
  { id: 'ablution', name: 'Ablution Tap', unit: 'LPM', type: 'black' },
  { id: 'basin', name: 'Wash Basin', unit: 'LPM', type: 'grey' },
  { id: 'sink', name: 'Pantry Sink', unit: 'LPM', type: 'grey' },
  { id: 'cleaning', name: 'Cleaning', unit: 'LPM', type: 'grey' },
  { id: 'landscape', name: 'Landscape', unit: 'LPD/sqm', type: 'none' },
  { id: 'custom', name: 'Custom', unit: 'LPD', type: 'grey' },
];

const STP_CAPACITIES = [
  { id: 'auto', name: 'Auto-Size' },
  { id: '5kld', name: '5 KLD', value: 5000 },
  { id: '10kld', name: '10 KLD', value: 10000 },
  { id: '25kld', name: '25 KLD', value: 25000 },
  { id: '50kld', name: '50 KLD', value: 50000 },
  { id: '100kld', name: '100 KLD', value: 100000 },
  { id: '250kld', name: '250 KLD', value: 250000 },
  { id: '500kld', name: '500 KLD+', value: 500000 },
];

const SOIL_TYPES = {
  'sand_dry': { name: 'Sand (Dry)', k: 0.30, density: 1500, Cp: 800 },
  'sand_damp': { name: 'Sand (Damp)', k: 2.20, density: 2000, Cp: 1480 },
  'clay_dry': { name: 'Clay (Dry)', k: 0.25, density: 1450, Cp: 880 },
  'clay_damp': { name: 'Clay (Damp)', k: 1.50, density: 1800, Cp: 1300 },
  'loam': { name: 'Loam/Silt', k: 0.90, density: 1650, Cp: 1050 },
};

interface VeridianPageProps {
  user: any;
  theme?: string;
  onDownloadMasterReport?: () => void;
}

const DynamicLogo: React.FC<{ fontSize?: string, className?: string }> = ({ fontSize = "text-6xl md:text-8xl", className = "" }) => {
  return (
    <div className={`relative ${className}`}>
      {/* 3D Stacked Layers */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative"
      >
        {/* Deep Shadow Layer */}
        <div className={`absolute top-2 left-2 ${fontSize} font-display font-black tracking-tighter text-[#3C3633]/20 dark:text-[#F5F2ED]/10 select-none uppercase leading-[0.85] blur-[1px]`}>
          Veri<span className="font-serif italic uppercase">DIAN</span>
        </div>
        
        {/* Middle Extrusion Layer */}
        <div className={`absolute top-1 left-1 ${fontSize} font-display font-black tracking-tighter text-[#3C3633]/40 dark:text-[#F5F2ED]/20 select-none uppercase leading-[0.85]`}>
          Veri<span className="text-[#A9B388]/60 font-serif italic uppercase">DIAN</span>
        </div>
        
        {/* Main Foreground Layer */}
        <motion.h1 
          className={`${fontSize} font-display font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] uppercase leading-[0.85] relative z-10`}
          whileHover={{ x: -2, y: -2 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          Veri<span className="text-[#A9B388] font-serif italic uppercase drop-shadow-sm">DIAN</span>
        </motion.h1>
      </motion.div>
      
      {/* Dynamic Accents */}
      <motion.div 
        className="absolute -right-12 top-0 h-full flex items-center"
        animate={{ 
          opacity: [0.3, 0.6, 0.3],
          scale: [0.95, 1.05, 0.95]
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-px h-2/3 bg-gradient-to-b from-transparent via-[#A9B388] to-transparent opacity-20" />
      </motion.div>
    </div>
  );
};

const VeridianPage = ({ user, theme, onDownloadMasterReport }: VeridianPageProps) => {
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isOverviewDropdownOpen, setIsOverviewDropdownOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  useEffect(() => {
    // Always Open the Calculator tool on Wide Screen by default
    if (window.innerWidth >= 1024 && !activeToolId) {
      setActiveToolId('solar-pro');
    }
  }, []);

  const ALL_TOOLS_COMBINED = useMemo(() => [...TOOLS, ...SUPER_ENGINES], []);

  // State for all tools to aggregate in Master Report
  const [waterDemand, setWaterDemand] = useState({ occupants: 5, lpcd: 135 });
  const [solarPV, setSolarPV] = useState({ 
    area: 50, 
    efficiency: 21, 
    sunHours: 4.5, 
    rate: 8.5, 
    tech: 'premium', 
    architecture: 'grid' 
  });

  // High-fidelity tool states
  const [radiantInputs, setRadiantInputs] = useState<RadiantInputs>({
    typology: 'Office',
    area: 12000,
    height: 3.5,
    numFloors: 10,
    wwr: 40,
    orientation: 'North',
    outdoorTemp: 38,
    indoorTemp: 24,
    humidity: 55,
    outdoorHumidity: 65,
    climateZone: 'Hot & Humid',
    envelopeType: 'AAC wall',
    manualUValue: false,
    wallU: 1.8,
    roofU: 1.5,
    systemType: 'Radiant ceiling',
    manualCoverage: false,
    coverageFactor: 0.8,
    heatTransferCoeff: 11,
    supplyTemp: 16,
    returnTemp: 19,
    pipeSpacing: 150,
    surfaceMaterial: 'Gypsum Board',
    autoInternalLoads: true,
    lightingLoad: 12,
    equipmentLoad: 15,
    occupancyDensity: 0.1,
    ventStrategy: 'DOAS',
    freshAirRate: 10,
    hvacCop: 3.5,
    radiantCop: 4.8,
    gridEmissionFactor: 0.82,
  });

  const [solarProInputs, setSolarProInputs] = useState<SolarInputs>({
    roofWidth: 30,
    roofLength: 20,
    azimuth: 180,
    tilt: 28,
    panelQuality: 'premium',
    panelOrientation: 'portrait',
    systemType: 'ballasted',
    ambientTemp: 32,
    irradiation: 1800,
    shadingFactor: 5,
    lat: 28.6139,
    lng: 77.2090,
    city: 'New Delhi',
    dayOfYear: 172, // Summer Solstice approx
    hourOfDay: 12,
    unitPrice: 8.5,
    projectName: 'Academic Research Project',
    userName: 'Student Designer',
    buildingType: 'Institutional Building',
    roofShape: 'Flat Concrete Roof',
    buildingAzimuth: 0,
    selectedPanelIndex: 1
  });

  const [wasteMgtInputs, setWasteMgtInputs] = useState({
    population: 1200,
    wastePerCapita: 0.5,
    recyclingRate: 25,
    organicRate: 45,
  });

  const [wastewater, setWastewater] = useState({ baseTotal: 0, designTotal: 0, savings: 0, stpCapacity: 'N/A' });
  const handleWastewaterUpdate = React.useCallback((results: any) => {
    setWastewater(prev => ({ ...prev, ...results }));
  }, []);

  const activeTool = ALL_TOOLS_COMBINED.find(t => t.id === activeToolId);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(TOOLS.map(t => t.category)));
    return cats.sort();
  }, []);

  const filteredTools = useMemo(() => {
    if (!activeCategory) return TOOLS;
    return TOOLS.filter(t => t.category === activeCategory);
  }, [activeCategory]);

  const generateMasterReport = async () => {
    if (isGeneratingReport) return;
    setIsGeneratingReport(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Cover Page
      pdf.setFillColor(36, 36, 36);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      // Digital Aesthetic Lines
      pdf.setDrawColor(169, 179, 136);
      pdf.setLineWidth(0.1);
      for(let i = 0; i < 20; i++) {
        pdf.line(0, i * 15, pageWidth, i * 15);
      }

      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(54);
      pdf.setFont("helvetica", "bold");
      pdf.text("VERIDIAN", pageWidth / 2, 80, { align: 'center' });
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "normal");
      pdf.text("CUMULATIVE ENGINEERING AUDIT & DESIGN BENCHMARKS", pageWidth / 2, 95, { align: 'center' });
      
      // Big Digital Symbols for Cover
      pdf.setFontSize(120);
      pdf.setTextColor(255, 255, 255, 0.03);
      pdf.text("∑", 20, 150);
      pdf.text("Φ", pageWidth - 60, 150);
      pdf.text("Δ", pageWidth / 2 - 20, 220);

      pdf.setDrawColor(169, 179, 136);
      pdf.setLineWidth(2);
      pdf.line(pageWidth / 2 - 30, 105, pageWidth / 2 + 30, 105);
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.text(`REPORT_ID: VRDN_${Date.now().toString().slice(-6)}`, 15, pageHeight - 30);
      pdf.text(`TIMESTAMP: ${new Date().toLocaleString().toUpperCase()}`, 15, pageHeight - 20);
      
      pdf.setFontSize(10);
      pdf.setTextColor(169, 179, 136);
      pdf.text("ISOVIST RESEARCH LABS // COLLEGE OF ARCHITECTURE", pageWidth - 15, pageHeight - 20, { align: 'right' });

      // Page 2: Graphics Capture
      const dashboardElement = document.querySelector('main');
      if (dashboardElement) {
        pdf.addPage();
        pdf.setFillColor(245, 242, 237);
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');

        const canvas = await toPng(dashboardElement, { 
          quality: 0.95,
          backgroundColor: '#F5F2ED'
        });
        
        pdf.setTextColor(60, 54, 51);
        pdf.setFontSize(22);
        pdf.setFont("helvetica", "bold");
        pdf.text("DASHBOARD STATE CAPTURE", 15, 25);
        pdf.setLineWidth(0.5);
        pdf.line(15, 30, 80, 30);
        
        // Add the image of the current dashboard
        const imgWidth = pageWidth - 30;
        const imgHeight = (dashboardElement.offsetHeight * imgWidth) / dashboardElement.offsetWidth;
        pdf.addImage(canvas, 'PNG', 15, 40, imgWidth, Math.min(imgHeight, pageHeight - 60));
      }

      // Page 3: Analytical Breakdown
      pdf.addPage();
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      pdf.setTextColor(60, 54, 51);
      pdf.setFontSize(28);
      pdf.setFont("helvetica", "bold");
      pdf.text("I. SYSTEM METRICS", 15, 30);
      
      // Decorative Engineering Border
      pdf.setDrawColor(60, 54, 51, 0.1);
      pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);

      // Water Metrics - Big Digital Block
      pdf.setFillColor(245, 242, 237);
      pdf.rect(15, 45, 85, 55, 'F');
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(64);
      const waterTotalVal = waterDemand.occupants * waterDemand.lpcd;
      pdf.text(waterTotalVal >= 1000 ? `${(waterTotalVal/1000).toFixed(1)}k` : waterTotalVal.toString(), 25, 85);
      pdf.setFontSize(12);
      pdf.setTextColor(60, 54, 51);
      pdf.text("HYDRIC LOAD (L/24H)", 25, 93);
      pdf.setFontSize(54);
      pdf.setTextColor(169, 179, 136, 0.2);
      pdf.text("≈", 80, 75);

      // Energy Metrics - Big Digital Block
      pdf.setFillColor(245, 242, 237);
      pdf.rect(110, 45, 85, 55, 'F');
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(64);
      const solarPotentialReport = solarPV.area * (solarPV.efficiency / 100) * solarPV.sunHours;
      pdf.text(solarPotentialReport.toFixed(0), 120, 85);
      pdf.setFontSize(12);
      pdf.setTextColor(60, 54, 51);
      pdf.text("SOLAR YIELD (KWH/D)", 120, 93);
      pdf.setFontSize(54);
      pdf.setTextColor(169, 179, 136, 0.2);
      pdf.text("∿", 175, 75);

      // High-Exergy Cooling Metric - Big Digital Block
      pdf.setFillColor(36, 36, 36);
      pdf.rect(15, 110, 180, 40, 'F');
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(42);
      pdf.text(`${radiantInputs.area.toLocaleString()}`, 25, 138);
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255, 0.5);
      pdf.text("TOTAL RADIANT SERVICE AREA (SQ.M)", 25, 145);
      pdf.setFontSize(60);
      pdf.setTextColor(255, 255, 255, 0.05);
      pdf.text("⊞", 160, 142);

      // Detailed Data Table (Radiant and Solar)
      pdf.setTextColor(60, 54, 51);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("Engineering Parameters", 15, 165);
      
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      const tableData = [
        ["PARAMETER", "VALUE", "METRIC / UNIT"],
        ["Thermal Zone Typology", radiantInputs.typology.toUpperCase(), "Commercial"],
        ["Building Envelope U-Value", radiantInputs.wallU.toFixed(2), "W/m²K"],
        ["Radiant Surface Coverage", (radiantInputs.coverageFactor * 100).toFixed(0), "% Area"],
        ["Pipe Spacing Interval", radiantInputs.pipeSpacing.toString(), "mm O.C."],
        ["Panel Efficiency Rating", solarProInputs.panelQuality.toUpperCase(), "Tier Rating"],
        ["System Azimuth Degree", solarProInputs.azimuth.toString(), "° (South=180)"],
        ["Project Location Lat/Lng", `${solarProInputs.lat.toFixed(2)} / ${solarProInputs.lng.toFixed(2)}`, "Geo-Coords"],
        ["Grid Emission Offset", (solarPotentialReport * 0.82 / 10).toFixed(2), "tCO2e/Year"]
      ];

      let tableY = 175;
      tableData.forEach((row, i) => {
        if (i === 0) {
          pdf.setFillColor(230, 230, 230);
          pdf.rect(15, tableY - 5, pageWidth - 30, 7, 'F');
          pdf.setFont("helvetica", "bold");
        }
        else pdf.setFont("helvetica", "normal");
        
        pdf.text(row[0], 20, tableY);
        pdf.text(row[1], 80, tableY);
        pdf.text(row[2], 140, tableY);
        
        pdf.setDrawColor(240, 240, 240);
        pdf.line(15, tableY + 2, pageWidth - 15, tableY + 2);
        tableY += 8;
      });

      // Page 4: CALCULATIONS STEP-BY-STEP
      pdf.addPage();
      pdf.setFillColor(245, 242, 237);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      pdf.setTextColor(60, 54, 51);
      pdf.setFontSize(28);
      pdf.setFont("helvetica", "bold");
      pdf.text("II. CALCULATION LOGIC", 15, 30);
      pdf.setFontSize(10);
      pdf.setTextColor(150, 150, 150);
      pdf.text("STEP-BY-STEP DERIVATION OF ENGINEERING BENCHMARKS", 15, 37);

      let calcY = 55;

      // Water Calculation
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, calcY, pageWidth - 30, 55, 'F');
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("1. HYDRAULIC BALANCE DERIVATION", 25, calcY + 12);
      
      pdf.setTextColor(60, 54, 51);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      const stepsWater = [
        `Step A: Initial Demand = Occupants (${waterDemand.occupants}) × LPCD (${waterDemand.lpcd}) = ${waterTotalVal} L/Day`,
        `Step B: Annual Load = Daily Demand × 365 = ${(waterTotalVal * 365).toLocaleString()} Liters`,
        `Step C: Greywater Reclamation Potential = Daily Demand × 0.62 (Standard Diversion) = ${(waterTotalVal * 0.62).toFixed(0)} L/Day`,
        `Step D: Net Fresh Water Reliance = Daily Demand - Reclaimed Water = ${(waterTotalVal * 0.38).toFixed(0)} L/Day`
      ];
      stepsWater.forEach((s, i) => pdf.text(s, 25, calcY + 22 + (i * 8)));
      
      calcY += 65;

      // Solar Calculation
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, calcY, pageWidth - 30, 55, 'F');
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("2. PHOTOVOLTAIC YIELD ALGORITHM", 25, calcY + 12);
      
      pdf.setTextColor(60, 54, 51);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      const stepsSolar = [
        `Step A: Effective Area = Gross Area (${solarPV.area}) × Shading Factor (${(1 - solarProInputs.shadingFactor/100).toFixed(2)}) = ${(solarPV.area * (1 - solarProInputs.shadingFactor/100)).toFixed(2)} m²`,
        `Step B: Theoretical DC Power = Area × Eff (${solarPV.efficiency}%) × Standard Irradiance = ${((solarPV.area * solarPV.efficiency) / 10).toFixed(2)} kWp`,
        `Step C: Diurnal AC Yield = DC Power × Sun Hours (${solarPV.sunHours}) × Performance Ratio (0.8) = ${solarPotentialReport.toFixed(1)} kWh/Day`,
        `Step D: CO2 Offset Potential = Daily Yield × Emission Factor (0.82) = ${(solarPotentialReport * 0.82).toFixed(2)} kg/Day`
      ];
      stepsSolar.forEach((s, i) => pdf.text(s, 25, calcY + 22 + (i * 8)));

      calcY += 65;

      // Radiant Calculation
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, calcY, pageWidth - 30, 55, 'F');
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("3. THERMODYNAMIC CHILLED-SLAB FLUX", 25, calcY + 12);
      
      pdf.setTextColor(60, 54, 51);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      const stepsRadiant = [
        `Step A: Active Surface Area = Total Area (${radiantInputs.area}) × Coverage (${(radiantInputs.coverageFactor * 100).toFixed(0)}%) = ${(radiantInputs.area * radiantInputs.coverageFactor).toFixed(0)} m²`,
        `Step B: Theoretical Cooling Capacity = Area × HTC (${radiantInputs.heatTransferCoeff}) × ΔT (4K) = ${(radiantInputs.area * radiantInputs.coverageFactor * radiantInputs.heatTransferCoeff * 4 / 3.41).toFixed(0)} Tons`,
        `Step C: Plant Efficiency Gain = (Radiant COP - HVAC COP) / Radiant COP = ${((radiantInputs.radiantCop - radiantInputs.hvacCop) / radiantInputs.radiantCop * 100).toFixed(1)}% Optimization`,
        `Step D: Projected Life-Cycle Power Reduction = Gain × Base Load = ${(radiantInputs.area * 0.05).toFixed(0)} MWh/Year`
      ];
      stepsRadiant.forEach((s, i) => pdf.text(s, 25, calcY + 22 + (i * 8)));

      // Page 5: DESIGN STRATEGY & LOGIC
      pdf.addPage();
      pdf.setFillColor(60, 54, 51); // Dark Mode UI Style for suggestions
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      pdf.setTextColor(169, 179, 136);
      pdf.setFontSize(28);
      pdf.setFont("helvetica", "bold");
      pdf.text("III. DESIGN STRATEGY", 15, 35);
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255, 0.4);
      pdf.text("CRITICAL ENGINEERING CONSIDERATIONS FOR ARCHITECTURAL INTEGRATION", 15, 42);

      const suggestionsReport = [
        {
          title: "DYNAMIC ENVELOPE OPTIMIZATION",
          content: "Prioritize high-performance glazing and external shading for radiant systems. Reducing peak incident solar loads is critical to preventing condensation while maintaining active chilled slab visibility.",
          symbol: "▣"
        },
        {
          title: "HYDRONIC BALANCING & COIL GEOMETRY",
          content: "Ensure snail-coil pipe spacing matches localized heat flux density. Increased density at facade perimeters vs interior cores can improve exergy efficiency and overall system COP by up to 15%.",
          symbol: "⚛"
        },
        {
          title: "CIRCULAR RESOURCE SYNERGY",
          content: "Integrate greywater recycling specifically for landscape irrigation and STP overflow. Implement net-zero water reliance by leveraging on-site storage as a thermal ballast for earth-tube air pre-cooling.",
          symbol: "♻"
        },
        {
          title: "ALBEDO-YIELD CORRELATION",
          content: "In high-efficiency PV layouts, utilize high-reflectivity roof membranes (Albedo > 0.7). This can increase bifacial solar secondary yield by up to 12%, significantly improving the IRR for premium hardware.",
          symbol: "☀"
        }
      ];

      let sugYReport = 65;
      suggestionsReport.forEach((sug, i) => {
        // Card Background
        pdf.setFillColor(255, 255, 255, 0.05);
        pdf.rect(15, sugYReport, pageWidth - 30, 45, 'F');
        
        pdf.setTextColor(169, 179, 136);
        pdf.setFontSize(14);
        pdf.setFont("helvetica", "bold");
        pdf.text(sug.title, 25, sugYReport + 12);
        
        pdf.setFontSize(24);
        pdf.text(sug.symbol, pageWidth - 35, sugYReport + 15);

        pdf.setTextColor(255, 255, 255, 0.8);
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "italic");
        const splitText = pdf.splitTextToSize(sug.content, pageWidth - 50);
        pdf.text(splitText, 25, sugYReport + 22);
        
        sugYReport += 55;
      });

      // Signature / Footer
      pdf.setTextColor(255, 255, 255, 0.2);
      pdf.setFontSize(8);
      pdf.text("AUTHENTICATED BY VERIDIAN V3.0 ENGINE // ISOVIST SYSTEMS", pageWidth / 2, pageHeight - 15, { align: 'center' });


      pdf.save(`Veridian_Executive_Report_${Date.now()}.pdf`);
    } catch (error) {
      console.error("Failed to generate master report:", error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="pt-32 pb-32 px-6 max-w-[1600px] mx-auto relative min-h-screen">
      <div className="subtle-blob top-[-10%] right-[-5%] animate-pulse-soft" />
      <div className="subtle-blob bottom-[-10%] left-[-5%] animate-pulse-soft" style={{ animationDelay: '2s' }} />

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Dashboard */}
        <motion.aside 
          initial={false}
          onMouseEnter={() => setIsSidebarCollapsed(false)}
          onMouseLeave={() => setIsSidebarCollapsed(true)}
          animate={{ 
            width: isSidebarCollapsed ? 96 : 350,
            opacity: activeToolId ? 0.6 : 1
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="flex-shrink-0 relative z-20"
        >
          <div className="sticky top-32 space-y-8">
            <div className={`bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm transition-all duration-300 ${isSidebarCollapsed ? 'p-4' : 'p-8'}`}>
              <div className={`flex items-center justify-between mb-8 ${isSidebarCollapsed ? 'flex-col gap-4' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#A9B388] rounded-sm flex items-center justify-center text-white shadow-lg shadow-[#A9B388]/20 flex-shrink-0">
                    <Calculator className="w-5 h-5" />
                  </div>
                  {!isSidebarCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <h2 className="text-xl font-display font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-tight">Veridian</h2>
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Engineering Suite</span>
                    </motion.div>
                  )}
                </div>
                
                <button 
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="p-2 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A] rounded-sm transition-all text-[#3C3633]/40 dark:text-[#F5F2ED]/40 hover:text-[#3C3633] dark:hover:text-[#F5F2ED]"
                  title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                  {isSidebarCollapsed ? <ArrowRight className="w-4 h-4" /> : <ChevronLeft className="w-5 h-5" />}
                </button>
              </div>

              {/* Super Engines Section */}
              {!isSidebarCollapsed && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4 px-4">
                    <Cpu className="w-3.5 h-3.5 text-[#A9B388]" />
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Super Engines</span>
                  </div>
                  <div className="space-y-1">
                      {SUPER_ENGINES.map((engine) => (
                        <button
                          key={engine.id}
                          onClick={() => setActiveToolId(engine.id)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-sm transition-all text-[9px] font-black uppercase tracking-widest ${activeToolId === engine.id ? 'bg-[#3C3633] dark:bg-[#A9B388] text-white dark:text-[#3C3633] shadow-lg' : 'text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:bg-[#A9B388]/10'}`}
                        >
                          <engine.icon className={`w-3.5 h-3.5 ${activeToolId === engine.id ? (theme === 'dark' ? 'text-[#3C3633]' : 'text-[#A9B388]') : ''}`} />
                          <span>{engine.title}</span>
                        </button>
                      ))}
                  </div>
                  <div className="h-px bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 mt-6" />
                </div>
              )}

              <nav className="space-y-2">
                <div className="relative">
                  <button 
                    onClick={() => {
                      if (!isSidebarCollapsed) {
                        setIsOverviewDropdownOpen(!isOverviewDropdownOpen);
                      } else {
                        setActiveToolId(null);
                        setActiveCategory(null);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-4 transition-all overflow-hidden ${isSidebarCollapsed ? 'justify-center p-3' : 'px-4 py-3'} rounded-sm text-[10px] font-black uppercase tracking-widest ${!activeToolId ? 'bg-[#3C3633] dark:bg-[#A9B388] text-white dark:text-[#3C3633] shadow-md' : 'text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A]'}`}
                    title="Overview Categories"
                  >
                    <div className="flex items-center gap-4">
                      <Layout className="w-4 h-4 flex-shrink-0" />
                      {!isSidebarCollapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                          {activeCategory ? activeCategory.toUpperCase() : "Overview"}
                        </motion.span>
                      )}
                    </div>
                    {!isSidebarCollapsed && (
                      <ChevronDown className={`w-3 h-3 transition-transform ${isOverviewDropdownOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  <AnimatePresence>
                    {!isSidebarCollapsed && isOverviewDropdownOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-[#F5F2ED] dark:bg-[#1A1A1A] mt-1 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5"
                      >
                        <button
                          onClick={() => {
                            setActiveToolId(null);
                            setActiveCategory(null);
                            setIsOverviewDropdownOpen(false);
                          }}
                          className={`w-full text-left px-10 py-2.5 text-[9px] font-black uppercase tracking-widest hover:bg-[#3C3633]/5 dark:hover:bg-white/5 transition-colors ${!activeCategory ? 'text-[#A9B388]' : 'text-[#3C3633]/40 dark:text-[#F5F2ED]/40'}`}
                        >
                          All Categories
                        </button>
                        {categories.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => {
                              setActiveToolId(null);
                              setActiveCategory(cat);
                              setIsOverviewDropdownOpen(false);
                            }}
                            className={`w-full text-left px-10 py-2.5 text-[9px] font-black uppercase tracking-widest hover:bg-[#3C3633]/5 dark:hover:bg-white/5 transition-colors ${activeCategory === cat ? 'text-[#A9B388]' : 'text-[#3C3633]/40 dark:text-[#F5F2ED]/40'}`}
                          >
                            {cat.toUpperCase()}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="h-px bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 my-4" />
                {filteredTools.map((tool) => (
                  <button 
                    key={tool.id}
                    onClick={() => setActiveToolId(tool.id)}
                    className={`w-full flex items-center gap-4 transition-all overflow-hidden ${isSidebarCollapsed ? 'justify-center p-3' : 'px-4 py-3'} rounded-sm text-[10px] font-black uppercase tracking-widest ${activeToolId === tool.id ? 'bg-[#3C3633] dark:bg-[#A9B388] text-white dark:text-[#3C3633] shadow-md' : 'text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A]'}`}
                    title={tool.title}
                  >
                    <tool.icon className="w-4 h-4 flex-shrink-0" style={{ color: activeToolId === tool.id ? (theme === 'dark' ? '#3C3633' : 'white') : tool.color }} />
                    {!isSidebarCollapsed && (
                      <motion.span 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="truncate"
                      >
                        {tool.title}
                      </motion.span>
                    )}
                  </button>
                ))}
              </nav>

              <div className={`mt-10 pt-8 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5 ${isSidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
                <button 
                  onClick={generateMasterReport}
                  disabled={isGeneratingReport}
                  className={`bg-[#A9B388] text-[#3C3633] rounded-sm font-black uppercase tracking-widest text-[10px] flex items-center justify-center transition-all shadow-lg shadow-[#A9B388]/20 hover:bg-[#98a377] disabled:opacity-50 ${isSidebarCollapsed ? 'w-10 h-10' : 'w-full py-4 gap-3'}`}
                  title="Master Report"
                >
                  {isGeneratingReport ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  {!isSidebarCollapsed && <span>Master Report</span>}
                </button>
                {!isSidebarCollapsed && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[8px] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mt-4 text-center font-bold uppercase tracking-widest leading-relaxed"
                  >
                    Generate a comprehensive PDF of all current calculations
                  </motion.p>
                )}
              </div>
            </div>

            {!isSidebarCollapsed && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#3C3633] p-8 rounded-sm text-[#F5F2ED] shadow-xl relative overflow-hidden group"
              >
                <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
                  <Calculator className="w-32 h-32" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-widest text-[#A9B388] mb-4">Quick Stats</h3>
                <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-end">
                    <span className="text-[9px] font-bold text-[#F5F2ED]/40 uppercase tracking-widest">Tools Active</span>
                    <span className="text-xl font-black">3 / 7</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-[9px] font-bold text-[#F5F2ED]/40 uppercase tracking-widest">Data Points</span>
                    <span className="text-xl font-black">12</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {!activeToolId ? (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="mb-16">
                  <DynamicLogo />
                  <motion.p 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-xl text-[#3C3633]/60 dark:text-[#F5F2ED]/60 max-w-2xl mt-8 leading-relaxed font-serif italic"
                  >
                    "Where insight begins with measurement and decisions begin with clarity"
                  </motion.p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onDownloadMasterReport}
                    className="mt-8 flex items-center gap-2 px-6 py-3 bg-[#3C3633] dark:bg-[#A9B388] text-[#F5F2ED] dark:text-[#3C3633] rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-[#524B47] dark:hover:bg-[#98a377] transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download Cumulative Master Report
                  </motion.button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredTools.map((tool, index) => (
                    <motion.div
                      key={tool.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -8 }}
                      onClick={() => setActiveToolId(tool.id)}
                      className="group bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 hover:border-[#A9B388] transition-all cursor-pointer flex flex-col h-full shadow-sm"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-14 h-14 rounded-sm flex items-center justify-center transition-all group-hover:scale-110 shadow-sm relative overflow-hidden group-hover:shadow-lg" style={{ backgroundColor: `${tool.color}15` }}>
                          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          <tool.icon className="w-7 h-7 relative z-10" style={{ color: tool.color }} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#A9B388] bg-[#A9B388]/10 px-2 py-0.5 rounded-sm">{tool.category}</span>
                      </div>
                      <div className="relative mb-4 group-hover:translate-x-1 transition-transform">
                        {/* 3D Title Shadow */}
                        <h3 className="text-xl font-display font-black text-[#3C3633]/5 dark:text-[#F5F2ED]/5 uppercase tracking-tight leading-tight absolute top-0.5 left-0.5 select-none pointer-events-none group-hover:text-[#3C3633]/10 dark:group-hover:text-[#F5F2ED]/10 transition-colors">
                          {tool.title}
                        </h3>
                        <h3 className="text-xl font-display font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-tight leading-tight relative z-10">
                          {tool.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#3C3633]/60 dark:text-[#F5F2ED]/60 mb-8 leading-relaxed font-medium flex-grow">{tool.description}</p>
                      <div className="flex items-center gap-2 text-[#3C3633] dark:text-[#F5F2ED] group-hover:gap-4 transition-all">
                        <span className="text-[10px] font-black uppercase tracking-widest">Open Tool</span>
                        <ArrowRight className="w-3 h-3" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key={activeToolId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 overflow-hidden shadow-sm">
                  <div className="p-6 md:p-8 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-sm flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden relative" style={{ backgroundColor: `${activeTool?.color}15` }}>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent" />
                        {activeTool && <activeTool.icon className="w-7 h-7 relative z-10" style={{ color: activeTool.color }} />}
                      </div>
                      <div className="relative group/title">
                        <span className="text-[8px] font-black uppercase tracking-widest text-[#A9B388] mb-1 block">{activeTool?.category}</span>
                        <div className="relative">
                          <h2 className="text-xl font-display font-black text-[#3C3633]/5 dark:text-[#F5F2ED]/5 uppercase tracking-tight absolute top-0.5 left-0.5 select-none pointer-events-none">
                            {activeTool?.title}
                          </h2>
                          <h2 className="text-xl font-display font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-tight relative z-10">
                            {activeTool?.title}
                          </h2>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
                        <Info className="w-3 h-3 text-[#3C3633]/40 dark:text-[#F5F2ED]/40" />
                        <span className="text-[8px] font-bold text-[#3C3633]/60 dark:text-[#F5F2ED]/60 uppercase tracking-widest">Calculation Tool</span>
                      </div>
                      <button 
                        onClick={() => setActiveToolId(null)}
                        className="p-2 hover:bg-[#F5F2ED] dark:hover:bg-[#1A1A1A] rounded-sm transition-all"
                      >
                        <X className="w-5 h-5 text-[#3C3633]/40 dark:text-[#F5F2ED]/40" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    {activeToolId === 'earth-tube' && (
                      <EarthTubeCalculator user={user} />
                    )}
                    {activeToolId === 'hydro-pro' && (
                      <HydroDesignPro />
                    )}
                    {activeToolId === 'radiant-cooling' && (
                      <RadiantCooling inputs={radiantInputs} setInputs={setRadiantInputs} userEmail={user?.email} />
                    )}
                    {activeToolId === 'solar-pro' && (
                      <SolarPV inputs={solarProInputs} setInputs={setSolarProInputs} />
                    )}
                    {activeToolId === 'waste-circularity' && (
                      <WasteManagement inputs={wasteMgtInputs} setInputs={setWasteMgtInputs} />
                    )}
                    {activeToolId === 'solar-pv' && (
                      <SolarPVTool 
                        data={solarPV} 
                        onChange={setSolarPV}
                        user={user}
                      />
                    )}
                    {activeToolId === 'wastewater-stp' && (
                      <WastewaterTool 
                        onBack={() => setActiveToolId(null)} 
                        onUpdateResults={handleWastewaterUpdate}
                        user={user}
                      />
                    )}
                    {activeToolId === 'vermicompost' && (
                      <VermicompostingTool user={user} />
                    )}
                    {activeToolId === 'rainwater' && (
                      <RainwaterTool user={user} />
                    )}
                    {activeToolId === 'passive-design' && (
                      <PassiveDesignTool />
                    )}
                    {activeToolId === 'material-economics' && (
                      <MaterialEconomicsTool />
                    )}
                    {activeToolId === 'radiant-master-pro' && (
                      <RadiantMasterPro />
                    )}
                    {activeToolId === 'aquaflow' && (
                      <AquaFlowTool />
                    )}
                    {['arch-con', 'inter-mat', 'cerebro-drift'].includes(activeToolId!) && (
                      <SuperEngineView engineId={activeToolId!} />
                    )}
                    {['solid-waste', 'heat-gain'].includes(activeToolId) && (
                      <div className="py-20 text-center">
                        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                          <Calculator className="w-8 h-8 text-ink opacity-10" />
                        </div>
                        <h3 className="text-xl font-black text-ink mb-2 uppercase">Under Development</h3>
                        <p className="text-xs text-ink opacity-60 max-w-md mx-auto">
                          We are currently refining the algorithms for this tool to ensure maximum accuracy. 
                          Please check back soon for the full release.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default VeridianPage;
