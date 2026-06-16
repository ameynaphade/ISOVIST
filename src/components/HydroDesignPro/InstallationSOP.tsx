
import React from 'react';
import { motion } from 'motion/react';
import { Construction, ShieldCheck, AlertTriangle, Layout, HardHat, Ruler, Anchor, Wind } from 'lucide-react';
import { SystemType } from '../../lib/solarMath';

interface InstallationSOPProps {
  systemType: SystemType;
  roofArea: number;
  panelCount: number;
}

export const InstallationSOP = ({ systemType, roofArea, panelCount }: InstallationSOPProps) => {
  const isElevated = systemType === 'elevated';
  const isBallasted = systemType === 'ballasted';

  // Estimation logic
  const panelWeight = panelCount * 20; // 20kg per panel
  const structureWeight = isElevated ? roofArea * 15 : isBallasted ? roofArea * 30 : roofArea * 5;
  const totalLoad = panelWeight + structureWeight;
  const loadPerM2 = totalLoad / roofArea;

  // Feasibility Benchmarks (Typical)
  const roofCapacity = 150; // kg/m2 for concrete roof, simplified
  const safetyFactor = roofCapacity / (loadPerM2 || 1);

  return (
    <div className="space-y-8">
      {/* Structural Feasibility Matrix */}
      <div className="bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 flex items-center gap-2">
             <ShieldCheck className="w-3 h-3" /> Structural Feasibility Index
           </h4>
           <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${safetyFactor > 2 ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400'}`}>
             {safetyFactor > 2 ? 'Optimal Stability' : 'Consult Structural Engineer'}
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm">
            <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase mb-1">Static Load</p>
            <p className="text-xl font-black text-[#3C3633] dark:text-[#F5F2ED]">{loadPerM2.toFixed(1)} <span className="text-[10px] opacity-40">kg/m²</span></p>
          </div>
          <div className="p-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm">
            <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase mb-1">Design Capacity</p>
            <p className="text-xl font-black text-[#3C3633] dark:text-[#F5F2ED]">{roofCapacity} <span className="text-[10px] opacity-40">kg/m²</span></p>
          </div>
          <div className="p-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm">
            <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase mb-1">Wind Uplift Max</p>
            <p className="text-xl font-black text-blue-600 dark:text-blue-400">1.8 <span className="text-[10px] opacity-40">kN/m²</span></p>
          </div>
          <div className="p-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm">
            <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase mb-1">Safety Margin</p>
            <p className={`text-xl font-black ${safetyFactor > 2 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>{safetyFactor.toFixed(1)}x</p>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-4 p-4 bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 rounded-sm">
          <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed text-blue-800 dark:text-blue-200 font-medium">
            <strong className="block mb-1 uppercase tracking-wider">Engineering Note:</strong>
            Load calculations include panel weight (20kg/module) and {systemType} mounting hardware. Ballasted systems require additional verification of local point-load limits on the insulation layer.
          </div>
        </div>
      </div>

      {/* Installation Method / SOP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#3C3633] dark:bg-black p-8 rounded-sm text-white shadow-xl dark:shadow-black/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <HardHat className="w-32 h-32" />
          </div>
          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#A9B388] mb-8">Standard Operating Procedure</h4>
          
          <div className="space-y-6 relative z-10">
            {[
              { 
                step: "01", 
                title: "Layout Marking", 
                desc: "Survey roof and mark exact purlin/column locations using laser levels to ensure string alignment.",
                icon: Ruler 
              },
              { 
                step: "02", 
                title: systemType === 'ballasted' ? "Ballast Placement" : "Anchor Installation", 
                desc: systemType === 'ballasted' ? "Lay non-penetrative trays and distribute concrete weights based on wind zone maps." : "Drill and fix chemical anchors or mechanical fasteners into primary structural members.",
                icon: Anchor 
              },
              { 
                step: "03", 
                title: "Rail Fixation", 
                desc: "Install aluminum profile rails (minimum 6063-T6 grade) with thermal expansion gaps every 12 meters.",
                icon: Layout 
              },
              { 
                step: "04", 
                title: "Module Clamping", 
                desc: "Secure modules using mid and end clips with M8 stainless steel hardware. Torque to 12-14 Nm.",
                icon: ShieldCheck 
              }
            ].map((s) => (
              <div key={s.step} className="flex gap-4 group">
                <div className="text-xl font-display font-black text-[#A9B388]/40 group-hover:text-[#A9B388] transition-colors">{s.step}</div>
                <div>
                  <h5 className="text-[11px] font-black uppercase tracking-widest mb-1">{s.title}</h5>
                  <p className="text-[10px] text-white/50 leading-relaxed font-medium">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#242424] p-8 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <Construction className="w-5 h-5 text-[#3C3633] dark:text-[#F5F2ED]" />
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Method Statement Highlights</h4>
          </div>

          <div className="space-y-6">
            <div className="p-4 border-l-4 border-[#A9B388] bg-[#FAF9F6] dark:bg-[#1A1A1A]">
              <h5 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED] mb-2">Waterproofing Integrity</h5>
              <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed italic">
                For penetrative rail systems, all anchor points must be treated with EP (Ethylene Propylene) washers and UV-resistant outdoor sealant (SIKA or equivalent). Ballasted systems must include a protection mat (SDR rubber) to prevent membrane abrasion.
              </p>
            </div>

            <div className="p-4 border-l-4 border-blue-400 bg-blue-50/30 dark:bg-blue-500/10">
              <h5 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED] mb-2">Wind Load Dynamics</h5>
              <p className="text-[10px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed italic">
                {isElevated 
                  ? 'Canopy systems act as airfoils. Rear wind-deflectors and cross-bracing are mandatory for heights exceeding 2.5 meters. Footings must be anchored into RCC floor using Hilti HST3 or equivalent.'
                  : 'Flush mount systems effectively reduce lift. Edge modules require 25% higher clamping density compared to interior modules.'
                }
              </p>
            </div>

            <div className="pt-6 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-[#A9B388]" />
                <span className="text-[9px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Cyclone Ready</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#A9B388]" />
                <span className="text-[9px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40">ISO 14122 Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
