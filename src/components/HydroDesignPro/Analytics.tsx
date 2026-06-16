import React from 'react';
import { motion } from 'motion/react';
import { Leaf, Info, Droplets, Zap, Trash2, Box } from 'lucide-react';
import { HydroOutputs } from '../../lib/hydroMath';

interface AnalyticsProps {
  outputs: HydroOutputs;
}

export const SustainabilityGauge = ({ percentage }: { percentage: number }) => {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm overflow-hidden group">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#A9B388]/20 to-transparent" />
      <h3 className="text-[9px] font-black tracking-[0.3em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-10 uppercase">Circular Recovery Index</h3>
      
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90">
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke="currentColor"
            className="text-[#FAF9F6] dark:text-[#F5F2ED]/10"
            strokeWidth="14"
            fill="transparent"
          />
          <motion.circle
            cx="96"
            cy="96"
            r={radius}
            stroke="#A9B388"
            strokeWidth="14"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 2, ease: "circOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center translate-y-1">
          <span className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] tracking-tighter leading-none">{percentage.toFixed(1)} <span className="text-sm opacity-20">%</span></span>
          <span className="text-[8px] text-[#A9B388] font-black tracking-widest mt-3 uppercase">Sustainability Yield</span>
        </div>
      </div>
      
      <div className="mt-10 flex items-center gap-4 text-[#A9B388] bg-[#A9B388]/5 px-6 py-3 border border-[#A9B388]/10 rounded-sm transition-all group-hover:scale-105">
        <Leaf className="w-4 h-4" />
        <span className="text-[9px] font-black uppercase tracking-widest">IGBC Gold Protocol Compliance</span>
      </div>
    </div>
  );
};

export const AnalyticsCards = ({ outputs }: AnalyticsProps) => {
  const cards = [
    {
      title: "Fresh Make-up",
      value: (outputs.freshWaterNeeded / 1000).toFixed(1),
      unit: "KLD",
      icon: <Droplets className="w-5 h-5 text-[#A9B388]" />,
      subtext: "External Dependency"
    },
    {
      title: "STP Output",
      value: (outputs.stpDesignCapacity / 1000).toFixed(1),
      unit: "KLD",
      icon: <Zap className="w-5 h-5 text-[#A9B388]" />,
      subtext: "Rated Capacity"
    },
    {
      title: "Waste Load",
      value: (outputs.totalWastewater / 1000).toFixed(1),
      unit: "KLD",
      icon: <Trash2 className="w-5 h-5 text-[#3C3633]/20" />,
      subtext: "Terminal Discharge"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {cards.map((card, i) => (
        <div key={i} className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex flex-col gap-6 relative group hover:border-[#A9B388]/20 transition-all shadow-sm hover:shadow-xl dark:hover:shadow-black/40">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-[0.2em] uppercase">{card.title}</span>
            <div className="opacity-40 group-hover:opacity-100 transition-opacity translate-x-1">{card.icon}</div>
          </div>
          <div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] tracking-tighter">{card.value}</span>
              <span className="text-[10px] font-black text-[#3C3633]/20 dark:text-[#F5F2ED]/20 uppercase tracking-widest">{card.unit}</span>
            </div>
            <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 mt-2 uppercase tracking-widest">{card.subtext}</p>
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-[#A9B388] opacity-0 group-hover:opacity-100 transition-all w-0 group-hover:w-full rounded-b-sm" />
        </div>
      ))}
    </div>
  );
};

export const StorageTable = ({ outputs }: AnalyticsProps) => {
  const tanks = [
    { name: "Primary Potable Storage", vol: outputs.potableTankVolume, color: "#3C3633" },
    { name: "Treated Reuse Loop", vol: outputs.treatedTankVolume, color: "#A9B388" },
    { name: "Emergency Fire Reserve", vol: outputs.fireTankVolume, color: "#994D1C" }
  ];

  return (
    <div className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] dark:opacity-[0.07]">
         <Box className="w-32 h-32 text-[#3C3633] dark:text-[#F5F2ED]" />
      </div>
      <h3 className="text-[9px] font-black tracking-[0.3em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-10 uppercase flex items-center gap-3">
        <Info className="w-5 h-5 text-[#A9B388]" />
        Infrastructure Inventory Log
      </h3>
      
      <div className="space-y-12">
        {tanks.map((tank, i) => {
           const maxCap = 250000;
           const progress = Math.min(100, (tank.vol / maxCap) * 100);
           
           return (
            <div key={i} className="flex flex-col gap-4">
              <div className="flex justify-between items-end text-[11px] font-black uppercase tracking-widest">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-sm shadow-sm" style={{ backgroundColor: tank.color }} />
                  <span className="text-[#3C3633]/60 dark:text-[#F5F2ED]/60 tracking-tight">{tank.name}</span>
                </div>
                <span className="text-[#3C3633] dark:text-[#F5F2ED] font-black">{(tank.vol / 1000).toFixed(1)} <span className="text-[8px] text-[#3C3633]/30 dark:text-[#F5F2ED]/30 font-black uppercase ml-1">m³</span></span>
              </div>
              <div className="w-full h-2 bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1.5, delay: i * 0.2, ease: "circOut" }}
                  className="h-full rounded-sm"
                  style={{ backgroundColor: tank.color }}
                />
              </div>
              <div className="flex justify-between text-[7px] text-[#3C3633]/20 dark:text-[#F5F2ED]/20 font-black tracking-widest uppercase italic">
                  <span>Safety Margin: +15%</span>
                  <span>{tank.vol.toLocaleString()} Liters Design Yield</span>
              </div>
            </div>
           );
        })}
      </div>
    </div>
  );
};
