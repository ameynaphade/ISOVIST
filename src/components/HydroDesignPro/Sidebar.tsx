
import React from 'react';
import { 
  Settings, 
  MapPin, 
  Layers, 
  Users, 
  Building2, 
  Droplets,
  Trees,
  RefreshCw,
  Info
} from 'lucide-react';
import { HydroInputs } from '../../lib/hydroMath';

interface SidebarProps {
  inputs: HydroInputs;
  setInputs: React.Dispatch<React.SetStateAction<HydroInputs>>;
}

export const Sidebar = ({ inputs, setInputs }: SidebarProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    setInputs(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : val
    }));
  };

  const inputClass = "w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 px-5 py-4 rounded-sm text-xs font-black text-[#3C3633] dark:text-[#F5F2ED] focus:outline-none focus:border-[#A9B388] focus:bg-white dark:focus:bg-[#1A1A1A] transition-all uppercase placeholder:text-[#3C3633]/20 dark:placeholder:text-[#F5F2ED]/20 shadow-sm";
  const labelClass = "text-[10px] font-black text-[#3C3633] dark:text-[#F5F2ED] tracking-[0.2em] uppercase flex items-center gap-3 mb-3";

  return (
    <div className="w-full flex flex-col gap-14 p-12 bg-white dark:bg-[#242424]">
      {/* Project Identity */}
      <section className="space-y-8">
        <label className={labelClass}>
          <MapPin className="w-5 h-5 text-[#A9B388]" />
          Deployment Context
        </label>
        <div className="grid grid-cols-1 gap-8">
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase mb-3 tracking-widest pl-1">Project Identifier</span>
            <input 
              name="projectName"
              value={inputs.projectName}
              onChange={handleChange}
              placeholder="e.g., ARCH-X TERMINAL"
              className={inputClass + " italic text-[#A9B388] font-black tracking-tight"}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase mb-3 tracking-widest pl-1">Geospatial Tagging</span>
            <input 
              name="location"
              value={inputs.location}
              onChange={handleChange}
              placeholder="e.g., AHMEDABAD, IND"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Structural Load */}
      <section className="space-y-8">
        <label className={labelClass}>
          <Building2 className="w-5 h-5 text-[#A9B388]" />
          Structural Geometry
        </label>
        <div className="grid grid-cols-2 gap-8">
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase mb-3 tracking-widest">Vertical Floors</span>
            <input 
              type="number"
              name="floors"
              value={inputs.floors}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase mb-3 tracking-widest">Design Occupants</span>
            <input 
              type="number"
              name="occupancy"
              value={inputs.occupancy}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col col-span-2">
             <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase mb-3 tracking-widest">Sustainability Protocol</span>
             <div className="relative">
               <select
                name="complianceLevel"
                value={inputs.complianceLevel}
                onChange={(e) => {
                  const val = e.target.value as any;
                  let lpcdVal = inputs.lpcd;
                  if (val === 'NBC') lpcdVal = 135;
                  if (val === 'ECBC') lpcdVal = 100;
                  if (val === 'ECBC+') lpcdVal = 85;
                  if (val === 'SuperECBC') lpcdVal = 70;
                  
                  setInputs(prev => ({
                    ...prev,
                    complianceLevel: val,
                    lpcd: lpcdVal
                  }));
                }}
                className={inputClass + " appearance-none cursor-pointer bg-[#FAF9F6] dark:bg-[#1A1A1A] bg-none"}
              >
                <option value="NBC">NBC 2016 Standard</option>
                <option value="ECBC">ECBC High Efficiency</option>
                <option value="ECBC+">ECBC+ Premium Yield</option>
                <option value="SuperECBC">Super ECBC Net Zero</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                 <Settings className="w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />
              </div>
             </div>
          </div>
        </div>
      </section>

      {/* Landscape */}
      <section className="space-y-8">
        <label className={labelClass}>
          <Trees className="w-5 h-5 text-[#A9B388]" />
          Landscape Matrices
        </label>
        <div className="space-y-8">
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase mb-3 tracking-widest pl-1">Green Matrix Area (sqm)</span>
            <input 
              type="number"
              name="irrigationArea"
              value={inputs.irrigationArea}
              onChange={handleChange}
              className={inputClass + " text-[#A9B388]"}
            />
          </div>
          <div className="bg-[#FAF9F6] dark:bg-[#1A1A1A] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[9px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">Aridity Multiplier</span>
              <span className="text-sm font-black text-[#3C3633] dark:text-[#F5F2ED] italic px-4 py-2 bg-[#A9B388]/10 rounded-sm border border-[#A9B388]/20">{inputs.irrigationFactor}X</span>
            </div>
            <input 
              type="range"
              name="irrigationFactor"
              min="0.4"
              max="1"
              step="0.1"
              value={inputs.irrigationFactor}
              onChange={handleChange}
              className="w-full h-1.5 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]"
            />
          </div>
        </div>
      </section>

      {/* Recovery */}
      <section className="space-y-8">
        <label className={labelClass}>
          <RefreshCw className="w-5 h-5 text-[#A9B388]" />
          Circular State Toggles
        </label>
        <div className="grid grid-cols-1 gap-6">
          <label className="flex items-center justify-between p-8 bg-[#3C3633] dark:bg-black rounded-sm cursor-pointer hover:bg-[#4a4340] dark:hover:bg-[#333333] active:scale-[0.98] transition-all group shadow-xl">
            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${inputs.recycleGreyForFlushing ? 'bg-[#A9B388]' : 'bg-white/10'}`} />
              <div>
                <span className="text-[10px] font-black text-white tracking-[0.2em] uppercase">Greywater Loop</span>
                <p className="text-[8px] text-[#A9B388] font-bold uppercase mt-1">Dual Flush Optimization</p>
              </div>
            </div>
            <div className={`w-14 h-7 rounded-sm relative transition-all ${inputs.recycleGreyForFlushing ? 'bg-[#A9B388]' : 'bg-white/10'}`}>
               <input 
                 type="checkbox"
                 name="recycleGreyForFlushing"
                 checked={inputs.recycleGreyForFlushing}
                 onChange={handleChange}
                 className="absolute inset-0 opacity-0 cursor-pointer z-10"
               />
               <div className={`absolute top-1 w-5 h-5 rounded-sm transition-all ${inputs.recycleGreyForFlushing ? 'right-1 bg-[#3C3633] dark:bg-[#1A1A1A] shadow-lg' : 'left-1 bg-white/20'}`}></div>
            </div>
          </label>
        </div>
      </section>

      <div className="mt-auto pt-10 border-t border-[#3C3633]/10 dark:border-[#F5F2ED]/10 flex items-start gap-5 text-[#3C3633]/40 dark:text-[#F5F2ED]/40 grayscale hover:grayscale-0 transition-all opacity-50 hover:opacity-100">
         <Info className="w-6 h-6 text-[#A9B388] shrink-0" />
         <span className="text-[8px] font-black leading-relaxed tracking-widest uppercase italic">Logic Architecture: NBC 2016 (Part 9) | IGBC Water Efficiency Protocols | Veridian Core v2.4</span>
      </div>
    </div>
  );
};
