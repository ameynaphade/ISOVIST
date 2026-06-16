import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis, AreaChart, Area, CartesianGrid } from 'recharts';
import { Droplets, Recycle, BarChart3, Settings, ShieldAlert, CloudRain, Activity, Download, FileText, Users, Building, Map, CheckCircle, Lightbulb, ArrowRight, Target, Zap, Award, TrendingDown, Leaf, Bot, Loader2, BookOpen, MessageSquare, Send, X, Sprout } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- MOCK DATABASE & STANDARDS ---
const STANDARDS = {
  'Design Case': { wc: 6, urinal: 4, basin: 6, shower: 10 },
  'NBC Baseline (India)': { wc: 6, urinal: 4, basin: 6, shower: 10 },
  'IGBC / LEED Baseline': { wc: 6, urinal: 4, basin: 8.3, shower: 9.5 },
  'ECBC / GRIHA 3-Star': { wc: 4.5, urinal: 3, basin: 4, shower: 8 },
  'Super ECBC / GRIHA 5-Star': { wc: 3, urinal: 1.5, basin: 2, shower: 6 },
};

const TYPOLOGIES = {
  'Office Tower': { wcUses: 1.5, urinalUses: 1.0, basinMins: 0.5, showerMins: 0, days: 260 },
  'Residential Complex': { wcUses: 3.0, urinalUses: 0, basinMins: 1.5, showerMins: 8, days: 365 },
  'Hotel': { wcUses: 4.0, urinalUses: 1.0, basinMins: 2.0, showerMins: 10, days: 365 },
  'Mall': { wcUses: 1.0, urinalUses: 0.5, basinMins: 0.25, showerMins: 0, days: 365 },
};

const FIRE_HAZARDS = {
  'Light Hazard': { static: 50, pump: 900, hydrants: 5 },
  'Ordinary Hazard (Group I)': { static: 100, pump: 2280, hydrants: 10 },
  'Ordinary Hazard (Group II)': { static: 150, pump: 2850, hydrants: 15 },
  'High Hazard': { static: 200, pump: 4500, hydrants: 20 },
};

const STP_DESCRIPTIONS = {
  'SBR / MBBR': 'Sequencing Batch Reactors (SBR) and Moving Bed Biofilm Reactors (MBBR) are highly robust, proven aerobic processes that utilize suspended growth or floating media to break down organic loads effectively.',
  'MBR (Membrane)': 'Membrane Bioreactors (MBR) combine biological treatment with microfiltration membranes, producing exceptionally high-quality effluent with a highly compact physical footprint.',
  'Constructed Wetland': 'Nature-based phytoremediation systems utilizing aquatic plants and specific substrates to treat wastewater naturally with near-zero operational energy requirements.'
};

// --- GEMINI API INTEGRATION ---
const callGemini = async (prompt: string) => {
  try {
    const response = await fetch('/api/gemini', {
      method: "POST",
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt,
        systemPrompt: "You are a Senior MEP Engineer and Green Building Consultant. Provide concise, highly technical, actionable advice. Avoid fluff.",
        model: "gemini-flash-latest"
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || "Local api server error proxying Gemini request.");
    }

    const data = await response.json();
    return data.text || "No response generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return error?.message || "Gemini API Key is invalid or missing, or connection link failed. Please check your environment variables.";
  }
};

// --- REUSABLE SVG DIAGRAM COMPONENTS (For both Screen and Print) ---
const TankInfographicSVG = ({ freshWaterRequired, wwGen, reusedForFlushing, stpIrrigationVol, currentDemand }: any) => (
  <svg viewBox="0 0 400 160" className="w-full h-full drop-shadow-md overflow-visible">
    <line x1="20" y1="120" x2="380" y2="120" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
    {[
      { label1: "Fresh Water", label2: "(Supply)", vol: freshWaterRequired, color: "#38bdf8", x: 40 },
      { label1: "Grey Water", label2: "(Collected)", vol: wwGen.grey, color: "#94a3b8", x: 130 },
      { label1: "Black Water", label2: "(Collected)", vol: wwGen.black, color: "#475569", x: 220 },
      { label1: "Treated", label2: "(Reused)", vol: reusedForFlushing + stpIrrigationVol, color: "#10b981", x: 310 }
    ].map((tank, i) => {
      const maxScale = Math.max(currentDemand.total, 1);
      const height = 80;
      const fillH = Math.min(1, tank.vol / maxScale) * height; 
      const yStart = 120 - height;
      return (
        <g key={i} transform={`translate(${tank.x}, ${yStart})`}>
          <path d={`M 0 0 L 0 ${height-2} A 2 2 0 0 0 2 ${height} L 48 ${height} A 2 2 0 0 0 50 ${height-2} L 50 0`} fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          {fillH > 0 && <path d={`M 1.5 ${height - fillH} L 1.5 ${height-2} A 1.5 1.5 0 0 0 3 ${height-1.5} L 47 ${height-1.5} A 1.5 1.5 0 0 0 48.5 ${height-2} L 48.5 ${height - fillH} Z`} fill={tank.color} opacity="0.8" />}
          <text x="25" y="-18" fontSize="10" fill="#cbd5e1" textAnchor="middle" fontWeight="bold">{tank.label1}</text>
          <text x="25" y="-6" fontSize="9" fill="#64748b" textAnchor="middle">{tank.label2}</text>
          <text x="25" y={height + 15} fontSize="11" fill={tank.color} textAnchor="middle" fontWeight="bold" fontFamily="monospace">
            {(tank.vol * 1000).toLocaleString(undefined, {maximumFractionDigits:0})} L
          </text>
        </g>
      )
    })}
  </svg>
);

const STPDiagramSVG = ({ stpTech }: { stpTech: string }) => (
  <svg viewBox="0 0 500 150" className="w-full h-full max-h-[160px] drop-shadow-md">
    <path d="M 0 50 L 40 50" stroke="#64748b" strokeWidth="6" fill="none" />
    <path d="M 70 80 L 100 80" stroke="#475569" strokeWidth="4" fill="none" />
    <path d="M 160 80 L 190 80" stroke="#475569" strokeWidth="4" fill="none" />
    <path d="M 270 80 L 300 80" stroke="#475569" strokeWidth="4" fill="none" />
    <path d="M 360 80 L 390 80" stroke="#475569" strokeWidth="4" fill="none" />
    <path d="M 440 80 L 470 80" stroke="#0ea5e9" strokeWidth="4" fill="none" />
    <path d="M 470 80 L 500 80" stroke="#10b981" strokeWidth="6" fill="none" />
    <rect x="40" y="40" width="30" height="70" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="2" />
    <line x1="55" y1="40" x2="55" y2="110" stroke="#64748b" strokeWidth="2" strokeDasharray="3,3" />
    <text x="55" y="130" fontSize="10" fill="#94a3b8" textAnchor="middle">Bar Screen</text>
    <rect x="100" y="50" width="60" height="60" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="2" />
    <rect x="100" y="70" width="60" height="40" rx="0" fill="#0284c7" fillOpacity="0.3" />
    <text x="130" y="130" fontSize="10" fill="#94a3b8" textAnchor="middle">Equalization</text>
    <rect x="190" y="40" width="80" height="70" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
    <rect x="190" y="60" width="80" height="50" rx="0" fill="#0284c7" fillOpacity="0.4" />
    <circle cx="210" cy="95" r="3" fill="#38bdf8" className="animate-ping" style={{animationDuration: '2s'}}/>
    <circle cx="230" cy="85" r="3" fill="#38bdf8" className="animate-ping" style={{animationDuration: '2.5s'}}/>
    <circle cx="250" cy="90" r="3" fill="#38bdf8" className="animate-ping" style={{animationDuration: '3s'}}/>
    <text x="230" y="130" fontSize="10" fill="#38bdf8" textAnchor="middle">Bioreactor (Aeration)</text>
    <path d="M 300 40 L 360 40 L 360 70 L 345 110 L 315 110 L 300 70 Z" fill="#1e293b" stroke="#334155" strokeWidth="2" />
    <path d="M 300 70 L 360 70 L 345 110 L 315 110 Z" fill="#0284c7" fillOpacity="0.4" />
    <text x="330" y="130" fontSize="10" fill="#94a3b8" textAnchor="middle">Clarifier</text>
    <rect x="390" y="50" width="50" height="60" rx="3" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
    <rect x="390" y="70" width="50" height="40" rx="0" fill="#10b981" fillOpacity="0.3" />
    <line x1="415" y1="50" x2="415" y2="110" stroke="#34d399" strokeWidth="1" />
    <text x="415" y="130" fontSize="10" fill="#10b981" textAnchor="middle">Tertiary/UV</text>
    <text x="230" y="25" fontSize="12" fill="#e2e8f0" textAnchor="middle" fontWeight="bold">{stpTech} Process</text>
  </svg>
);

const RWHDiagramSVG = ({ catchmentArea }: { catchmentArea: number }) => (
  <svg viewBox="0 0 500 240" className="w-full h-full drop-shadow-lg font-sans">
    <defs>
      <pattern id="gravel" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.5" fill="#475569" />
        <circle cx="8" cy="7" r="2" fill="#334155" />
        <circle cx="2" cy="8" r="1" fill="#64748b" />
      </pattern>
    </defs>
    <line x1="20" y1="140" x2="480" y2="140" stroke="#334155" strokeWidth="1.5" strokeDasharray="6,4" />
    <text x="475" y="135" fontSize="9" fill="#64748b" textAnchor="end" letterSpacing="1">GROUND LEVEL</text>
    <polygon points="40,80 120,40 150,45 70,85" fill="#1e293b" stroke="#475569" strokeWidth="1" />
    <path d="M 70 85 L 150 45 L 155 55 L 75 95 Z" fill="#0f172a" />
    <path d="M 80 20 L 75 30 M 100 10 L 95 20 M 120 20 L 115 30" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    <text x="95" y="15" fontSize="10" fill="#cbd5e1" textAnchor="middle" fontWeight="bold">Catchment Area</text>
    <text x="95" y="27" fontSize="8" fill="#94a3b8" textAnchor="middle">({catchmentArea} sq.m)</text>
    <path d="M 70 90 L 75 95 L 155 55" fill="none" stroke="#94a3b8" strokeWidth="2" />
    <path d="M 75 95 L 75 120 L 160 120" fill="none" stroke="#475569" strokeWidth="5" />
    <path d="M 75 95 L 75 120 L 160 120" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,4" className="animate-pulse" />
    <text x="90" y="112" fontSize="8" fill="#94a3b8">Gutter & Downpipe</text>
    <path d="M 160 120 L 160 170" fill="none" stroke="#475569" strokeWidth="5" />
    <rect x="157" y="168" width="6" height="4" fill="#94a3b8" />
    <text x="150" y="185" fontSize="9" fill="#94a3b8" textAnchor="end">First Flush</text>
    <text x="150" y="195" fontSize="9" fill="#94a3b8" textAnchor="end">Diverter</text>
    <path d="M 152 180 L 158 170" stroke="#64748b" strokeWidth="1" />
    <path d="M 160 120 L 220 120" fill="none" stroke="#475569" strokeWidth="5" />
    <rect x="220" y="100" width="70" height="90" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
    <rect x="222" y="140" width="66" height="20" fill="#78716c" opacity="0.4" />
    <rect x="222" y="160" width="66" height="28" fill="url(#gravel)" />
    <rect x="222" y="125" width="66" height="15" fill="#38bdf8" opacity="0.2" />
    <text x="255" y="90" fontSize="10" fill="#cbd5e1" textAnchor="middle" fontWeight="bold">Filtration Chamber</text>
    <text x="255" y="153" fontSize="8" fill="#e2e8f0" textAnchor="middle">Sand Media</text>
    <text x="255" y="178" fontSize="8" fill="#e2e8f0" textAnchor="middle">Gravel Bed</text>
    <path d="M 290 170 L 350 170" fill="none" stroke="#475569" strokeWidth="5" />
    <path d="M 290 170 L 350 170" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4,4" className="animate-pulse" />
    <rect x="350" y="110" width="80" height="110" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="2" strokeDasharray="6,3" />
    <rect x="352" y="150" width="76" height="68" rx="2" fill="#0ea5e9" opacity="0.15" />
    <path d="M 352 150 Q 370 145 390 150 T 428 150" fill="none" stroke="#0ea5e9" strokeWidth="1" opacity="0.6"/>
    <text x="390" y="100" fontSize="11" fill="#10b981" textAnchor="middle" fontWeight="bold">Recharge Pit</text>
    <text x="390" y="125" fontSize="8" fill="#94a3b8" textAnchor="middle" letterSpacing="0.5">NOMENCLATURE SIZING</text>
    <text x="390" y="140" fontSize="11" fill="#e2e8f0" textAnchor="middle" fontFamily="monospace">Ø 2.0m × 3.0m</text>
    <g stroke="#38bdf8" strokeWidth="1.5" opacity="0.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M 340 180 L 330 180 L 335 175 M 330 180 L 335 185" />
      <path d="M 340 200 L 330 200 L 335 195 M 330 200 L 335 205" />
      <path d="M 440 180 L 450 180 L 445 175 M 450 180 L 445 185" />
      <path d="M 440 200 L 450 200 L 445 195 M 450 200 L 445 205" />
      <path d="M 390 225 L 390 235 L 385 230 M 390 235 L 395 230" />
    </g>
    <text x="390" y="210" fontSize="9" fill="#38bdf8" textAnchor="middle" opacity="0.9">Percolation to</text>
    <text x="390" y="220" fontSize="9" fill="#38bdf8" textAnchor="middle" opacity="0.9">Aquifer</text>
  </svg>
);

const FireSchematicSVG = ({ fireHazardDetails }: any) => (
  <svg viewBox="0 0 500 260" className="w-full h-full drop-shadow-lg font-sans">
    <defs>
      <pattern id="brick" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="#0f172a" />
        <path d="M 0 5 L 10 5 M 5 5 L 5 10 M 0 0 L 0 5" fill="none" stroke="#1e293b" strokeWidth="0.5" />
      </pattern>
    </defs>
    {[70, 120, 170].map((y, i) => (
      <g key={y}>
        <line x1="20" y1={y} x2="480" y2={y} stroke="#334155" strokeWidth="1" strokeDasharray="4,4" />
        <text x="475" y={y - 5} fontSize="8" fill="#64748b" textAnchor="end">Level {3 - i}</text>
      </g>
    ))}
    <line x1="20" y1="220" x2="480" y2="220" stroke="#475569" strokeWidth="2" />
    <text x="475" y="215" fontSize="8" fill="#94a3b8" textAnchor="end">Ground Level</text>
    <rect x="25" y="230" width="160" height="45" rx="3" fill="url(#brick)" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4,2" />
    <rect x="27" y="240" width="156" height="33" fill="#0ea5e9" opacity="0.2" />
    <text x="105" y="255" fontSize="10" fill="#f43f5e" textAnchor="middle" fontWeight="bold">Static Fire Storage</text>
    <text x="105" y="267" fontSize="11" fill="#e2e8f0" textAnchor="middle" fontFamily="monospace">{fireHazardDetails.static} kL</text>
    <rect x="205" y="220" width="80" height="55" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1" />
    <text x="245" y="230" fontSize="9" fill="#cbd5e1" textAnchor="middle" fontWeight="bold">Fire Pump Room</text>
    <rect x="230" y="240" width="25" height="15" rx="2" fill="#e11d48" />
    <circle cx="230" cy="247.5" r="8" fill="#be123c" />
    <text x="245" y="265" fontSize="8" fill="#f43f5e" textAnchor="middle">Main Pump</text>
    <text x="245" y="272" fontSize="8" fill="#e2e8f0" textAnchor="middle">{fireHazardDetails.pump} LPM</text>
    <rect x="212" y="238" width="10" height="10" rx="1" fill="#fb923c" />
    <text x="217" y="255" fontSize="7" fill="#fb923c" textAnchor="middle">Jockey</text>
    <path d="M 255 245 L 350 245 L 350 30" fill="none" stroke="#f43f5e" strokeWidth="5" />
    <path d="M 255 245 L 350 245 L 350 30" fill="none" stroke="#fda4af" strokeWidth="2" strokeDasharray="6,6" className="animate-pulse" />
    <circle cx="350" cy="25" r="4" fill="#cbd5e1" />
    {[50, 100, 150].map((y, i) => (
      <g key={`branch-${i}`}>
        <path d={`M 350 ${y} L 120 ${y}`} fill="none" stroke="#f43f5e" strokeWidth="2.5" />
        <rect x="330" y={y-4} width="6" height="8" fill="#fb923c" />
        <rect x="300" y={y-15} width="12" height="15" fill="#e11d48" stroke="#be123c" strokeWidth="1" />
        {[150, 190, 230, 270].map((sx) => (
          <g key={`sprinkler-${sx}-${y}`}>
            <line x1={sx} y1={y} x2={sx} y2={y+8} stroke="#f43f5e" strokeWidth="1.5" />
            <polygon points={`${sx-3},${y+8} ${sx+3},${y+8} ${sx},${y+12}`} fill="#fbbf24" />
          </g>
        ))}
      </g>
    ))}
  </svg>
);

const MacroFlowSVG = ({ currentDemand, freshWaterRequired, rainVolDaily, stpCapacity, reusedForFlushing, stpIrrigationVol, rwhIrrigationVol }: any) => (
  <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="gradFlow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0ea5e9" />
      </linearGradient>
      <linearGradient id="gradGrey" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#10b981" />
      </linearGradient>
    </defs>
    <path d="M 50 60 C 120 60, 150 100, 220 100" fill="none" stroke="url(#gradFlow)" strokeWidth="12" strokeOpacity="0.4" />
    <path d="M 50 140 C 120 140, 150 100, 220 100" fill="none" stroke="#475569" strokeWidth="8" strokeOpacity="0.5" />
    <path d="M 220 100 C 280 100, 320 60, 350 60" fill="none" stroke="url(#gradGrey)" strokeWidth="10" strokeOpacity="0.6" />
    <path d="M 220 100 C 280 100, 320 140, 350 140" fill="none" stroke="#10b981" strokeWidth="4" strokeOpacity="0.8" strokeDasharray="4,4" />
    <rect x="10" y="45" width="60" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1"/>
    <text x="40" y="60" fontSize="10" fill="#e2e8f0" textAnchor="middle" dominantBaseline="middle">Freshwater</text>
    <text x="40" y="70" fontSize="8" fill="#94a3b8" textAnchor="middle">{(freshWaterRequired).toFixed(0)} kLD</text>
    <rect x="10" y="125" width="60" height="30" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1"/>
    <text x="40" y="140" fontSize="10" fill="#e2e8f0" textAnchor="middle" dominantBaseline="middle">Rainwater</text>
    <text x="40" y="150" fontSize="8" fill="#94a3b8" textAnchor="middle">{rainVolDaily.toFixed(1)} kLD</text>
    <circle cx="220" cy="100" r="25" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
    <text x="220" y="97" fontSize="10" fill="#e2e8f0" textAnchor="middle">STP</text>
    <text x="220" y="108" fontSize="8" fill="#10b981" textAnchor="middle">{stpCapacity}kLD</text>
    <rect x="330" y="45" width="60" height="30" rx="4" fill="#0f172a" stroke="#0ea5e9" strokeWidth="1"/>
    <text x="360" y="60" fontSize="10" fill="#e2e8f0" textAnchor="middle" dominantBaseline="middle">Demand</text>
    <text x="360" y="70" fontSize="8" fill="#94a3b8" textAnchor="middle">{currentDemand.total.toFixed(1)} kLD</text>
    <rect x="330" y="125" width="60" height="30" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="1"/>
    <text x="360" y="137" fontSize="10" fill="#e2e8f0" textAnchor="middle" dominantBaseline="middle">Reuse</text>
    <text x="360" y="148" fontSize="8" fill="#10b981" textAnchor="middle">{(reusedForFlushing + stpIrrigationVol + rwhIrrigationVol).toFixed(1)} kLD</text>
  </svg>
);


// --- COMPONENTS ---
const Card = ({ title, icon: Icon, children, className = "" }: any) => (
  <div className={`bg-[#131b26] border border-slate-700/50 rounded-xl overflow-hidden shadow-xl flex flex-col ${className}`}>
    <div className="bg-[#1a2332] px-4 py-3 border-b border-slate-700/50 flex items-center gap-2">
      {Icon && <Icon className="w-5 h-5 text-cyan-400" />}
      <h3 className="text-slate-200 font-semibold text-sm tracking-wide">{title}</h3>
    </div>
    <div className="p-4 flex-1 flex flex-col relative text-slate-300 text-sm">
      {children}
    </div>
  </div>
);

const InputGroup = ({ label, children }: any) => (
  <div className="mb-3">
    <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
    {children}
  </div>
);

const Select = ({ value, onChange, options, className = "" }: any) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    className={`w-full bg-[#0b1017] border border-slate-700 rounded p-2 text-slate-200 text-sm focus:outline-none focus:border-cyan-500 transition-colors ${className}`}
  >
    {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
  </select>
);

const InputNumber = ({ value, onChange, min = 0, className = "" }: any) => (
  <input
    type="number"
    min={min}
    value={value}
    onChange={e => onChange(parseFloat(e.target.value) || 0)}
    className={`w-full bg-[#0b1017] border border-slate-700 rounded p-2 text-slate-200 text-sm focus:outline-none focus:border-cyan-500 transition-colors ${className}`}
  />
);

export const AquaFlowTool = () => {
  const [isBuildingPdf, setIsBuildingPdf] = useState(false);
  const [pdfStatus, setPdfStatus] = useState("");

  // --- STATE: Module 1 (Demand) ---
  const [typology, setTypology] = useState('Office Tower');
  const [occupancy, setOccupancy] = useState(1500);
  const [standard, setStandard] = useState('NBC Baseline (India)');
  
  const [fixtures, setFixtures] = useState([
    { id: 'f1', type: 'WC', category: 'flush', count: 50, flowRate: STANDARDS['NBC Baseline (India)'].wc, usage: TYPOLOGIES['Office Tower'].wcUses },
    { id: 'f2', type: 'Urinal', category: 'flush', count: 20, flowRate: STANDARDS['NBC Baseline (India)'].urinal, usage: TYPOLOGIES['Office Tower'].urinalUses },
    { id: 'f3', type: 'Wash Basin', category: 'flow', count: 50, flowRate: STANDARDS['NBC Baseline (India)'].basin, usage: TYPOLOGIES['Office Tower'].basinMins },
    { id: 'f4', type: 'Shower', category: 'flow', count: 20, flowRate: STANDARDS['NBC Baseline (India)'].shower, usage: TYPOLOGIES['Office Tower'].showerMins },
  ]);

  useEffect(() => {
    setFixtures(prev => prev.map(f => {
      const t = TYPOLOGIES[typology as keyof typeof TYPOLOGIES];
      let newUsage = f.usage;
      if (f.type === 'WC') newUsage = t.wcUses;
      else if (f.type === 'Urinal') newUsage = t.urinalUses;
      else if (f.type === 'Wash Basin') newUsage = t.basinMins;
      else if (f.type === 'Shower') newUsage = t.showerMins;
      return { ...f, usage: newUsage };
    }));
  }, [typology]);

  useEffect(() => {
    if (standard !== 'Design Case') {
      setFixtures(prev => prev.map(f => {
        let newRate = f.flowRate;
        if (f.type === 'WC') newRate = STANDARDS[standard as keyof typeof STANDARDS].wc;
        else if (f.type === 'Urinal') newRate = STANDARDS[standard as keyof typeof STANDARDS].urinal;
        else if (f.type === 'Wash Basin') newRate = STANDARDS[standard as keyof typeof STANDARDS].basin;
        else if (f.type === 'Shower') newRate = STANDARDS[standard as keyof typeof STANDARDS].shower;
        return { ...f, flowRate: newRate };
      }));
    }
  }, [standard]);

  const updateFixture = (id: string, field: string, val: any) => {
    if (field === 'flowRate') setStandard('Design Case');
    setFixtures(prev => prev.map(f => f.id === id ? { ...f, [field]: val } : f));
  };

  const addFixture = () => {
    setFixtures([...fixtures, { id: Date.now().toString(), type: 'New Fixture', category: 'flow', count: 1, flowRate: 5, usage: 1 }]);
  };

  const removeFixture = (id: string) => {
    setFixtures(fixtures.filter(f => f.id !== id));
  };

  // --- CALCULATIONS ENGINE ---
  const calcDemand = (pop: number, currentFixtures: any[]) => {
    let flush = 0;
    let dom = 0;

    const fixtureResults = currentFixtures.map(fix => {
      const totalWaterLiters = pop * fix.flowRate * fix.usage; 

      if (fix.category === 'flush') flush += (totalWaterLiters / 1000);
      else dom += (totalWaterLiters / 1000);

      return {
        ...fix,
        waterLiters: totalWaterLiters
      };
    });
    
    const irrigation = catchmentArea * 0.002; 
    const others = pop * 0.005; 
    
    return {
      fixtureResults,
      dom, flush, irrigation, others,
      total: dom + flush + irrigation + others,
      blackwater: flush,
      greywater: dom
    };
  };

  // --- STATE: Module 2 (Wastewater) ---
  const [wwGenRate, setWwGenRate] = useState(85); // %
  const [reuseGreywater, setReuseGreywater] = useState(true);

  // --- STATE: Module 3 (STP) ---
  const [influentStrategy, setInfluentStrategy] = useState('Combined (Black + Grey)');
  const [stpTech, setStpTech] = useState('SBR / MBBR');
  const [stpIrrigationPercent, setStpIrrigationPercent] = useState(0);

  // --- STATE: Module 4 (Rainwater) ---
  const [catchmentArea, setCatchmentArea] = useState(4000);
  const [annualRainfall, setAnnualRainfall] = useState(800);
  const [rwhIrrigationPercent, setRwhIrrigationPercent] = useState(0);
  const runoffCoeff = 0.85; 

  const currentDemand = useMemo(() => calcDemand(occupancy, fixtures), [occupancy, typology, fixtures, catchmentArea]);
  
  const maxOptFixtures = useMemo(() => fixtures.map(f => {
    let newRate = f.flowRate;
    if (f.type === 'WC') newRate = STANDARDS['Super ECBC / GRIHA 5-Star'].wc;
    else if (f.type === 'Urinal') newRate = STANDARDS['Super ECBC / GRIHA 5-Star'].urinal;
    else if (f.type === 'Wash Basin') newRate = STANDARDS['Super ECBC / GRIHA 5-Star'].basin;
    else if (f.type === 'Shower') newRate = STANDARDS['Super ECBC / GRIHA 5-Star'].shower;
    else newRate = f.flowRate * 0.7; 
    return { ...f, flowRate: newRate };
  }), [fixtures]);

  const maxOptDemand = useMemo(() => calcDemand(occupancy, maxOptFixtures), [occupancy, typology, maxOptFixtures, catchmentArea]);

  const wwGen = {
    grey: currentDemand.greywater * (wwGenRate / 100),
    black: currentDemand.blackwater * (wwGenRate / 100),
  };
  const wwGenTotal = wwGen.grey + wwGen.black;
  const treatedGrey = reuseGreywater ? wwGen.grey * 0.95 : 0; 
  
  const reusedForFlushing = reuseGreywater ? Math.min(treatedGrey, currentDemand.flush) : 0;
  const treatedRemainingAfterFlush = treatedGrey - reusedForFlushing;

  const maxStpIrrigation = currentDemand.irrigation * (stpIrrigationPercent / 100);
  const stpIrrigationVol = Math.min(treatedRemainingAfterFlush, maxStpIrrigation);

  const rainVolAnnual = (catchmentArea * (annualRainfall / 1000) * runoffCoeff); 
  const rainVolDaily = rainVolAnnual / 365; 

  const remainingIrrigationDemand = currentDemand.irrigation - stpIrrigationVol;
  const maxRwhIrrigation = currentDemand.irrigation * (rwhIrrigationPercent / 100);
  const rwhIrrigationVol = Math.min(rainVolDaily, maxRwhIrrigation, remainingIrrigationDemand);

  const freshWaterRequired = currentDemand.total - reusedForFlushing - stpIrrigationVol - rwhIrrigationVol;

  let stpTargetVolume = wwGenTotal;
  if (influentStrategy === 'Greywater Only') stpTargetVolume = wwGen.grey;
  if (influentStrategy === 'Blackwater Only') stpTargetVolume = wwGen.black;

  const stpCapacity = Math.ceil(stpTargetVolume * 1.1 / 10) * 10; 
  const stpFootprint = stpCapacity * (stpTech === 'MBR' ? 0.5 : 0.75);

  const stpBifurcationData = [
    { name: 'Greywater', volume: parseFloat(wwGen.grey.toFixed(1)), fill: '#38bdf8' },
    { name: 'Blackwater', volume: parseFloat(wwGen.black.toFixed(1)), fill: '#334155' },
    { name: 'Total STP Load', volume: parseFloat(stpTargetVolume.toFixed(1)), fill: '#10b981' }
  ];

  const pitsReq = Math.max(1, Math.ceil((rainVolAnnual - (rwhIrrigationVol * 365)) / 15000)); 

  const freshWaterReplaced = reusedForFlushing + stpIrrigationVol + rainVolDaily;
  const netZeroScore = Math.min(100, Math.round((freshWaterReplaced / currentDemand.total) * 100));

  const maxOptWW = { grey: maxOptDemand.greywater * 0.9, black: maxOptDemand.blackwater * 0.9 };
  const maxOptReusedFlushing = Math.min(maxOptWW.grey * 0.95, maxOptDemand.flush);
  const maxOptStpIrrig = Math.min((maxOptWW.grey * 0.95) - maxOptReusedFlushing, maxOptDemand.irrigation);
  const maxOptReplaced = maxOptReusedFlushing + maxOptStpIrrig + rainVolDaily;
  const maxOptScore = Math.min(100, Math.round((maxOptReplaced / maxOptDemand.total) * 100));

  const demandData = [
    { name: 'Dom.', value: parseFloat((currentDemand.dom * 1000).toFixed(0)) },
    { name: 'Flushing', value: parseFloat((currentDemand.flush * 1000).toFixed(0)) },
    { name: 'Irrigation', value: parseFloat((currentDemand.irrigation * 1000).toFixed(0)) },
    { name: 'Others', value: parseFloat((currentDemand.others * 1000).toFixed(0)) },
  ];

  const optData = [
    { name: 'Your Design', Demand: parseFloat(currentDemand.total.toFixed(1)), Savings: 0 },
    { name: 'Max Opt (5-Star)', Demand: parseFloat(maxOptDemand.total.toFixed(1)), Savings: parseFloat((currentDemand.total - maxOptDemand.total).toFixed(1)) }
  ];

  const lpcd = occupancy > 0 ? ((currentDemand.total * 1000) / occupancy) : 0;
  
  const energySavedKwh = freshWaterReplaced * 1.8; 
  const carbonOffsetKg = energySavedKwh * 0.82;

  const sourceDistributionData = [
    { name: 'Municipal Supply', value: parseFloat(freshWaterRequired.toFixed(1)), color: '#38bdf8' },
    { name: 'STP Reuse', value: parseFloat((reusedForFlushing + stpIrrigationVol).toFixed(1)), color: '#10b981' },
    { name: 'Rainwater', value: parseFloat(rwhIrrigationVol.toFixed(1)), color: '#8b5cf6' }
  ].filter(d => d.value > 0);

  const getCertificationTier = () => {
    if (netZeroScore >= 80) return { label: 'PLATINUM / 5-STAR', color: 'text-fuchsia-400', bg: 'bg-fuchsia-400/10', border: 'border-fuchsia-400/30' };
    if (netZeroScore >= 50) return { label: 'GOLD / 4-STAR', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30' };
    if (netZeroScore >= 30) return { label: 'SILVER / 3-STAR', color: 'text-slate-300', bg: 'bg-slate-300/10', border: 'border-slate-300/30' };
    return { label: 'BASELINE COMPLIANCE', color: 'text-rose-400', bg: 'bg-rose-400/10', border: 'border-rose-400/30' };
  };
  const certInfo = getCertificationTier();

  const monthlyBalanceData = useMemo(() => {
    const rainDist = [1, 2, 3, 5, 15, 25, 20, 15, 8, 3, 2, 1]; 
    return rainDist.map((pct, i) => {
      const mRain = (rainVolAnnual * (pct / 100));
      return {
        month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
        Demand: Math.round(currentDemand.total * 30),
        Harvested: Math.round(mRain),
        Reused: Math.round((reusedForFlushing + stpIrrigationVol) * 30),
      };
    });
  }, [rainVolAnnual, currentDemand.total, reusedForFlushing, stpIrrigationVol]);

  const planningConsiderations = useMemo(() => {
    return {
      demand: [
        "Mandate 'Super ECBC' flow rates (e.g., 3/1.5 LPF WCs and 2 LPM aerated faucets).",
        "Implement pressure reducing valves (PRVs) at floor branches to prevent over-pressurization flow waste.",
        "Shift 100% of landscaping to drought-tolerant, native xeriscaping requiring zero municipal water."
      ],
      supply: [
        "Implement dual plumbing lines to strictly segregate greywater (showers/basins) from blackwater.",
        "Optimize STP Technology: Consider upgrading to Membrane Bioreactors (MBR) for highest quality effluent.",
        "Maximize Hardscape Catchment: Route paved area runoff through bioswales into deep aquifer recharge pits."
      ],
      operations: [
        "Advanced IoT Monitoring: Implement smart water metering and BMS integration for real-time leak detection.",
        "HVAC Integration: Capture Air Conditioning condensate directly into the raw water or cooling tower make-up tank.",
        "Zero Liquid Discharge (ZLD): Explore advanced tertiary treatment (UF/RO) to reuse blackwater for cooling."
      ]
    };
  }, [netZeroScore]);

  // --- AI STATE ---
  const [aiStrategy, setAiStrategy] = useState('');
  const [isLoadingAiStrategy, setIsLoadingAiStrategy] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [isLoadingAiSummary, setIsLoadingAiSummary] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: string, text: string}[]>([{ role: 'model', text: 'Hello! I am AQUA-Bot, your AI Water Strategy Consultant.' }]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [aiLandscape, setAiLandscape] = useState('');
  const [isLoadingLandscape, setIsLoadingLandscape] = useState(false);

  const handleGenerateAISummary = async () => {
    setIsLoadingAiSummary(true);
    try {
      const prompt = `Write a concise Executive Summary for a water balance report...`;
      const response = await callGemini(prompt);
      setAiSummary(response || "Error generating summary.");
    } finally {
      setIsLoadingAiSummary(false);
    }
  };

  const handleGenerateAILandscape = async () => {
    setIsLoadingLandscape(true);
    try {
      const prompt = `Recommend 5 native, drought-tolerant plants or xeriscaping strategies...`;
      const response = await callGemini(prompt);
      setAiLandscape(response || "Error generating suggestions.");
    } finally {
      setIsLoadingLandscape(false);
    }
  };

  const handleGenerateAIStrategy = async () => {
    setIsLoadingAiStrategy(true);
    try {
      const prompt = `Analyze this building's water profile...`;
      const response = await callGemini(prompt);
      setAiStrategy(response || "Error");
    } finally {
      setIsLoadingAiStrategy(false);
    }
  };

  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { role: 'user', text: chatInput }]);
    setChatInput('');
    setIsChatLoading(true);
    try {
      const response = await callGemini(chatInput);
      setChatMessages(prev => [...prev, { role: 'model', text: response || "Error" }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const generatePDF = async () => {
    if (!currentDemand) return;
    setIsBuildingPdf(true);
    setPdfStatus("Initializing PDF Engine...");

    try {
      let currentAiSummary = aiSummary;
      let currentAiStrategy = aiStrategy;

      if (!currentAiSummary) {
         setPdfStatus("Drafting AI Executive Summary...");
         currentAiSummary = await callGemini(`Write a professional 200-word Executive Summary for a water balance report for a ${typology} with ${occupancy} people. Focus on Net-Zero performance (${netZeroScore}%) and specific water savings.`) || "";
         setAiSummary(currentAiSummary);
      }

      if (!currentAiStrategy) {
         setPdfStatus("Formulating AI Consultant Recommendations...");
         currentAiStrategy = await callGemini(`Analyze this building's data: Typology: ${typology}, Occupancy: ${occupancy}, Standard: ${standard}, Net-Zero: ${netZeroScore}%. Provide 5 specific technical MEP recommendations for improving water efficiency.`) || "";
         setAiStrategy(currentAiStrategy);
      }

      setPdfStatus("Compiling Report Architecture...");
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - 2 * margin;

      // Helper: Branded Header/Footer
      const addHeader = (title: string, pageNum: number) => {
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(`AQUAFLOW DYNAMIC WATER BALANCE | MEP CONSULTANCY`, margin, 10);
        doc.text(String(pageNum), pageWidth - margin, 10, { align: 'right' });
        doc.setDrawColor(34, 211, 238);
        doc.setLineWidth(0.5);
        doc.line(margin, 12, pageWidth - margin, 12);
      };

      const addFooter = () => {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("Generated by AquaFlow | Technical Assessment Report", pageWidth / 2, pageHeight - 10, { align: 'center' });
      };

      // --- PAGE 1: COVER ---
      doc.setFillColor(11, 16, 23); // bg-[#0b1017]
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      
      // Branded Dots
      doc.setDrawColor(255, 255, 255);
      doc.setGState(new (doc as any).GState({ opacity: 0.1 }));
      for(let i = 0; i < pageWidth; i += 15) {
        for(let j = 0; j < pageHeight; j += 15) {
          doc.circle(i, j, 0.2, 'F');
        }
      }
      doc.setGState(new (doc as any).GState({ opacity: 1.0 }));

      // Large Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(50);
      doc.setFont('helvetica', 'bold');
      doc.text('AQUAFLOW', pageWidth / 2, 70, { align: 'center' });
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(34, 211, 238);
      doc.text('"Precision in every drop, Strategy in every stream"', pageWidth / 2, 85, { align: 'center' });
      
      doc.setDrawColor(34, 211, 238);
      doc.setLineWidth(1.5);
      doc.line(pageWidth / 2 - 30, 100, pageWidth / 2 + 30, 100);

      doc.setFontSize(28);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('WATER BALANCE', pageWidth / 2, 125, { align: 'center' });
      doc.text('DYNAMIC REPORT', pageWidth / 2, 140, { align: 'center' });
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 180, 180);
      doc.text('Technical Assessment of Demand, Treatment & Conservation Potential', pageWidth / 2, 155, { align: 'center' });

      // Metadata box
      doc.setDrawColor(255, 255, 255);
      doc.setGState(new (doc as any).GState({ opacity: 0.3 }));
      doc.rect(margin + 10, 180, contentWidth - 20, 60, 'S');
      doc.setGState(new (doc as any).GState({ opacity: 1.0 }));

      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text('PROJECT SPECIFICATIONS', margin + 20, 192);
      
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text(`Building Typology:`, margin + 20, 208);
      doc.setTextColor(34, 211, 238);
      doc.text(typology, margin + 65, 208);

      doc.setTextColor(255, 255, 255);
      doc.text(`Daily Occupancy:`, margin + 20, 220);
      doc.setTextColor(34, 211, 238);
      doc.text(`${occupancy} Persons`, margin + 62, 220);

      const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text(`Generated: ${today} | Professional Tier`, margin + 20, 232);
      addFooter();

      // --- PAGE 2: EXECUTIVE SUMMARY ---
      doc.addPage();
      addHeader('EXECUTIVE SUMMARY', 2);
      
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(11, 16, 23);
      doc.text('1.0 EXECUTIVE SUMMARY', margin, 35);

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(34, 211, 238);
      doc.rect(margin, 42, contentWidth, 50, 'FD');

      doc.setFontSize(10.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const splitAiSummary = doc.splitTextToSize(currentAiSummary, contentWidth - 15);
      doc.text(splitAiSummary, margin + 7.5, 52);

      // KPI Boxes
      const drawKPI = (x: number, y: number, label: string, val: string, color: number[]) => {
        doc.setFillColor(color[0], color[1], color[2], 0.1);
        doc.rect(x, y, (contentWidth - 10) / 3, 25, 'F');
        doc.setDrawColor(color[0], color[1], color[2], 0.3);
        doc.rect(x, y, (contentWidth - 10) / 3, 25, 'S');
        doc.setFontSize(8);
        doc.setTextColor(50);
        doc.text(label.toUpperCase(), x + 5, y + 8);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(val, x + 5, y + 18);
      };

      drawKPI(margin, 105, "Net-Zero Score", `${netZeroScore}%`, [16, 185, 129]);
      drawKPI(margin + (contentWidth + 5) / 3, 105, "LPCD Consumption", `${lpcd.toFixed(1)} L`, [14, 165, 233]);
      drawKPI(margin + 2 * (contentWidth + 5) / 3, 105, "Daily Recycled", `${freshWaterReplaced.toFixed(1)} kLD`, [139, 92, 246]);

      // --- PAGE 3: DEMAND & WASTEWATER ---
      doc.addPage();
      addHeader('MODULE ANALYSIS', 3);
      
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(50);
      doc.text('2.0 DEMAND & TREATMENT ANALYSIS', margin, 35);

      const tableData = [
         ['Operational Parameter', 'Input Value / Metric'],
         ['Building Design Standard', standard],
         ['Daily Domestic Demand', `${currentDemand.dom.toFixed(1)} kLD`],
         ['Daily Flushing Demand', `${currentDemand.flush.toFixed(1)} kLD`],
         ['Landscaping & Others', `${(currentDemand.irrigation + currentDemand.others).toFixed(1)} kLD`],
         ['Total Design Load', `${currentDemand.total.toFixed(1)} kLD`],
         ['WW Generation Rate', `${wwGenRate}% (${wwGenTotal.toFixed(1)} kLD)`],
         ['Projected STP Capacity', `${stpCapacity} kLD (${stpTech})`]
      ];

      autoTable(doc as any, {
        startY: 45,
        head: [tableData[0]],
        body: tableData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [11, 16, 23], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 3 },
        margin: { left: margin, right: margin }
      });

      // --- PAGE 4: RECOMMENDATIONS ---
      doc.addPage();
      addHeader('STRATEGY & AUDIT', 4);
      
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('3.0 AI CONSULTANT RECOMMENDATIONS', margin, 35);

      doc.setFillColor(250, 250, 250);
      doc.rect(margin, 42, contentWidth, pageHeight - 80, 'F');
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30);
      const splitAiStrategy = doc.splitTextToSize(currentAiStrategy, contentWidth - 20);
      doc.text(splitAiStrategy, margin + 10, 55);

      addFooter();

      setPdfStatus("Exporting Final Documentation...");
      doc.save(`AQUAFLOW_${typology.replace(/\s+/g, '_')}_MasterReport.pdf`);
      setIsBuildingPdf(false);

    } catch (err) {
      console.error("PDF Generation Failed", err);
      setIsBuildingPdf(false);
    }
  };

  return (
    <div className={`min-h-screen font-sans bg-[#0b1017] text-slate-200`}>
      {/* FULL SCREEN PDF LOADING OVERLAY */}
      {isBuildingPdf && (
        <div className="fixed inset-0 z-[100] bg-[#0b1017]/90 backdrop-blur-sm flex flex-col items-center justify-center">
          <Loader2 className="w-16 h-16 text-cyan-500 animate-spin mb-6" />
          <h2 className="text-2xl font-bold text-white mb-2 tracking-wide">Compiling AI-Driven Report</h2>
          <p className="text-cyan-400 font-mono text-sm animate-pulse">{pdfStatus}</p>
        </div>
      )}

      <div className={`max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8 flex flex-col gap-6 ${isBuildingPdf ? 'hidden' : 'block'}`}>
        <header className="flex flex-col md:flex-row items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
              <Droplets className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                AQUAFLOW <span className="text-slate-500 font-light">|</span> <span className="text-xl text-slate-300 font-medium tracking-wide">DYNAMIC WATER BALANCE</span>
              </h1>
            </div>
          </div>
          <button 
            onClick={handleGenerateAISummary}
            className="bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/50 text-indigo-300 font-semibold py-2 px-4 rounded transition-all flex items-center gap-2"
          >
            {isLoadingAiSummary ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>✨ Auto-Write Summary</span>}
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Module 1: WATER DEMAND" icon={Users}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <InputGroup label="Building Typology">
                  <Select value={typology} onChange={setTypology} options={Object.keys(TYPOLOGIES)} />
                </InputGroup>
                <InputGroup label="Occupancy">
                  <InputNumber value={occupancy} onChange={setOccupancy} />
                </InputGroup>
                <InputGroup label="Standard">
                  <Select value={standard} onChange={setStandard} options={Object.keys(STANDARDS)} />
                </InputGroup>
              </div>
              <div className="h-48 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={demandData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Bar dataKey="value" fill="#38bdf8" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="mt-4 p-3 border border-slate-700/50 rounded bg-[#0b1017] text-xs">
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {currentDemand.fixtureResults.map((f: any) => (
                  <div key={f.id} className="flex justify-between items-center gap-2 border-b border-slate-800 pb-1">
                    <span className="w-1/4 truncate">{f.type}</span>
                    <span className="w-1/6 text-center">{f.flowRate}</span>
                    <span className="w-1/6 text-center">{f.usage}</span>
                    <span className="w-1/4 text-right text-cyan-400">{f.waterLiters.toFixed(0)} L</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card title="Module 2: WASTEWATER" icon={Recycle}>
            <div className="flex flex-col gap-4 h-full">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <InputGroup label="Generation Rate (%)">
                    <input type="range" min="60" max="100" value={wwGenRate} onChange={e => setWwGenRate(parseInt(e.target.value))} className="w-full" />
                  </InputGroup>
                </div>
                <div className="flex-1 h-32">
                  <TankInfographicSVG freshWaterRequired={freshWaterRequired} wwGen={wwGen} reusedForFlushing={reusedForFlushing} stpIrrigationVol={stpIrrigationVol} currentDemand={currentDemand} />
                </div>
              </div>
            </div>
          </Card>

          <Card title="Module 3: STP DESIGN" icon={Settings}>
            <InputGroup label="Technology">
              <Select value={stpTech} onChange={setStpTech} options={Object.keys(STP_DESCRIPTIONS)} />
            </InputGroup>
            <div className="flex justify-between items-center bg-[#0b1017] border border-slate-700/50 p-4 rounded mt-4">
              <div>
                <span className="block text-[10px] text-slate-500 uppercase">Packaged Capacity</span>
                <span className="text-xl text-emerald-400 font-bold">{stpCapacity} kLD</span>
              </div>
              <div className="text-right">
                 <span className="block text-[10px] text-slate-500 uppercase">Footprint</span>
                 <span className="text-xl text-slate-300 font-bold">{stpFootprint.toFixed(0)} m²</span>
              </div>
            </div>
            <div className="mt-4 bg-[#0b1017] border border-slate-700/50 rounded flex items-center justify-center p-4">
              <STPDiagramSVG stpTech={stpTech} />
            </div>
          </Card>

          <Card title="Module 4: RAINWATER" icon={CloudRain}>
            <InputGroup label="Catchment Area">
              <InputNumber value={catchmentArea} onChange={setCatchmentArea} />
            </InputGroup>
            <div className="flex justify-between items-center bg-[#0b1017] border border-slate-700/50 p-4 rounded mt-4">
              <div>
                <span className="block text-[10px] text-slate-500 uppercase">Annual Potential</span>
                <span className="text-xl text-cyan-400 font-bold">{rainVolAnnual.toFixed(0)} m³</span>
              </div>
              <div className="text-right">
                 <span className="block text-[10px] text-slate-500 uppercase">Recharge Pits</span>
                 <span className="text-xl text-emerald-400 font-bold">{pitsReq} Units</span>
              </div>
            </div>
            <div className="mt-4 bg-[#0b1017] border border-slate-700/50 rounded flex items-center justify-center p-4">
              <RWHDiagramSVG catchmentArea={catchmentArea} />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Module 5: FIRE HYDRAULICS" icon={ShieldAlert}>
            <div className="space-y-4">
              <div className="bg-[#0b1017] border border-slate-700/50 p-4 rounded-lg flex justify-between">
                <div>
                  <span className="block text-[10px] text-slate-500">Static Storage</span>
                  <span className="text-2xl font-bold text-rose-400">{FIRE_HAZARDS['Ordinary Hazard (Group II)'].static} kL</span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-slate-500">Pump Capacity</span>
                  <span className="text-2xl font-bold text-rose-400">{FIRE_HAZARDS['Ordinary Hazard (Group II)'].pump} LPM</span>
                </div>
              </div>
              <div className="bg-[#0b1017] border border-slate-700/50 rounded p-2 overflow-hidden">
                <FireSchematicSVG fireHazardDetails={FIRE_HAZARDS['Ordinary Hazard (Group II)']} />
              </div>
            </div>
          </Card>

          <Card title="Module 6: INTEGRATED FRAMEWORK" icon={Map} className="border-cyan-500/30">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-900/50 p-3 rounded border border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase">Net-Zero Score</span>
                <div className="text-xl font-bold text-emerald-400">{netZeroScore}%</div>
              </div>
              <div className="bg-slate-900/50 p-3 rounded border border-slate-700">
                 <span className="text-[10px] text-slate-500 uppercase">LPCD</span>
                 <div className="text-xl font-bold text-cyan-400">{lpcd.toFixed(0)}</div>
              </div>
            </div>
            <div className="h-64 mt-2">
               <MacroFlowSVG currentDemand={currentDemand} freshWaterRequired={freshWaterRequired} rainVolDaily={rainVolDaily} stpCapacity={stpCapacity} reusedForFlushing={reusedForFlushing} stpIrrigationVol={stpIrrigationVol} rwhIrrigationVol={rwhIrrigationVol} />
            </div>
          </Card>
        </div>

        <div className="mt-8 flex justify-end border-t border-slate-800 pt-6">
          <button 
            onClick={generatePDF}
            className="bg-cyan-500 hover:bg-cyan-400 text-[#0b1017] font-semibold py-3 px-8 rounded shadow-lg transition-all flex items-center gap-2 text-lg"
          >
            <Download className="w-5 h-5" /> Generate Professional Report
          </button>
        </div>
      </div>

      {/* AI CHATBOT */}
      <div className={`fixed bottom-6 right-6 z-50 flex flex-col items-end ${isBuildingPdf ? 'hidden' : 'block'}`}>
        {isChatOpen && (
          <div className="bg-[#0f172a] border border-indigo-500/30 shadow-2xl rounded-lg w-80 sm:w-96 h-[400px] mb-4 flex flex-col overflow-hidden">
            <div className="bg-indigo-600/20 p-3 border-b border-indigo-500/30 flex justify-between items-center text-indigo-200">
              <span className="font-bold text-sm">AQUA-Bot Assistant</span>
              <button onClick={() => setIsChatOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {chatMessages.map((m, i) => (
                <div key={i} className={`${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block p-2 rounded max-w-[85%] ${m.role === 'user' ? 'bg-indigo-600' : 'bg-slate-800 border border-slate-700'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-800 flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} className="flex-1 bg-slate-900 rounded p-1 text-xs outline-none text-white px-2" placeholder="Ask AI..." />
              <button type="submit" className="bg-indigo-600 p-2 rounded text-white"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        )}
        <button onClick={() => setIsChatOpen(!isChatOpen)} className="bg-indigo-600 p-4 rounded-full shadow-lg text-white">
          <MessageSquare className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
