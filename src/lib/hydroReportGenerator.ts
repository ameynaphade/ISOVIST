
import { jsPDF } from 'jspdf';
import { HydroInputs, HydroOutputs } from './hydroMath';

export const downloadHydroCSV = (inputs: HydroInputs, outputs: HydroOutputs) => {
  const data = [
    ['Category', 'Parameter', 'Value', 'Unit'],
    ['Input', 'Project Name', inputs.projectName, ''],
    ['Input', 'Floors', inputs.floors, 'nos'],
    ['Input', 'Population', inputs.occupancy, 'persons'],
    ['Input', 'LPCD', inputs.lpcd, 'L/p/d'],
    ['Output', 'Daily Indoor Demand', outputs.dailyIndoorDemand.toFixed(1), 'L'],
    ['Output', 'Total Daily Demand', outputs.totalDailyDemand.toFixed(1), 'L'],
    ['Output', 'Greywater Produced', outputs.greywaterGenerated.toFixed(1), 'L'],
    ['Output', 'STP Capacity', outputs.stpDesignCapacity.toFixed(1), 'LPD'],
    ['Output', 'Fresh Water Needed', outputs.freshWaterNeeded.toFixed(1), 'L/day'],
    ['Output', 'Self Sufficiency', outputs.selfSufficiencyPercentage.toFixed(1), '%'],
    ['Storage', 'Potable Tank', (outputs.potableTankVolume / 1000).toFixed(1), 'cum'],
    ['Storage', 'Treated Tank', (outputs.treatedTankVolume / 1000).toFixed(1), 'cum'],
    ['Storage', 'Fire Reserve', (outputs.fireTankVolume / 1000).toFixed(1), 'cum'],
  ];

  const csvContent = data.map(row => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `HydroDesignPro_${inputs.projectName.replace(/\s+/g, '_')}_Data.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadHydroPDF = async (inputs: HydroInputs, outputs: HydroOutputs) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // High-End Cover Page
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 297, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(40);
  doc.setFont('helvetica', 'bold');
  doc.text('VERIDIAN', 20, 60);
  doc.text('MEP-TWIN', 20, 75);
  
  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(2);
  doc.line(20, 85, 80, 85);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'italic');
  doc.text('HYDROLOGICAL TOPOLOGY & SUSTAINABILITY REPORT', 20, 100);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`PROJECT REFERENCE: ${inputs.projectName.toUpperCase()}`, 20, 250);
  doc.text(`GEOSPATIAL TAG: ${inputs.location.toUpperCase()}`, 20, 257);
  doc.text(`GENERATION DATE: ${new Date().toLocaleDateString()}`, 20, 264);

  // --- Page 2: Design Schematics & Topology ---
  doc.addPage();
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 297, 'F');
  
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('1.0 BUILDING SCHEMATIC & TOPOLOGY', 15, 25);
  
  // Building Representation (3D Schematic Drawing)
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  // Drawing a simplified isometric building frame
  const bx = 40, by = 60, bw = 60, bh = 80;
  doc.rect(bx, by, bw, bh); // Main body
  doc.line(bx, by, bx + 10, by - 10);
  doc.line(bx + bw, by, bx + bw + 10, by - 10);
  doc.line(bx + 10, by - 10, bx + bw + 10, by - 10);
  doc.line(bx + bw + 10, by - 10, bx + bw + 10, by + bh - 10);
  doc.line(bx + bw, by + bh, bx + bw + 10, by + bh - 10);
  
  doc.setFontSize(8);
  doc.text('ROOF MECHANICAL DECK', bx + 5, by - 5);
  doc.setFillColor(59, 130, 246, 0.2);
  doc.rect(bx + bw - 15, by - 5, 10, 10, 'F'); // Roof Tank
  
  // Topology Logic Mapping (Drawing nodes)
  const tx = 130, ty = 60;
  const drawNode = (nx: number, ny: number, label: string, color: number[]) => {
    doc.setFillColor(color[0], color[1], color[2]);
    doc.rect(nx, ny, 30, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.text(label, nx + 15, ny + 6, { align: 'center' });
  };
  
  drawNode(tx, ty, 'EXTERNAL FEED', [15, 23, 42]);
  drawNode(tx, ty + 25, 'PRIMARY STORAGE', [59, 130, 246]);
  drawNode(tx, ty + 50, 'INTERNAL LOAD', [148, 163, 184]);
  drawNode(tx, ty + 75, 'STP BIO-REACTOR', [30, 41, 59]);
  drawNode(tx, ty + 100, 'TREATED YIELD', [234, 179, 8]);
  
  doc.setDrawColor(59, 130, 246);
  doc.line(tx + 15, ty + 10, tx + 15, ty + 25);
  doc.line(tx + 15, ty + 35, tx + 15, ty + 50);
  doc.line(tx + 15, ty + 60, tx + 15, ty + 75);
  doc.line(tx + 15, ty + 85, tx + 15, ty + 100);

  // --- Page 3: Load Calculations & Graphics ---
  doc.addPage();
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(18);
  doc.text('2.0 SUSTAINABILITY ANALYTICS', 15, 25);
  
  const totalDemandKLD = outputs.totalDailyDemand / 1000;
  const freshwaterNeededKLD = outputs.freshWaterNeeded / 1000;
  const savingsKLD = totalDemandKLD - freshwaterNeededKLD;
  
  // Savings Graph (Comparison)
  const graphX = 15, graphY = 60, graphW = 180, graphH = 50;
  doc.setFillColor(241, 245, 249);
  doc.rect(graphX, graphY, graphW, graphH, 'F');
  
  const totalBar = 150;
  const savingsBar = (savingsKLD / totalDemandKLD) * totalBar;
  const freshBar = (freshwaterNeededKLD / totalDemandKLD) * totalBar;
  
  doc.setFillColor(59, 130, 246);
  doc.rect(graphX + 10, graphY + 10, totalBar, 8, 'F');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(`TOTAL DESIGN LOAD: ${totalDemandKLD.toFixed(1)} KLD`, graphX + 10, graphY + 8);
  
  doc.setFillColor(34, 197, 94);
  doc.rect(graphX + 10, graphY + 25, savingsBar, 8, 'F');
  doc.text(`ANNUAL SAVINGS: ${(savingsKLD * 365).toFixed(0)} cum`, graphX + 10, graphY + 23);
  
  doc.setFillColor(239, 68, 68);
  doc.rect(graphX + 10, graphY + 40, freshBar, 8, 'F');
  doc.text(`GRID DEPENDENCY: ${freshwaterNeededKLD.toFixed(1)} KLD`, graphX + 10, graphY + 38);

  // --- Page 4: Design Guidelines ---
  doc.addPage();
  doc.setFontSize(18);
  doc.text('3.0 UNIVERSAL DESIGN GUIDELINES', 15, 25);
  
  doc.setFontSize(10);
  const guidelines = [
    { title: 'HYDRAULIC REDUNDANCY', content: 'Centralized tanks should feature 2-cell partitioning to allow for 100% capacity maintenance during cleaning cycles without service interruption.' },
    { title: 'PRESSURE OPTIMIZATION', content: 'Vertical distribution clusters for floors >15 should utilize Pressure Reducing Valves (PRVs) to maintain a maximum of 2.0 bar at the fixture point-of-use.' },
    { title: 'STP BUFFERING', content: 'Equalization tanks must be sized for 25% of the daily wastewater load to handle morning surge cycles (07:00 - 10:00).' },
    { title: 'LEAK TELEMETRY', content: 'Ultrasonic flow meters should be installed at the primary riser takeoff to map digital twin data against real-world mass transfer.' }
  ];
  
  let gy = 45;
  guidelines.forEach(g => {
    doc.setFont('helvetica', 'bold');
    doc.text(g.title, 15, gy);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(g.content, 15, gy + 5, { maxWidth: 170 });
    gy += 25;
  });

  // Export
  doc.save(`Veridian_MEP_Report_${inputs.projectName.replace(/\s+/g, '_')}.pdf`);
};
