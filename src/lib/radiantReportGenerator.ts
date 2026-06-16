
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { RadiantInputs, RadiantOutputs } from './radiantMath';

const generateSchematic = (systemType: string, isHybrid: boolean): string => {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 800, 400);

  // Stylized Chiller Plant (Left)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(50, 100, 150, 200, 10);
  ctx.fill();
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Inter, Arial';
  ctx.fillText('CHILLER PLANT', 75, 130);
  
  // Heat Exchanger Icon
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80, 180);
  ctx.lineTo(170, 180);
  ctx.moveTo(80, 220);
  ctx.lineTo(170, 220);
  ctx.stroke();

  // Supply Line (Blue)
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(200, 150);
  ctx.lineTo(500, 150);
  ctx.stroke();
  
  // Return Line (Red)
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(500, 250);
  ctx.lineTo(200, 250);
  ctx.stroke();

  // Arrows
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.moveTo(350, 145);
  ctx.lineTo(365, 150);
  ctx.lineTo(350, 155);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(365, 245);
  ctx.lineTo(350, 250);
  ctx.lineTo(365, 255);
  ctx.fill();

  // Building Loop (Right)
  ctx.strokeStyle = '#94a3b8';
  ctx.setLineDash([5, 5]);
  ctx.strokeRect(500, 50, 250, 300);
  ctx.setLineDash([]);
  
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(510, 60, 230, 280);

  // System Specific pipe layout
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 2;
  if (systemType.includes('floor')) {
    // Floor loops
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(520, 300 + i * 8);
        ctx.bezierCurveTo(600, 300 + i * 8, 650, 330 + i * 8, 730, 300 + i * 8);
        ctx.stroke();
    }
    ctx.fillStyle = '#334155';
    ctx.fillText('RADIANT FLOOR SLAB', 550, 85);
  } else if (systemType.includes('ceiling')) {
     // Ceiling loops
     for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(520, 100 + i * 8);
        ctx.bezierCurveTo(600, 100 + i * 8, 650, 70 + i * 8, 730, 100 + i * 8);
        ctx.stroke();
    }
    ctx.fillStyle = '#334155';
    ctx.fillText('RADIANT CEILING PANEL', 550, 320);
  } else {
    // Wall / General
    ctx.strokeRect(550, 100, 150, 200);
    ctx.fillStyle = '#334155';
    ctx.fillText('ACTIVATED THERMAL MASS', 540, 85);
  }

  // IF Hybrid - Add DOAS
  if (isHybrid) {
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect(300, 20, 200, 60, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('DOAS (Fresh Air)', 340, 55);
    
    ctx.strokeStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(500, 50);
    ctx.lineTo(520, 70);
    ctx.stroke();
  }

  // Labels
  ctx.fillStyle = '#64748b';
  ctx.font = '10px Inter';
  ctx.fillText('Hydronic Supply Line', 300, 140);
  ctx.fillText('Hydronic Return Line', 300, 270);

  return canvas.toDataURL('image/png');
};

