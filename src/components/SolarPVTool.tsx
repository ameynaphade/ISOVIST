import React, { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { 
  Sun, 
  Calculator, 
  Download, 
  RefreshCw, 
  TrendingUp, 
  Sprout,
  Zap,
  Info,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { downloadISOVISTReport, ReportData } from '../lib/reportGenerator';
import { saveCalculationResult } from '../services/calculationService';

// 3D Panel Component
const SolarPanel3D = ({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Frame */}
      <mesh castShadow>
        <boxGeometry args={[1, 0.05, 1.7]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Silicon Surface */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.94, 0.01, 1.64]} />
        <meshStandardMaterial color="#1a2b4a" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Grid Lines */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`h-${i}`} position={[0, 0.036, -0.68 + i * 0.27]}>
          <boxGeometry args={[0.94, 0.005, 0.005]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
        </mesh>
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={`v-${i}`} position={[-0.35 + i * 0.23, 0.036, 0]}>
          <boxGeometry args={[0.005, 0.005, 1.64]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
        </mesh>
      ))}
    </group>
  );
};

// 3D Building + Roof Component
const BuildingScene = ({ area, numPanels }: { area: number, numPanels: number }) => {
  // Calculate roof dimensions based on area
  // Assume a roughly square roof for visualization
  const side = Math.sqrt(area);
  const buildingWidth = Math.max(side, 5);
  const buildingDepth = Math.max(side, 5);
  const buildingHeight = 4;

  // Grid layout for panels
  const panelWidth = 1.1;
  const panelDepth = 1.8;
  const gap = 0.2;
  
  const cols = Math.floor(buildingWidth / (panelWidth + gap));
  const rows = Math.min(Math.floor(numPanels / cols), Math.floor(buildingDepth / (panelDepth + gap)));
  
  const panels = [];
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (count >= numPanels) break;
      panels.push({
        id: count,
        position: [
          (c - (cols - 1) / 2) * (panelWidth + gap),
          buildingHeight / 2 + 0.1,
          (r - (rows - 1) / 2) * (panelDepth + gap)
        ] as [number, number, number]
      });
      count++;
    }
    if (count >= numPanels) break;
  }

  return (
    <group>
      {/* Building */}
      <mesh position={[0, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[buildingWidth, buildingHeight, buildingDepth]} />
        <meshStandardMaterial color="#f5f2ed" metalness={0.1} roughness={0.8} />
      </mesh>
      
      {/* Roof Surface */}
      <mesh position={[0, buildingHeight / 2 + 0.01, 0]} receiveShadow>
        <boxGeometry args={[buildingWidth + 0.2, 0.02, buildingDepth + 0.2]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Panels */}
      {panels.map((p) => (
        <SolarPanel3D key={p.id} position={p.position} rotation={[Math.PI / 12, 0, 0]} />
      ))}
      
      <Environment preset="city" />
      <ContactShadows opacity={0.4} scale={20} blur={2.4} far={10} />
    </group>
  );
};

interface SolarPVToolProps {
  data: any;
  onChange: (val: any) => void;
  user?: any;
}

const SolarPVTool: React.FC<SolarPVToolProps> = ({ data, onChange, user }) => {
  const { area, efficiency, sunHours, rate, tech, architecture } = data;
  const [isDownloading, setIsDownloading] = useState(false);
  const [show3DModal, setShow3DModal] = useState(false);

  const techOptions = [
    { id: 'premium', name: 'Premium Mono (21%)', eff: 21 },
    { id: 'standard', name: 'Standard Poly (16%)', eff: 16 },
    { id: 'thin-film', name: 'Thin-Film (12%)', eff: 12 },
  ];

  const archOptions = [
    { id: 'grid', name: 'Grid-Tied (Standard)', multiplier: 1.0 },
    { id: 'off-grid', name: 'Off-Grid (Battery)', multiplier: 1.5 },
  ];

  const currentTech = techOptions.find(t => t.id === tech) || techOptions[0];
  const currentArch = archOptions.find(a => a.id === architecture) || archOptions[0];

  const [results, setResults] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      // Calculations
      const systemCapacity = area * (currentTech.eff / 100); // kW
      const annualGeneration = systemCapacity * sunHours * 365 * 0.78; // kWh
      const estimatedCost = systemCapacity * 60000 * currentArch.multiplier; // ₹
      const annualSavings = annualGeneration * rate; // ₹
      const paybackPeriod = annualSavings > 0 ? estimatedCost / annualSavings : 0; // Years
      
      const co2Avoided = annualGeneration * 0.82; // kg CO2
      const treesEquivalent = co2Avoided / 21;

      setResults({
        systemCapacity,
        annualGeneration,
        estimatedCost,
        annualSavings,
        paybackPeriod,
        co2Avoided,
        treesEquivalent
      });
      setIsCalculating(false);
    }, 600);
  };

  React.useEffect(() => {
    if (!results) calculate();
  }, []);

  const panelArea = 1.7; // m2
  const numPanels = Math.floor(area / panelArea);

  const generateReport = async () => {
    if (!results) return;
    setIsDownloading(true);
    try {
      const reportData: ReportData = {
        calculatorName: "Solar PV Generation",
        userIdentifier: user?.name || "ISOVIST-USER",
        efficiencyPercentage: Math.round((currentTech.eff / 25) * 100), // Relative to some theoretical max
        inputs: [
          { parameter: "Roof Area", value: area.toString(), unit: "m²" },
          { parameter: "Peak Sun Hours", value: sunHours.toString(), unit: "h/day" },
          { parameter: "Electricity Rate", value: rate.toString(), unit: "₹/kWh" },
          { parameter: "Panel Technology", value: currentTech.name, unit: "Type" },
          { parameter: "System Architecture", value: currentArch.name, unit: "Type" }
        ],
        results: [
          { metric: "System Capacity", value: results.systemCapacity.toFixed(2), remark: "Peak DC Power" },
          { metric: "Annual Energy Production", value: Math.round(results.annualGeneration).toLocaleString('en-IN'), remark: "Estimated Year 1" },
          { metric: "Installation Cost", value: Math.round(results.estimatedCost).toLocaleString('en-IN'), remark: "Estimated Investment" },
          { metric: "Payback Period", value: results.paybackPeriod.toFixed(1), remark: "Return on Investment" },
          { metric: "CO2 Offset", value: Math.round(results.co2Avoided).toLocaleString('en-IN'), remark: "Environmental Benefit (kg)" },
          { metric: "Tree Equivalent", value: Math.round(results.treesEquivalent).toString(), remark: "Carbon Sequestration" }
        ]
      };

      await downloadISOVISTReport(reportData);

      if (user) {
        await saveCalculationResult(user.uid, {
          moduleId: 'solar-pv',
          calculatorName: reportData.calculatorName,
          efficiency: reportData.efficiencyPercentage,
          inputs: reportData.inputs,
          results: reportData.results
        });
      }
    } catch (error) {
      console.error('ISOVIST Report generation/saving failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const chartData = {
    labels: Array.from({ length: 26 }, (_, i) => `Year ${i}`),
    datasets: [
      {
        label: 'Status Quo (Utility Cost)',
        data: Array.from({ length: 26 }, (_, i) => -(i * (results?.annualSavings || 0))),
        borderColor: '#E5243B',
        backgroundColor: 'rgba(229, 36, 59, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Solar ROI (Cumulative Cash Flow)',
        data: Array.from({ length: 26 }, (_, i) => -(results?.estimatedCost || 0) + (i * (results?.annualSavings || 0))),
        borderColor: '#4C9F38',
        backgroundColor: 'rgba(76, 159, 56, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#3C3633',
          font: { size: 10, weight: 'bold' as any },
        },
      },
    },
    scales: {
      y: {
        ticks: {
          color: '#3C363360',
          font: { size: 8 },
          callback: (value: any) => `₹${value.toLocaleString()}`,
        },
        grid: { color: '#3C363310' },
      },
      x: {
        ticks: { color: '#3C363360', font: { size: 8 } },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="space-y-8" id="solar-pv-dashboard">
      <div className="flex justify-between items-center bg-white p-4 rounded-sm border border-[#3C3633]/5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#A9B388] rounded-sm flex items-center justify-center text-[#3C3633] shadow-sm">
            <Sun className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-black uppercase tracking-widest text-[#3C3633]">Solar PV Calculator</h3>
        </div>
        <button 
          onClick={generateReport}
          disabled={isDownloading}
          className="px-6 py-3 bg-[#3C3633] text-white rounded-sm text-[9px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#4a4340] transition-all disabled:opacity-50 shadow-sm"
        >
          {isDownloading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
          Download Technical Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Inputs */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#F5F2ED]/50 p-6 rounded-sm border border-[#3C3633]/5 space-y-6">
            <div className="flex items-center gap-3 border-b border-[#3C3633]/10 pb-6">
              <Calculator className="w-5 h-5 text-[#A9B388]" />
              <h3 className="text-xs font-black uppercase tracking-widest text-[#3C3633]">System Configurator</h3>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60">Roof Area: <span className="text-[#3C3633] font-black">{area} m²</span></label>
                </div>
                <input 
                  type="range" min="10" max="200" step="1"
                  value={area} onChange={(e) => onChange({ ...data, area: Number(e.target.value) })}
                  className="w-full h-1.5 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60">Peak Sun: <span className="text-[#3C3633] font-black">{sunHours} h/day</span></label>
                </div>
                <input 
                  type="range" min="2.5" max="7.0" step="0.1"
                  value={sunHours} onChange={(e) => onChange({ ...data, sunHours: Number(e.target.value) })}
                  className="w-full h-1.5 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60">Elec. Rate: <span className="text-[#3C3633] font-black">₹{rate}/kWh</span></label>
                </div>
                <input 
                  type="range" min="3.0" max="15.0" step="0.5"
                  value={rate} onChange={(e) => onChange({ ...data, rate: Number(e.target.value) })}
                  className="w-full h-1.5 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60">Panel Technology</label>
                <select 
                  value={tech} onChange={(e) => onChange({ ...data, tech: e.target.value })}
                  className="w-full p-4 bg-white border border-[#3C3633]/10 rounded-sm text-xs font-black uppercase tracking-widest text-[#3C3633] outline-none focus:border-[#A9B388] transition-all"
                >
                  {techOptions.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60">System Architecture</label>
                <select 
                  value={architecture} onChange={(e) => onChange({ ...data, architecture: e.target.value })}
                  className="w-full p-4 bg-white border border-[#3C3633]/10 rounded-sm text-xs font-black uppercase tracking-widest text-[#3C3633] outline-none focus:border-[#A9B388] transition-all"
                >
                  {archOptions.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                </select>
              </div>

              <button 
                onClick={calculate}
                disabled={isCalculating}
                className="w-full py-5 bg-[#3C3633] text-[#F5F2ED] rounded-sm text-xs font-black uppercase tracking-widest hover:bg-[#4a4340] transition-all flex items-center justify-center gap-3 shadow-xl disabled:opacity-50"
              >
                {isCalculating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calculator className="w-5 h-5 text-[#A9B388]" />}
                Analyze Solar Potential
              </button>
            </div>
          </div>

          {/* 3D Visualizer Integrated */}
          <div className="bg-[#3C3633] p-6 rounded-sm shadow-xl space-y-4 overflow-hidden relative group">
            <div className="flex justify-between items-center relative z-10">
              <h3 className="text-[9px] font-black uppercase tracking-widest text-[#A9B388]">Interactive 3D Rooftop</h3>
              <button 
                onClick={() => setShow3DModal(!show3DModal)}
                className="p-1 px-2 bg-[#A9B388] text-[#3C3633] rounded-sm text-[8px] font-black uppercase tracking-widest flex items-center gap-1"
              >
                {show3DModal ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                {show3DModal ? 'Exit Full' : 'Focus'}
              </button>
            </div>
            
            <div className={`transition-all duration-500 rounded-sm overflow-hidden bg-[#2a2624] border border-white/5 ${show3DModal ? 'fixed inset-4 z-[100] m-4' : 'aspect-square'}`}>
              <Canvas shadows gl={{ preserveDrawingBuffer: true }}>
                <PerspectiveCamera makeDefault position={[10, 10, 10]} />
                <OrbitControls enablePan={true} enableZoom={true} minDistance={5} maxDistance={30} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} castShadow />
                <spotLight position={[-10, 15, 10]} angle={0.3} penumbra={1} intensity={2} castShadow />
                <BuildingScene area={area} numPanels={numPanels} />
              </Canvas>
              
              {!show3DModal && (
                <div className="absolute bottom-4 right-4 pointer-events-none">
                  <div className="text-[8px] font-black text-[#A9B388] uppercase tracking-widest bg-[#3C3633]/80 p-2 rounded-sm backdrop-blur-md">
                    Drag to Rotate | Scroll to Zoom
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center text-[8px] font-black text-white/40 uppercase tracking-widest">
              <span>{numPanels} Panels Array Distributed</span>
              <span className="text-[#A9B388] font-black">{area} m² Usable Area</span>
            </div>
          </div>
        </div>

        {/* Right: Dashboard & Chart */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-[#A9B388] p-6 rounded-sm shadow-xl transform hover:-translate-y-1 transition-transform">
              <div className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40 mb-2">System Capacity</div>
              <div className="text-2xl font-black text-[#3C3633]">{results?.systemCapacity.toFixed(1) || 0} <span className="text-xs uppercase opacity-30">kW</span></div>
              <div className="text-[7px] font-bold text-[#3C3633]/30 mt-2 uppercase tracking-widest">Peak DC Power</div>
            </div>
            <div className="bg-[#3C3633] p-6 rounded-sm shadow-xl transform hover:-translate-y-1 transition-transform">
              <div className="text-[8px] font-black uppercase tracking-widest text-[#A9B388] mb-2">Annual Generation</div>
              <div className="text-2xl font-black text-[#F5F2ED]">{Math.round(results?.annualGeneration || 0).toLocaleString('en-IN')} <span className="text-xs uppercase opacity-30">kWh</span></div>
              <div className="text-[7px] font-bold text-[#F5F2ED]/20 mt-2 uppercase tracking-widest">Estimated Year 1 Production</div>
            </div>
            <div className="bg-white p-6 rounded-sm border border-[#3C3633]/10 shadow-sm transform hover:-translate-y-1 transition-transform">
              <div className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40 mb-2">Total Investment</div>
              <div className="text-2xl font-black text-[#3C3633]">₹{Math.round(results?.estimatedCost || 0).toLocaleString('en-IN')}</div>
              <div className="text-[7px] font-bold text-[#3C3633]/20 mt-2 uppercase tracking-widest">Installation & BOS</div>
            </div>
            <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#3C3633]/5 shadow-sm transform hover:-translate-y-1 transition-transform">
              <div className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40 mb-2">Payback Cycle</div>
              <div className="text-2xl font-black text-[#3C3633]">{results?.paybackPeriod.toFixed(1) || 0} <span className="text-xs uppercase opacity-30">Years</span></div>
              <div className="text-[7px] font-bold text-[#3C3633]/20 mt-2 uppercase tracking-widest">Break-Even Velocity</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white p-6 rounded-sm border border-[#3C3633]/5 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#4C9F38]" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#3C3633]">25-Year Financial Projection</h3>
                </div>
                <div className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40">Cumulative Cash Flow (₹)</div>
              </div>
              <div className="h-[300px]">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            <div className="bg-[#3C3633] p-6 rounded-sm shadow-xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                  <Zap className="w-5 h-5 text-[#A9B388]" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#A9B388]">Generation Analysis</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Monthly Avg</span>
                    <span className="text-sm font-black text-[#F5F2ED]">{Math.round((results?.annualGeneration || 0) / 12).toLocaleString('en-IN')} kWh</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Daily Avg</span>
                    <span className="text-sm font-black text-[#F5F2ED]">{Math.round((results?.annualGeneration || 0) / 365).toLocaleString('en-IN')} kWh</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">CO2 Avoided</span>
                    <span className="text-sm font-black text-[#A9B388]">{Math.round(results?.co2Avoided || 0).toLocaleString('en-IN')} kg</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Tree Ecology</span>
                    <span className="text-sm font-black text-[#A9B388]">{Math.round(results?.treesEquivalent || 0).toLocaleString('en-IN')} 🌲</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="w-3 h-3 text-[#A9B388]" />
                  <span className="text-[8px] font-black text-[#A9B388] uppercase tracking-widest">Energy Literacy</span>
                </div>
                <p className="text-[8px] font-medium text-white/30 uppercase leading-relaxed tracking-widest">
                  A typical household consumes ~30kWh/day. Your system covers {(((results?.annualGeneration || 0) / 365 / 30) * 100).toFixed(0)}% of typical consumption.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-sm border border-[#3C3633]/5 shadow-sm flex flex-col md:flex-row items-center gap-8">
             <div className="flex-1 space-y-2">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]">System Lifetime Savings</h4>
                <div className="text-3xl font-black text-[#4C9F38]">₹{Math.round((results?.annualSavings || 0) * 25).toLocaleString('en-IN')}</div>
                <p className="text-[8px] font-bold text-[#3C3633]/40 uppercase tracking-widest italic">
                  *Based on 25-year lifecycle with 0.5% annual degradation.
                </p>
             </div>
             <div className="h-px w-full md:h-12 md:w-px bg-[#3C3633]/10" />
             <div className="flex-1 space-y-4">
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60">
                  <span>Payback Progress</span>
                  <span>{Math.min(100, (results?.paybackPeriod > 0 ? (5 / results?.paybackPeriod) * 100 : 0)).toFixed(0)}% (Year 5)</span>
                </div>
                <div className="h-2 bg-[#3C3633]/5 rounded-sm overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (results?.paybackPeriod > 0 ? (5 / results?.paybackPeriod) * 100 : 0))}%` }}
                    className="h-full bg-[#A9B388]" 
                  />
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolarPVTool;
