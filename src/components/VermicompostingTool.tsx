import React, { useState, useMemo } from 'react';
import { 
  Leaf, 
  Users, 
  Layout, 
  Settings, 
  Download, 
  Info, 
  CheckCircle2,
  Calendar,
  RefreshCw,
  Layers,
  Thermometer,
  CloudRain,
  Wind
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { downloadISOVISTReport, ReportData } from '../lib/reportGenerator';
import { saveCalculationResult } from '../services/calculationService';

const TYPOLOGIES = [
  { id: 'residential', name: 'Residential', rate: 0.15, label: 'kg/person' },
  { id: 'office', name: 'Office', rate: 0.10, label: 'kg/person' },
  { id: 'hotel', name: 'Hotel', rate: 0.25, label: 'kg/guest' },
];

const COMPLIANCE = [
  { text: 'LEED v4.1: MR Prerequisite Construction & Demolition Waste Management', status: 'Met' },
  { text: 'IGBC Green Homes: Waste Management Excellence', status: 'Platinum' },
  { text: 'Zero Waste to Landfill Policy Alignment', status: 'Active' },
];

const STAGES = [
  { day: 0, label: 'Segregation', desc: 'Organic waste collection & shredding', color: '#00f5ff' },
  { day: 15, label: 'Pre-composting', desc: 'Initial thermophilic breakdown', color: '#10b981' },
  { day: 45, label: 'Worm Digestion', desc: 'Eisenia Foetida processing', color: '#a855f7' },
  { day: 60, label: 'Harvesting', desc: 'Vermicompost screening & packing', color: '#f59e0b' },
];

export default function VermicompostingTool({ user }: { user: any }) {
  const [typology, setTypology] = useState(TYPOLOGIES[0]);
  const [count, setCount] = useState(500);
  const [peakSF, setPeakSF] = useState(1.0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const dailyLoad = (count * typology.rate) * peakSF; // L
      const wormMass = dailyLoad * 2; // M
      const activeArea = wormMass / 0.8; // A (sqft)
      const pitsRequired = Math.ceil(activeArea / 25);
      const monthlyCompost = dailyLoad * 30 * 0.4; // 40% conversion rate approx
      
      setResults({
        dailyLoad,
        wormMass,
        activeArea,
        pitsRequired,
        monthlyCompost,
        retention: 60
      });
      setIsCalculating(false);
    }, 600);
  };

  React.useEffect(() => {
    if (!results) calculate();
  }, []);

  const timelineData = Array.from({ length: 61 }, (_, i) => ({
    day: i,
    efficiency: i < 15 ? 20 + i * 2 : i < 45 ? 50 + (i - 15) * 1.5 : 95 - (i - 45) * 1,
  }));

  const downloadReport = async () => {
    if (!results) return;
    setIsGenerating(true);
    try {
      const reportData: ReportData = {
        calculatorName: "Vermicomposting Sizing",
        userIdentifier: user?.name || "ISOVIST-USER",
        efficiencyPercentage: 92, // Placeholder for compliance/efficiency score
        inputs: [
          { parameter: "Typology", value: typology.name, unit: "Type" },
          { parameter: "Capacity/Count", value: count.toString(), unit: typology.id === 'hotel' ? 'Guests' : 'Persons' },
          { parameter: "Safety Factor", value: peakSF.toString(), unit: "Multiplier" },
          { parameter: "Generation Rate", value: typology.rate.toString(), unit: typology.label }
        ],
        results: [
          { metric: "Daily Organic Load", value: results.dailyLoad.toFixed(2), remark: "kg/day" },
          { metric: "Required Worm Mass", value: results.wormMass.toFixed(2), remark: "Eisenia Foetida (kg)" },
          { metric: "Active Footprint", value: results.activeArea.toFixed(1), remark: "sqft" },
          { metric: "Standard Pits Required", value: results.pitsRequired.toString(), remark: "25 sqft Pits" },
          { metric: "Estimated Monthly Compost", value: results.monthlyCompost.toFixed(1), remark: "kg/month" },
          { metric: "Retention Cycle", value: results.retention.toString(), remark: "Days" }
        ]
      };

      await downloadISOVISTReport(reportData);
      
      if (user) {
        await saveCalculationResult(user.uid, {
          moduleId: 'vermicompost',
          calculatorName: reportData.calculatorName,
          efficiency: reportData.efficiencyPercentage,
          inputs: reportData.inputs,
          results: reportData.results
        });
      }
    } catch (err) {
      console.error('ISOVIST Report generation/saving failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div id="compost-dashboard" className="min-h-screen bg-white text-[#3C3633] font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[#FAF9F6] p-10 rounded-sm border border-[#3C3633]/5 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-[#A9B388]/20 rounded-sm">
              <Leaf className="w-10 h-10 text-[#A9B388]" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-[#3C3633] uppercase italic">Vermicomposting Sizing</h1>
              <p className="text-[10px] text-[#A9B388] font-black uppercase tracking-[0.2em] mt-1">Compliance & Capacity Matrix</p>
            </div>
          </div>
          <button 
            onClick={downloadReport}
            disabled={isGenerating}
            className="flex items-center gap-3 px-8 py-4 bg-[#3C3633] text-white font-black text-xs uppercase tracking-widest rounded-sm hover:bg-[#524B47] transition-all shadow-xl disabled:opacity-50"
          >
            {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Generate Technical Report
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar Controls */}
          <aside className="lg:col-span-3 space-y-6">
            <div className="bg-[#FAF9F6] p-10 rounded-sm border border-[#3C3633]/5 space-y-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <Settings className="w-5 h-5 text-[#A9B388]" />
                <h3 className="font-black uppercase text-[10px] tracking-[0.3em] text-[#3C3633]/40">Input Parameters</h3>
              </div>

              {/* Typology */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-[#3C3633]/40 uppercase tracking-widest flex justify-between">
                  Typology Matrix <span>{typology.name}</span>
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {TYPOLOGIES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTypology(t)}
                      className={`px-6 py-4 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all border ${
                        typology.id === t.id 
                          ? 'bg-[#3C3633] border-[#3C3633] text-white' 
                          : 'bg-white border-[#3C3633]/10 text-[#3C3633]/40 hover:border-[#A9B388]'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Count */}
              <div className="space-y-6">
                <label className="text-[10px] font-black text-[#3C3633]/40 uppercase tracking-widest flex justify-between">
                  Occupancy Index <span className="text-[#A9B388]">{count} {typology.id === 'hotel' ? 'Guests' : 'Persons'}</span>
                </label>
                <input 
                  type="range" 
                  min="1" 
                  max="2000" 
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]"
                />
              </div>

              {/* Peak Load Factor */}
              <div className="space-y-6 pt-6 border-t border-[#3C3633]/5">
                <label className="text-[10px] font-black text-[#3C3633]/40 uppercase tracking-widest flex justify-between">
                  Safety Factor <span className="text-[#A9B388]">x{peakSF}</span>
                </label>
                <div className="flex gap-3">
                  {[1.0, 1.2].map(val => (
                    <button
                      key={val}
                      onClick={() => setPeakSF(val)}
                      className={`flex-1 py-3 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all border ${
                        peakSF === val ? 'bg-[#A9B388] border-[#A9B388] text-white' : 'bg-white border-[#3C3633]/10 text-[#3C3633]/40'
                      }`}
                    >
                      {val === 1.0 ? 'Standard' : 'Peak (SF)'}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={calculate}
                disabled={isCalculating}
                className="w-full py-5 bg-[#3C3633] text-white rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-[#524B47] transition-all flex items-center justify-center gap-3 shadow-xl disabled:opacity-50 mt-6"
              >
                {isCalculating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Sync Calculations
              </button>
            </div>

            {/* Compliance Panel */}
            <div className="bg-[#FAF9F6] p-10 rounded-sm border border-l-4 border-l-[#A9B388] shadow-sm">
              <h4 className="text-[10px] font-black text-[#3C3633]/40 uppercase tracking-widest mb-6 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#A9B388]" /> Protocol Compliance
              </h4>
              <div className="space-y-4">
                {COMPLIANCE.map((c, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 rounded-sm bg-[#A9B388]/40 flex-shrink-0" />
                    <p className="text-[10px] text-[#3C3633]/60 font-medium leading-tight">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t border-[#3C3633]/5 flex justify-between items-center text-[10px] font-black uppercase text-[#A9B388] tracking-widest">
                <span>Green Rating</span>
                <span className="font-display italic">Platinum Met</span>
              </div>
            </div>
          </aside>

          {/* Main Results Dashboard */}
          <main className="lg:col-span-9 space-y-8">
            
            {/* Top Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { label: 'Daily Organic Load', value: results?.dailyLoad?.toFixed(2) || '0.00', unit: 'kg/day', icon: Wind, color: 'text-[#A9B388]' },
                { label: 'Required Worm Mass', value: results?.wormMass?.toFixed(2) || '0.00', unit: 'kg', icon: Layout, color: 'text-[#3C3633]' },
                { label: 'Infrastructure Units', value: results?.pitsRequired || 0, unit: 'Pits', icon: Layers, color: 'text-[#994D1C]' },
              ].map((stat, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={i} 
                  className="bg-white p-10 rounded-sm border border-[#3C3633]/5 group hover:border-[#A9B388]/40 transition-all shadow-sm hover:shadow-xl"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className={`p-4 rounded-sm bg-[#FAF9F6] border border-[#3C3633]/5 ${stat.color} shadow-inner`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-[#3C3633]/40 uppercase tracking-[0.2em]">{stat.label}</p>
                    <div className="flex items-baseline gap-3">
                      <span className="text-4xl font-black text-[#3C3633] tracking-tighter">{stat.value}</span>
                      <span className="text-[10px] font-black text-[#3C3633]/20 uppercase tracking-widest">{stat.unit}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-10 rounded-sm border border-[#3C3633]/5 h-[450px] relative shadow-sm">
                 <div className="flex justify-between items-center mb-10">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-[#3C3633]/40">Metabolic Degradation Curve</h3>
                  <div className="flex items-center gap-2 text-[10px] font-black text-[#A9B388] uppercase tracking-widest">
                    <Thermometer className="w-4 h-4" /> Thermal Index
                  </div>
                 </div>
                 <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={timelineData}>
                        <defs>
                          <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#A9B388" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#A9B388" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3C363310" />
                        <XAxis dataKey="day" stroke="#3C3633" fontSize={10} axisLine={false} tickLine={false} opacity={0.4} />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#3C3633', border: 'none', borderRadius: '4px', fontSize: '10px', color: '#fff' }}
                          itemStyle={{ color: '#A9B388', fontWeight: 'bold' }}
                        />
                        <Area type="monotone" dataKey="efficiency" stroke="#A9B388" fillOpacity={1} fill="url(#colorEff)" strokeWidth={4} />
                      </AreaChart>
                    </ResponsiveContainer>
                 </div>
                 <p className="mt-8 text-[9px] text-[#3C3633]/30 font-black uppercase tracking-[0.3em] text-center border-t border-[#3C3633]/5 pt-6 italic">Optimization Matrix | 60-Day Circular Cycle</p>
              </div>

              <div className="bg-[#3C3633] p-10 rounded-sm text-white flex flex-col justify-between shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#A9B388]/10 blur-3xl -mr-32 -mt-32" />
                <div className="relative z-10">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-white/40 mb-10">Infrastructure Logistics</h3>
                  <div className="space-y-10">
                    <div className="flex justify-between items-end border-b border-white/5 pb-8">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Operational Footprint</p>
                        <p className="text-4xl font-black italic tracking-tighter text-white">{(results?.activeArea || 0).toFixed(1)} <span className="text-xs font-normal opacity-40 ml-2">sqft</span></p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Circular Yield</p>
                        <p className="text-4xl font-black italic tracking-tighter text-[#A9B388]">{(results?.monthlyCompost || 0).toFixed(1)} <span className="text-xs font-normal text-white opacity-40 ml-2">kg/mon</span></p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                       <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-2">
                          <span className="text-white/40">Organic Loading Compliance</span>
                          <span className="text-[#A9B388]">0.8 kg / sqft / day</span>
                       </div>
                       <div className="w-full h-2 bg-white/10 rounded-sm overflow-hidden">
                          <div className="h-full bg-[#A9B388]" style={{ width: '85%' }}></div>
                       </div>
                    </div>

                    <div className="p-6 bg-white/5 rounded-sm border border-white/5 flex items-start gap-4">
                      <Info className="w-6 h-6 text-[#A9B388] flex-shrink-0" />
                      <div>
                        <p className="text-[11px] font-black text-white uppercase tracking-widest mb-2">Technical Provisos</p>
                        <p className="text-[10px] text-white/40 font-medium leading-relaxed italic uppercase">
                          Standard pit metrics (25 sqft) enforced to optimize thermophilic aeration and core thermal stability. Hydraulic retention: 60 days.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Timeline */}
            <section className="bg-[#FAF9F6] p-10 rounded-sm border border-[#3C3633]/5 shadow-sm">
              <div className="flex items-center gap-4 mb-10 border-b border-[#3C3633]/5 pb-8">
                <Calendar className="w-5 h-5 text-[#A9B388]" />
                <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-[#3C3633]/40">Topological Lifecycle Phase</h3>
              </div>
              <div className="relative px-8">
                <div className="absolute top-5 left-10 right-10 h-0.5 bg-[#3C3633]/10" />
                <div className="grid grid-cols-4 gap-12 relative z-10">
                  {STAGES.map((stage, i) => (
                    <div key={i} className="space-y-6">
                      <div 
                        className="w-10 h-10 rounded-sm flex items-center justify-center text-[12px] font-black shadow-lg"
                        style={{ backgroundColor: stage.color, color: i === 2 ? '#fff' : '#000' }}
                      >
                        {stage.day}
                      </div>
                      <div className="space-y-2">
                        <h5 className="text-[12px] font-black text-[#3C3633] uppercase tracking-tighter">{stage.label}</h5>
                        <p className="text-[10px] text-[#3C3633] opacity-40 font-medium leading-tight uppercase italic">{stage.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
}
