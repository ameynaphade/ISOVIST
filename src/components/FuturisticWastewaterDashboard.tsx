import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Waves, 
  Activity, 
  Zap, 
  TrendingUp, 
  Droplets, 
  ArrowLeft,
  Download,
  RefreshCw,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Campus3D } from './Campus3D';
import SankeyDiagram from './SankeyDiagram';

// Mock data for diurnal patterns
const DIURNAL_DATA = [
  { time: '00:00', flow: 20 },
  { time: '02:00', flow: 15 },
  { time: '04:00', flow: 18 },
  { time: '06:00', flow: 45 },
  { time: '08:00', flow: 95 }, // Morning spike
  { time: '10:00', flow: 80 },
  { time: '12:00', flow: 65 },
  { time: '14:00', flow: 60 },
  { time: '16:00', flow: 70 },
  { time: '18:00', flow: 90 }, // Evening spike
  { time: '20:00', flow: 75 },
  { time: '22:00', flow: 40 },
];

const RadialGauge = ({ value, max, label, color }: { value: number, max: number, label: string, color: string }) => {
  const percentage = Math.min((value / max) * 100, 100);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white/5 backdrop-blur-md rounded-sm border border-white/10">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="48"
            cy="48"
            r={radius}
            stroke={color}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black text-white">{value}</span>
          <span className="text-[8px] font-bold uppercase tracking-widest text-white/40">LPCD</span>
        </div>
      </div>
      <span className="mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/60">{label}</span>
    </div>
  );
};

const GlassWidget = ({ title, children, className = "" }: { title: string, children: React.ReactNode, className?: string }) => (
  <div className={`bg-navy-900/40 backdrop-blur-xl border border-white/10 rounded-sm p-6 shadow-2xl ${className}`}>
    <div className="flex items-center gap-3 mb-6">
      <div className="w-1 h-4 bg-cyan-400 rounded-full" />
      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/80">{title}</h3>
    </div>
    {children}
  </div>
);

