
import React, { useMemo, useState } from 'react';
import { 
  RadiantInputs, 
  RadiantOutputs, 
  calculateRadiantDynamics, 
  TYPOLOGY_DEFAULTS,
  ENVELOPE_DEFAULTS,
  SYSTEM_DEFAULTS,
  RadiantSystemType,
  BuildingTypology,
  EnvelopeType,
  VentilationStrategy
} from '../../lib/radiantMath';
import { RadiantCooling3D } from '../RadiantCooling3D';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend, 
  Filler 
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { 
  Zap, 
  ShieldAlert, 
  Cpu, 
  Wind, 
  ThermometerSnowflake, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle,
  Building2,
  Maximize,
  CloudSun,
  Layers,
  Waves,
  Droplets,
  Activity,
  BarChart3,
  Leaf,
  Settings,
  FileDown,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { downloadRadiantPDF } from '../../lib/radiantReportGenerator';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface RadiantCoolingProps {
  inputs: RadiantInputs;
  setInputs: React.Dispatch<React.SetStateAction<RadiantInputs>>;
  userEmail?: string;
}

const InputTooltip = ({ text }: { text: string }) => (
  <div className="group relative inline-block ml-2">
    <HelpCircle className="w-3 h-3 text-slate-300 cursor-help" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-slate-900 text-[10px] text-white rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 leading-relaxed font-medium border border-white/10">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900" />
    </div>
  </div>
);

const CollapsibleSection = ({ 
  title, 
  icon: Icon, 
  children, 
  isOpen, 
  onToggle 
}: { 
  title: string, 
  icon: any, 
  children: React.ReactNode, 
  isOpen: boolean, 
  onToggle: () => void 
}) => (
  <div className="border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 last:border-0 overflow-hidden">
    <button 
      onClick={onToggle}
      className={`w-full flex items-center justify-between p-6 hover:bg-[#FAF9F6] dark:hover:bg-[#1A1A1A] transition-all ${isOpen ? 'bg-[#FAF9F6] dark:bg-[#1A1A1A]' : ''}`}
    >
      <div className="flex items-center gap-6">
        <div className={`w-10 h-10 rounded-sm flex items-center justify-center transition-all ${isOpen ? 'bg-[#3C3633] dark:bg-black text-white shadow-lg shadow-[#3C3633]/20 dark:shadow-black/40' : 'bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 text-[#3C3633]/40 dark:text-[#F5F2ED]/40'}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className={`text-[10px] font-black uppercase tracking-widest ${isOpen ? 'text-[#3C3633] dark:text-[#F5F2ED]' : 'text-[#3C3633]/30 dark:text-[#F5F2ED]/30'}`}>{title}</span>
      </div>
      {isOpen ? <ChevronUp className="w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" /> : <ChevronDown className="w-4 h-4 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />}
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="px-8 pb-10 pt-4"
        >
          <div className="grid grid-cols-1 gap-8">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

export const RadiantCooling = ({ inputs, setInputs, userEmail }: RadiantCoolingProps) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ 'proj': true });
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const outputs = useMemo(() => calculateRadiantDynamics(inputs), [inputs]);

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      // Capture 3D Canvas
      const stageCanvas = document.querySelector('.radiant-3d-stage canvas') as HTMLCanvasElement;
      const stageImage = stageCanvas ? stageCanvas.toDataURL('image/png') : null;

      // Capture Charts
      const loadChart = document.querySelector('.load-distribution-chart canvas') as HTMLCanvasElement;
      const loadChartImage = loadChart ? loadChart.toDataURL('image/png') : null;

      const coolingChart = document.querySelector('.cooling-evolution-chart canvas') as HTMLCanvasElement;
      const coolingChartImage = coolingChart ? coolingChart.toDataURL('image/png') : null;

      await downloadRadiantPDF(
        inputs, 
        outputs, 
        userEmail || 'guest@veridion.edu',
        {
          stageImage,
          loadChartImage,
          coolingChartImage
        }
      );
    } catch (error) {
      console.error('Report generation failed', error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const updateInput = (key: keyof RadiantInputs, value: any) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const barData = {
    labels: ['TRADITIONAL PEAK', 'RADIANT OPTIMIZED'],
    datasets: [
      {
        label: 'Sensible Plant (kW)',
        data: [outputs.sensiblePeakKW, outputs.optimizedRadiantSizeKW],
        backgroundColor: ['#64748b', '#3b82f6'],
        borderRadius: 20,
      },
      {
        label: 'DOAS Latent (kW)',
        data: [0, outputs.doasLatentKW],
        backgroundColor: ['#94a3b8', '#10b981'],
        borderRadius: 20,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
        labels: {
          font: { size: 9, weight: 'bold' as const },
          usePointStyle: true,
          padding: 15,
          color: '#3C3633'
        }
      },
      tooltip: {
        backgroundColor: '#3C3633',
        titleFont: { size: 10, weight: 'bold' as const },
        bodyFont: { size: 10 },
        padding: 12,
        cornerRadius: 4,
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(60, 54, 51, 0.05)' },
        ticks: { font: { size: 9, weight: 'bold' as const }, color: '#3C3633' },
        title: { display: true, text: 'CAPACITY (kW)', font: { size: 8, weight: 'bold' as const }, color: '#3C3633' }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 9, weight: 'bold' as const }, color: '#3C3633' }
      }
    }
  };

  const lineData = {
    labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
    datasets: [
      {
        label: 'Air Systems Peak',
        data: [15, 12, 25, 65, 100, 95, 55, 30].map(v => (v / 100) * outputs.sensiblePeakKW),
        borderColor: '#cbd5e1',
        tension: 0.4,
        fill: true,
        backgroundColor: 'rgba(203, 213, 225, 0.1)',
      },
      {
        label: 'Radiant Flattened',
        data: [45, 42, 48, 55, 65, 60, 52, 48].map(v => (v / 100) * outputs.sensiblePeakKW),
        borderColor: '#3b82f6',
        borderWidth: 4,
        tension: 0.4,
      }
    ],
  };

  return (
    <div className="w-full space-y-12 pb-20">
      {/* 3D Visual Stage */}
      <div className="w-full h-[600px] relative rounded-sm overflow-hidden border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-inner bg-[#F5F2ED]/20 dark:bg-black/20 radiant-3d-stage">
        <RadiantCooling3D inputs={inputs} outputs={outputs} />
    <div className="absolute top-8 left-8 bg-white/90 dark:bg-[#242424]/90 backdrop-blur-xl border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 p-8 rounded-sm shadow-xl max-w-xs transition-all hover:scale-105">
          <div className="flex items-center gap-4 mb-4">
             <div className={`w-3 h-3 rounded-full animate-pulse ${outputs.condensationRisk ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-[#A9B388] shadow-[0_0_10px_rgba(169,179,136,0.5)]'}`} />
             <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Operational Envelope</span>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest mb-1">Peak Optimized Load</p>
              <p className="text-3xl font-black text-[#3C3633] dark:text-[#F5F2ED] leading-none">{outputs.optimizedRadiantSizeKW.toFixed(1)} <span className="text-xs font-bold opacity-30 tracking-widest uppercase">kW</span></p>
            </div>
            <div className="pt-4 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
              <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest mb-1">Daily Heat Removal</p>
              <p className="text-2xl font-black text-[#A9B388] leading-none">{outputs.dailyHeatRemovedKWh.toFixed(1)} <span className="text-xs font-bold opacity-30 tracking-widest uppercase">kWh</span></p>
            </div>
          </div>
          <p className="text-[9px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest leading-relaxed mt-6">Simulated Central Plant Load Distribution</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* INPUT INTERFACE PANEL */}
        <aside className="xl:col-span-4 space-y-10">
           <div className="bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm overflow-hidden divide-y divide-[#3C3633]/5 dark:divide-[#F5F2ED]/5 sticky top-12 max-h-[85vh] overflow-y-auto no-scrollbar">
             
             {/* SECTION 1: PROJECT INFO */}
             <CollapsibleSection title="1. Project" icon={Building2} isOpen={openSections['proj']} onToggle={() => toggleSection('proj')}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 uppercase tracking-widest flex items-center">
                      Typology <InputTooltip text="Affects internal heat gain benchmarks." />
                    </label>
                    <select 
                      value={inputs.typology}
                      onChange={(e) => updateInput('typology', e.target.value)}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black uppercase tracking-widest outline-none focus:ring-1 focus:ring-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]"
                    >
                      {['Residential', 'Office', 'Institutional', 'Commercial', 'Mixed-use', 'Hospitality', 'Healthcare', 'Industrial'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
             </CollapsibleSection>

             {/* SECTION 2: GEOMETRY */}
             <CollapsibleSection title="2. Geometry" icon={Maximize} isOpen={openSections['geom']} onToggle={() => toggleSection('geom')}>
                 <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Area (m²)</label>
                    <input 
                      type="number" value={inputs.area}
                      onChange={(e) => updateInput('area', parseFloat(e.target.value))}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">WWR (%)</label>
                    <input 
                      type="number" value={inputs.wwr}
                      onChange={(e) => updateInput('wwr', parseFloat(e.target.value))}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    />
                  </div>
                </div>
             </CollapsibleSection>

             {/* SECTION 3: CLIMATE */}
             <CollapsibleSection title="3. Climate" icon={CloudSun} isOpen={openSections['clim']} onToggle={() => toggleSection('clim')}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Outdoor (°C)</label>
                    <input 
                      type="number" value={inputs.outdoorTemp}
                      onChange={(e) => updateInput('outdoorTemp', parseFloat(e.target.value))}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Setpoint (°C)</label>
                    <input 
                      type="number" value={inputs.indoorTemp}
                      onChange={(e) => updateInput('indoorTemp', parseFloat(e.target.value))}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    />
                  </div>
                </div>
             </CollapsibleSection>

             {/* SECTION 4: ENVELOPE */}
             <CollapsibleSection title="4. Envelope" icon={Layers} isOpen={openSections['env']} onToggle={() => toggleSection('env')}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Facade Type</label>
                    <select 
                      value={inputs.envelopeType}
                      onChange={(e) => updateInput('envelopeType', e.target.value)}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black uppercase tracking-widest outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    >
                      {['Brick wall', 'AAC wall', 'Insulated wall', 'Cool roof', 'Green roof', 'Double Glazing', 'Triple Glazing', 'High Performance Facade'].map(t => <option key={t} value={t} className="dark:bg-[#1A1A1A]">{t}</option>)}
                    </select>
                  </div>
                </div>
             </CollapsibleSection>

             {/* SECTION 5-6: RADIANT & HYDRONIC */}
             <CollapsibleSection title="5. Configuration" icon={Waves} isOpen={openSections['sys']} onToggle={() => toggleSection('sys')}>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">System Surface</label>
                    <select 
                      value={inputs.systemType}
                      onChange={(e) => updateInput('systemType', e.target.value)}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black uppercase tracking-widest outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    >
                      {['Radiant ceiling', 'Radiant floor', 'Radiant wall', 'Hybrid radiant + DOAS'].map(t => <option key={t} value={t} className="dark:bg-[#1A1A1A]">{t}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Supply (°C)</label>
                      <input 
                        type="number" step="0.5" value={inputs.supplyTemp}
                        onChange={(e) => updateInput('supplyTemp', parseFloat(e.target.value))}
                        className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Delta T (K)</label>
                      <div className="w-full px-5 py-4 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40">
                         {(inputs.returnTemp - inputs.supplyTemp).toFixed(1)} K
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Pipe Spacing (mm)</label>
                    <input 
                      type="range" min="100" max="300" step="25" value={inputs.pipeSpacing}
                      onChange={(e) => updateInput('pipeSpacing', parseFloat(e.target.value))}
                      className="w-full h-2 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-lg appearance-none cursor-pointer accent-[#A9B388]"
                    />
                    <div className="flex justify-between text-[7px] font-bold text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase">
                      <span>100mm (High)</span>
                      <span>{inputs.pipeSpacing}mm</span>
                      <span>300mm (Low)</span>
                    </div>
                  </div>
                </div>
             </CollapsibleSection>

             {/* SECTION 7-8: LOADS & VENT */}
             <CollapsibleSection title="6. Specialized" icon={Zap} isOpen={openSections['vent']} onToggle={() => toggleSection('vent')}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase tracking-widest">Ventilation</label>
                    <select 
                      value={inputs.ventStrategy}
                      onChange={(e) => updateInput('ventStrategy', e.target.value)}
                      className="w-full px-5 py-4 bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm text-[13px] font-black uppercase outline-none text-[#3C3633] dark:text-[#F5F2ED]"
                    >
                      {['Natural ventilation', 'Mechanical ventilation', 'Hybrid ventilation', 'DOAS'].map(t => <option key={t} value={t} className="dark:bg-[#1A1A1A]">{t}</option>)}
                    </select>
                  </div>
                </div>
             </CollapsibleSection>

             {/* SECTION 9: SAFETY */}
             <CollapsibleSection title="7. Status" icon={ShieldAlert} isOpen={openSections['safe']} onToggle={() => toggleSection('safe')}>
                <div className="p-6 bg-[#3C3633] dark:bg-black rounded-sm text-white space-y-4 shadow-xl">
                   <div className="flex items-center gap-3">
                     <div className={`w-2 h-2 rounded-full ${outputs.condensationRisk ? 'bg-red-500 animate-ping' : 'bg-green-400'}`} />
                     <span className="text-[10px] font-black uppercase tracking-widest">
                        {outputs.condensationRisk ? 'Risk: Condensation' : 'Status: Optimal'}
                     </span>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <p className="text-[8px] font-bold text-white/30 uppercase">Dew Point</p>
                       <p className="text-xl font-black">{outputs.dewPointTemp.toFixed(1)}°C</p>
                     </div>
                     <div>
                       <p className="text-[8px] font-bold text-white/30 uppercase">Margins</p>
                       <p className="text-xl font-black">{(inputs.supplyTemp - outputs.dewPointTemp).toFixed(1)}K</p>
                     </div>
                   </div>
                </div>
             </CollapsibleSection>

           </div>
           
           <div className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex items-center justify-between group cursor-pointer hover:bg-[#FAF9F6] dark:hover:bg-[#1A1A1A] transition-all shadow-sm">
              <div className="flex items-center gap-6">
                <div className="w-10 h-10 bg-[#3C3633]/5 dark:bg-[#F5F2ED]/5 rounded-sm flex items-center justify-center text-[#3C3633]/40 dark:text-[#F5F2ED]/40 group-hover:bg-[#3C3633] dark:group-hover:bg-black group-hover:text-white transition-all shadow-sm font-black text-xs">?</div>
                <div>
                  <h4 className="text-[10px] font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-widest">Nomenclature</h4>
                  <p className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">Technical Terminology Guide</p>
                </div>
              </div>
           </div>
        </aside>

        {/* ANALYTICS DASHBOARD GRID */}
        <main className="xl:col-span-8 flex flex-col gap-10">
          
          {/* Top Level Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             <motion.div 
               whileHover={{ y: -8 }}
               className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-xl shadow-[#3C3633]/5 dark:shadow-black/40 relative overflow-hidden group"
             >
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#A9B388]/5 rounded-bl-[80px] group-hover:bg-[#A9B388]/10 transition-all duration-700" />
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-[#3C3633] dark:bg-black rounded-sm flex items-center justify-center text-[#F5F2ED] shadow-xl shadow-[#3C3633]/20 dark:shadow-black/40">
                    <Activity className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-[0.3em] font-display">Thermal Flux</span>
                </div>
                <div className="grid grid-cols-2 gap-8 relative z-10">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] leading-none">{((outputs.sensiblePeakKW * 1000) / inputs.area).toFixed(1)}</span>
                      <span className="text-[10px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">W/m²</span>
                    </div>
                    <p className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">Peak Intensity</p>
                  </div>
                  <div className="space-y-1 pt-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black tracking-tighter text-[#A9B388] leading-none">{outputs.dailyHeatRemovedKWh.toFixed(1)}</span>
                      <span className="text-[10px] font-black text-[#A9B388]/40 uppercase tracking-widest">kWh</span>
                    </div>
                    <p className="text-[8px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">Daily Heat Removed</p>
                  </div>
                </div>
             </motion.div>

             <motion.div 
               whileHover={{ y: -8 }}
               className="bg-[#3C3633] p-10 rounded-sm text-[#F5F2ED] shadow-2xl relative overflow-hidden group"
             >
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#A9B388]/10 rounded-bl-[80px] transition-all duration-700 group-hover:scale-125" />
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-[#A9B388] rounded-sm flex items-center justify-center text-[#3C3633] shadow-xl shadow-[#A9B388]/20">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-black text-[#A9B388] uppercase tracking-[0.3em] font-display">Carbon Yield</span>
                </div>
                <div className="space-y-2 relative z-10">
                  <div className="flex items-baseline gap-3">
                    <span className="text-7xl font-black tracking-tighter text-[#F5F2ED] leading-none">{outputs.annualCarbonSavingTonnes.toFixed(1)}</span>
                    <span className="text-sm font-black text-[#F5F2ED]/40 uppercase tracking-widest">tCO₂</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#F5F2ED]/30 uppercase tracking-widest pt-4">Yearly GHG Mitigation potential</p>
                </div>
             </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-white dark:bg-[#242424] p-12 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm transition-all hover:shadow-xl hover:shadow-[#3C3633]/5 dark:hover:shadow-black/40">
               <div className="flex justify-between items-center mb-10">
                 <h4 className="text-[11px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.4em]">Capacity Bifurcation</h4>
                 <ThermometerSnowflake className="w-6 h-6 text-[#A9B388]" />
               </div>
                <div className="h-[300px] load-distribution-chart">
                  <Bar 
                     data={barData} 
                    options={chartOptions} 
                 />
               </div>
            </div>

            <div className="bg-white dark:bg-[#242424] p-12 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm transition-all hover:shadow-xl hover:shadow-[#3C3633]/5 dark:hover:shadow-black/40">
               <div className="flex justify-between items-center mb-10">
                 <h4 className="text-[11px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.4em]">Load Normalization</h4>
                 <Cpu className="w-6 h-6 text-[#3C3633]/20 dark:text-[#F5F2ED]/20" />
               </div>
               <div className="h-[300px] cooling-evolution-chart">
                 <Line 
                    data={lineData} 
                    options={{
                       ...chartOptions,
                       scales: {
                         ...chartOptions.scales,
                         y: {
                           ...chartOptions.scales.y,
                           title: { display: true, text: 'NORMALIZED LOAD (%)', font: { size: 8, weight: 'bold' as const }, color: '#3C3633' }
                         }
                       }
                    }} 
                 />
               </div>
            </div>
          </div>

          {/* Component Readout Matrix */}
          <div className="bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 overflow-hidden shadow-sm">
             <div className="p-10 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex flex-wrap items-center justify-between gap-6 bg-[#FAF9F6] dark:bg-[#1A1A1A]">
               <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-[#3C3633] dark:bg-black rounded-sm flex items-center justify-center text-[#F5F2ED] font-display font-black shadow-xl text-lg">R</div>
                <h3 className="text-[14px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED] leading-none">Radiant Specification Matrix</h3>
               </div>
               <div className="flex gap-10">
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-[#3b82f6]" />
                   <span className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Active Removal</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-[#A9B388]" />
                   <span className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Efficiency Peak</span>
                 </div>
               </div>
             </div>
             <div className="p-12 grid grid-cols-2 md:grid-cols-4 gap-12">
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase block mb-1">Radiant Yield</span>
                  <span className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] leading-none tracking-tighter">{outputs.radiantCapacityPerSqm.toFixed(1)}</span>
                  <span className="text-[10px] font-black text-[#A9B388] uppercase ml-3 tracking-widest">W/m²</span>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase block mb-1">Hydronic Demand</span>
                  <span className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] leading-none tracking-tighter">{outputs.totalWaterFlowLPH.toFixed(0)}</span>
                  <span className="text-[10px] font-black text-[#A9B388] uppercase ml-3 tracking-widest">LPH</span>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase block mb-1">Mass Leverage</span>
                  <span className="text-4xl font-black text-[#A9B388] leading-none tracking-tighter">{outputs.savingsPercentage.toFixed(1)}%</span>
                  <span className="text-[10px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase ml-3 tracking-widest italic font-display">SHIFT</span>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase block mb-1">Energy Saving</span>
                  <span className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] leading-none tracking-tighter">{outputs.annualEnergySavingMWh.toFixed(1)}</span>
                  <span className="text-[10px] font-black text-[#A9B388] uppercase ml-3 tracking-widest">MWh</span>
                </div>
             </div>
          </div>

          <div className="p-12 bg-[#3C3633] dark:bg-black rounded-sm text-[#F5F2ED] flex flex-col md:flex-row items-center gap-12 shadow-[0_30px_60px_-15px_rgba(60,54,51,0.4)] dark:shadow-black/60 transition-all hover:scale-[1.01] group relative overflow-hidden">
             <div className="absolute top-0 right-0 w-96 h-96 bg-[#A9B388]/5 rounded-full -mr-48 -mt-48 transition-all duration-700 group-hover:scale-150" />
             <div className="flex-1 relative z-10">
               <h4 className="text-[10px] font-black uppercase tracking-[0.4em] mb-8 opacity-40 font-display">Performance Narrative</h4>
               <p className="text-4xl font-black leading-tight tracking-tight">
                 NZEB analysis confirms a <span className="text-[#A9B388]">{(outputs.traditionalSizeKW - outputs.optimizedRadiantSizeKW).toFixed(1)} kW</span> downsizing of chillers using <span className="text-[#A9B388] border-b-2 border-[#A9B388]/20">{inputs.systemType}</span> mass-coupling.
               </p>
             </div>
             <motion.button 
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={handleGenerateReport}
               disabled={isGeneratingReport}
               className="px-12 py-6 bg-[#A9B388] text-[#3C3633] rounded-sm font-black text-[12px] tracking-[0.2em] uppercase shadow-2xl shadow-[#A9B388]/20 relative z-10 hover:bg-[#98b375] transition-all flex items-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {isGeneratingReport ? (
                 <>
                   <Loader2 className="w-4 h-4 animate-spin" />
                   Structuring...
                 </>
               ) : (
                 <>
                   <FileDown className="w-5 h-5" />
                   Generate Report
                 </>
               )}
             </motion.button>
          </div>

          <div className="bg-[#FAF9F6] dark:bg-[#1A1A1A] p-12 border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 rounded-sm">
             <h4 className="text-[11px] font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-[0.4em] mb-10">Technical Nomenclature Index</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
               {[
                 { term: 'KW (Power)', def: 'Instantaneous rate of heat removal. 1 kW = 1000 Watts of thermal energy transfer.' },
                 { term: 'KWh (Energy)', def: 'Total energy removed over time. Used for daily or annual consumption benchmarks.' },
                 { term: 'COP', def: 'Coefficient of Performance. The ratio of cooling provided to electrical energy consumed.' },
                 { term: 'Sensible Load', def: 'Heat energy that results in a temperature change of the air within the space.' },
                 { term: 'Latent Load', def: 'Heat energy associated with atmospheric moisture (humidity) removal.' },
                 { term: 'WWR', def: 'Window-to-Wall Ratio. The percentage of glazing relative to the total envelope area.' },
                 { term: 'DOAS', def: 'Dedicated Outdoor Air System. Handles 100% of the fresh air and latent moisture removal.' },
                 { term: 'TABS', def: 'Thermally Activated Building Systems. Radiant systems embedded in structural slabs.' },
                 { term: 'Delta T', def: 'The temperature difference between supply and return water in the hydronic loop.' }
               ].map((item, i) => (
                 <div key={i} className="space-y-2">
                   <p className="text-[10px] font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-widest">{item.term}</p>
                   <p className="text-[9px] font-medium text-[#3C3633]/60 dark:text-[#F5F2ED]/60 leading-relaxed uppercase tracking-tight italic line-clamp-2 hover:line-clamp-none transition-all">{item.def}</p>
                 </div>
               ))}
             </div>
          </div>

        </main>
      </div>
    </div>
  );
};
