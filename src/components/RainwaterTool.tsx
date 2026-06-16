import React, { useState, useEffect, useMemo } from 'react';
import { 
  Droplets, 
  CloudRain, 
  Trash2, 
  ArrowRight,
  Info,
  Activity,
  BarChart3,
  Calculator,
  Download,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { downloadISOVISTReport, ReportData } from '../lib/reportGenerator';
import { saveCalculationResult } from '../services/calculationService';

ChartJS.register(ArcElement, Tooltip, Legend);

const RainwaterTool = ({ user }: { user: any }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [inputs, setInputs] = useState({
    area: 200,
    rainfall: 800,
    surfaceCoeff: 0.9,
    firstFlush: 24,
    efficiency: 90,
    designStorm: 50,
    voidRatio: 40
  });

  const [results, setResults] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const area = inputs.area;
      const rainfall = inputs.rainfall;
      const coeff = inputs.surfaceCoeff;
      const firstFlush = inputs.firstFlush;
      const filterEff = inputs.efficiency / 100;
      const designStorm = inputs.designStorm;
      const voidRatio = inputs.voidRatio / 100;

      // Theoretical Max Rainfall Volume (in Liters)
      const theoreticalVolume = area * rainfall;

      // Harvestable Volume Calculation
      const catchableRain = Math.max(0, rainfall - firstFlush);
      const actualHarvestedLiters = area * catchableRain * coeff * filterEff;

      // Recharge Pit Sizing Calculation (Peak Storm)
      const stormRunoffVolumeM3 = (area * designStorm) / 1000;
      const physicalPitVolumeM3 = stormRunoffVolumeM3 / voidRatio;

      // Breakdown for Chart
      const firstFlushLoss = area * Math.min(rainfall, firstFlush);
      const surfaceLoss = (theoreticalVolume - firstFlushLoss) * (1 - coeff);
      const filterInefficiency = (theoreticalVolume - firstFlushLoss - surfaceLoss) * (1 - filterEff);

      setResults({
        theoreticalVolume,
        actualHarvestedLiters,
        physicalPitVolumeM3,
        losses: {
          harvested: actualHarvestedLiters,
          surface: surfaceLoss,
          flush: firstFlushLoss,
          filter: filterInefficiency
        }
      });
      setIsCalculating(false);
    }, 600);
  };

  useEffect(() => {
    if (!results) calculate();
  }, []);

  const generateReport = async () => {
    if (!results) return;
    setIsDownloading(true);
    try {
      const reportData: ReportData = {
        calculatorName: "Rainwater & Recharge",
        userIdentifier: user?.name || "ISOVIST-USER",
        efficiencyPercentage: results.theoreticalVolume > 0 
          ? Math.round((results.actualHarvestedLiters / results.theoreticalVolume) * 100) 
          : 0,
        inputs: [
          { parameter: "Catchment Area", value: inputs.area.toString(), unit: "m²" },
          { parameter: "Annual Rainfall", value: inputs.rainfall.toString(), unit: "mm" },
          { parameter: "Surface Coefficient", value: inputs.surfaceCoeff.toString(), unit: "Value" },
          { parameter: "First Flush Loss", value: inputs.firstFlush.toString(), unit: "mm" },
          { parameter: "Filter Efficiency", value: inputs.efficiency.toString(), unit: "%" }
        ],
        results: [
          { metric: "Theoretical Max Yield", value: Math.round(results.theoreticalVolume).toLocaleString(), remark: "Ideal Condition" },
          { metric: "Actual Harvested Potential", value: Math.round(results.actualHarvestedLiters).toLocaleString(), remark: "Accounting for Losses" },
          { metric: "Required Pit Volume", value: results.physicalPitVolumeM3.toFixed(2), remark: "For Design Storm" },
          { metric: "Surface Loss", value: Math.round(results.losses.surface).toLocaleString(), remark: "Runoff Loss" },
          { metric: "Filter/Flush Loss", value: Math.round(results.losses.flush + results.losses.filter).toLocaleString(), remark: "System Loss" }
        ]
      };

      await downloadISOVISTReport(reportData);

      if (user) {
        await saveCalculationResult(user.uid, {
          moduleId: 'rainwater',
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
    labels: [
      'Actual Harvested', 
      'Surface/Evaporation Loss', 
      'First Flush Loss', 
      'Filter Inefficiency'
    ],
    datasets: [{
      data: [
        results?.losses?.harvested || 0, 
        results?.losses?.surface || 0, 
        results?.losses?.flush || 0, 
        results?.losses?.filter || 0
      ],
      backgroundColor: [
        '#A9B388', // Sage (Primary)
        '#3C3633', // Stone (Secondary)
        '#3C363340', // Stone Translucent (Loss 1)
        '#3C363310'  // Stone Very Translucent (Loss 2)
      ],
      borderWidth: 0,
      hoverOffset: 12
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#3C3633',
          padding: 20,
          font: {
            size: 10,
            family: 'Inter',
            weight: 'bold' as const
          },
          usePointStyle: true,
          boxWidth: 8
        }
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value.toLocaleString()} L (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-4 rounded-sm border border-[#3C3633]/5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#A9B388] rounded-sm flex items-center justify-center text-white">
            <Droplets className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-black uppercase tracking-widest text-[#3C3633]">Rainwater Harvesting Dashboard</h3>
        </div>
        <button 
          onClick={generateReport}
          disabled={isDownloading}
          className="px-4 py-2 bg-[#3C3633] text-white rounded-sm text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-[#4a4340] transition-all disabled:opacity-50"
        >
          {isDownloading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
          Download Technical Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel: Inputs */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#F5F2ED] p-6 rounded-sm border border-[#3C3633]/5 space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] border-b border-[#3C3633]/5 pb-4">Catchment Config</h4>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Catchment Area (m²)</label>
                <input 
                  type="number" 
                  value={inputs.area}
                  onChange={(e) => setInputs({...inputs, area: parseFloat(e.target.value) || 0})}
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm p-3 text-xs font-bold focus:outline-none focus:border-[#A9B388] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Total Annual Rainfall (mm)</label>
                <input 
                  type="number" 
                  value={inputs.rainfall}
                  onChange={(e) => setInputs({...inputs, rainfall: parseFloat(e.target.value) || 0})}
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm p-3 text-xs font-bold focus:outline-none focus:border-[#A9B388] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Surface Runoff Coeff</label>
                <select 
                  value={inputs.surfaceCoeff}
                  onChange={(e) => setInputs({...inputs, surfaceCoeff: parseFloat(e.target.value) || 0})}
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm p-3 text-xs font-bold focus:outline-none focus:border-[#A9B388] transition-all"
                >
                  <option value={0.9}>Concrete Roof (0.9)</option>
                  <option value={0.85}>Tiled Roof (0.85)</option>
                  <option value={0.75}>Pavement (0.75)</option>
                  <option value={0.2}>Soil (0.2)</option>
                  <option value={0.5}>Green Roof (0.5)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">First Flush Loss (mm/yr)</label>
                <input 
                  type="number" 
                  value={inputs.firstFlush}
                  onChange={(e) => setInputs({...inputs, firstFlush: parseFloat(e.target.value) || 0})}
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm p-3 text-xs font-bold focus:outline-none focus:border-[#A9B388] transition-all"
                />
              </div>
            </div>

            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] border-b border-[#3C3633]/5 pt-4 pb-4">Recharge Design</h4>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Design Storm (mm)</label>
                <input 
                  type="number" 
                  value={inputs.designStorm}
                  onChange={(e) => setInputs({...inputs, designStorm: parseFloat(e.target.value) || 0})}
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm p-3 text-xs font-bold focus:outline-none focus:border-[#A9B388] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Gravel Void Ratio (%)</label>
                <input 
                  type="number" 
                  value={inputs.voidRatio}
                  onChange={(e) => setInputs({...inputs, voidRatio: parseFloat(e.target.value) || 0})}
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm p-3 text-xs font-bold focus:outline-none focus:border-[#A9B388] transition-all"
                />
              </div>

              <button 
                onClick={calculate}
                disabled={isCalculating}
                className="w-full py-4 bg-[#A9B388] text-white rounded-sm text-xs font-black uppercase tracking-widest hover:bg-[#98a27a] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 mt-4"
              >
                {isCalculating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
                Calculate Yield
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel: Analysis */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-sm border border-[#3C3633]/5 shadow-sm text-center">
              <span className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40 block mb-2">Theoretical Max</span>
              <div className="text-2xl font-black text-[#3C3633] tracking-tight">
                {Math.round(results?.theoreticalVolume || 0).toLocaleString()} <span className="text-[10px]">L</span>
              </div>
            </div>
            <div className="bg-[#A9B388] p-6 rounded-sm shadow-lg text-center">
              <span className="text-[8px] font-black uppercase tracking-widest text-white/60 block mb-2">Actual Harvested</span>
              <div className="text-2xl font-black text-white tracking-tight">
                {Math.round(results?.actualHarvestedLiters || 0).toLocaleString()} <span className="text-[10px]">L</span>
              </div>
            </div>
            <div className="bg-[#3C3633] p-6 rounded-sm shadow-lg text-center">
              <span className="text-[8px] font-black uppercase tracking-widest text-[#A9B388] block mb-2">Required Pit Vol</span>
              <div className="text-2xl font-black text-white tracking-tight">
                {(results?.physicalPitVolumeM3 || 0).toFixed(2)} <span className="text-[10px]">m³</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-sm border border-[#3C3633]/5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4 text-[#A9B388]" />
                <h3 className="text-xs font-black uppercase tracking-widest text-[#3C3633]">Catchment Efficiency Breakdown</h3>
              </div>
              <div className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40">Liters Distributed</div>
            </div>

            <div className="h-[350px] relative">
              <Doughnut data={chartData} options={chartOptions} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-12">
                <span className="text-[10px] font-black text-[#3C3633]/40 uppercase tracking-widest">Efficiency</span>
                <span className="text-3xl font-black text-[#3C3633]">
                  {results?.theoreticalVolume > 0 
                    ? Math.round((results?.actualHarvestedLiters / results?.theoreticalVolume) * 100) 
                    : 0}%
                </span>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-[#3C3633]/5 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-[#F5F2ED] rounded-sm">
                <div className="p-2 bg-[#3C3633]/5 rounded-sm">
                  <Activity className="w-4 h-4 text-[#3C3633]/40" />
                </div>
                <div>
                  <h5 className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]">First Flush</h5>
                  <p className="text-[10px] font-bold text-[#3C3633]/60 uppercase">{(results?.losses?.flush || 0).toLocaleString()} L Egress</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-[#F5F2ED] rounded-sm">
                <div className="p-2 bg-[#3C3633]/5 rounded-sm">
                  <Calculator className="w-4 h-4 text-[#3C3633]/40" />
                </div>
                <div>
                  <h5 className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]">Filter Delta</h5>
                  <p className="text-[10px] font-bold text-[#3C3633]/60 uppercase">{Math.round(results?.losses?.filter || 0).toLocaleString()} L Egress</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 bg-[#3C3633] rounded-sm text-white/90 border border-white/5 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Calculator className="w-24 h-24" />
          </div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="p-2 bg-white/10 rounded-sm">
              <Info className="w-5 h-5 text-[#A9B388]" />
            </div>
            <div>
              <h5 className="text-[11px] font-black uppercase tracking-widest text-[#A9B388] mb-3">Engineering Insights</h5>
              <div className="space-y-3">
                <p className="text-[10px] leading-relaxed font-medium uppercase tracking-widest opacity-70 border-l-2 border-[#A9B388] pl-3">
                  Pit sizing assuming {inputs.designStorm}mm peak capture: Structure volume is inflated by the void ratio factor (Reciprocal of Porosity).
                </p>
                <div className="flex gap-4 pt-2">
                  <div className="px-3 py-1 bg-white/5 rounded-sm border border-white/10">
                    <span className="text-[8px] font-black text-[#A9B388] block uppercase">Specific Yield</span>
                    <span className="text-xs font-black">{(inputs.voidRatio * 0.8).toFixed(1)}%</span>
                  </div>
                  <div className="px-3 py-1 bg-white/5 rounded-sm border border-white/10">
                    <span className="text-[8px] font-black text-[#A9B388] block uppercase">Storm Vol</span>
                    <span className="text-xs font-black">{((inputs.area * inputs.designStorm)/1000).toFixed(2)}m³</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-sm border border-[#3C3633]/10 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="w-24 h-24 text-[#A9B388]" />
          </div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="p-2 bg-[#A9B388]/10 rounded-sm">
              <AlertCircle className="w-5 h-5 text-[#3C3633]" />
            </div>
            <div>
              <h5 className="text-xs font-black uppercase tracking-widest text-[#3C3633] mb-4">Design Strategy & Structure</h5>
              
              {/* Recharge Pit SVG Diagram */}
              <div className="mb-6 bg-[#F5F2ED] rounded-sm p-4 border border-[#3C3633]/5">
                <svg viewBox="0 0 400 300" className="w-full h-auto drop-shadow-sm">
                  {/* Ground Surface */}
                  <rect x="50" y="50" width="300" height="8" fill="#A9B388" />
                  <text x="60" y="42" className="text-[10px] font-black fill-[#3C3633]/60 uppercase tracking-widest">Ground Level</text>

                  {/* Pit Main Structure */}
                  <rect x="100" y="58" width="200" height="200" fill="#E6E7E8" stroke="#3C3633" strokeWidth="1" strokeDasharray="4" />
                  
                  {/* Layers */}
                  {/* Coarse Sand Layer */}
                  <rect x="100" y="58" width="200" height="40" fill="#F4EBC3" />
                  <text x="110" y="82" className="text-[9px] font-black fill-[#3C3633]">01 COARSE SAND (200MM)</text>

                  {/* Gravel Layer */}
                  <rect x="100" y="98" width="200" height="60" fill="#D1D3D4" />
                  <text x="110" y="132" className="text-[9px] font-black fill-[#3C3633]">02 RECHARGE GRAVEL (300MM)</text>

                  {/* Boulders Layer */}
                  <rect x="100" y="158" width="200" height="100" fill="#A7A9AC" />
                  <text x="110" y="212" className="text-[9px] font-black fill-[#3C3633]">03 GRADED BOULDERS (500MM+)</text>

                  {/* Dimension Markers */}
                  <line x1="315" y1="58" x2="315" y2="258" stroke="#3C3633" strokeWidth="0.5" />
                  <line x1="310" y1="58" x2="320" y2="58" stroke="#3C3633" strokeWidth="0.5" />
                  <line x1="310" y1="258" x2="320" y2="258" stroke="#3C3633" strokeWidth="0.5" />
                  <text x="325" y="158" className="text-[8px] font-black fill-[#3C3633]/40 uppercase tracking-widest" transform="rotate(90 325,158)">Depth: 1.5 - 3.0m</text>

                  <line x1="100" y1="270" x2="300" y2="270" stroke="#3C3633" strokeWidth="0.5" />
                  <text x="160" y="285" className="text-[8px] font-black fill-[#3C3633]/40 uppercase tracking-widest">Width: 1.0 - 1.5m</text>
                  
                  {/* Inflow */}
                  <rect x="30" y="65" width="70" height="12" fill="#3C3633" opacity="0.2" />
                  <path d="M100 71 L115 71" stroke="#3C3633" strokeWidth="2" strokeDasharray="2" opacity="0.4" />
                  <text x="30" y="60" className="text-[7px] font-black fill-[#3C3633]/60 uppercase">System Inflow</text>
                </svg>
              </div>

              <ul className="space-y-2">
                {[
                  `Install a ${Math.ceil(inputs.area/100)}m³ desilting chamber before the main pit.`,
                  `Dual-media filter: 200mm coarse sand + 300mm aggregate (20-40mm).`,
                  `Structure placement: Maintain ${inputs.area > 500 ? '5m' : '3m'} setback from building foundations.`
                ].map((suggestion, i) => (
                  <li key={i} className="text-[10px] font-bold text-[#3C3633]/60 flex items-center gap-2">
                    <ArrowRight className="w-3 h-3 text-[#A9B388]" />
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RainwaterTool;