const RADIANT_REPORT_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Playfair+Display:ital,wght@0,700;1,700&display=swap');
        
        :root {
            --primary: #0f172a;
            --accent: #2563eb;
            --emerald: #059669;
            --slate-400: #94a3b8;
            --slate-100: #f1f5f9;
            --gold: #A9B388;
        }

        body {
            font-family: 'Inter', sans-serif;
            color: var(--primary);
            margin: 0;
            padding: 0;
            background: #fff;
            line-height: 1.5;
        }

        .report-page {
            width: 210mm;
            min-height: 297mm;
            padding: 25mm;
            margin: 0 auto;
            position: relative;
            box-sizing: border-box;
            background: white;
        }

        .page-break {
            page-break-after: always;
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid var(--primary);
            padding-bottom: 15px;
            margin-bottom: 40px;
        }

        .logo-area {
            display: flex;
            align-items: center;
            gap: 15px;
        }

        .logo-box {
            width: 45px;
            height: 45px;
            background: var(--primary);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: 24px;
            border-radius: 8px;
        }

        .brand-text {
            font-family: 'Playfair Display', serif;
            font-size: 26px;
            font-weight: 700;
            letter-spacing: -1px;
        }

        .report-meta {
            text-align: right;
            font-size: 10px;
            color: var(--slate-400);
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        h1 {
            font-size: 42px;
            font-weight: 800;
            letter-spacing: -2px;
            margin: 0 0 10px 0;
            color: var(--primary);
            text-transform: uppercase;
        }

        .subtitle {
            font-size: 11px;
            font-weight: 600;
            color: var(--accent);
            text-transform: uppercase;
            letter-spacing: 4px;
            margin-bottom: 40px;
        }

        .summary-card {
            background: var(--slate-100);
            padding: 25px;
            border-radius: 20px;
            border: 1px solid rgba(0,0,0,0.05);
        }

        .card-label {
            font-size: 9px;
            font-weight: 800;
            color: var(--slate-400);
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 8px;
        }

        .card-value {
            font-size: 28px;
            font-weight: 800;
            font-style: italic;
        }

        .big-digit {
            font-size: 64px;
            font-weight: 900;
            letter-spacing: -4px;
            line-height: 0.8;
            color: var(--primary);
        }

        h2 {
            font-size: 20px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin: 40px 0 20px 0;
            border-left: 6px solid var(--gold);
            padding-left: 20px;
        }

        .data-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
        }

        .data-table th {
            text-align: left;
            padding: 12px;
            border-bottom: 2px solid var(--primary);
            text-transform: uppercase;
            color: var(--slate-400);
            font-weight: 800;
        }

        .data-table td {
            padding: 12px;
            border-bottom: 1px solid var(--slate-100);
        }

        .visual-box {
            width: 100%;
            border: 1px solid var(--slate-100);
            border-radius: 24px;
            margin: 20px 0;
            overflow: hidden;
            background: #f8fafc;
        }

        .visual-box img {
            width: 100%;
            height: auto;
            display: block;
        }

        .calculation-step {
            background: var(--slate-100);
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 15px;
            font-family: 'Inter', sans-serif;
            font-size: 11px;
        }

        .step-title {
            font-weight: 800;
            text-transform: uppercase;
            color: var(--slate-400);
            margin-bottom: 10px;
            display: block;
        }

        .formula {
            display: block;
            font-family: monospace;
            background: rgba(0,0,0,0.05);
            padding: 10px;
            border-radius: 4px;
            margin: 10px 0;
            font-size: 13px;
        }

        .suggestions-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-top: 30px;
        }

        .suggestion-item {
            border: 1px solid var(--slate-100);
            padding: 20px;
            border-radius: 16px;
        }

        .suggestion-num {
            font-weight: 900;
            color: var(--gold);
            font-size: 24px;
            margin-bottom: 10px;
            display: block;
        }

        .footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 1px solid var(--slate-100);
            display: flex;
            justify-content: space-between;
            font-size: 9px;
            color: var(--slate-400);
            text-transform: uppercase;
            letter-spacing: 1px;
        }
    </style>
