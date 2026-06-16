
import React, { useState, useMemo } from 'react';
import { Sidebar } from './Sidebar';
import { HydrologyModel3D } from './Models3D';
import { SankeyDiagram } from './SankeyDiagram';
import { SustainabilityGauge, AnalyticsCards, StorageTable } from './Analytics';
import { calculateHydroDynamics, HydroInputs } from '../../lib/hydroMath';
import { Download, FileDown, Database, Activity, Shield, Zap, MapPin, Building2, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { downloadHydroPDF, downloadHydroCSV } from '../../lib/hydroReportGenerator';

const HydroDesignPro = () => {
  const [inputs, setInputs] = useState<HydroInputs>({
    projectName: "Veridian Hydro Node",
    location: "Ahmedabad, India",
    floors: 12,
    occupancy: 450,
    visitors: 120,
    lpcd: 45,
    complianceLevel: 'NBC',
    irrigationArea: 1200,
    irrigationFactor: 0.8,
    recycleGreyForFlushing: true,
    recycleGreyForIrrigation: true,
    stpEfficiency: 90,
    fireReserve: 150000,
  });

  const outputs = useMemo(() => calculateHydroDynamics(inputs), [inputs]);
  const [activeStageTab, setActiveStageTab] = useState<'3d' | 'sankey'>('3d');

  return (
    <div className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] font-sans text-[#3C3633] dark:text-[#F5F2ED] overflow-x-hidden rounded-sm overflow-hidden border border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
      {/* 3D / Sankey Visual Stage */}
      <div className="w-full h-[75vh] min-h-[600px] bg-white dark:bg-[#242424] border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 relative group">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStageTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            {activeStageTab === '3d' ? (
              <HydrologyModel3D inputs={inputs} outputs={outputs} />
            ) : (
              <div className="w-full h-full bg-[#020617] p-8">
                <SankeyDiagram 
                  outputs={outputs} 
                  isRecyclingFlushing={inputs.recycleGreyForFlushing} 
                  isRecyclingIrrigation={inputs.recycleGreyForIrrigation}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Professional Stage Toggle HUD */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center bg-white/20 dark:bg-black/20 backdrop-blur-2xl border border-white/20 p-2 rounded-sm shadow-2xl z-20 group-hover:bottom-12 transition-all duration-500">
           <button 
              onClick={() => setActiveStageTab('3d')}
              className={`flex items-center gap-4 px-10 py-4 rounded-sm text-[10px] font-black tracking-[0.2em] uppercase transition-all ${activeStageTab === '3d' ? 'bg-[#3C3633] dark:bg-black text-white shadow-xl' : 'text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:text-[#3C3633] dark:hover:text-[#F5F2ED]'}`}
           >
             <Building2 className="w-5 h-5" />
             3D Twin
           </button>
           <button 
              onClick={() => setActiveStageTab('sankey')}
              className={`flex items-center gap-4 px-10 py-4 rounded-sm text-[10px] font-black tracking-[0.2em] uppercase transition-all ${activeStageTab === 'sankey' ? 'bg-[#3C3633] dark:bg-black text-white shadow-xl' : 'text-[#3C3633]/60 dark:text-[#F5F2ED]/60 hover:text-[#3C3633] dark:hover:text-[#F5F2ED]'}`}
           >
             <Activity className="w-5 h-5" />
             Topology
           </button>
        </div>
        
        {/* Real-time Telemetry Widgets */}
        <div className="absolute top-8 right-8 flex flex-col gap-6 pointer-events-none z-20">
           <div className="bg-white/90 dark:bg-[#242424]/90 backdrop-blur-xl border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 px-8 py-6 rounded-sm shadow-2xl flex items-center gap-10 animate-in slide-in-from-right duration-500 shadow-[#3C3633]/5 dark:shadow-[#000000]/40">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.3em] mb-2">Grid Indep.</span>
                <span className="text-4xl font-black text-[#A9B388] leading-none">{outputs.selfSufficiencyPercentage.toFixed(1)} <span className="text-sm font-bold opacity-30">%</span></span>
              </div>
              <div className="w-px h-12 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10" />
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.3em] mb-2">Cycle Yield</span>
                <span className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] leading-none">{(outputs.treatedWaterAvailable / 1000).toFixed(1)} <span className="text-sm font-bold opacity-30">KLD</span></span>
              </div>
           </div>
        </div>
      </div>

      <main className="w-full px-6 py-12 lg:px-12">
        <header className="flex flex-col lg:flex-row justify-between items-center mb-16 gap-8 bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
          <div className="flex items-center gap-8">
            <div className="w-16 h-16 bg-[#3C3633] dark:bg-black rounded-sm flex items-center justify-center text-white shadow-xl shadow-[#3C3633]/20 dark:shadow-black/40">
               <Activity className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] uppercase italic leading-none">
                Water Balance Calculator
              </h1>
              <p className="text-[10px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.4em] mt-2 italic">Fluid Dynamics Node / 001-A-IND</p>
            </div>
          </div>
          <div className="flex gap-4 w-full lg:w-auto">
             <button 
               onClick={() => downloadHydroCSV(inputs, outputs)}
               className="flex-1 lg:flex-none flex items-center justify-center gap-4 px-10 py-5 bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[11px] font-black tracking-widest uppercase hover:bg-[#FAF9F6] dark:hover:bg-[#1A1A1A] transition-all shadow-sm group text-[#3C3633] dark:text-[#F5F2ED]"
             >
               <Download className="w-5 h-5 text-[#3C3633]/40 dark:text-[#F5F2ED]/40 group-hover:scale-110 transition-transform" />
               Raw Feed
             </button>
             <button 
               onClick={() => downloadHydroPDF(inputs, outputs)}
               className="flex-1 lg:flex-none flex items-center justify-center gap-4 px-12 py-5 bg-[#3C3633] dark:bg-black text-white rounded-sm text-[11px] font-black tracking-widest uppercase hover:bg-[#4a4340] dark:hover:bg-[#333333] transition-all shadow-2xl shadow-[#3C3633]/20 dark:shadow-black/40 group"
             >
               <FileDown className="w-5 h-5 text-white group-hover:translate-y-0.5 transition-transform" />
               Technical Report
             </button>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          <div className="xl:col-span-5 relative">
             <div className="sticky top-12 space-y-12">
               <div className="bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm overflow-hidden p-2">
                  <div className="p-8 bg-[#FAF9F6] dark:bg-[#1A1A1A] flex items-center justify-between border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 rounded-t-sm">
                    <div className="flex items-center gap-4">
                      <Settings className="w-5 h-5 text-[#A9B388]" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#3C3633]/60 dark:text-[#F5F2ED]/60">Site Directives</h3>
                    </div>
                    <div className="px-3 py-1 bg-[#A9B388] text-[#3C3633] dark:text-black text-[8px] font-black rounded-sm uppercase tracking-widest">Live Sync</div>
                  </div>
                  <Sidebar inputs={inputs} setInputs={setInputs} />
               </div>
               <StorageTable outputs={outputs} />
             </div>
          </div>

          <div className="xl:col-span-12 space-y-20">
            <AnalyticsCards outputs={outputs} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
               <div className="bg-white dark:bg-[#242424] p-12 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm flex flex-col items-center justify-center min-h-[450px]">
                  <SustainabilityGauge percentage={outputs.selfSufficiencyPercentage} />
                  <p className="mt-10 text-[10px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.4em]">Water Circularity Index</p>
               </div>
               <div className="bg-[#3C3633] dark:bg-black p-12 rounded-sm text-white flex flex-col justify-between shadow-2xl shadow-[#3C3633]/10 dark:shadow-black/40 transition-all hover:-translate-y-1 group relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-[#A9B388]/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-150 transition-all duration-700" />
                 <div>
                    <div className="flex items-center gap-4 mb-16 relative z-10">
                      <Zap className="w-6 h-6 text-[#A9B388] fill-[#A9B388]" />
                      <h3 className="text-xs font-black tracking-[0.3em] text-white/40 uppercase">AI System Insight</h3>
                    </div>
                    <p className="text-4xl font-black leading-tight tracking-tight mb-16 italic relative z-10">
                       Current <span className="text-[#A9B388] font-black underline decoration-[#A9B388]/30">{inputs.complianceLevel}</span> protocols are yielding an annual saving of <span className="text-[#A9B388]">{((outputs.totalDailyDemand - outputs.freshWaterNeeded) * 365 / 1000).toFixed(0)}</span>m³.
                    </p>
                 </div>
                 <div className="flex gap-8 relative z-10">
                    <div className="flex-1 bg-white/5 px-8 py-10 rounded-sm border border-white/10 text-center">
                       <p className="text-[10px] font-black uppercase text-white/30 mb-3 tracking-widest">Efficiency</p>
                       <p className="text-4xl font-black text-white">{inputs.stpEfficiency}%</p>
                    </div>
                    <div className="flex-1 bg-[#A9B388] px-8 py-10 rounded-sm text-center shadow-lg">
                       <p className="text-[10px] font-black uppercase text-[#3C3633]/60 mb-3 tracking-widest">Recycle State</p>
                       <p className="text-4xl font-black text-[#3C3633]">ACTIVE</p>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
export default HydroDesignPro;
