
import React, { useMemo } from 'react';
import { WasteInputs, WasteOutputs, calculateWasteDynamics } from '../../lib/wasteMath';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { Trash2, Recycle, Flower2, Zap, Factory } from 'lucide-react';
import { motion } from 'motion/react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface WasteManagementProps {
  inputs: WasteInputs;
  setInputs: React.Dispatch<React.SetStateAction<WasteInputs>>;
}

export const WasteManagement = ({ inputs, setInputs }: WasteManagementProps) => {
  const outputs = useMemo(() => calculateWasteDynamics(inputs), [inputs]);

  const distributionData = {
    labels: ['Organic Yield', 'Circular Content', 'Terminal Waste'],
    datasets: [{
      data: [outputs.compostableKG, outputs.recyclableKG, outputs.landfillKG],
      backgroundColor: ['#A9B388', '#3C3633', '#3C363320'],
      borderWidth: 0,
    }]
  };

  return (
    <div className="w-full space-y-12">
      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-[#242424] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
          <Trash2 className="w-6 h-6 text-[#3C3633]/20 dark:text-[#F5F2ED]/20 mb-6" />
          <p className="text-[10px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.2em]">Daily Egress</p>
          <h3 className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] tracking-tighter">{outputs.totalDailyWasteKG.toFixed(0)} <span className="text-xs opacity-20 ml-2">kg</span></h3>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#A9B388] p-10 rounded-sm text-white shadow-xl">
          <Flower2 className="w-6 h-6 text-white mb-6" />
          <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em]">Bio-Organic Yield</p>
          <h3 className="text-4xl font-black italic tracking-tighter">{outputs.compostableKG.toFixed(0)} <span className="text-xs opacity-40 ml-2">kg</span></h3>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#3C3633] dark:bg-black p-10 rounded-sm text-white shadow-xl dark:shadow-black/60">
          <Recycle className="w-6 h-6 text-[#A9B388] mb-6" />
          <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Circular Recovery</p>
          <h3 className="text-4xl font-black italic tracking-tighter">{outputs.recyclableKG.toFixed(0)} <span className="text-xs text-[#A9B388] opacity-60 ml-2">kg</span></h3>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-[#FAF9F6] dark:bg-[#1A1A1A] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
          <Zap className="w-6 h-6 text-[#A9B388] mb-6" />
          <p className="text-[10px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.2em]">Energetic Potential</p>
          <h3 className="text-4xl font-black text-[#3C3633] dark:text-[#F5F2ED] tracking-tighter">{outputs.energyPotentialKWh.toFixed(1)} <span className="text-xs opacity-20 ml-2">kWh</span></h3>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white dark:bg-[#242424] p-12 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 h-[450px] shadow-sm">
          <h4 className="text-[11px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-[0.4em] mb-10">Stream Distribution Matrix</h4>
          <Pie data={distributionData} options={{ 
            responsive: true, 
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: { font: { size: 10, weight: 'bold' }, usePointStyle: true, padding: 25, color: '#A9B388' }
              }
            }
          }} />
        </div>
        <div className="bg-[#3C3633] dark:bg-black p-12 rounded-sm text-white flex flex-col justify-center relative overflow-hidden shadow-2xl dark:shadow-black/60">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#A9B388]/10 blur-3xl -mr-32 -mt-32" />
          <Factory className="w-10 h-10 text-[#A9B388] mb-8" />
          <h4 className="text-3xl font-black italic tracking-tighter mb-6 uppercase">Topological Circularity</h4>
          <p className="text-[13px] font-black text-white/40 dark:text-white/40 leading-relaxed uppercase italic">
            By optimizing bifurcation at the source, we are diverting <span className="text-[#A9B388]">{( (outputs.compostableKG + outputs.recyclableKG) / outputs.totalDailyWasteKG * 100 ).toFixed(0)}%</span> of total egress from terminal landfilling, directly feeding urban bio-energy and circular manufacturing loops.
          </p>
        </div>
      </div>

      {/* Inputs Section */}
      <div className="bg-[#FAF9F6] dark:bg-[#1A1A1A] p-12 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-[#3C3633]/60 dark:text-[#F5F2ED]/60 uppercase tracking-[0.2em]">Population Index</label>
            <span className="text-xs font-black text-[#A9B388]">{inputs.population}</span>
          </div>
          <input 
            type="range" min="100" max="10000" step="100" value={inputs.population} 
            onChange={(e) => setInputs({...inputs, population: parseInt(e.target.value)})} 
            className="w-full h-1.5 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]" 
          />
        </div>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-[#3C3633]/60 dark:text-[#F5F2ED]/60 uppercase tracking-[0.2em]">Generation Coeff.</label>
            <span className="text-xs font-black text-[#A9B388]">{inputs.wastePerCapita} kg</span>
          </div>
          <input 
            type="range" min="0.1" max="2.0" step="0.1" value={inputs.wastePerCapita} 
            onChange={(e) => setInputs({...inputs, wastePerCapita: parseFloat(e.target.value)})} 
            className="w-full h-1.5 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]" 
          />
        </div>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-[#3C3633]/60 dark:text-[#F5F2ED]/60 uppercase tracking-[0.2em]">Organic Fraction (%)</label>
            <span className="text-xs font-black text-[#A9B388]">{inputs.organicRate}%</span>
          </div>
          <input 
            type="range" min="10" max="80" step="1" value={inputs.organicRate} 
            onChange={(e) => setInputs({...inputs, organicRate: parseInt(e.target.value)})} 
            className="w-full h-1.5 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]" 
          />
        </div>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-[#3C3633]/60 dark:text-[#F5F2ED]/60 uppercase tracking-[0.2em]">Recycling Index (%)</label>
            <span className="text-xs font-black text-[#A9B388]">{inputs.recyclingRate}%</span>
          </div>
          <input 
            type="range" min="5" max="50" step="1" value={inputs.recyclingRate} 
            onChange={(e) => setInputs({...inputs, recyclingRate: parseInt(e.target.value)})} 
            className="w-full h-1.5 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-sm appearance-none cursor-pointer accent-[#A9B388]" 
          />
        </div>
      </div>
    </div>
  );
};