</head>
<body>
    <!-- PAGE 1: EXECUTIVE SUMMARY -->
    <div class="report-page">
        <div class="header">
            <div class="logo-area">
                <div class="logo-box">V</div>
                <div class="brand-text">Veridian Engineering</div>
            </div>
            <div class="report-meta">
                <div>Document ID: RAD-PRO-[RANDOM_ID]</div>
                <div>Issue Date: [CURRENT_DATE]</div>
            </div>
        </div>

        <h1>HVAC Performance Assessment</h1>
        <div class="subtitle">High-Exergy Radiant Cooling System Report</div>

        <div style="display: flex; gap: 20px; margin-bottom: 40px;">
            <div class="summary-card" style="flex: 1;">
                <div class="card-label">Peak Sensible Load</div>
                <div class="big-digit">[SENSIBLE_LOAD]</div>
                <div style="font-weight: 800; font-size: 10px; margin-top: 10px;">Kilowatt (kW) Thermal</div>
            </div>
            <div class="summary-card" style="flex: 1; background: var(--primary); color: white;">
                <div class="card-label" style="color: rgba(255,255,255,0.4)">Net Carbon Mitigation</div>
                <div class="big-digit" style="color: var(--gold)">[CARBON_SAVING]</div>
                <div style="font-weight: 800; font-size: 10px; margin-top: 10px;">Tonnes CO₂ / Annum</div>
            </div>
        </div>

        <h2>I. 3D Architectural Visualization</h2>
        <div class="visual-box">
             <img src="[STAGE_IMAGE]" alt="3D Stage Capture">
        </div>
        <p style="font-size: 10px; color: var(--slate-400); text-align: center;">Fig 1: Isometric Projection of Active Radiant Surface & Thermal Boundary</p>

        <div style="margin-top: 40px; border-top: 2px dashed var(--slate-100); padding-top: 40px;">
            <h2>II. System Configuration</h2>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Design Parameter</th>
                        <th>Selected Value</th>
                        <th>Engineering Unit</th>
                    </tr>
                </thead>
                <tbody>
                    [INPUT_ROWS]
                </tbody>
            </table>
        </div>

        <div class="footer">
            <div>Page 01 | Executive Summary</div>
            <div>[EMAIL]</div>
        </div>
    </div>

    <!-- PAGE 2: ANALYTICS & CALCULATIONS -->
    <div class="report-page">
        <h2>III. Performance Analytics</h2>
        <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 30px;">
            <div>
                <div class="visual-box">
                    <img src="[LOAD_CHART]" alt="Load Distribution Chart">
                </div>
                <div class="visual-box">
                    <img src="[EVOLUTION_CHART]" alt="Evolution Chart">
                </div>
            </div>
            <div style="background: var(--slate-100); padding: 25px; border-radius: 20px; height: fit-content;">
                <h4 class="card-label">Key KPIs</h4>
                <div style="font-size: 24px; font-weight: 900; margin-bottom: 20px;">[ENERGY_SAVINGS]% <br/><span style="font-size: 10px; color: var(--slate-400)">Reduction vs Air-Based</span></div>
                <div style="font-size: 24px; font-weight: 900; margin-bottom: 20px;">[DEW_POINT]°C <br/><span style="font-size: 10px; color: var(--slate-400)">Critical Dew Point</span></div>
                <div style="font-size: 24px; font-weight: 900;">[FLUX_DENSITY] <br/><span style="font-size: 10px; color: var(--slate-400)">W/m² Surface Flux</span></div>
            </div>
        </div>

        <h2>IV. Calculation Methodology</h2>
        <div class="calculation-step">
            <span class="step-title">Step 1: Sensible Load Calculation</span>
            <p>Load calculation based on solar transmission, internal gains, and infiltration.</p>
            <span class="formula">Q_sensible = Area × 65W/m² (Base) × Typology_Factor × Envelope_U_Value</span>
            <p>Result: [SENSIBLE_LOAD] kW</p>
        </div>
        <div class="calculation-step">
            <span class="step-title">Step 2: Hydronic Mass Flow Rate</span>
            <p>Determining water velocity required to remove the calculated thermal load.</p>
            <span class="formula">m_dot = Q_sensible / (Cp_water × ΔT) × 3600</span>
            <p>Result: [FLOW_RATE] LPH (Liters Per Hour)</p>
        </div>

        <div class="footer">
            <div>Page 02 | Technical Analytics</div>
            <div>[EMAIL]</div>
        </div>
    </div>

    <!-- PAGE 3: DESIGN RECOMMENDATIONS -->
    <div class="report-page">
        <h2>V. Design Interventions & Considerations</h2>
        <p style="font-size: 13px; color: var(--slate-400); margin-bottom: 40px;">Based on the calculated thermal dynamics and architectural constraints, we propose the following interventions for the engineering team.</p>
        
        <div class="suggestions-grid">
            <div class="suggestion-item">
                <span class="suggestion-num">01</span>
                <h4 style="font-weight: 800; margin: 0 0 10px 0;">Hydro-Thermal Balance</h4>
                <p style="font-size: 11px; line-height: 1.6;">Maintain supply temperature at [DEW_POINT_SAFE]°C (2K above dew point) to maximize sensible capacity while eliminating condensation high-risk zones.</p>
            </div>
            <div class="suggestion-item">
                <span class="suggestion-num">02</span>
                <h4 style="font-weight: 800; margin: 0 0 10px 0;">Envelope Shading Strategy</h4>
                <p style="font-size: 11px; line-height: 1.6;">Integrated external automated blinds are recommended for WWR > 30% to prevent direct solar strike on radiant surfaces which can cause local hot-spots.</p>
            </div>
            <div class="suggestion-item" style="background: var(--primary); color: white;">
                <span class="suggestion-num" style="color: var(--gold);">03</span>
                <h4 style="font-weight: 800; margin: 0 0 10px 0;">DOAS Integration</h4>
                <p style="font-size: 11px; line-height: 1.6; opacity: 0.8;">Implement Dedicated Outdoor Air System to decouple latent load from radiant sensible system. This enables higher supply temps and lower O&M costs.</p>
            </div>
            <div class="suggestion-item">
                <span class="suggestion-num">04</span>
                <h4 style="font-weight: 800; margin: 0 0 10px 0;">Commissioning Priority</h4>
                <p style="font-size: 11px; line-height: 1.6;">Utilize infrared thermography during hydro-balancing to ensure uniform surface temperature across the entire [SYSTEM_TYPE] array.</p>
            </div>
        </div>

        <div style="margin-top: 40px; padding: 30px; background: var(--gold); color: white; border-radius: 20px;">
            <h3 style="margin: 0 0 10px 0; text-transform: uppercase; font-size: 14px;">Hydronic Schematic Overview</h3>
            <img src="[SCHEMATIC_URL]" style="width: 100%; height: auto; mix-blend-mode: multiply; opacity: 0.8;"/>
        </div>

        <div class="footer">
            <div>Page 03 | Design Strategy</div>
            <div>[EMAIL]</div>
        </div>
    </div>
