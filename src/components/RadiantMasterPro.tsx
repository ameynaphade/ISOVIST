import React, { useState, useEffect, useRef } from 'react';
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
  Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { 
  FileText, 
  Settings, 
  Download, 
  Globe, 
  Info, 
  ChevronRight, 
  X,
  Upload,
  Zap,
  Activity,
  Thermometer,
  Wind
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';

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

interface SeasonalClimate {
  source: string;
  sum: { maxDB: number; minDB: number; avgRH: number; avgSol: number };
  mon: { maxDB: number; minDB: number; avgRH: number; avgSol: number };
  win: { maxDB: number; minDB: number; avgRH: number; avgSol: number };
}

const TYPOLOGIES: Record<string, { intLoad: number; ach: number; label: string }> = {
  'residential': { label: 'Residential', intLoad: 15, ach: 1.0 },
  'commercial': { label: 'Commercial / Office', intLoad: 35, ach: 1.5 },
  'public': { label: 'Public Building / Retail', intLoad: 30, ach: 1.5 },
  'hospital': { label: 'Hospital (Patient Ward)', intLoad: 40, ach: 2.0 },
  'school': { label: 'School / Institute', intLoad: 55, ach: 3.0 },
  'auditorium': { label: 'Auditorium / Assembly', intLoad: 120, ach: 4.0 }
};

export const RadiantMasterPro: React.FC = () => {
  const [inputs, setInputs] = useState({
    typology: 'commercial',
    area: 1000,
    opHours: 10,
    envGain: 25.0,
    intLoad: 35.0,
    indoorTemp: 24.0,
    indoorRH: 50.0,
    outDBT: 38.0,
    outWBT: 26.0,
    ach: 1.5,
    ventCat: 'doas',
    config: 'ceiling',
    pipeType: 'pert',
    supplyTemp: 16.0,
    velocity: 0.6,
    pipeDia: 16,
    spacing: 150,
    layout: 'spiral',
    cost: 8.50,
    epwMonth: 5,
    epwDay: 15,
    epwHour: 14
  });

  const [epwCity, setEpwCity] = useState('-');
  const [epwCoords, setEpwCoords] = useState('-');
  const [epwStatus, setEpwStatus] = useState('Climate Mode: Manual');
  const [epwHourlyData, setEpwHourlyData] = useState<any[]>([]);
  const [seasonalClimate, setSeasonalClimate] = useState<SeasonalClimate>({
    source: 'Manual Input / ASHRAE Defaults',
    sum: { maxDB: 38.0, minDB: 26.0, avgRH: 45, avgSol: 650 },
    mon: { maxDB: 32.0, minDB: 24.0, avgRH: 85, avgSol: 450 },
    win: { maxDB: 22.0, minDB: 10.0, avgRH: 40, avgSol: 550 }
  });

  const [results, setResults] = useState<any>(null);
  const [showReport, setShowReport] = useState(false);
  const schematicCanvasRef = useRef<HTMLCanvasElement>(null);

  // Chart refs for PDF generation
  const energyChartRef = useRef<any>(null);
  const tempChartRef = useRef<any>(null);
  const copChartRef = useRef<any>(null);

  const getDewPoint = (T: number, RH: number) => {
    const alpha = ((17.27 * T) / (237.7 + T)) + Math.log(RH / 100);
    return (237.7 * alpha) / (17.27 - alpha);
  };

  const getWBT = (T: number, RH: number) => {
    return T * Math.atan(0.151977 * Math.pow(RH + 8.313659, 0.5)) + 
           Math.atan(T + RH) - Math.atan(RH - 1.676331) + 
           0.00391838 * Math.pow(RH, 1.5) * Math.atan(0.023101 * RH) - 4.686035;
  };

  const calculate = () => {
    const indoorDP = getDewPoint(inputs.indoorTemp, inputs.indoorRH);
    const volume = inputs.area * 3.0; 
    const ventSensible_kW = (volume * inputs.ach * 1.2 * (inputs.outDBT - inputs.indoorTemp)) / 3600;
    const spaceLoad_kW = (inputs.area * (inputs.envGain + inputs.intLoad)) / 1000;
    const peakSensible_kW = Math.max(0, ventSensible_kW) + spaceLoad_kW;

    let multiplier = 0.55; 
    if (inputs.config === 'floor') multiplier = 0.65;
    if (inputs.config === 'both') multiplier = 0.50;
    const plantCapacity_kW = peakSensible_kW * multiplier;

    const tradEnergy_kWh = (peakSensible_kW / 3.2) * inputs.opHours; 
    const radiantEnergy_kWh = (plantCapacity_kW / 5.0) * inputs.opHours; 
    const doasLoad_kW = (volume * inputs.ach * 1.2 * 15) / 3600; 
    const doasEnergy_kWh = (doasLoad_kW / 3.2) * inputs.opHours;
    const totalRadiantSysEnergy_kWh = radiantEnergy_kWh + doasEnergy_kWh;

    const savingsEnergy_kWh = Math.max(0, tradEnergy_kWh - totalRadiantSysEnergy_kWh);
    const savingsCost_INR = savingsEnergy_kWh * inputs.cost;
    const co2Saved_kgDay = savingsEnergy_kWh * 0.82;
    const co2Saved_tonYear = (co2Saved_kgDay * 250) / 1000; 
    const heatRemoval_kWh = plantCapacity_kW * inputs.opHours;
    const flux_W_m2 = (plantCapacity_kW * 1000) / inputs.area;
    const effectiveLength_m = inputs.area / (inputs.spacing / 1000);
    const innerDia_m = (inputs.pipeDia - 4) / 1000;
    const pipeArea_m2 = Math.PI * Math.pow((innerDia_m / 2), 2);
    const loops = effectiveLength_m / 100; 
    const flowRate_kg_s = loops * inputs.velocity * pipeArea_m2 * 1000;
    const flowRate_LPM = flowRate_kg_s * 60; 
    const deltaT = (plantCapacity_kW * 1000) / (flowRate_kg_s * 4186);
    const returnTemp = inputs.supplyTemp + deltaT;

    let h_base = inputs.config === 'ceiling' ? 11.0 : (inputs.config === 'floor' ? 7.0 : 18.0);
    if (inputs.spacing <= 50) h_base *= 1.2;
    else if (inputs.spacing <= 100) h_base *= 1.1;
    else if (inputs.spacing === 200) h_base *= 0.85;
    else if (inputs.spacing >= 300) h_base *= 0.70;
    if (inputs.layout === 'spiral') h_base *= 1.05;

    const surfaceTemp = inputs.indoorTemp - (flux_W_m2 / h_base);

    setResults({
      indoorDP, peakSensible_kW, plantCapacity_kW, heatRemoval_kWh,
      tradEnergy_kWh, totalRadiantSysEnergy_kWh, savingsEnergy_kWh, savingsCost_INR,
      co2Saved_kgDay, co2Saved_tonYear,
      flux_W_m2, effectiveLength_m, flowRate_LPM, deltaT, returnTemp, surfaceTemp,
      copRadSum: 4.5, copRadMon: 5.2, copRadWin: 7.0, copACSum: 3.2, copACMon: 3.0, copACWin: 4.0
    });
  };

  useEffect(() => {
    calculate();
  }, [inputs]);

  useEffect(() => {
    if (results) {
      updateSchematicCanvas();
    }
  }, [results, inputs.config]);

  const updateSchematicCanvas = () => {
    const canvas = schematicCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; 
    ctx.fillRect(0, 0, w, h);

    const numPipes = Math.floor(w / (inputs.spacing * 0.8)); 
    const pipeGap = w / (numPipes + 1);

    const drawSlab = (yPos: number, isTop: boolean) => {
      ctx.fillStyle = '#334155'; ctx.fillRect(0, isTop ? 0 : yPos, w, 60); 
      ctx.fillStyle = '#22d3ee';
      for (let i = 1; i <= numPipes; i++) {
        ctx.beginPath(); ctx.arc(i * pipeGap, isTop ? 30 : yPos + 30, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px Inter';
      ctx.fillText(isTop ? "RADIANT CEILING MASS" : "RADIANT FLOORING MASS", 20, isTop ? 20 : yPos + 20);
    };

    if (inputs.config === 'ceiling' || inputs.config === 'both') drawSlab(0, true);
    if (inputs.config === 'floor' || inputs.config === 'both') drawSlab(h - 60, false);

    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.font = 'bold 36px Inter'; ctx.textAlign = 'center';
    ctx.fillText("INDOOR SPACE", w/2, h/2);
    ctx.font = '16px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(`${inputs.indoorTemp.toFixed(1)}°C / ${inputs.indoorRH.toFixed(0)}% RH`, w/2, h/2 + 30);
    ctx.textAlign = 'left';
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const lines = (event.target?.result as string).split('\n');
      const locData = lines[0].split(',');
      if (locData[0] !== "LOCATION") {
        alert("Invalid EPW file.");
        return;
      }
      
      setEpwCity(locData[1]);
      setEpwCoords(`${parseFloat(locData[6]).toFixed(2)}°, ${parseFloat(locData[7]).toFixed(2)}°`);
      setEpwStatus("EPW Parsed (Seasonal Auto-Fill)");

      const hourlyData: any[] = [];
      let s_db: number[]=[], s_rh: number[]=[], s_sol: number[]=[], m_db: number[]=[], m_rh: number[]=[], m_sol: number[]=[], w_db: number[]=[], w_rh: number[]=[], w_sol: number[]=[];

      for(let i = 8; i < lines.length; i++) {
        const cols = lines[i].split(',');
        if(cols.length > 13) {
          const month = parseInt(cols[1]);
          const day = parseInt(cols[2]);
          const hour = parseInt(cols[3]);
          const db = parseFloat(cols[6]);
          const rh = parseFloat(cols[8]);
          const sol = parseFloat(cols[13]);

          hourlyData.push({ month, day, hour, db, rh, sol });

          if (month >= 4 && month <= 6) { s_db.push(db); s_rh.push(rh); s_sol.push(sol); }
          else if (month >= 7 && month <= 9) { m_db.push(db); m_rh.push(rh); m_sol.push(sol); }
          else if (month === 12 || month <= 2) { w_db.push(db); w_rh.push(rh); w_sol.push(sol); }
        }
      }
      
      setEpwHourlyData(hourlyData);

      const getAvg = (arr: number[]) => arr.length > 0 ? arr.reduce((a,b)=>a+b,0)/arr.length : 0;
      const getMax = (arr: number[]) => arr.length > 0 ? Math.max(...arr) : 0;
      const getMin = (arr: number[]) => arr.length > 0 ? Math.min(...arr) : 0;
      const getAvgDaySol = (arr: number[]) => { 
        let sum=0, count=0; 
        for(let v of arr){ if(v>0){sum+=v; count++;} } 
        return count>0?sum/count:0; 
      };

      const newClimate = {
        source: `EPW File: ${file.name}`,
        sum: { maxDB: getMax(s_db), minDB: getMin(s_db), avgRH: getAvg(s_rh), avgSol: getAvgDaySol(s_sol) },
        mon: { maxDB: getMax(m_db), minDB: getMin(m_db), avgRH: getAvg(m_rh), avgSol: getAvgDaySol(m_sol) },
        win: { maxDB: getMax(w_db), minDB: getMin(w_db), avgRH: getAvg(w_rh), avgSol: getAvgDaySol(w_sol) }
      };

      setSeasonalClimate(newClimate);
      setInputs(prev => ({
        ...prev,
        outDBT: Number(newClimate.sum.maxDB.toFixed(1)),
        outWBT: Number(getWBT(newClimate.sum.maxDB, newClimate.sum.avgRH).toFixed(1))
      }));
    };
    reader.readAsText(file);
  };

  const fetchExactEpwData = () => {
    if(epwHourlyData.length === 0) return;
    const record = epwHourlyData.find(r => r.month === inputs.epwMonth && r.day === inputs.epwDay && r.hour === inputs.epwHour);
    if (record) {
      setInputs(prev => ({
        ...prev,
        outDBT: Number(record.db.toFixed(1)),
        outWBT: Number(getWBT(record.db, record.rh).toFixed(1))
      }));
    }
  };

  useEffect(() => {
    fetchExactEpwData();
  }, [inputs.epwMonth, inputs.epwDay, inputs.epwHour]);

  const generatePDF = async () => {
    if (!results) return;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - 2 * margin;

    // Helper functions
    const addHeader = (title: string, pageNum: number) => {
      doc.setFontSize(8);
      doc.setTextColor(100);
      doc.text(`RADIANT COOLING SYSTEM DESIGN | ISOVIST`, margin, 10);
      doc.text(String(pageNum), pageWidth - margin, 10, { align: 'right' });
      doc.setDrawColor(34, 211, 238);
      doc.setLineWidth(0.5);
      doc.line(margin, 12, pageWidth - margin, 12);
    };

    const addFooter = () => {
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text("ISOVIST - A comprehensive platform to analyse building performance", pageWidth / 2, pageHeight - 10, { align: 'center' });
      doc.text("Contact Us at: avn@bvcoa.in for any queries and assistance.", pageWidth / 2, pageHeight - 6, { align: 'center' });
    };

    // --- PAGE 1: COVER ---
    doc.setFillColor(15, 23, 42); // brand-navy
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Background dots pattern (simplified)
    doc.setDrawColor(255, 255, 255);
    doc.setGState(new (doc as any).GState({ opacity: 0.1 }));
    for(let i = 0; i < pageWidth; i += 10) {
      for(let j = 0; j < pageHeight; j += 10) {
        doc.rect(i, j, 0.2, 0.2, 'F');
      }
    }
    doc.setGState(new (doc as any).GState({ opacity: 1.0 }));

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(60);
    doc.setFont('helvetica', 'bold');
    doc.text('ISOVIST', pageWidth / 2, 60, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(34, 211, 238);
    doc.text('"Where insight begins with measurement and decisions begin with clarity"', pageWidth / 2, 80, { align: 'center' });
    
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1);
    doc.line(pageWidth / 2 - 30, 95, pageWidth / 2 + 30, 95);

    doc.setFontSize(32);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('RADIANT COOLING SYSTEM', pageWidth / 2, 120, { align: 'center' });
    doc.text('DESIGN', pageWidth / 2, 135, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(180);
    doc.text('Performance Analysis, Optimization & Thermodynamics Report', pageWidth / 2, 150, { align: 'center' });

    // Metadata box
    doc.setDrawColor(255, 255, 255);
    doc.setGState(new (doc as any).GState({ opacity: 0.2 }));
    doc.rect(margin + 20, 180, contentWidth - 40, 60, 'S');
    doc.setGState(new (doc as any).GState({ opacity: 1.0 }));

    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text('PROJECT METADATA', margin + 30, 190);
    
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text(`Typology:`, margin + 30, 205);
    doc.setTextColor(34, 211, 238);
    doc.text(`${TYPOLOGIES[inputs.typology]?.label || inputs.typology}`, margin + 55, 205);

    doc.setTextColor(255, 255, 255);
    doc.text(`Area:`, margin + 30, 215);
    doc.setTextColor(34, 211, 238);
    doc.text(`${inputs.area} m²`, margin + 45, 215);

    doc.setTextColor(255, 255, 255);
    doc.text(`Location:`, margin + 30, 225);
    doc.setTextColor(34, 211, 238);
    const locName = epwCity !== '-' ? epwCity : 'Manual Location';
    doc.text(locName, margin + 55, 225);

    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`Generated: ${today}`, margin + 30, 235);

    addFooter();

    // --- PAGE 2: EXECUTIVE SUMMARY & CLIMATE ---
    doc.addPage();
    addHeader('EXECUTIVE SUMMARY', 2);
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('EXECUTIVE SUMMARY & COMPARATIVE ANALYSIS', margin, 25);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(34, 211, 238);
    doc.rect(margin, 30, contentWidth, 35, 'FD');

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50);
    const summary = `Based on the thermodynamic analysis for a ${inputs.area} m² ${TYPOLOGIES[inputs.typology]?.label} building in ${locName}, implementing a Radiant Cooling system utilizing a ${inputs.config.toUpperCase()} configuration yields significant benefits. By leveraging structural thermal mass, the required central plant capacity can be downsized to ${results.plantCapacity_kW.toFixed(1)} kW. Compared to a standard all-air HVAC system, this optimized approach reduces daily electrical energy consumption by ${results.savingsEnergy_kWh.toFixed(1)} kWh/day (an approximate energy reduction of ${((results.savingsEnergy_kWh / results.tradEnergy_kWh) * 100).toFixed(1)}%). This translates to avoiding ${results.co2Saved_tonYear.toFixed(1)} tons of CO2 equivalent emissions annually.`;
    const splitSummary = doc.splitTextToSize(summary, contentWidth - 10);
    doc.text(splitSummary, margin + 5, 40);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('1. Climate Analysis & EPW Insights', margin, 75);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`Location: ${locName}`, margin, 85);
    
    doc.setFillColor(240, 253, 244);
    doc.rect(pageWidth - margin - 60, 80, 60, 8, 'F');
    doc.setFontSize(8);
    doc.setTextColor(22, 101, 52);
    doc.text(seasonalClimate.source.substring(0, 35), pageWidth - margin - 58, 85);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('SEASONAL ENVIRONMENTAL EXTREMES', margin, 100);

    // Seasonal Boxes
    const drawSeasonalBox = (y: number, title: string, data: any, color: number[]) => {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, y, contentWidth, 30, 'FD');
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(margin, y, contentWidth, 1.5, 'F');
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30);
      doc.text(title, margin + 5, y + 8);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100);
      doc.text('Temp Range', margin + 5, y + 15);
      doc.text('RH:', margin + 5, y + 22);
      
      doc.setTextColor(20);
      doc.text(`${data.minDB.toFixed(1)} - ${data.maxDB.toFixed(1)}°C`, pageWidth - margin - 5, y + 15, { align: 'right' });
      doc.text(`${data.avgRH.toFixed(0)}%`, margin + 15, y + 22);
      
      doc.setTextColor(100);
      doc.text('Solar:', pageWidth - margin - 35, y + 22);
      doc.setTextColor(20);
      doc.text(`${data.avgSol.toFixed(0)} W/m²`, pageWidth - margin - 5, y + 22, { align: 'right' });
    };

    drawSeasonalBox(110, 'SUMMER (PEAK SIZING)', seasonalClimate.sum, [244, 63, 94]);
    drawSeasonalBox(145, 'MONSOON (LATENT PEAK)', seasonalClimate.mon, [34, 211, 238]);
    drawSeasonalBox(180, 'WINTER (MILD)', seasonalClimate.win, [59, 130, 246]);

    addFooter();

    // --- PAGE 3: CONFIGURATION ---
    doc.addPage();
    addHeader('SYSTEM CONFIGURATION', 3);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('2. System Configuration & Architecture', margin, 25);

    const configTable = [
      ['Building Typology', `${TYPOLOGIES[inputs.typology]?.label} (${inputs.area} m²)`],
      ['Total Floor Area', `${inputs.area} m²`],
      ['Indoor Design Conditions', `${inputs.indoorTemp}°C DB, ${inputs.indoorRH}% RH (Dew Point: ${results.indoorDP.toFixed(1)}°C)`],
      ['Heat Gains (Envelope + Internal)', `Envelope: ${inputs.envGain} W/m² | Internal: ${inputs.intLoad} W/m²`],
      ['Ventilation Rate (ACH)', `${inputs.ach} ACH`],
      ['Radiant Surface Layout', `${inputs.config.toUpperCase()} Only (Recommended)`],
      ['Hydronic Pipe Details', `${inputs.pipeType.toUpperCase()}, ${inputs.pipeDia}mm Dia, ${inputs.spacing}mm Spacing, ${inputs.layout.toUpperCase()} Layout`]
    ];

    let ty = 35;
    configTable.forEach(([label, value]) => {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, ty, contentWidth / 3, 10, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, ty, contentWidth / 3, 10, 'S');
      doc.rect(margin + contentWidth / 3, ty, (contentWidth * 2) / 3, 10, 'S');
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(50);
      doc.text(label, margin + 5, ty + 6);
      
      doc.setFont('helvetica', 'normal');
      doc.text(value, margin + contentWidth / 3 + 5, ty + 6);
      ty += 10;
    });

    addFooter();

    // --- PAGE 4: PERFORMANCE & GHG ---
    doc.addPage();
    addHeader('TECHNICAL RESULTS', 4);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('3. Technical Performance & Sizing Results', margin, 25);

    const performanceTable = [
      ['Instantaneous Sensible Peak', `${results.peakSensible_kW.toFixed(1)} kW`],
      ['Downsized Plant Capacity (HX)', `${results.plantCapacity_kW.toFixed(1)} kW`],
      ['Calculated Surface Temperature', `${results.surfaceTemp.toFixed(1)} °C`],
      ['Return Temperature (deltaT)', `${results.returnTemp.toFixed(1)} °C (deltaT = ${results.deltaT.toFixed(1)}°C)`],
      ['Total Flow Rate & Velocity', `${results.effectiveLength_m.toFixed(0)} m | Flow: ${results.flowRate_LPM.toFixed(1)} LPM`],
      ['Thermal Flux (Intensity)', `${results.flux_W_m2.toFixed(1)} W/m²`],
      ['Daily Energy Saved vs AC', `${results.savingsEnergy_kWh.toFixed(1)} kWh/day (Est. Rs.${results.savingsCost_INR.toFixed(0)})`]
    ];

    ty = 35;
    performanceTable.forEach(([label, value]) => {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, ty, contentWidth / 3, 10, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, ty, contentWidth / 3, 10, 'S');
      doc.rect(margin + contentWidth / 3, ty, (contentWidth * 2) / 3, 10, 'S');
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(50);
      doc.text(label, margin + 5, ty + 6);
      
      doc.setFont('helvetica', 'normal');
      doc.text(value, margin + contentWidth / 3 + 5, ty + 6);
      ty += 10;
    });

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('4. CO2 GHG Emission Reduction Potential', margin, 120);

    doc.setFillColor(248, 250, 252);
    doc.rect(margin, 125, contentWidth, 50, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, 125, contentWidth, 50, 'S');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(70);
    const ghgText = "By transitioning from standard HVAC systems to optimized Radiant Cooling, the building significantly reduces its grid electricity dependency. Based on standard grid emission factors (approx. 0.82 kg CO2e / kWh), the system prevents substantial greenhouse gas emissions over its operational life.";
    const splitGhgText = doc.splitTextToSize(ghgText, contentWidth - 20);
    doc.text(splitGhgText, margin + 10, 135);

    // GHG Boxes
    doc.setFillColor(255, 255, 255);
    doc.rect(margin + 10, 150, (contentWidth - 30) / 2, 20, 'F');
    doc.rect(margin + 20 + (contentWidth - 30) / 2, 150, (contentWidth - 30) / 2, 20, 'F');
    
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text('DAILY CO2 REDUCTION', margin + 15, 155);
    doc.text('ANNUAL CO2 REDUCTION', margin + 25 + (contentWidth - 30) / 2, 155);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(168, 85, 247); // brand-purple
    doc.text(`${results.co2Saved_kgDay.toFixed(1)} kg`, margin + 15, 165);
    doc.text(`${results.co2Saved_tonYear.toFixed(1)} Tons`, margin + 25 + (contentWidth - 30) / 2, 165);

    addFooter();

    // --- PAGE 5: GRAPHICAL ANALYSIS ---
    doc.addPage();
    addHeader('GRAPHICAL ANALYSIS', 5);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('5. Graphical Performance Analysis', margin, 25);

    // Helper to add charts
    const addChartToPdf = (chartElement: any, y: number, title: string) => {
      if (!chartElement) return;
      const canvas = chartElement.canvas;
      const imgData = canvas.toDataURL('image/png', 1.0);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100);
      doc.text(title.toUpperCase(), pageWidth / 2, y, { align: 'center' });
      doc.addImage(imgData, 'PNG', margin + 10, y + 5, contentWidth - 20, 60);
    };

    addChartToPdf(energyChartRef.current, 40, 'Energy & Heat Removal (kWh)');
    addChartToPdf(tempChartRef.current, 115, 'Thermodynamic Gradient (deg C)');
    addChartToPdf(copChartRef.current, 190, 'Seasonal COP Efficiency Comparison');
    
    // Add Schematic
    doc.addPage();
    addHeader('SCHEMATIC', 6);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('SCHEMATIC ARCHITECTURAL LAYOUT', pageWidth / 2, 30, { align: 'center' });
    
    if (schematicCanvasRef.current) {
      const schematicData = schematicCanvasRef.current.toDataURL('image/png', 1.0);
      doc.addImage(schematicData, 'PNG', margin, 40, contentWidth, 40);
    }
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(150);
    doc.text('Figure 1: Reference architectural layout detailing radiant mass and hydronic integration.', pageWidth / 2, 85, { align: 'center' });

    // --- PAGE 7: GUIDELINES ---
    doc.addPage();
    addHeader('DESIGN GUIDELINES', 7);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('6. Comprehensive Design Guidelines', margin, 25);
    
    const guidelinesList = [
      ["Plant Downsizing & Thermal Mass:", "Radiant systems operate inherently differently than all-air systems. They buffer sensible heat gains into the structural thermal mass over time. According to the 2015 IBPC study by Bourdakis et al., chillers should be sized at 50% to 65% of the peak instantaneous sensible load."],
      ["Decoupled Ventilation (DOAS):", "Radiant surfaces cannot absorb latent heat. A separate Dedicated Outdoor Air System (DOAS) is mandatory to handle 100% of the latent load (humidity control) and fresh air requirements."],
      ["Condensation Control (Dew Point limits):", "The system must employ active Dew Point tracking. The supply water temperature must strictly remain at least 1 deg C to 1.5 deg C above the calculated indoor space dew point."],
      ["Hydronic Balancing & Pipe Geometry:", "A Temperature Differential (deltaT) between 2 deg C and 4 deg C is optimal. Higher values risk uneven thermal comfort. Utilize 'Spiral (Snail)' layouts to ensure homogeneous surface temperature."],
      ["Seasonal COP Optimization:", "Radiant cooling offers significantly higher Coefficient of Performance (COP) compared to traditional AC compressors because the supply water temperature is relatively high (15 deg C - 18 deg C)."]
    ];

    let gy = 35;
    guidelinesList.forEach(([title, text]) => {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30);
      doc.text(`* ${title}`, margin, gy);
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(70);
      const splitGuideline = doc.splitTextToSize(text, contentWidth - 5);
      doc.text(splitGuideline, margin + 2, gy + 5);
      gy += 20;
    });

    addFooter();

    // --- PAGE 8: METHODOLOGY ---
    doc.addPage();
    addHeader('METHODOLOGY', 8);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('7. Step-by-Step Calculation Methodology', margin, 25);

    const steps = [
      {
        title: "Step A: Sensible Cooling Load (Qsens)",
        formula: "Qsens [kW] = Qvent_sensible + Qenvelope + Qinternal\n\n- Qvent = (Volume x ACH x 1.2 x (Tout_db - Tin_db)) / 3600\n- Qenv = (Area x Envelope_Gain_Wm2) / 1000\n- Qint = (Area x Internal_Gain_Wm2) / 1000"
      },
      {
        title: "Step B: Condensation Control (Magnus-Tetens Equation)",
        formula: "alpha = ((17.27 x Tin) / (237.7 + Tin)) + ln(RHin / 100)\nTdew_point [deg C] = (237.7 x alpha) / (17.27 - alpha)\n\nValidation Rule: Tsupply MUST be > Tdew_point"
      }
    ];

    let sy = 35;
    steps.forEach(step => {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(50);
      doc.text(step.title, margin, sy);
      
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, sy + 2, contentWidth, 25, 'F');
      doc.setFontSize(9);
      doc.setFont('courier', 'normal');
      doc.setTextColor(30);
      doc.text(step.formula, margin + 5, sy + 10);
      sy += 35;
    });

    addFooter();

    // --- PAGE 9: ANNEXURE ---
    doc.addPage();
    addHeader('ANNEXURE', 9);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('8. Annexure: Terminologies & Abbreviations', margin, 25);

    const annexure = [
      ['DBT', 'Dry Bulb Temperature: The ambient air temperature measured by a standard thermometer.'],
      ['WBT', 'Wet Bulb Temperature: Indicators moisture content; lowest temp achievable by evaporation.'],
      ['RH', 'Relative Humidity: Ratio of absolute humidity to maximum possible at that temp.'],
      ['ACH', 'Air Changes per Hour: Measure of air volume added/removed per space volume.'],
      ['DOAS', 'Dedicated Outdoor Air System: Independent ventilation handling 100% latent load.'],
      ['TABS', 'Thermally Active Building System: Pipes embedded deep within structural concrete slab.'],
      ['COP', 'Coefficient of Performance: Ratio of cooling provided to electrical energy consumed.']
    ];

    ty = 35;
    annexure.forEach(([term, desc]) => {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30);
      doc.text(term, margin, ty);
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(70);
      const splitDesc = doc.splitTextToSize(desc, contentWidth - 25);
      doc.text(splitDesc, margin + 25, ty);
      
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, ty + 2, pageWidth - margin, ty + 2);
      ty += 10;
    });

    addFooter();

    doc.save(`Radiant_Cooling_Assessment_Report_${Date.now()}.pdf`);
  };

  return (
    <div className="bg-[#0B1120] min-h-screen text-[#f8fafc] font-sans p-4 md:p-6 lg:p-8">
      <div className="max-w-[1500px] mx-auto space-y-6">
        
        {/* Header */}
        <header className="bg-slate-800/70 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 border-t-4 border-t-[#22d3ee] shadow-2xl">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Thermometer className="text-[#22d3ee] w-10 h-10" />
              Radiant Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#22d3ee] to-[#3b82f6]">PRO</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1 font-medium italic">ASHRAE Sizing, Seasonal Efficiency & Thermodynamic Simulator</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative overflow-hidden inline-block cursor-pointer group">
              <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-3 rounded-lg border border-slate-600 font-semibold transition flex items-center justify-center gap-2 shadow-lg">
                <Globe className="w-5 h-5 text-[#22d3ee]" /> Load .EPW
              </button>
              <input 
                type="file" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                accept=".epw"
                onChange={handleFileUpload}
              />
            </div>
            <button 
              onClick={generatePDF}
              className="w-full sm:w-auto bg-gradient-to-r from-[#3b82f6] to-[#22d3ee] hover:from-blue-500 hover:to-cyan-400 text-slate-900 px-8 py-3 rounded-lg font-black shadow-[0_0_15px_rgba(34,211,238,0.4)] transition flex items-center justify-center gap-2"
            >
              <FileText className="w-5 h-5" /> GENERATE REPORT
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Inputs */}
          <div className="xl:col-span-4 space-y-6">
            
            <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-5 rounded-2xl border-l-4 border-l-emerald-500">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Globe className="w-3 h-3" /> {epwStatus}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">City / Location</span>
                  <div className="text-slate-300 text-sm font-mono truncate">{epwCity}</div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Coordinates</span>
                  <div className="text-slate-300 text-sm font-mono">{epwCoords}</div>
                </div>
              </div>
            </div>

            {epwHourlyData.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-5 rounded-2xl border-l-4 border-l-[#3b82f6]"
              >
                <h2 className="text-sm font-bold text-white mb-4 border-b border-slate-700 pb-2">Fetch Exact EPW Data</h2>
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Month</label>
                    <select 
                      value={inputs.epwMonth}
                      onChange={(e) => setInputs({...inputs, epwMonth: Number(e.target.value)})}
                      className="bg-slate-900 border border-slate-700 rounded-md p-1.5 text-xs text-white"
                    >
                      {Array.from({length: 12}).map((_, i) => (
                        <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('en', {month: 'short'})}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Day</label>
                    <input 
                      type="number" min="1" max="31"
                      value={inputs.epwDay}
                      onChange={(e) => setInputs({...inputs, epwDay: Number(e.target.value)})}
                      className="bg-slate-900 border border-slate-700 rounded-md p-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Hour</label>
                    <input 
                      type="number" min="1" max="24"
                      value={inputs.epwHour}
                      onChange={(e) => setInputs({...inputs, epwHour: Number(e.target.value)})}
                      className="bg-slate-900 border border-slate-700 rounded-md p-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Inputs Sections */}
            <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-5 rounded-2xl">
              <h2 className="text-lg font-bold text-white mb-4 border-b border-slate-700 pb-2 flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#22d3ee]" /> 1. Building & Loads
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Typology</label>
                  <select 
                    value={inputs.typology}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputs({...inputs, typology: val, intLoad: TYPOLOGIES[val].intLoad, ach: TYPOLOGIES[val].ach});
                    }}
                    className="bg-slate-900 border border-[#22d3ee]/30 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  >
                    {Object.entries(TYPOLOGIES).map(([id, t]) => (
                      <option key={id} value={id}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Floor Area (m²)</label>
                  <input 
                    type="number" value={inputs.area}
                    onChange={(e) => setInputs({...inputs, area: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Op. Hours / Day</label>
                  <input 
                    type="number" value={inputs.opHours}
                    onChange={(e) => setInputs({...inputs, opHours: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Envelop Gain (W/m²)</label>
                  <input 
                    type="number" value={inputs.envGain}
                    onChange={(e) => setInputs({...inputs, envGain: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Internal Gain (W/m²)</label>
                  <input 
                    type="number" value={inputs.intLoad}
                    onChange={(e) => setInputs({...inputs, intLoad: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Indoor Set Temp (°C)</label>
                  <input 
                    type="number" step="0.5" value={inputs.indoorTemp}
                    onChange={(e) => setInputs({...inputs, indoorTemp: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Indoor Set RH (%)</label>
                  <input 
                    type="number" value={inputs.indoorRH}
                    onChange={(e) => setInputs({...inputs, indoorRH: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ambient DBT (°C)</label>
                  <input 
                    type="number" step="0.1" value={inputs.outDBT}
                    onChange={(e) => setInputs({...inputs, outDBT: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ambient WBT (°C)</label>
                  <input 
                    type="number" step="0.1" value={inputs.outWBT}
                    onChange={(e) => setInputs({...inputs, outWBT: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ventilation Rate (ACH)</label>
                  <input 
                    type="number" step="0.1" value={inputs.ach}
                    onChange={(e) => setInputs({...inputs, ach: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ventilation Category</label>
                  <select 
                    value={inputs.ventCat}
                    onChange={(e) => setInputs({...inputs, ventCat: e.target.value})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  >
                    <option value="doas">Mechanical DOAS</option>
                    <option value="natural">Natural Ventilation</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-5 rounded-2xl">
              <h2 className="text-lg font-bold text-white mb-4 border-b border-slate-700 pb-2">2. Radiant Configuration</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Radiant Surface Layout</label>
                  <select 
                    value={inputs.config}
                    onChange={(e) => setInputs({...inputs, config: e.target.value})}
                    className="bg-slate-900 border border-[#22d3ee]/30 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  >
                    <option value="ceiling">Ceiling Only (Recommended)</option>
                    <option value="floor">Flooring Only</option>
                    <option value="both">Ceiling and Flooring</option>
                  </select>
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Radiant Pipe Type</label>
                  <select 
                    value={inputs.pipeType}
                    onChange={(e) => setInputs({...inputs, pipeType: e.target.value})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  >
                    <option value="pert">PE-RT (Polyethylene)</option>
                    <option value="pexa">PEX-a (Cross-linked)</option>
                    <option value="pexal">PEX-AL-PEX (Multilayer)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Supply Temp (°C)</label>
                  <input 
                    type="number" step="0.5" value={inputs.supplyTemp}
                    onChange={(e) => setInputs({...inputs, supplyTemp: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Liquid Velocity (m/s)</label>
                  <input 
                    type="number" step="0.1" value={inputs.velocity}
                    onChange={(e) => setInputs({...inputs, velocity: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Pipe Diameter (mm)</label>
                  <input 
                    type="number" value={inputs.pipeDia}
                    onChange={(e) => setInputs({...inputs, pipeDia: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Pipe Spacing (mm)</label>
                  <select 
                    value={inputs.spacing}
                    onChange={(e) => setInputs({...inputs, spacing: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  >
                    {[50, 100, 150, 200, 300].map(s => <option key={s} value={s}>{s} mm</option>)}
                  </select>
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Piping Layout Topology</label>
                  <select 
                    value={inputs.layout}
                    onChange={(e) => setInputs({...inputs, layout: e.target.value})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  >
                    <option value="spiral">Spiral (Snail) - Best Uniformity</option>
                    <option value="single_serp">Single Serpentine</option>
                    <option value="double_serp">Double Serpentine</option>
                  </select>
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Electricity Cost (₹/kWh)</label>
                  <input 
                    type="number" step="0.1" value={inputs.cost}
                    onChange={(e) => setInputs({...inputs, cost: Number(e.target.value)})}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-[#22d3ee] outline-none"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Results */}
          <div className="xl:col-span-8 flex flex-col space-y-6">
            
            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Demand', value: results?.plantCapacity_kW, unit: 'kW', color: 'slate' },
                { label: 'Daily Heat Removal', value: results?.heatRemoval_kWh, unit: 'kWh', color: 'cyan' },
                { label: 'Energy Reduction', value: results?.savingsEnergy_kWh, unit: 'kWh', color: 'emerald' },
                { label: 'GHG Reduction', value: results?.co2Saved_kgDay, unit: 'kg', color: 'purple' },
              ].map((kpi, i) => (
                <div key={i} className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-5 rounded-2xl text-center relative overflow-hidden group">
                  <div className={`absolute bottom-0 left-0 h-1 w-full bg-${kpi.color === 'slate' ? 'slate-500' : (kpi.color === 'cyan' ? '[#22d3ee]' : (kpi.color === 'emerald' ? '[#10b981]' : '[#a855f7]'))}`} />
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{kpi.label}</h3>
                  <div className="text-3xl font-black text-white mt-1">
                    {Number(kpi.value).toFixed(1)} <span className="text-sm font-medium text-slate-500">{kpi.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Sub KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-800/30 border border-white/5 p-4 rounded-xl text-center">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Surface Temp</h3>
                <div className="text-2xl font-black text-white mt-1">{results?.surfaceTemp.toFixed(1)} <span className="text-sm text-slate-600">°C</span></div>
              </div>
              <div className="bg-slate-800/30 border border-white/5 p-4 rounded-xl text-center">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Water ΔT</h3>
                <div className="text-2xl font-black text-white mt-1">{results?.deltaT.toFixed(1)} <span className="text-sm text-slate-600">°C</span></div>
              </div>
              <div className="bg-slate-800/30 border border-orange-500/20 p-4 rounded-xl text-center">
                <h3 className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Thermal Flux</h3>
                <div className="text-2xl font-black text-orange-400 mt-1">{results?.flux_W_m2.toFixed(1)} <span className="text-sm text-orange-400/50">W/m²</span></div>
              </div>
              <div className="bg-slate-800/30 border border-blue-500/20 p-4 rounded-xl text-center">
                <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Flow Rate</h3>
                <div className="text-2xl font-black text-blue-400 mt-1">{results?.flowRate_LPM.toFixed(1)} <span className="text-sm text-blue-400/50">LPM</span></div>
              </div>
            </div>

            {/* Charts Area */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-6 rounded-2xl h-[300px]">
                <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#10b981]" /> Energy & Heat Removal
                </h2>
                <div className="h-full relative">
                  {results && (
                    <Bar 
                      ref={energyChartRef}
                      data={{
                        labels: ['Heat Removed', 'Trad. AC', 'Radiant'],
                        datasets: [{
                          data: [results.heatRemoval_kWh, results.tradEnergy_kWh, results.totalRadiantSysEnergy_kWh],
                          backgroundColor: ['#10b981', '#334155', '#22d3ee'],
                          borderRadius: 8
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { 
                          y: { grid: { color: '#1e293b' }, ticks: { color: '#64748b' } },
                          x: { grid: { display: false }, ticks: { color: '#64748b' } }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
              
              <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-6 rounded-2xl h-[300px]">
                <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-[#3b82f6]" /> Thermodynamic Gradient
                </h2>
                <div className="h-full relative">
                  {results && (
                    <Line 
                      ref={tempChartRef}
                      data={{
                        labels: ['DewPt', 'Supply', 'Return', 'Surf', 'Indoor'],
                        datasets: [{
                          data: [results.indoorDP, inputs.supplyTemp, results.returnTemp, results.surfaceTemp, inputs.indoorTemp],
                          borderColor: '#3b82f6',
                          backgroundColor: 'rgba(59, 130, 246, 0.1)',
                          borderWidth: 3,
                          pointBackgroundColor: '#3b82f6',
                          pointBorderWidth: 2,
                          fill: true,
                          tension: 0.4
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { 
                          y: { grid: { color: '#1e293b' }, ticks: { color: '#64748b' } },
                          x: { grid: { display: false }, ticks: { color: '#64748b' } }
                        }
                      }}
                    />
                  )}
                </div>
              </div>

              <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-6 rounded-2xl h-[300px]">
                <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#a855f7]" /> Seasonal Efficiency (COP)
                </h2>
                <div className="h-full relative">
                  {results && (
                    <Bar 
                      ref={copChartRef}
                      data={{
                        labels: ['Summer', 'Monsoon', 'Winter'],
                        datasets: [
                          { label: 'Radiant COP', data: [results.copRadSum, results.copRadMon, results.copRadWin], backgroundColor: '#a855f7', borderRadius: 4 },
                          { label: 'Trad. AC COP', data: [results.copACSum, results.copACMon, results.copACWin], backgroundColor: '#334155', borderRadius: 4 }
                        ]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, color: '#94a3b8' } } },
                        scales: { 
                          y: { grid: { color: '#1e293b' }, ticks: { color: '#64748b' } },
                          x: { grid: { display: false }, ticks: { color: '#64748b' } }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Schematic */}
            <div className="bg-slate-800/70 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col">
              <h2 className="text-sm font-bold text-[#22d3ee] uppercase tracking-widest mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 flex-shrink-0" /> Dynamic Layout Schematic
              </h2>
              <div className="bg-slate-900 rounded-xl overflow-hidden shadow-inner border border-white/5">
                <canvas 
                  ref={schematicCanvasRef} 
                  width={900} 
                  height={240} 
                  className="w-full h-auto aspect-[15/4]"
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
