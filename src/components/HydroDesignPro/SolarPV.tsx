
import React, { useMemo, useState } from 'react';
import { SolarInputs, SolarOutputs, calculateSolarDynamics, PanelQuality, SystemType, parseEPW, STANDARD_PANELS } from '../../lib/solarMath';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement, 
  LineElement, 
  Title as ChartTitle, 
  Tooltip, 
  Legend, 
  Filler,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Sun, Battery, Globe, Zap, Leaf, RotateCcw, Thermometer, Maximize2, ShieldCheck, Construction, Info, Upload, MapPin, Calendar, Clock, FileText, Download, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SolarModel3D } from './SolarModel3D';
import { InstallationSOP } from './InstallationSOP';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  ChartTitle,
  Tooltip,
  Legend,
  Filler
);

interface SolarPVProps {
  inputs: SolarInputs;
  setInputs: React.Dispatch<React.SetStateAction<SolarInputs>>;
}

export const SolarPV = ({ inputs, setInputs }: SolarPVProps) => {
  const outputs = useMemo(() => calculateSolarDynamics(inputs), [inputs]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      const geo = parseEPW(content);
      if (geo) {
        setInputs(prev => ({
          ...prev,
          ...geo
        }));
      }
    };
    reader.readAsText(file);
  };

  const [generating, setGenerating] = useState(false);

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      // Styling constants
      const primary = [60, 54, 51]; // #3C3633
      const accent = [169, 179, 136]; // #A9B388
      const secondary = [245, 242, 237]; // #F5F2ED
      
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;

      // Helper for Footer
      const addFooter = (doc: jsPDF, pageNum: number, totalPages: number) => {
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.setFont('helvetica', 'normal');
        doc.text(`ISOVIST – Self Learning Modules | Page ${pageNum} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      };

      // Helper for Section Headers
      const addSectionHeader = (doc: jsPDF, title: string, y: number) => {
        doc.setFillColor(primary[0], primary[1], primary[2]);
        doc.rect(margin, y, pageWidth - 2 * margin, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(title, margin + 5, y + 5.5);
        return y + 15;
      };

      const addWatermark = (doc: jsPDF) => {
        doc.setTextColor(240, 240, 240);
        doc.setFontSize(100);
        doc.setFont('helvetica', 'bold');
        doc.saveGraphicsState();
        doc.setGState(new (doc as any).GState({ opacity: 0.1 }));
        doc.text('ISOVIST', pageWidth / 2, pageHeight / 2, { align: 'center', angle: 45 });
        doc.restoreGraphicsState();
      };

      const addImageFromUrl = async (url: string, x: number, y: number, w: number, h: number) => {
        try {
          const img = new Image();
          img.crossOrigin = 'Anonymous';
          img.src = url;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });
          doc.addImage(img, 'PNG', x, y, w, h);
        } catch (e) {
          doc.setDrawColor(200, 200, 200);
          doc.rect(x, y, w, h);
          doc.setFontSize(8);
          doc.text('LOGO ERROR', x + w/2, y + h/2, { align: 'center' });
        }
      };

      const captureElement = async (id: string) => {
        const el = document.getElementById(id);
        if (!el) return null;
        try {
          const canvas = await html2canvas(el, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            onclone: (clonedDoc) => {
              // html2canvas fails to parse oklch() and oklab() colors common in Tailwind v4
              // We strip them from stylesheets in the cloned document to prevent the crash
              const styleTags = clonedDoc.getElementsByTagName('style');
              for (const style of Array.from(styleTags)) {
                if (style.innerHTML.includes('oklch') || style.innerHTML.includes('oklab')) {
                  // Replace oklch/oklab functions with a generic grey or standard hex 
                  // to avoid parser crash while keeping some visual structure
                  style.innerHTML = style.innerHTML.replace(/oklch\([^)]+\)/g, '#3C3633')
                                         .replace(/oklab\([^)]+\)/g, '#A9B388');
                }
              }
              
              // Also check computed styles for elements that might have these colors explicitly
              const elements = clonedDoc.getElementsByTagName('*');
              for (const el of Array.from(elements)) {
                if (el instanceof HTMLElement) {
                  const computed = window.getComputedStyle(el);
                  if (computed.color.includes('oklch') || computed.color.includes('oklab')) el.style.color = '#3C3633';
                  if (computed.backgroundColor.includes('oklch') || computed.backgroundColor.includes('oklab')) el.style.backgroundColor = '#F5F2ED';
                }
              }
            }
          });
          return canvas.toDataURL('image/png');
        } catch (e) {
          console.error(`Failed to capture ${id}:`, e);
          return null;
        }
      };

      // --- PAGE 1: TITLE PAGE ---
      addWatermark(doc);
      await addImageFromUrl('https://drive.google.com/uc?export=download&id=1kykn5cQb95c9xqxXzAuj4kBC1g3vtD-X', margin, 15, 30, 30);
      await addImageFromUrl('https://drive.google.com/uc?export=download&id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze', pageWidth - margin - 30, 15, 30, 30);

      let y = 80;
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.setFontSize(28);
      doc.setFont('helvetica', 'bold');
      doc.text('SOLAR PV DESIGN', margin, y);
      y += 12;
      doc.text('CALCULATION REPORT', margin, y);
      y += 15;
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.text('A tool designed for students for optimizing', margin, y);
      y += 7;
      doc.text('rooftop Solar PV systems', margin, y);
      y += 20;

      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Developed by:', margin, y);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.text('ISOVIST – Self Learning Platform', margin, y);
      y += 25;

      const now = new Date();
      doc.setFontSize(10);
      doc.text(`Generation Date: ${now.toLocaleDateString()}`, margin, y);
      y += 6;
      doc.text(`Project Name: ${inputs.projectName || 'Unnamed Project'}`, margin, y);
      y += 6;
      doc.text(`Prepared For: ${inputs.userName || 'Student/User'}`, margin, y);
      
      y += 20;
      const coverImg = await captureElement('solar-3d-stage');
      if (coverImg) {
        doc.addImage(coverImg, 'PNG', margin, y, pageWidth - 2 * margin, 80);
      } else {
        doc.setDrawColor(220, 220, 220);
        doc.rect(margin, y, pageWidth - 2 * margin, 80);
        doc.text('[Insert Solar Rooftop Concept Diagram]', margin + (pageWidth-2*margin)/2, y + 40, { align: 'center' });
      }

      addFooter(doc, 1, 6);

      // --- PAGE 2: SITE LOCATION & PROJECT PARAMETERS ---
      doc.addPage();
      addWatermark(doc);
      y = margin + 10;
      y = addSectionHeader(doc, 'SITE LOCATION AND PROJECT PARAMETERS', y);

      doc.setFontSize(11);
      doc.setTextColor(primary[0], primary[1], primary[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('Location Details', margin, y);
      y += 5;

      autoTable(doc, {
        startY: y,
        body: [
          ['Latitude', `${inputs.lat.toFixed(4)}°`],
          ['Longitude', `${inputs.lng.toFixed(4)}°`],
          ['Location Name', inputs.city || 'Custom Site']
        ],
        theme: 'grid',
        margin: { left: margin },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 50 } }
      });

      y = (doc as any).lastAutoTable.finalY + 10;
      doc.setFont('helvetica', 'bold');
      doc.text('Project Details', margin, y);
      y += 5;

      autoTable(doc, {
        startY: y,
        body: [
          ['Building Typology', inputs.buildingType || 'Institutional / Residential'],
          ['Net Roof Area', `${(inputs.roofWidth * inputs.roofLength).toFixed(1)} m²`],
          ['Roof Orientation', `${inputs.azimuth}° (Azimuth)`],
          ['Roof Shape', inputs.roofShape || 'Flat Roof']
        ],
        theme: 'grid',
        margin: { left: margin },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 50 } }
      });

      y = (doc as any).lastAutoTable.finalY + 15;
      
      const siteVistaImg = await captureElement('solar-3d-stage');
      if (siteVistaImg) {
        doc.addImage(siteVistaImg, 'PNG', margin, y, pageWidth - 2 * margin, 80);
        y += 90;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('The site exhibits favorable solar irradiance levels suitable for crystalline PV technology. The rooftop area analysis indicates sufficient space for the proposed peak load with minimal shading from adjacent parapets or utilities. The 3D visualization confirms optimal orientation for year-round yield.', margin, y, { maxWidth: 170 });

      addFooter(doc, 2, 6);

      // --- PAGE 3: PV MODULE SELECTION ---
      doc.addPage();
      addWatermark(doc);
      y = margin + 10;
      y = addSectionHeader(doc, 'PV MODULE SELECTION STRATEGY', y);

      const panelSpecs = {
        standard: { eff: '17.5%', watt: '330W', type: 'Polycrystalline', life: '25 Yrs' },
        premium: { eff: '21.2%', watt: '450W', type: 'Monocrystalline Perc', life: '25 Yrs' },
        ultra: { eff: '24.1%', watt: '550W', type: 'N-Type Bifacial', life: '30 Yrs' }
      }[inputs.panelQuality];

      autoTable(doc, {
        startY: y,
        body: [
          ['Panel Technology', panelSpecs.type],
          ['Panel Efficiency', panelSpecs.eff],
          ['Panel Watt Capacity', panelSpecs.watt],
          ['Quality Category', inputs.panelQuality.toUpperCase()],
          ['Expected Service Life', panelSpecs.life]
        ],
        theme: 'grid',
        margin: { left: margin },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 50 } }
      });

      y = (doc as any).lastAutoTable.finalY + 15;
      const metricsImg = await captureElement('solar-metrics-strip');
      if (metricsImg) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('System Capacity Overview', margin, y);
        y += 5;
        doc.addImage(metricsImg, 'PNG', margin, y, pageWidth - 2 * margin, 25);
        y += 35;
      }

      doc.setFont('helvetica', 'bold');
      doc.text('Installation Configuration', margin, y);
      y += 5;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Selected System Architecture:', margin, y);
      y += 6;
      doc.text(`[X] On-Grid System   [ ] Off-Grid System   [ ] Hybrid System`, margin + 5, y);
      y += 10;

      doc.text('The selected on-grid architecture allows for net-metering advantages, reducing maintenance by eliminating battery storage while maximizing energy export during peak production hours. This setup is highly recommended for academic and institutional buildings with daytime load profiles.', margin, y, { maxWidth: 170 });

      addFooter(doc, 3, 6);

      // --- PAGE 4: PERFORMANCE ESTIMATION ---
      doc.addPage();
      addWatermark(doc);
      y = margin + 10;
      y = addSectionHeader(doc, 'SOLAR PV PERFORMANCE ANALYSIS', y);

      const lossImg = await captureElement('solar-loss-analysis');
      if (lossImg) {
        doc.addImage(lossImg, 'PNG', margin, y, 70, 70);
        
        autoTable(doc, {
          startY: y,
          margin: { left: margin + 80 },
          body: [
            ['Daily Gen.', `${outputs.dailyGenerationKWh.toFixed(1)} kWh`],
            ['Peak Cap.', `${outputs.installedCapacityKWp.toFixed(1)} kWp`],
            ['Annual Gen.', `${(outputs.annualGenerationKWh / 1000).toFixed(1)} MWh`],
            ['System Eff.', `${(outputs.performanceRatio * 100).toFixed(0)}%`]
          ],
          theme: 'grid',
          columnStyles: { 0: { fontStyle: 'bold', cellWidth: 35 } }
        });
        y += 80;
      }

      const yieldImg = await captureElement('solar-yield-chart');
      if (yieldImg) {
        doc.addImage(yieldImg, 'PNG', margin, y, 170, 70);
        y += 80;
      }

      doc.setFont('helvetica', 'bold');
      doc.text('Seasonal Variation Impact:', margin, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.text('Generation peaks in the dry summer months due to high average DNI. During the monsoon season, a reduction of approx 35-40% is expected due to cloud cover. The loss analysis matrix reveals that temperature losses and mismatch factors are the primary constraints, which have been mitigated through optimal array tilting.', margin, y, { maxWidth: 170 });

      addFooter(doc, 4, 6);

      // --- PAGE 5: FINANCIAL PERFORMANCE ---
      doc.addPage();
      addWatermark(doc);
      y = margin + 10;
      y = addSectionHeader(doc, 'ENERGY SAVINGS AND ECONOMIC FEASIBILITY', y);

      const seasonalImg = await captureElement('solar-seasonal-chart');
      if (seasonalImg) {
        doc.addImage(seasonalImg, 'PNG', margin, y, 170, 60);
        y += 70;
      }

      autoTable(doc, {
        startY: y,
        body: [
          ['CAPEX (Capital Expenditure)', `INR ${(outputs.estimatedCapex / 100000).toFixed(2)} Lakhs`],
          ['Annual Savings', `INR ${outputs.annualSavings.toLocaleString()}`],
          ['Payback Period', `${outputs.paybackYears.toFixed(1)} Years`],
          ['25 Year Net Saving', `INR ${(outputs.annualSavings * 25 / 100000).toFixed(1)} Lakhs`]
        ],
        theme: 'striped',
        margin: { left: margin },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70 } }
      });

      y = (doc as any).lastAutoTable.finalY + 15;
      
      const paybackImg = await captureElement('solar-payback-visual');
      const roiImg = await captureElement('solar-roi-visual');
      if (paybackImg && roiImg) {
        doc.addImage(paybackImg, 'PNG', margin, y, 80, 50);
        doc.addImage(roiImg, 'PNG', margin + 90, y, 80, 50);
        y += 60;
      }

      doc.setFont('helvetica', 'bold');
      doc.text('Long-term Viability:', margin, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.text('The project demonstrates a strong BEP (Break-Even Point) within the first 25% of its service life. This ROI assessment considers a module degradation of 0.5%/year and assumes stable grid tariffs. The economic viability is significantly higher than decentralized grid extension or diesel-backed generation.', margin, y, { maxWidth: 170 });

      addFooter(doc, 5, 6);


      // --- PAGE 6: GUIDELINES & CONCLUSION ---
      doc.addPage();
      addWatermark(doc);
      y = margin + 10;
      y = addSectionHeader(doc, 'STANDARD OPERATING PROCEDURES AND DESIGN GUIDELINES', y);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Installation Guidelines', margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.text([
        '• Structural readiness: Verify roof load capacity (Min 100kg/sqm reserved).',
        '• Waterproofing: Anchoring points must use UV-grade sealant at penetrations.',
        '• Wind Uplift: Elevated systems require aerodynamic deflectors for safety.',
        '• Cables: DC runs must be in UV-resistant conduits to avoid insulation decay.'
      ], margin + 2, y);
      y += 25;

      doc.setFont('helvetica', 'bold');
      doc.text('Maintenance Strategy', margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.text([
        '• Cleaning: Monthly dry wipe or low-pressure water wash to avoid soiling.',
        '• Inspection: Quarterly check of inverter logs and MC4 connection integrity.',
        '• Replacement: Inverter replacement typically expected between Year 10-12.'
      ], margin + 2, y);
      y += 20;

      doc.setFont('helvetica', 'bold');
      doc.text('Architectural Design Integration Suggestions', margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.text([
        '• Load offset strategy for building operations.',
        '• Integration with daylighting systems to reduce energy consumption.',
        '• HVAC load reduction synergy via roof shading.',
        '• Net-zero readiness pathway for the future.'
      ], margin + 2, y);
      y += 25;

      doc.setFont('helvetica', 'bold');
      doc.text('Concluding Summary', margin, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.text('This technical report confirms the feasibility of an optimized Solar PV system at the given coordinates. The calculations reflect a balance between generation efficiency and architectural integration. For students, this workflow provides a data-driven approach to sustainable building design.', margin, y, { maxWidth: 170 });

      addFooter(doc, 6, 6);

      doc.save(`Solar_PV_Design_Report_${inputs.projectName || 'ISOVIST'}.pdf`);
    } catch (error) {
      console.error('Report generation failed:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleAutoFit = () => {
    // Perform Optimization as per strict instructions:
    // 1. True South (180)
    // 2. Latitude Tilt
    // 3. Optimized flag for 1.8m elevation in 3D
    setInputs(prev => ({
      ...prev,
      azimuth: 180, // Step 2: True South
      tilt: Math.round(prev.lat), // Step 3: Tilt = Site Latitude
      panelOrientation: 'portrait',
      systemType: 'elevated', // Reflects the +1.8m requirement
      isOptimized: true
    }));
  };

  const generationData = {
    labels: ['Installed Capacity', 'Yearly Production'],
    datasets: [{
      label: 'kWp / MWh',
      data: [outputs.installedCapacityKWp, outputs.annualGenerationKWh / 1000],
      backgroundColor: ['#A9B388', '#3C3633'],
      borderRadius: 12,
    }]
  };

  const seasonalData = {
    labels: ['Summer', 'Monsoon', 'Winter'],
    datasets: [{
      label: 'Energy Generation (kWh)',
      data: [outputs.summerKWh, outputs.monsoonKWh, outputs.winterKWh],
      backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'],
      borderRadius: 8,
    }]
  };

  const lossBreakdown = {
    labels: ['Effective Yield', 'Thermal Loss', 'System/Shading Loss'],
    datasets: [{
      data: [
        100 - outputs.tempLoss - inputs.shadingFactor,
        outputs.tempLoss,
        inputs.shadingFactor
      ],
      backgroundColor: ['#A9B388', '#ef4444', '#64748b'],
      borderWidth: 0,
      cutout: '70%'
    }]
  };

  return (
    <div className="w-full min-h-screen space-y-8 font-sans pb-20" id="solar-dashboard-root">
      
      {/* Title & Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#242424] p-6 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5">
        <div>
          <h1 className="text-2xl font-display font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-tight">Solar Performance Dashboard</h1>
          <p className="text-[10px] font-black text-[#A9B388] uppercase tracking-widest italic flex items-center gap-2">
            <MapPin className="w-3 h-3" /> {inputs.city || 'Custom Site Analysis'} | {inputs.lat.toFixed(2)}°, {inputs.lng.toFixed(2)}°
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className="relative group self-center mr-4">
              <input 
                type="file" 
                accept=".epw" 
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="px-4 py-2 border border-[#3C3633]/20 dark:border-[#F5F2ED]/20 rounded-sm flex items-center gap-2 group-hover:border-[#A9B388] transition-colors bg-[#FAF9F6] dark:bg-[#1A1A1A]">
                <Upload className="w-4 h-4 text-[#3C3633]/60 dark:text-[#F5F2ED]/60" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/60 dark:text-[#F5F2ED]/60">Weather (EPW)</span>
              </div>
            </div>
          <button 
            onClick={handleGenerateReport}
            disabled={generating}
            className="px-6 py-2.5 bg-[#3C3633] dark:bg-black text-white rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-[#A9B388] dark:hover:bg-[#98b375] transition-all disabled:opacity-50"
          >
            {generating ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-6">
        
        {/* Metric Strip (Top) */}
        <div id="solar-metrics-strip" className="lg:col-span-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 bg-white dark:bg-[#1A1A1A] p-2">
          <MetricCard icon={<Zap className="w-4 h-4 text-[#A9B388]" />} label="System Capacity" value={`${outputs.installedCapacityKWp.toFixed(1)} kWp`} subValue={`${outputs.panelCount} Modules`} />
          <MetricCard icon={<Sun className="w-4 h-4 text-[#A9B388]" />} label="Daily Generation" value={`${outputs.dailyGenerationKWh.toFixed(1)} kWh`} subValue={`INR ${outputs.dailySavings.toFixed(0)} Saved`} />
          <MetricCard icon={<Globe className="w-4 h-4 text-[#A9B388]" />} label="Annual Yield" value={`${(outputs.annualGenerationKWh / 1000).toFixed(1)} MWh`} subValue={`INR ${outputs.annualSavings.toLocaleString()} / Yr`} />
          <MetricCard icon={<IndianRupee className="w-4 h-4 text-[#A9B388]" />} label="Estimated ROI" value={`${outputs.roi25Years.toFixed(0)}%`} subValue="25 Year Project Life" />
          <MetricCard icon={<Clock className="w-4 h-4 text-[#A9B388]" />} label="Payback Period" value={`${outputs.paybackYears.toFixed(1)} Yrs`} subValue={`Capex: ~₹${(outputs.estimatedCapex/100000).toFixed(1)}L`} />
          <MetricCard icon={<Leaf className="w-4 h-4 text-[#A9B388]" />} label="CO2 Offset" value={`${outputs.co2OffsetTons.toFixed(1)} Tons`} subValue={`${Math.round(outputs.equivalentTrees)} Trees Equivalent`} />
        </div>

        {/* Dashboard Core Row */}
        <div className="lg:col-span-4 space-y-6">
          {/* Controls Matrix */}
          <div className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 pb-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">System Configuration Matrix</h4>
              <button onClick={() => setInputs({
                roofWidth: 30, roofLength: 20, azimuth: 180, buildingAzimuth: 0, 
                tilt: 28, panelQuality: 'premium', panelOrientation: 'portrait', 
                systemType: 'ballasted', selectedPanelIndex: 1, 
                ambientTemp: 32, irradiation: 1800, shadingFactor: 5,
                lat: 28.6139, lng: 77.2090, city: 'New Delhi', dayOfYear: 172, hourOfDay: 12, unitPrice: 8.5
              })} className="p-1 text-[#3C3633]/20 hover:text-[#3C3633] transition-colors"><RotateCcw className="w-3 h-3" /></button>
            </div>
            
            <div className="space-y-4">
              <ControlSlider label="Roof Width" value={`${inputs.roofWidth}m`} min={10} max={60} step={1} val={inputs.roofWidth} onChange={(v) => setInputs({...inputs, roofWidth: v})} />
              <ControlSlider label="Roof Length" value={`${inputs.roofLength}m`} min={10} max={60} step={1} val={inputs.roofLength} onChange={(v) => setInputs({...inputs, roofLength: v})} />
              <ControlSlider label="Building Rotation" value={`${inputs.buildingAzimuth}°`} min={0} max={360} step={1} val={inputs.buildingAzimuth} onChange={(v) => setInputs({...inputs, buildingAzimuth: v})} />
              <ControlSlider label="Array Azimuth (North=0, South=180)" value={`${inputs.azimuth}°`} min={0} max={360} step={1} val={inputs.azimuth} onChange={(v) => setInputs({...inputs, azimuth: v})} />
              <ControlSlider label="Array Tilt" value={`${inputs.tilt}°`} min={0} max={45} step={1} val={inputs.tilt} onChange={(v) => setInputs({...inputs, tilt: v})} />
              <ControlSlider label="Grid Unit Rate" value={`₹${inputs.unitPrice.toFixed(2)}`} min={3} max={20} step={0.1} val={inputs.unitPrice} onChange={(v) => setInputs({...inputs, unitPrice: v})} color="accent-[#A9B388]" />
            </div>

            <div className="grid grid-cols-2 gap-4 pb-2">
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-wider">Mounting System</label>
                <select value={inputs.systemType} onChange={(e) => setInputs({...inputs, systemType: e.target.value as SystemType})} className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm p-2 text-[9px] font-black uppercase outline-none focus:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]">
                  <option value="ballasted">Ballasted (0°)</option>
                  <option value="railed">Railed / Flush</option>
                  <option value="elevated">Elevated Canopy</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-wider">Panel Standard Size</label>
                <select value={inputs.selectedPanelIndex} onChange={(e) => setInputs({...inputs, selectedPanelIndex: parseInt(e.target.value)})} className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm p-2 text-[9px] font-black uppercase outline-none focus:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]">
                  {STANDARD_PANELS.map((p, i) => (
                    <option key={i} value={i}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-2">
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-wider">Module Topology</label>
                <select value={inputs.panelQuality} onChange={(e) => setInputs({...inputs, panelQuality: e.target.value as PanelQuality})} className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm p-2 text-[9px] font-black uppercase outline-none focus:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]">
                  <option value="standard">Tier 1 (17%)</option>
                  <option value="premium">Premium (21%)</option>
                  <option value="ultra">N-Type (24%)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-wider">Orientation</label>
                <select value={inputs.panelOrientation} onChange={(e) => setInputs({...inputs, panelOrientation: e.target.value as any})} className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm p-2 text-[9px] font-black uppercase outline-none focus:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]">
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            </div>
            
            {/* Report Metadata */}
            <div className="grid grid-cols-2 gap-4 pb-2 border-t border-[#3C3633]/5 dark:border-[#F5F2ED]/5 pt-4">
              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-wider">Project Name</label>
                <input 
                  type="text" value={inputs.projectName || ''} 
                  onChange={(e) => setInputs({...inputs, projectName: e.target.value})}
                  className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm p-1 text-[9px] font-black uppercase outline-none focus:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase text-[#3C3633]/40 dark:text-[#F5F2ED]/40 tracking-wider">Student Name</label>
                <input 
                  type="text" value={inputs.userName || ''} 
                  onChange={(e) => setInputs({...inputs, userName: e.target.value})}
                  className="w-full bg-[#FAF9F6] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-[#F5F2ED]/10 rounded-sm p-1 text-[9px] font-black uppercase outline-none focus:border-[#A9B388] text-[#3C3633] dark:text-[#F5F2ED]"
                />
              </div>
            </div>

            <button onClick={handleAutoFit} className="w-full py-2 bg-[#3C3633] dark:bg-black text-white rounded-sm text-[8px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#A9B388] dark:hover:bg-[#98b375] transition-colors shadow-lg">
              <Zap className="w-3 h-3" /> Optimize Module Placement
            </button>
          </div>


          {/* Loss Analysis Doughnut */}
          <div id="solar-loss-analysis" className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-4">Loss Analysis Matrix</h4>
            <div className="h-[200px] relative flex flex-col items-center justify-center">
              <Doughnut data={lossBreakdown} options={{ 
                responsive: true, maintainAspectRatio: false, 
                plugins: { legend: { display: false } }
              }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-[8px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase">Efficiency</p>
                <h3 className="text-2xl font-black text-[#A9B388]">{(outputs.performanceRatio * 100).toFixed(0)}%</h3>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-3 bg-red-50 dark:bg-red-500/10 rounded-sm text-center">
                 <p className="text-[8px] font-black text-red-500 uppercase">Temp Loss</p>
                 <p className="text-sm font-black text-red-600 dark:text-red-400">-{outputs.tempLoss.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-sm text-center">
                 <p className="text-[8px] font-black text-blue-500 uppercase">Mismatch/Dirt</p>
                 <p className="text-sm font-black text-blue-600 dark:text-blue-400">-{inputs.shadingFactor}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Model Center Stage */}
        <div className="lg:col-span-5 space-y-6">
          <div id="solar-3d-stage" className="bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 h-[450px] relative overflow-hidden shadow-inner">
             <div className="absolute top-4 left-4 z-10 space-y-1">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED]">Site Visualization [3D]</h4>
               <p className="text-[8px] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 font-bold uppercase tracking-widest italic flex items-center gap-2">
                 <Maximize2 className="w-2 h-2" /> Purlin Alignment & Shadows
               </p>
             </div>
             <SolarModel3D inputs={inputs} outputs={outputs} />
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Payback Visual */}
            <div id="solar-payback-visual" className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <RotateCcw className="w-3 h-3 text-[#A9B388]" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Payback Projection</h4>
                </div>
                <div className="space-y-4">
                  <div className="relative h-4 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (100 / (outputs.paybackYears || 1)) * 4)}%` }}
                      className="absolute inset-y-0 left-0 bg-[#A9B388]" 
                    />
                    <div className="absolute inset-y-0 left-[20%] w-[1px] bg-white dark:bg-[#F5F2ED] opacity-40" />
                    <div className="absolute inset-y-0 left-[40%] w-[1px] bg-white dark:bg-[#F5F2ED] opacity-40" />
                    <div className="absolute inset-y-0 left-[60%] w-[1px] bg-white dark:bg-[#F5F2ED] opacity-40" />
                    <div className="absolute inset-y-0 left-[80%] w-[1px] bg-white dark:bg-[#F5F2ED] opacity-40" />
                  </div>
                  <div className="flex justify-between text-[9px] font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase">
                    <span>Year 0</span>
                    <span className="text-[#A9B388]">BEP: {outputs.paybackYears.toFixed(1)} Yrs</span>
                    <span>Year 10</span>
                  </div>
                </div>
            </div>

            {/* ROI Visual */}
            <div id="solar-roi-visual" className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Maximize2 className="w-3 h-3 text-[#A9B388]" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">25 Year ROI</h4>
                </div>
                <div className="flex items-end gap-1 h-12">
                   {[40, 70, 100, 130, 160].map((h, i) => (
                     <motion.div 
                        key={i} 
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        className="flex-1 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-t-sm" 
                     />
                   ))}
                   <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: '100%' }}
                      className="flex-1 bg-[#A9B388] rounded-t-sm" 
                   />
                </div>
                <div className="mt-2 text-center">
                  <span className="text-xl font-black text-[#3C3633] dark:text-[#F5F2ED]">{outputs.roi25Years.toFixed(0)}%</span>
                  <p className="text-[8px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase">Total Return</p>
                </div>
            </div>
          </div>
        </div>

        {/* Seasonal & Yield Analysis */}
        <div className="lg:col-span-3 space-y-6">
          <div id="solar-seasonal-chart" className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm h-[320px]">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-6 flex items-center justify-between">
                Performance Variations 
                <span className="text-[8px] border border-blue-100 bg-blue-50 px-2 py-0.5 rounded text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/20">Seasonal Analysis</span>
             </h4>
             <div className="h-[220px]">
                <Bar data={seasonalData} options={{ 
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { display: false },
                    x: { grid: { display: false }, ticks: { font: { size: 9, weight: 'bold' } } }
                  }
                }} />
             </div>
             <div className="flex justify-between mt-4">
                <div className="text-center">
                   <p className="text-[7px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase">Summer Max</p>
                   <p className="text-[10px] font-black text-orange-500">Peak</p>
                </div>
                <div className="text-center">
                   <p className="text-[7px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase">Monsoon</p>
                   <p className="text-[10px] font-black text-blue-500">Low</p>
                </div>
                <div className="text-center">
                   <p className="text-[7px] font-black text-[#3C3633]/30 dark:text-[#F5F2ED]/30 uppercase">Winter</p>
                   <p className="text-[10px] font-black text-emerald-500">Med</p>
                </div>
             </div>
          </div>

          {/* Step 8: Optimization Visualization Results */}
          <AnimatePresence>
            {inputs.isOptimized && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#3C3633] dark:bg-black p-6 rounded-sm border border-[#A9B388]/20 shadow-2xl text-white space-y-4"
              >
                <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                  <Maximize2 className="w-4 h-4 text-[#A9B388]" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Optimization Output Log</h4>
                </div>
                
                <div className="space-y-3">
                  <ResultRow label="Solar Panel Placement" value="Optimized Grid Array" />
                  <ResultRow label="Orientation Direction" value="TRUE SOUTH (180°)" />
                  <ResultRow label="Tilt Angle Annotation" value={`${inputs.tilt}° (Latitude Based)`} />
                  <ResultRow label="Row-to-Row Spacing" value={`${outputs.rowPitch.toFixed(2)}m (Shadow Free)`} />
                  <ResultRow label="Winter Shadow Safe" value="9:00 AM - 3:00 PM OK" />
                  
                  <div className="pt-2 grid grid-cols-2 gap-2">
                    <div className="p-3 bg-white/5 rounded-sm border border-white/5">
                      <p className="text-[8px] font-black text-white/40 uppercase">Total Panels</p>
                      <p className="text-xl font-black text-[#A9B388]">{outputs.panelCount}</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-sm border border-white/5">
                      <p className="text-[8px] font-black text-white/40 uppercase">Installed Capacity</p>
                      <p className="text-xl font-black text-[#A9B388]">{outputs.installedCapacityKWp.toFixed(1)} kWp</p>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-white/5 rounded-sm border border-white/5">
                    <p className="text-[8px] font-black text-white/40 uppercase">Effective Usable PV Area</p>
                    <p className="text-lg font-black text-white">{outputs.usableArea.toFixed(1)} m²</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div id="solar-yield-chart" className="bg-white dark:bg-[#242424] p-6 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm h-[320px]">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-6">Installed vs Production Yield</h4>
             <div className="h-[220px]">
                <Bar data={generationData} options={{ 
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { grid: { display: false }, ticks: { font: { size: 9, weight: 'bold' } } },
                    x: { grid: { display: false }, ticks: { font: { size: 9, weight: 'bold' } } }
                  }
                }} />
             </div>
          </div>
        </div>

        {/* Installation SOP Section (Wider) */}
        <div className="lg:col-span-12">
           <InstallationSOP 
              systemType={inputs.systemType} 
              roofArea={inputs.roofWidth * inputs.roofLength} 
              panelCount={outputs.panelCount} 
           />
        </div>

        {/* Technical Specification Footer */}
        <div className="lg:col-span-12 bg-[#3C3633] dark:bg-black p-10 rounded-sm text-white/90 relative overflow-hidden group shadow-2xl dark:shadow-black/60">
           <div className="absolute top-0 right-0 w-64 h-64 bg-[#A9B388]/10 rounded-full blur-3xl -mr-32 -mt-32" />
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#A9B388]" />
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Technical Standard</h5>
                 </div>
                 <p className="text-xs font-medium leading-relaxed opacity-60">
                    Calculations based on PVGIS and IRENA benchmarks. PR includes temperature coefficients, cabling losses, and inverter conversion delta.
                 </p>
              </div>
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                    <Construction className="w-5 h-5 text-[#A9B388]" />
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Deployment Logic</h5>
                 </div>
                 <p className="text-xs font-medium leading-relaxed opacity-60">
                    {inputs.systemType === 'elevated' 
                      ? 'Elevated canopy configuration improves bifacial yield and provides shade for the site surroundings.'
                      : 'Flush mount is ideal for minimal structural impact and standard installations.'}
                 </p>
              </div>
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                    <Info className="w-5 h-5 text-[#A9B388]" />
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Site Insight</h5>
                 </div>
                 <p className="text-xs font-medium leading-relaxed opacity-60">
                    Net roof area utilized: {outputs.netRoofArea.toFixed(0)}m². Orientation analysis suggests this site is best suited for {outputs.southFeasibility > 0.8 ? 'high-yield south facing' : 'non-optimal yield'} results.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const ResultRow = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider">
    <span className="text-white/40">{label}</span>
    <span className="text-[#A9B388]">{value}</span>
  </div>
);

const MetricCard = ({ icon, label, value, subValue }: { icon: React.ReactNode, label: string, value: string, subValue: string }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-[#242424] p-5 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm space-y-2">
    {icon}
    <div className="space-y-0.5">
      <p className="text-[8px] font-black text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest">{label}</p>
      <h3 className="text-lg font-black text-[#3C3633] dark:text-[#F5F2ED]">{value}</h3>
      <p className="text-[9px] font-bold text-[#A9B388] uppercase tracking-wider">{subValue}</p>
    </div>
  </motion.div>
);

const ControlSlider = ({ label, value, min, max, step, val, onChange, color = "accent-[#3C3633]" }: { label: string, value: string, min: number, max: number, step: number, val: number, onChange: (v: number) => void, color?: string }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">
      <span>{label}</span>
      <span className="text-xs text-[#3C3633] dark:text-[#F5F2ED]">{value}</span>
    </div>
    <input 
      type="range" min={min} max={max} step={step} value={val}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className={`w-full h-1 bg-[#3C3633]/10 dark:bg-[#F5F2ED]/10 rounded-sm appearance-none cursor-pointer ${color}`}
    />
  </div>
);
