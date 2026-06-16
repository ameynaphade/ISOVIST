import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Leaf, 
  Maximize, 
  Trash2, 
  RefreshCw, 
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';

const MaterialEconomicsTool: React.FC = () => {
  // Module A: Embodied Carbon Estimator
  const [gfa, setGfa] = useState<number>(10000);
  const [material, setMaterial] = useState<'timber' | 'steel' | 'concrete'>('timber');
  const [embodiedCarbon, setEmbodiedCarbon] = useState<number>(0);

  // Module B: Facade Grid Optimizer
  const [facadeWidth, setFacadeWidth] = useState<number>(30);
  const [facadeHeight, setFacadeHeight] = useState<number>(15);
  const [panelWidth, setPanelWidth] = useState<number>(1.22);
  const [panelHeight, setPanelHeight] = useState<number>(2.44);
  
  const [facadeResults, setFacadeResults] = useState({
    area: 0,
    panelsW: 0,
    panelsH: 0,
    totalPanels: 0,
    panelArea: 0,
    wasteArea: 0,
    wastePercent: 0
  });

  const materialFactors = {
    timber: 150,
    steel: 350,
    concrete: 450
  };

  useEffect(() => {
    // Module A Calculation
    const carbon = (gfa * materialFactors[material]) / 1000;
    setEmbodiedCarbon(carbon);

    // Module B Calculation
    const area = facadeWidth * facadeHeight;
    const panelsW = Math.ceil(facadeWidth / panelWidth);
    const panelsH = Math.ceil(facadeHeight / panelHeight);
    const totalPanels = panelsW * panelsH;
    const totalPanelArea = totalPanels * panelWidth * panelHeight;
    const wasteArea = totalPanelArea - area;
    const wastePercent = (wasteArea / totalPanelArea) * 100;

    setFacadeResults({
      area,
      panelsW,
      panelsH,
      totalPanels,
      panelArea: totalPanelArea,
      wasteArea,
      wastePercent
    });
  }, [gfa, material, facadeWidth, facadeHeight, panelWidth, panelHeight]);

  return (
    <div id="material-economics-widget" className="veridion-module bg-white text-[#3C3633] font-sans p-8 md:p-12 rounded-sm shadow-sm border border-[#3C3633]/5">
      <div className="flex items-center gap-6 mb-12 border-b border-[#3C3633]/5 pb-10">
        <div className="p-4 bg-[#A9B388]/20 rounded-sm">
          <Building2 className="w-8 h-8 text-[#A9B388]" />
        </div>
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter italic">Material & Structural Economics</h2>
          <p className="text-[10px] text-[#A9B388] font-black uppercase tracking-[0.3em] mt-1">Sustainability & Efficiency Matrix</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Module A: Embodied Carbon Estimator */}
        <section className="space-y-8">
          <div className="flex items-center gap-3 mb-6">
            <Leaf className="w-5 h-5 text-[#A9B388]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#3C3633]/40">Embodied Carbon Estimator</h3>
          </div>

          <div className="space-y-6 bg-[#FAF9F6] p-8 rounded-sm border border-[#3C3633]/5 shadow-inner">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Gross Floor Area (m²)</label>
              <input 
                type="number" 
                value={gfa} 
                onChange={(e) => setGfa(Number(e.target.value))}
                className="w-full bg-white border border-[#3C3633]/10 p-4 text-xs font-black outline-none focus:border-[#A9B388] rounded-sm transition-all shadow-sm"
              />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Structural Material</label>
              <select 
                value={material}
                onChange={(e) => setMaterial(e.target.value as any)}
                className="w-full bg-white border border-[#3C3633]/10 p-4 text-xs font-black outline-none focus:border-[#A9B388] rounded-sm transition-all appearance-none shadow-sm"
              >
                <option value="timber">Mass Timber (150 kgCO2e/m²)</option>
                <option value="steel">Steel Frame (350 kgCO2e/m²)</option>
                <option value="concrete">Reinforced Concrete (450 kgCO2e/m²)</option>
              </select>
            </div>
          </div>

          <div className="bg-[#3C3633] text-white p-10 rounded-sm text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#A9B388]/10 blur-3xl -mr-16 -mt-16" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4 block">Total Embodied Carbon</span>
            <div className="text-6xl font-black tracking-tighter italic">
              {embodiedCarbon.toLocaleString(undefined, { maximumFractionDigits: 1 })}
              <span className="text-sm ml-3 font-normal opacity-40 uppercase tracking-widest not-italic">tCO2e</span>
            </div>
          </div>
        </section>

        {/* Module B: Facade Grid Optimizer */}
        <section className="space-y-8">
          <div className="flex items-center gap-3 mb-6">
            <Layers className="w-5 h-5 text-[#A9B388]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#3C3633]/40">Facade Grid Optimizer</h3>
          </div>

          <div className="grid grid-cols-2 gap-6 bg-[#FAF9F6] p-8 rounded-sm border border-[#3C3633]/5 shadow-inner">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Facade Width (m)</label>
              <input 
                type="number" 
                value={facadeWidth} 
                onChange={(e) => setFacadeWidth(Number(e.target.value))}
                className="w-full bg-white border border-[#3C3633]/10 p-4 text-xs font-black outline-none focus:border-[#A9B388] rounded-sm transition-all shadow-sm"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Facade Height (m)</label>
              <input 
                type="number" 
                value={facadeHeight} 
                onChange={(e) => setFacadeHeight(Number(e.target.value))}
                className="w-full bg-white border border-[#3C3633]/10 p-4 text-xs font-black outline-none focus:border-[#A9B388] rounded-sm transition-all shadow-sm"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Panel Width (m)</label>
              <input 
                type="number" 
                value={panelWidth} 
                onChange={(e) => setPanelWidth(Number(e.target.value))}
                className="w-full bg-white border border-[#3C3633]/10 p-4 text-xs font-black outline-none focus:border-[#A9B388] rounded-sm transition-all shadow-sm"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Panel Height (m)</label>
              <input 
                type="number" 
                value={panelHeight} 
                onChange={(e) => setPanelHeight(Number(e.target.value))}
                className="w-full bg-white border border-[#3C3633]/10 p-4 text-xs font-black outline-none focus:border-[#A9B388] rounded-sm transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div className="bg-[#FAF9F6] p-8 rounded-sm border border-[#3C3633]/5 text-center shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 mb-3 block">Total Integration</span>
              <div className="text-4xl font-black tracking-tighter text-[#3C3633] italic">
                {facadeResults.totalPanels}
                <span className="text-[10px] ml-2 opacity-40 uppercase not-italic tracking-widest">Units</span>
              </div>
            </div>
            <div className={`p-8 rounded-sm text-center border transition-all shadow-sm ${facadeResults.wastePercent > 8 ? 'bg-[#3C3633]/5 border-[#3C3633]/20' : 'bg-[#FAF9F6] border-[#3C3633]/5'}`}>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 mb-3 block">Waste Yield Coefficient</span>
              <div className={`text-4xl font-black tracking-tighter transition-colors italic ${facadeResults.wastePercent > 8 ? 'text-[#3C3633]' : 'text-[#A9B388]'}`}>
                {facadeResults.wastePercent.toFixed(2)}%
              </div>
              {facadeResults.wastePercent > 8 && (
                <div className="mt-2 text-[8px] font-black uppercase text-[#3C3633]/40 tracking-widest animate-pulse">Inefficiency Alert</div>
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="mt-16 p-8 bg-[#FAF9F6] rounded-sm border-l-4 border-l-[#A9B388] border border-[#3C3633]/5 grid grid-cols-1 md:grid-cols-3 gap-8 items-center shadow-sm">
        <div className="flex items-center gap-5 group">
          <div className="w-14 h-14 bg-white rounded-full border border-[#3C3633]/5 flex items-center justify-center text-[11px] font-black text-[#3C3633]/20 grayscale group-hover:grayscale-0 transition-all uppercase tracking-tighter shadow-inner">ISOVIST</div>
          <div>
            <div className="text-[8px] font-black uppercase text-[#3C3633]/30 tracking-widest">Powered by</div>
            <div className="text-[10px] font-black uppercase text-[#3C3633] tracking-wider">ISOVIST SLM</div>
          </div>
        </div>
        <div className="flex items-center gap-5 group">
           <div className="w-14 h-14 bg-white rounded-full border border-[#3C3633]/5 flex items-center justify-center text-[11px] font-black text-[#3C3633]/20 grayscale group-hover:grayscale-0 transition-all uppercase tracking-tighter shadow-inner">BVDUCOA</div>
           <div>
            <div className="text-[8px] font-black uppercase text-[#3C3633]/30 tracking-widest">Initiative of</div>
            <div className="text-[10px] font-black uppercase text-[#3C3633] tracking-wider">BVDUCOA PUNE</div>
          </div>
        </div>
        <div className="flex items-center gap-5 group">
          <div className="w-14 h-14 bg-white rounded-full border border-[#3C3633]/5 flex items-center justify-center text-[11px] font-black text-[#3C3633]/20 grayscale group-hover:grayscale-0 transition-all uppercase tracking-tighter shadow-inner">CECS</div>
          <div>
            <div className="text-[8px] font-black uppercase text-[#3C3633]/30 tracking-widest">Authorized by</div>
            <div className="text-[10px] font-black uppercase text-[#3C3633] tracking-wider">CECS</div>
          </div>
        </div>
      </div>

      <footer className="mt-12 pt-10 border-t border-[#3C3633]/5 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#3C3633]/20 italic">
          Self learning Modules by ISOVIST (an Initiative of BVDUCOA Pune) | CECS
        </p>
      </footer>
    </div>
  );
};

export default MaterialEconomicsTool;