const FuturisticWastewaterDashboard = ({ 
  onBack, 
  totalFlow, 
  peakFlowFactor, 
  actualLPCD, 
  benchmarkLPCD,
  isDownloading,
  onDownload,
  reportRef
}: { 
  onBack: () => void,
  totalFlow: number,
  peakFlowFactor: number,
  actualLPCD: number,
  benchmarkLPCD: number,
  isDownloading: boolean,
  onDownload: () => void,
  reportRef: React.RefObject<HTMLDivElement | null>
}) => {
  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-cyan-500/30">
      {/* Background Blueprint Grid */}
      <div className="fixed inset-0 pointer-events-none opacity-5" 
           style={{ 
             backgroundImage: 'linear-gradient(rgba(0,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.2) 1px, transparent 1px)',
             backgroundSize: '50px 50px'
           }} 
      />

      <div className="relative z-10 max-w-[1600px] mx-auto px-8 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
          <div className="space-y-4">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-white/40 hover:text-cyan-400 transition-all group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span className="text-[10px] font-black uppercase tracking-widest">System Exit</span>
            </button>
            <div className="flex items-center gap-6">
              <div className="p-4 bg-cyan-500/10 rounded-sm border border-cyan-500/20">
                <Waves className="w-8 h-8 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-4xl font-display font-black uppercase tracking-tight leading-none mb-2">
                  Wastewater <span className="text-cyan-400 font-serif italic lowercase">Intelligence</span>
                </h1>
                <p className="text-[10px] font-display font-bold uppercase tracking-[0.4em] text-white/30">STP Potential & Reclamation Analysis v2.0</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-6 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-sm">
              <div className="text-[8px] font-black uppercase tracking-widest text-white/40 mb-1">System Status</div>
              <div className="flex items-center gap-2 text-lime-400">
                <div className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest">Operational</span>
              </div>
            </div>
            <button 
              onClick={onDownload}
              disabled={isDownloading}
              className="px-8 py-4 bg-cyan-500 text-navy-950 text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-cyan-400 transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
            >
              {isDownloading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Generate Technical Dossier
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div ref={reportRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column - Metrics */}
          <div className="lg:col-span-3 space-y-8">
            <GlassWidget title="Primary Flow Metrics">
              <div className="space-y-8">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Total Daily Flow</span>
                  <div className="text-5xl font-display font-black text-cyan-400 tracking-tight mt-2">
                    {totalFlow.toLocaleString()} <span className="text-sm opacity-40 font-sans">L/D</span>
                  </div>
                </div>
                <div className="pt-8 border-t border-white/5">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Peak Flow Factor</span>
                  <div className="text-5xl font-display font-black text-lime-400 tracking-tight mt-2">
                    {peakFlowFactor.toFixed(2)}
                  </div>
                </div>
                <div className="pt-8 border-t border-white/5">
                  <div className="flex items-center gap-3 text-cyan-400 mb-4">
                    <Zap className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Energy Potential</span>
                  </div>
                  <div className="text-2xl font-black">12.4 <span className="text-xs opacity-40">kWh/D</span></div>
                </div>
              </div>
            </GlassWidget>

            <GlassWidget title="LPCD Benchmarking">
              <div className="grid grid-cols-1 gap-6">
                <RadialGauge 
                  value={actualLPCD} 
                  max={benchmarkLPCD * 1.5} 
                  label="Actual Consumption" 
                  color="#22d3ee" 
                />
                <RadialGauge 
                  value={benchmarkLPCD} 
                  max={benchmarkLPCD * 1.5} 
                  label="Design Benchmark" 
                  color="#a3e635" 
                />
              </div>
            </GlassWidget>
          </div>

          {/* Center Column - 3D Model & Sankey */}
          <div className="lg:col-span-6 space-y-8">
            <div className="bg-navy-900/40 backdrop-blur-xl border border-white/10 rounded-sm overflow-hidden relative h-[500px] shadow-2xl" data-html2canvas-ignore="true">
              <div className="absolute top-6 left-6 z-20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-1 h-4 bg-cyan-400 rounded-full" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/80">Campus Utility Visualizer</h3>
                </div>
                <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Real-time hydraulic simulation</p>
              </div>
              <Campus3D />
              
              {/* HUD Elements */}
              <div className="absolute bottom-6 right-6 z-20 flex gap-4">
                <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
                  <div className="text-[8px] font-black text-white/40 uppercase mb-1">Pressure</div>
                  <div className="text-xs font-black text-cyan-400">2.4 BAR</div>
                </div>
                <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
                  <div className="text-[8px] font-black text-white/40 uppercase mb-1">Velocity</div>
                  <div className="text-xs font-black text-lime-400">1.2 M/S</div>
                </div>
              </div>
            </div>

            <GlassWidget title="Hydraulic Balance (Sankey)">
              <div className="flex justify-center py-4">
                <SankeyDiagram width={600} height={250} />
              </div>
            </GlassWidget>
          </div>

          {/* Right Column - Charts & Analysis */}
          <div className="lg:col-span-3 space-y-8">
            <GlassWidget title="Diurnal Flow Patterns">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={DIURNAL_DATA}>
                    <defs>
                      <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 8, fill: 'rgba(255,255,255,0.3)', fontWeight: 900 }} 
                    />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px' }}
                      itemStyle={{ color: '#22d3ee', fontSize: '10px', fontWeight: 900 }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="flow" 
                      stroke="#22d3ee" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorFlow)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Peak Morning: 08:30</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-lime-400" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Peak Evening: 18:45</span>
                </div>
              </div>
            </GlassWidget>

            <GlassWidget title="System Efficiency">
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Reclamation Potential</span>
                    <div className="text-3xl font-black text-lime-400 mt-1">82.4%</div>
                  </div>
                  <TrendingUp className="w-8 h-8 text-lime-400 opacity-20" />
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "82.4%" }}
                    transition={{ duration: 2, delay: 0.5 }}
                    className="h-full bg-lime-400 shadow-[0_0_10px_rgba(163,230,53,0.5)]"
                  />
                </div>
                <p className="text-[9px] font-medium leading-relaxed text-white/40 italic">
                  * Based on current fixture efficiency and greywater segregation potential.
                </p>
              </div>
            </GlassWidget>

            <div className="p-8 bg-cyan-500/10 border border-cyan-500/20 rounded-sm">
              <div className="flex items-center gap-3 mb-4">
                <Info className="w-4 h-4 text-cyan-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Engineering Note</span>
              </div>
              <p className="text-[10px] font-medium leading-relaxed text-white/60">
                The current configuration suggests a high potential for decentralized treatment. Recommend investigating MBR (Membrane Bioreactor) technology for superior effluent quality.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuturisticWastewaterDashboard;
