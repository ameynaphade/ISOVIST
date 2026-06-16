import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Droplets, 
  Waves, 
  Info, 
  TrendingDown,
  Activity,
  Zap,
  ChevronRight,
  RefreshCw,
  BarChart3,
  PieChart as PieChartIcon,
  Calculator,
  Download,
  Edit2,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { downloadISOVISTReport, ReportData } from '../lib/reportGenerator';
import { saveCalculationResult } from '../services/calculationService';
import FuturisticWastewaterDashboard from './FuturisticWastewaterDashboard';

interface ActivityRow {
  id: string;
  name: string;
  repetitions: number;
  volume: number;
}

interface Zone {
  id: string;
  name: string;
  people: number;
  activities: ActivityRow[];
}

const DEFAULT_ACTIVITIES: Omit<ActivityRow, 'id'>[] = [
  { name: 'Urinal Flush', repetitions: 2, volume: 4 },
  { name: 'Toilet Flush', repetitions: 3, volume: 6 },
  { name: 'Wash Basin', repetitions: 5, volume: 2 },
  { name: 'Showerhead', repetitions: 1, volume: 15 },
  { name: 'Pantry/Kitchen', repetitions: 2, volume: 5 },
];

const getSTPRecommendation = (loadCum: number) => {
  if (loadCum <= 2) return 'Packaged 2 KLD';
  if (loadCum <= 5) return 'Packaged 5 KLD';
  if (loadCum <= 10) return 'Packaged 10 KLD';
  if (loadCum <= 25) return 'Packaged 25 KLD';
  if (loadCum <= 50) return 'Packaged 50 KLD';
  if (loadCum <= 100) return 'Industrial 100 KLD';
  return 'Custom Engineering Required';
};

const benchmarkLPCD = 135;

const WastewaterTool = ({ onBack, onUpdateResults, user }: { onBack: () => void, onUpdateResults?: (results: any) => void, user?: any }) => {
  const [activeTab, setActiveTab] = useState<'base' | 'design'>('base');
  const [baseTabName, setBaseTabName] = useState('Standard Fixture Inputs');
  const [designTabName, setDesignTabName] = useState('Efficient Design Case');
  const [isEditingBaseName, setIsEditingBaseName] = useState(false);
  const [isEditingDesignName, setIsEditingDesignName] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  
  const reportRef = useRef<HTMLDivElement>(null);

  const [baseZones, setBaseZones] = useState<Zone[]>([
    { 
      id: 'z1', 
      name: 'Office Area', 
      people: 100, 
      activities: DEFAULT_ACTIVITIES.map((a, i) => ({ ...a, id: `a${i}` })) 
    }
  ]);

  const [designZones, setDesignZones] = useState<Zone[]>([
    { 
      id: 'z1', 
      name: 'Office Area', 
      people: 100, 
      activities: DEFAULT_ACTIVITIES.map((a, i) => ({ 
        ...a, 
        volume: a.volume * 0.6, // Efficient fixtures
        id: `a${i}` 
      })) 
    }
  ]);

  const [results, setResults] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Calculations for Consumption
  const calculateZoneTotal = (zone: Zone) => {
    const perPerson = zone.activities.reduce((acc, act) => acc + (act.repetitions * act.volume), 0);
    return perPerson * zone.people;
  };

  const calculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const baseGrandTotal = baseZones.reduce((acc, z) => acc + calculateZoneTotal(z), 0);
      const designGrandTotal = designZones.reduce((acc, z) => acc + calculateZoneTotal(z), 0);
      const savingsPercent = baseGrandTotal > 0 ? ((baseGrandTotal - designGrandTotal) / baseGrandTotal) * 100 : 0;

      const sources: Record<string, { requirement: number, category: 'Black' | 'Grey' }> = {
        'Flushing': { requirement: 0, category: 'Black' },
        'Urinal': { requirement: 0, category: 'Grey' },
        'Ablution Tap': { requirement: 0, category: 'Grey' },
        'Pantry': { requirement: 0, category: 'Black' },
        'Basin': { requirement: 0, category: 'Grey' },
        'Cleaning': { requirement: 0, category: 'Grey' },
      };

      designZones.forEach(zone => {
        zone.activities.forEach(act => {
          const total = act.repetitions * act.volume * zone.people;
          if (act.name.toLowerCase().includes('flush') || act.name.toLowerCase().includes('toilet')) {
            sources['Flushing'].requirement += total;
          } else if (act.name.toLowerCase().includes('urinal')) {
            sources['Urinal'].requirement += total;
          } else if (act.name.toLowerCase().includes('pantry') || act.name.toLowerCase().includes('kitchen')) {
            sources['Pantry'].requirement += total;
          } else if (act.name.toLowerCase().includes('basin')) {
            sources['Basin'].requirement += total;
          } else {
            sources['Cleaning'].requirement += total;
          }
        });
      });

      const wastewaterSources = Object.entries(sources).map(([name, data]) => ({
        name,
        value: Math.round(data.requirement * 1.03),
        category: data.category
      })).filter(s => s.value > 0);

      const blackWaterTotal = wastewaterSources.filter(s => s.category === 'Black').reduce((acc, s) => acc + s.value, 0);
      const greyWaterTotal = wastewaterSources.filter(s => s.category === 'Grey').reduce((acc, s) => acc + s.value, 0);
      
      const stpLoadLiters = (blackWaterTotal * 1.0) + (greyWaterTotal * 0.75);
      const stpLoadCum = stpLoadLiters / 1000;
      const totalPeople = designZones.reduce((acc, z) => acc + z.people, 0);
      const actualLPCD = designGrandTotal / (totalPeople || 1);

      setResults({
        baseGrandTotal,
        designGrandTotal,
        savingsPercent,
        wastewaterSources,
        blackWaterTotal,
        greyWaterTotal,
        stpLoadCum,
        actualLPCD,
        stpCapacity: getSTPRecommendation(stpLoadCum)
      });
      setIsCalculating(false);
    }, 600);
  };

  useEffect(() => {
    if (!results) calculate();
  }, []);

  const stpCapacity = results?.stpCapacity || '25 KLD';

  useEffect(() => {
    if (onUpdateResults && results) {
      onUpdateResults({
        baseTotal: results.baseGrandTotal,
        designTotal: results.designGrandTotal,
        savings: results.savingsPercent,
        stpCapacity: results.stpCapacity
      });
    }
  }, [results, onUpdateResults]);

  const updateActivity = (caseType: 'base' | 'design', zoneId: string, activityId: string, field: 'repetitions' | 'volume', value: number) => {
    const setter = caseType === 'base' ? setBaseZones : setDesignZones;
    setter(prev => prev.map(z => {
      if (z.id === zoneId) {
        return {
          ...z,
          activities: z.activities.map(a => a.id === activityId ? { ...a, [field]: value } : a)
        };
      }
      return z;
    }));
  };

  const updatePeople = (caseType: 'base' | 'design', zoneId: string, value: number) => {
    const setter = caseType === 'base' ? setBaseZones : setDesignZones;
    setter(prev => prev.map(z => z.id === zoneId ? { ...z, people: value } : z));
  };

  const addZone = (caseType: 'base' | 'design') => {
    const setter = caseType === 'base' ? setBaseZones : setDesignZones;
    const newId = `z${Date.now()}`;
    setter(prev => [...prev, { 
      id: newId, 
      name: 'New Zone', 
      people: 50, 
      activities: DEFAULT_ACTIVITIES.map((a, i) => ({ ...a, id: `a${i}${newId}` })) 
    }]);
  };

  const removeZone = (caseType: 'base' | 'design', zoneId: string) => {
    const setter = caseType === 'base' ? setBaseZones : setDesignZones;
    setter(prev => prev.filter(z => z.id !== zoneId));
  };

  const handleDownloadReport = async () => {
    if (!results) return;
    setIsDownloading(true);
    try {
      const reportData: ReportData = {
        calculatorName: "Wastewater & STP Analysis",
        userIdentifier: user?.name || "ISOVIST-USER",
        efficiencyPercentage: Math.round(results.savingsPercent),
        inputs: [
          { parameter: "Base Case Load", value: results.baseGrandTotal.toLocaleString(), unit: "L/day" },
          { parameter: "Occupancy Count", value: designZones.reduce((acc, z) => acc + z.people, 0).toString(), unit: "People" },
          { parameter: "Active Zones", value: designZones.length.toString(), unit: "Count" },
          { parameter: "Benchmark LPCD", value: benchmarkLPCD.toString(), unit: "L/person" }
        ],
        results: [
          { metric: "Design Case Load", value: results.designGrandTotal.toLocaleString(), remark: "Optimized Consumption" },
          { metric: "Water Savings", value: results.savingsPercent.toFixed(1) + "%", remark: "Vs. Base Case" },
          { metric: "Actual LPCD", value: Math.round(results.actualLPCD).toString(), remark: "Low-Flow Performance" },
          { metric: "Black Water Generation", value: results.blackWaterTotal.toLocaleString(), remark: "To Primary Treatment" },
          { metric: "Grey Water Generation", value: results.greyWaterTotal.toLocaleString(), remark: "To Recycling Plant" },
          { metric: "Required STP Capacity", value: results.stpCapacity, remark: "Based on Combined Load" }
        ]
      };

      await downloadISOVISTReport(reportData);

      if (user) {
        await saveCalculationResult(user.uid, {
          moduleId: 'wastewater-stp',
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

  const comparisonData = [
    { name: 'Base Case', consumption: results?.baseGrandTotal || 0 },
    { name: 'Design Case', consumption: results?.designGrandTotal || 0 },
  ];

  const pieData = [
    { name: 'Black Water', value: results?.blackWaterTotal || 0, color: '#3C3633' },
    { name: 'Grey Water', value: results?.greyWaterTotal || 0, color: '#A9B388' },
  ];

  if (showDashboard) {
    return (
      <FuturisticWastewaterDashboard 
        onBack={() => setShowDashboard(false)}
        totalFlow={results?.designGrandTotal || 0}
        peakFlowFactor={2.25} // Standard peak factor
        actualLPCD={Math.round(results?.actualLPCD || 0)}
        benchmarkLPCD={benchmarkLPCD}
        isDownloading={isDownloading}
        onDownload={handleDownloadReport}
        reportRef={reportRef}
      />
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={showDashboard ? 'dashboard' : 'tool'}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-10"
      >
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-[#3C3633]/40 hover:text-[#3C3633] transition-all mb-4 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-[10px] font-black uppercase tracking-widest">Back to Dashboard</span>
        </button>

        <div id="wastewater-report" ref={reportRef} className="space-y-10 p-8 bg-white rounded-sm border border-[#3C3633]/5 shadow-sm">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <h1 className="text-4xl font-display font-black text-[#3C3633] uppercase tracking-tight">Wastewater & STP Analysis</h1>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowDashboard(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#F5F2ED] text-[#3C3633] text-[10px] font-display font-black uppercase tracking-widest rounded-sm border border-[#3C3633]/10 hover:bg-[#FAF9F6] transition-all"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Interactive View
                  </button>
                  <button 
                    onClick={handleDownloadReport}
                    disabled={isDownloading}
                    className="flex items-center gap-2 px-4 py-2 bg-[#3C3633] text-white text-[10px] font-display font-black uppercase tracking-widest rounded-sm hover:bg-[#524B47] transition-all shadow-lg"
                  >
                    {isDownloading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    Download Technical Report
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#3C3633]/60 font-medium">Real-time building water fixture comparison and Sewage Treatment Plant sizing.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-[#A9B388]/10 px-8 py-5 rounded-sm border border-[#A9B388]/20 flex items-center gap-6 shadow-sm">
                <div className="w-12 h-12 bg-[#A9B388] rounded-full flex items-center justify-center text-[#F5F2ED] shadow-lg shadow-[#A9B388]/20">
                  <TrendingDown className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#3C3633]/40">Water Savings</span>
                  <div className="text-4xl font-black text-[#A9B388] leading-none">{results?.savingsPercent?.toFixed(1) || 0}%</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Input Section */}
            <div className="lg:col-span-7 space-y-8">
              <div className="bg-white border border-[#3C3633]/5 rounded-sm overflow-hidden shadow-md">
                <div className="flex border-b border-[#3C3633]/5">
                  <div className={`flex-1 relative group ${activeTab === 'base' ? 'bg-[#3C3633]' : 'bg-transparent'}`}>
                    {isEditingBaseName ? (
                      <input 
                        autoFocus
                        value={baseTabName}
                        onChange={(e) => setBaseTabName(e.target.value)}
                        onBlur={() => setIsEditingBaseName(false)}
                        onKeyDown={(e) => e.key === 'Enter' && setIsEditingBaseName(false)}
                        className="w-full py-5 px-4 text-[11px] font-black uppercase tracking-widest text-center bg-white text-[#3C3633] outline-none"
                      />
                    ) : (
                      <button 
                        onClick={() => setActiveTab('base')}
                        className={`w-full py-5 text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'base' ? 'text-[#F5F2ED]' : 'text-[#3C3633]/40 hover:bg-[#F5F2ED]'}`}
                      >
                        {baseTabName}
                        <Edit2 
                          className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" 
                          onClick={(e) => { e.stopPropagation(); setIsEditingBaseName(true); }}
                        />
                      </button>
                    )}
                  </div>
                  <div className={`flex-1 relative group ${activeTab === 'design' ? 'bg-[#A9B388]' : 'bg-transparent'}`}>
                    {isEditingDesignName ? (
                      <input 
                        autoFocus
                        value={designTabName}
                        onChange={(e) => setDesignTabName(e.target.value)}
                        onBlur={() => setIsEditingDesignName(false)}
                        onKeyDown={(e) => e.key === 'Enter' && setIsEditingDesignName(false)}
                        className="w-full py-5 px-4 text-[11px] font-black uppercase tracking-widest text-center bg-white text-[#3C3633] outline-none"
                      />
                    ) : (
                      <button 
                        onClick={() => setActiveTab('design')}
                        className={`w-full py-5 text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'design' ? 'text-[#3C3633]' : 'text-[#3C3633]/40 hover:bg-[#F5F2ED]'}`}
                      >
                        {designTabName}
                        <Edit2 
                          className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" 
                          onClick={(e) => { e.stopPropagation(); setIsEditingDesignName(true); }}
                        />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-8">
                  <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#3C3633]/5 mb-10 flex justify-between items-center shadow-inner">
                    <div className="flex items-center gap-10">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Current Total</span>
                        <div className="text-2xl font-black text-[#3C3633]">
                          {((activeTab === 'base' ? results?.baseGrandTotal : results?.designGrandTotal) || 0).toLocaleString()} <span className="text-sm font-bold opacity-40">L/day</span>
                        </div>
                      </div>
                      <div className="w-px h-10 bg-[#3C3633]/10" />
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Active Zones</span>
                        <div className="text-2xl font-black text-[#3C3633]">
                          {(activeTab === 'base' ? baseZones : designZones).length}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">System Status</span>
                      <div className="flex items-center gap-2 text-[11px] font-black text-[#A9B388]">
                        <div className="w-2 h-2 rounded-full bg-[#A9B388] animate-pulse" />
                        LIVE ANALYSIS
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${activeTab === 'base' ? 'bg-[#3C3633]' : 'bg-[#A9B388]'}`} />
                      <h2 className="text-sm font-black uppercase tracking-widest text-[#3C3633]">
                        {activeTab === 'base' ? baseTabName : designTabName}
                      </h2>
                    </div>
                    <button 
                      onClick={() => addZone(activeTab)}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#A9B388] hover:opacity-70 transition-all bg-[#A9B388]/5 px-4 py-2 rounded-sm"
                    >
                      <Plus className="w-4 h-4" /> Add New Zone
                    </button>
                  </div>

                  <div className="space-y-8">
                    {(activeTab === 'base' ? baseZones : designZones).map(zone => (
                      <motion.div 
                        layout
                        key={zone.id} 
                        className="border border-[#3C3633]/5 rounded-sm p-8 bg-[#FAF9F6]/50 shadow-sm"
                      >
                        <div className="flex justify-between items-center mb-6">
                          <div className="flex items-center gap-4">
                            <input 
                              value={zone.name}
                              onChange={(e) => {
                                const setter = activeTab === 'base' ? setBaseZones : setDesignZones;
                                setter(prev => prev.map(z => z.id === zone.id ? { ...z, name: e.target.value } : z));
                              }}
                              className="text-sm font-black uppercase tracking-widest text-[#3C3633] bg-transparent border-none outline-none focus:ring-0 w-56"
                            />
                            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-sm border border-[#3C3633]/5 shadow-sm">
                              <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40">Occupants</span>
                              <input 
                                type="number" 
                                value={zone.people}
                                onChange={(e) => updatePeople(activeTab, zone.id, Number(e.target.value))}
                                className="w-16 bg-transparent border-none text-sm font-black text-center p-0 text-[#3C3633]"
                              />
                            </div>
                          </div>
                          <button onClick={() => removeZone(activeTab, zone.id)} className="text-red-500/30 hover:text-red-500 transition-all p-2 hover:bg-red-50 rounded-sm">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead>
                              <tr className="border-b-2 border-[#3C3633]/5">
                                <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Activity</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 text-center">Repetitions</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 text-center">Volume (L)</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 text-right">Total Daily</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#3C3633]/5">
                              {zone.activities.map(act => (
                                <tr key={act.id} className="group">
                                  <td className="py-4 text-xs font-bold text-[#3C3633]">{act.name}</td>
                                  <td className="py-4 text-center">
                                    <input 
                                      type="number" 
                                      value={act.repetitions}
                                      onChange={(e) => updateActivity(activeTab, zone.id, act.id, 'repetitions', Number(e.target.value))}
                                      className="w-14 bg-white border border-[#3C3633]/10 text-xs font-black text-center rounded-sm py-1.5 focus:border-[#A9B388] outline-none"
                                    />
                                  </td>
                                  <td className="py-2 text-center">
                                    <input 
                                      type="number" 
                                      value={act.volume}
                                      onChange={(e) => updateActivity(activeTab, zone.id, act.id, 'volume', Number(e.target.value))}
                                      className="w-14 bg-white border border-[#3C3633]/10 text-xs font-black text-center rounded-sm py-1.5 focus:border-[#A9B388] outline-none"
                                    />
                                  </td>
                                  <td className="py-4 text-right text-xs font-black text-[#3C3633]">{(act.repetitions * act.volume).toLocaleString()} <span className="text-[9px] opacity-40">L</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    ))}

                    <button 
                      onClick={calculate}
                      disabled={isCalculating}
                      className="w-full py-4 bg-[#3C3633] text-white rounded-sm text-xs font-black uppercase tracking-widest hover:bg-[#524B47] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 mt-4"
                    >
                      {isCalculating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
                      Calculate Treatment Sizing
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Visualization & Results Section */}
            <div className="lg:col-span-5 space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Comparison Summary Card */}
                <div className="bg-white border border-[#3C3633]/5 p-8 rounded-sm shadow-md space-y-8">
                  <h3 className="text-sm font-black uppercase tracking-widest text-[#3C3633] flex items-center gap-3">
                    <BarChart3 className="w-4 h-4 text-[#A9B388]" /> Consumption Comparison
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 bg-[#3C3633] rounded-sm text-[#F5F2ED]">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#F5F2ED]/40">Base Case</span>
                      <div className="text-3xl font-black mt-2">{(results?.baseGrandTotal || 0).toLocaleString()}</div>
                      <div className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">Liters / Day</div>
                    </div>
                    <div className="p-6 bg-[#A9B388] rounded-sm text-[#3C3633]">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/60">Design Case</span>
                      <div className="text-3xl font-black mt-2">{(results?.designGrandTotal || 0).toLocaleString()}</div>
                      <div className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1">Liters / Day</div>
                    </div>
                  </div>

                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Base Case', consumption: results?.baseGrandTotal || 0 },
                        { name: 'Design Case', consumption: results?.designGrandTotal || 0 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3C363310" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#3C3633' }} />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#3C3633', border: 'none', borderRadius: '4px' }}
                          itemStyle={{ color: '#F5F2ED', fontSize: '11px', fontWeight: 900 }}
                          labelStyle={{ display: 'none' }}
                        />
                        <Bar dataKey="consumption" radius={[6, 6, 0, 0]} barSize={60}>
                          {[
                            { name: 'Base Case', consumption: results?.baseGrandTotal || 0 },
                            { name: 'Design Case', consumption: results?.designGrandTotal || 0 },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#3C3633' : '#A9B388'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Wastewater Breakdown */}
                <div className="bg-white border border-[#3C3633]/5 p-8 rounded-sm shadow-md">
                  <h4 className="text-sm font-black uppercase tracking-widest text-[#3C3633] mb-8 flex items-center gap-3">
                    <PieChartIcon className="w-4 h-4 text-[#A9B388]" /> Wastewater Breakdown
                  </h4>
                  <div className="h-56 flex items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Black Water', value: results?.blackWaterTotal || 0, color: '#3C3633' },
                            { name: 'Grey Water', value: results?.greyWaterTotal || 0, color: '#A9B388' },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={8}
                          dataKey="value"
                        >
                          {[
                            { name: 'Black Water', value: results?.blackWaterTotal || 0, color: '#3C3633' },
                            { name: 'Grey Water', value: results?.greyWaterTotal || 0, color: '#A9B388' },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#3C3633', border: 'none', borderRadius: '4px' }}
                          itemStyle={{ color: '#F5F2ED', fontSize: '11px', fontWeight: 900 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-4 pr-6">
                      {[
                        { name: 'Black Water', value: results?.blackWaterTotal || 0, color: '#3C3633' },
                        { name: 'Grey Water', value: results?.greyWaterTotal || 0, color: '#A9B388' },
                      ].map(item => (
                        <div key={item.name} className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]">{item.name}</div>
                            <div className="text-lg font-black text-[#3C3633]">{item.value.toLocaleString()} <span className="text-[9px] opacity-40">L</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* STP Result */}
                <div className="bg-[#3C3633] p-10 rounded-sm text-[#F5F2ED] relative overflow-hidden shadow-xl">
                  <div className="flex justify-between items-start mb-10 relative z-10">
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-widest text-[#F5F2ED]/40">Recommended STP Capacity</span>
                      <div className="text-5xl font-black text-[#A9B388] mt-2 tracking-tighter">{results?.stpCapacity || '25 KLD'}</div>
                    </div>
                    <div className="bg-[#F5F2ED]/10 p-4 rounded-sm">
                      <Waves className="w-8 h-8 text-[#A9B388]" />
                    </div>
                  </div>
                  
                  {/* Water Level Animation */}
                  <div className="absolute bottom-0 left-0 w-full h-2 bg-[#F5F2ED]/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2, ease: "easeInOut" }}
                      className="h-full bg-[#A9B388]"
                    />
                  </div>

                  <div className="space-y-6 pt-8 border-t border-[#F5F2ED]/10 relative z-10">
                    <div className="flex justify-between text-[11px] font-black uppercase tracking-widest">
                      <span className="text-[#F5F2ED]/40">Total Daily Load</span>
                      <span className="text-xl">{(results?.stpLoadCum || 0).toFixed(2)} <span className="text-xs opacity-40">cum/day</span></span>
                    </div>
                    <div className="bg-[#F5F2ED]/5 p-6 rounded-sm border border-[#F5F2ED]/5">
                      <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-[#A9B388] mb-3">
                        <Zap className="w-4 h-4" />
                        <span>Sustainability Impact</span>
                      </div>
                      <p className="text-xs text-[#F5F2ED]/60 leading-relaxed font-medium">
                        Implementation of a packaged STP enables 100% wastewater treatment and reuse for secondary purposes like irrigation and flushing, creating a sustainable circular water cycle.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          
          {/* Download Report Button - Outside Ref to exclude from PDF */}
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: '#A9B388', color: '#3C3633' }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadReport}
            disabled={isDownloading}
            className="w-full py-6 bg-white border-2 border-[#3C3633] text-[#3C3633] rounded-sm font-black uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-4 shadow-lg transition-all disabled:opacity-50 mt-8"
          >
            {isDownloading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Download Technical Report
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WastewaterTool;