</body>
</html>
`;

export const downloadRadiantPDF = async (
    inputs: RadiantInputs, 
    outputs: RadiantOutputs, 
    email: string,
    captures: {
        stageImage: string | null;
        loadChartImage: string | null;
        coolingChartImage: string | null;
    }
) => {
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const currentDate = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    
    // Build Input Rows
    const inputRows = [
        ['Building Typology', inputs.typology, '-'],
        ['Floor Area', inputs.area, 'm²'],
        ['Window-to-Wall Ratio', inputs.wwr, '%'],
        ['Envelope Strategy', inputs.envelopeType, '-'],
        ['System Architecture', inputs.systemType, '-'],
        ['Supply Water Temp', inputs.supplyTemp, '°C'],
        ['Return Water Temp', inputs.returnTemp, '°C'],
        ['Pipe Spacing', inputs.pipeSpacing, 'mm'],
    ].map(([label, val, unit]) => `<tr><td>${label}</td><td>${val}</td><td>${unit}</td></tr>`).join('');

    const schematicUrl = generateSchematic(inputs.systemType, inputs.ventStrategy === 'DOAS' || inputs.systemType.includes('Hybrid'));

    const html = RADIANT_REPORT_TEMPLATE
        .replace('[RANDOM_ID]', randomId)
        .replace('[CURRENT_DATE]', currentDate)
        .replace('[SENSIBLE_LOAD]', outputs.sensiblePeakKW.toFixed(1))
        .replace('[CARBON_SAVING]', outputs.annualCarbonSavingTonnes.toFixed(1))
        .replace('[ENERGY_SAVINGS]', outputs.savingsPercentage.toFixed(1))
        .replace('[DEW_POINT]', outputs.dewPointTemp.toFixed(1))
        .replace('[DEW_POINT_SAFE]', (outputs.dewPointTemp + 2).toFixed(1))
        .replace('[FLUX_DENSITY]', outputs.radiantCapacityPerSqm.toFixed(1))
        .replace('[FLOW_RATE]', outputs.totalWaterFlowLPH.toFixed(0))
        .replace('[SYSTEM_TYPE]', inputs.systemType.toUpperCase())
        .replace('[INPUT_ROWS]', inputRows)
        .replace('[STAGE_IMAGE]', captures.stageImage || '')
        .replace('[LOAD_CHART]', captures.loadChartImage || '')
        .replace('[EVOLUTION_CHART]', captures.coolingChartImage || '')
        .replace('[SCHEMATIC_URL]', schematicUrl)
        .replace('[EMAIL]', email);

    // Create temporary container
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.innerHTML = html;
    document.body.appendChild(container);

    try {
        const pages = container.querySelectorAll('.report-page');
        const pdf = new jsPDF('p', 'mm', 'a4');

        for (let i = 0; i < pages.length; i++) {
            const page = pages[i] as HTMLElement;
            const canvas = await toPng(page, {
                quality: 1,
                pixelRatio: 2,
                backgroundColor: '#ffffff'
            });

            if (i > 0) pdf.addPage();
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            pdf.addImage(canvas, 'PNG', 0, 0, pdfWidth, pdfHeight);
        }

        pdf.save(`Radiant_Design_Report_${randomId}.pdf`);
    } catch (error) {
        console.error('Report generation failed:', error);
    } finally {
        document.body.removeChild(container);
    }
};
