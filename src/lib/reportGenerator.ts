import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export interface ReportData {
  calculatorName: string;
  userIdentifier: string;
  efficiencyPercentage: number;
  inputs: { parameter: string; value: string; unit: string }[];
  results: { metric: string; value: string; remark: string }[];
}

const ISOVIST_REPORT_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ISOVIST Report - [CALCULATOR_NAME]</title>
    <style>
        :root {
            --primary: #2C3E50;
            --accent: #B87333;
            --light-gray: #F8F9F9;
            --border: #BDC3C7;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            background: #fff;
        }
        .report-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
            border: 1px solid var(--border);
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid var(--primary);
            padding-bottom: 15px;
            margin-bottom: 15px;
        }
        .header-left {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        .header-right {
            display: flex;
            align-items: center;
            gap: 20px;
        }
        .main-logo {
            max-height: 80px;
            width: auto;
        }
        .inst-logo {
            max-height: 55px;
            width: auto;
        }
        .title-area h1 {
            margin: 0;
            font-size: 28px;
            color: var(--primary);
            letter-spacing: 2px;
        }
        .meta-data-bar {
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            color: #7f8c8d;
            margin-bottom: 30px;
            padding: 10px 15px;
            background-color: var(--light-gray);
            border-radius: 4px;
        }
        h2 {
            color: var(--primary);
            font-size: 20px;
            margin-top: 0;
        }
        .efficiency-banner {
            background-color: var(--light-gray);
            border-left: 5px solid var(--accent);
            padding: 20px;
            margin: 30px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .efficiency-banner h3 {
            margin: 0;
            font-size: 18px;
        }
        .efficiency-score {
            font-size: 32px;
            font-weight: bold;
            color: var(--accent);
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .data-table th, .data-table td {
            padding: 12px 15px;
            border-bottom: 1px solid var(--border);
            text-align: left;
        }
        .data-table th {
            background-color: var(--light-gray);
            font-weight: 600;
        }
        .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid var(--border);
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: #7f8c8d;
        }
    </style>
</head>
<body>
<div class="report-container" id="report-content">
    <div class="header">
        <div class="header-left">
            <img src="https://drive.google.com/uc?export=download&id=1kykn5cQb95c9xqxXzAuj4kBC1g3vtD-X" alt="ISOVIST" class="main-logo" referrerpolicy="no-referrer"> 
            <div class="title-area">
                <h1>ISOVIST</h1>
            </div>
        </div>
        <div class="header-right">
            <img src="https://drive.google.com/uc?export=download&id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze" alt="Bharati Vidyapeeth" class="inst-logo" referrerpolicy="no-referrer">
            <img src="https://drive.google.com/uc?export=download&id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze" alt="CECS" class="inst-logo" referrerpolicy="no-referrer">
        </div>
    </div>

    <div class="meta-data-bar">
        <div><strong>Date:</strong> [CURRENT_DATE]</div>
        <div><strong>User ID:</strong> [USER_IDENTIFIER]</div>
    </div>

    <h2>Calculation Report: [CALCULATOR_NAME]</h2>
    <p>This document details the inputs, assumptions, and resultant outputs computed for the current design module.</p>

    <div class="efficiency-banner">
        <div>
            <h3>Design Efficiency Score</h3>
            <span style="font-size: 14px; color: #7f8c8d;">Based on [CALCULATOR_NAME] parameters</span>
        </div>
        <div class="efficiency-score">
            [EFFICIENCY_PERCENTAGE]%
        </div>
    </div>

    <h3>Input Parameters</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Parameter</th>
                <th>Value</th>
                <th>Unit</th>
            </tr>
        </thead>
        <tbody>
            [INPUT_ROWS]
        </tbody>
    </table>

    <h3>Calculated Results</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Metric</th>
                <th>Calculated Output</th>
                <th>Status / Remarks</th>
            </tr>
        </thead>
        <tbody>
            [RESULT_ROWS]
        </tbody>
    </table>

    <div class="footer">
        <div>Self learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
        <div class="page-number">Page 1</div>
    </div>
</div>
</body>
</html>
`;

export const downloadISOVISTReport = async (data: ReportData) => {
  const currentDate = new Date().toLocaleDateString();
  
  const inputRows = data.inputs.map(input => `
    <tr>
      <td>${input.parameter}</td>
      <td>${input.value}</td>
      <td>${input.unit}</td>
    </tr>
  `).join('');

  const resultRows = data.results.map(result => `
    <tr>
      <td>${result.metric}</td>
      <td>${result.value}</td>
      <td>${result.remark}</td>
    </tr>
  `).join('');

  let html = ISOVIST_REPORT_TEMPLATE
    .replace(/\[CALCULATOR_NAME\]/g, data.calculatorName)
    .replace('[CURRENT_DATE]', currentDate)
    .replace('[USER_IDENTIFIER]', data.userIdentifier)
    .replace('[EFFICIENCY_PERCENTAGE]', data.efficiencyPercentage.toString())
    .replace('[INPUT_ROWS]', inputRows)
    .replace('[RESULT_ROWS]', resultRows);

  // Create temporary container
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.innerHTML = html;
  document.body.appendChild(container);

  try {
    const reportElement = container.querySelector('#report-content') as HTMLElement;
    if (!reportElement) throw new Error('Report content not found');

    const images = reportElement.querySelectorAll('img');
    await Promise.all(
      Array.from(images).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      })
    );

    // Minor delay to ensure rendering finishes
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    const dataUrl = await toPng(reportElement, {
      quality: 0.95,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      skipFonts: true,
      fontEmbedCSS: '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Playfair+Display:wght@700&display=swap");',
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(dataUrl);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`ISOVIST_${data.calculatorName.replace(/\s+/g, '_')}_Report.pdf`);
  } catch (error) {
    console.error('ISOVIST Report generation failed:', error);
  } finally {
    document.body.removeChild(container);
  }
};

interface CertificateData {
  userName: string;
  enrollmentId: string;
  moduleTitle: string;
  date: string;
}

export interface MasterReportData {
  projectName: string;
  userName: string;
  userId: string;
  session: string;
  date: string;
  executiveSummary: string;
  overallEfficiency: number;
  modules: {
    title: string;
    efficiency: number;
    inputs: { parameter: string; value: string; unit: string }[];
    results: { metric: string; value: string; remark: string }[];
  }[];
  conclusions: string;
}

const ISOVIST_MASTER_REPORT_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Playfair+Display:wght@700&display=swap');
        
        :root {
            --primary: #2C3E50;
            --accent: #B87333;
            --bg: #FFFFFF;
            --text: #333333;
            --light-gray: #FDFDFD;
            --border: #EEEEEE;
        }

        * { box-sizing: border-box; }
        
        body {
            margin: 0;
            padding: 0;
            font-family: 'Inter', sans-serif;
            color: var(--text);
            background-color: var(--bg);
            line-height: 1.6;
        }

        .page {
            width: 210mm;
            min-height: 297mm;
            padding: 20mm;
            margin: 0 auto;
            position: relative;
            background: white;
            page-break-after: always;
            border: 1px solid #eee; /* Visual guide */
        }

        @media print {
            body { background: none; }
            .page { 
                margin: 0; 
                border: none; 
                box-shadow: none;
                width: 100%;
                height: 100%;
            }
        }

        /* Header & Footer */
        .header {
            position: absolute;
            top: 10mm;
            left: 20mm;
            right: 20mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 0.5pt solid var(--border);
            padding-bottom: 5mm;
            font-size: 8pt;
            color: #999;
            text-transform: uppercase;
            letter-spacing: 1pt;
        }

        .footer {
            position: absolute;
            bottom: 10mm;
            left: 20mm;
            right: 20mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 0.5pt solid var(--border);
            padding-top: 5mm;
            font-size: 8pt;
            color: #999;
        }

        /* Cover Page */
        .cover-page {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            text-align: center;
            padding: 40mm 20mm;
        }

        .inst-logo-large {
            width: 120mm;
            margin-bottom: 20mm;
        }

        .report-title {
            font-family: 'Playfair Display', serif;
            font-size: 32pt;
            color: var(--primary);
            margin: 10mm 0;
            line-height: 1.2;
        }

        .cover-details {
            margin-top: 20mm;
            font-size: 14pt;
            color: var(--text);
        }

        .cover-details div { margin-bottom: 5mm; }
        .label-muted { color: #999; text-transform: uppercase; font-size: 9pt; letter-spacing: 2pt; margin-bottom: 2pt; }

        /* General UI Elements */
        h1, h2, h3 { font-family: 'Inter', sans-serif; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; color: var(--primary); }
        h1 { font-size: 24pt; margin-bottom: 10mm; border-left: 5pt solid var(--accent); padding-left: 5mm; }
        h2 { font-size: 18pt; margin-top: 0; margin-bottom: 5mm; }
        
        /* Table of Contents */
        .toc-list { list-style: none; padding: 0; }
        .toc-item { 
            display: flex; 
            justify-content: space-between; 
            align-items: baseline; 
            margin-bottom: 5mm; 
            font-weight: 600;
            text-decoration: none;
            color: var(--text);
        }
        .toc-dots { flex-grow: 1; border-bottom: 1pt dotted #ccc; margin: 0 5mm; }

        /* Dashboard */
        .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; margin-top: 10mm; }
        
        .efficiency-gauge {
            width: 100%;
            aspect-ratio: 2/1;
            background: #f8f8f8;
            border-radius: 100mm 100mm 0 0;
            position: relative;
            overflow: hidden;
            border: 1pt solid var(--border);
        }

        .gauge-fill {
            position: absolute;
            bottom: 0;
            left: 50%;
            width: 200%;
            height: 200%;
            background: conic-gradient(from 180deg at 50% 100%, var(--accent) 0deg, #eee 0deg);
            transform: translateX(-50%);
            transition: all 1s ease-out;
        }

        .gauge-center {
            position: absolute;
            bottom: 0;
            left: 50%;
            width: 70%;
            height: 70%;
            background: white;
            border-radius: 50%;
            transform: translate(-50%, 50%);
            display: flex;
            align-items: flex-end;
            justify-content: center;
            padding-bottom: 15%;
            font-size: 24pt;
            font-weight: 800;
            color: var(--primary);
        }

        /* Tables */
        table { width: 100%; border-collapse: collapse; margin-bottom: 10mm; font-size: 9pt; }
        th { background: #f4f4f4; text-align: left; padding: 4mm; text-transform: uppercase; font-size: 8pt; letter-spacing: 1pt; color: #666; border-bottom: 2pt solid var(--primary); }
        td { padding: 4mm; border-bottom: 0.5pt solid var(--border); }
        tr:nth-child(even) { background: #fafafa; }

        /* Module Section */
        .module-section { margin-bottom: 15mm; padding-bottom: 10mm; border-bottom: 0.5pt solid var(--border); }
        .module-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 5mm; }
        .module-efficiency { font-weight: 800; color: var(--accent); font-size: 14pt; }

        /* End Page */
        .end-page { text-align: center; padding: 60mm 20mm; }
        .contact-info { margin-top: 40mm; font-size: 9pt; color: #666; line-height: 2; }
        
    </style>
</head>
<body>
    <!-- Cover Page -->
    <div class="page cover-page">
        <img src="https://drive.google.com/uc?export=download&id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze" class="inst-logo-large" referrerpolicy="no-referrer">
        <div>
            <div class="label-muted">Comprehensive Assessment</div>
            <div class="report-title">ISOVIST Master Calculation Report</div>
        </div>
        <div class="cover-details">
            <div><div class="label-muted">Project / Student</div><strong>[USER_NAME]</strong></div>
            <div><div class="label-muted">User ID</div><strong>[USER_ID]</strong></div>
            <div><div class="label-muted">Academic Session</div><strong>[SESSION]</strong></div>
            <div><div class="label-muted">Generated On</div><strong>[DATE]</strong></div>
        </div>
        <div class="label-muted">Generated from the ISOVIST Self-Learning Platform</div>
    </div>

    <!-- Table of Contents -->
    <div class="page">
        <div class="header">
            <div>ISOVIST | Self-Learning Modules</div>
            <div>Master Calculation Report</div>
        </div>
        <h1>Table of Contents</h1>
        <div class="toc-list">
            <a href="#summary" class="toc-item"><span>01 Executive Summary</span><span class="toc-dots"></span><span>03</span></a>
            <a href="#efficiency" class="toc-item"><span>02 Master Efficiency Dashboard</span><span class="toc-dots"></span><span>04</span></a>
            <a href="#modules" class="toc-item"><span>03 Detailed Module Reports</span><span class="toc-dots"></span><span>05</span></a>
            <a href="#data" class="toc-item"><span>04 Master Data Summary</span><span class="toc-dots"></span><span>12</span></a>
            <a href="#conclusion" class="toc-item"><span>05 Conclusion & Next Steps</span><span class="toc-dots"></span><span>13</span></a>
        </div>
        <div class="footer">
            <div>Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
            <div>Page 2</div>
        </div>
    </div>

    <!-- Executive Summary -->
    <div class="page" id="summary">
        <div class="header">
            <div>ISOVIST | Self-Learning Modules</div>
            <div>Master Calculation Report</div>
        </div>
        <h1>Executive Summary</h1>
        <p>[EXECUTIVE_SUMMARY]</p>
        <div class="footer">
            <div>Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
            <div>Page 3</div>
        </div>
    </div>

    <!-- Efficiency Dashboard -->
    <div class="page" id="efficiency">
        <div class="header">
            <div>ISOVIST | Self-Learning Modules</div>
            <div>Master Calculation Report</div>
        </div>
        <h1>Master Efficiency Dashboard</h1>
        <div class="dashboard-grid">
            <div>
                <h2>Overall Performance Rating</h2>
                <div class="efficiency-gauge">
                    <div class="gauge-fill" style="background: conic-gradient(from 180deg at 50% 100%, var(--accent) [OVERALL_ANGLE]deg, #eee 0deg);"></div>
                    <div class="gauge-center">[OVERALL_EFFICIENCY]%</div>
                </div>
                <p style="margin-top: 5mm; font-size: 9pt; color: #666;">This metric represents the weighted average of all successfully completed architectural calculation modules within the current session.</p>
            </div>
            <div>
                <h2>Status Distribution</h2>
                <!-- Simplified visualization for data-less environment -->
                <div style="padding: 10mm; background: #f8f8f8; border: 1pt solid var(--border); text-align: center;">
                    <div style="font-size: 24pt; font-weight: 800; color: var(--primary);">[MODULE_COUNT]</div>
                    <div class="label-muted">Modules Aggregated</div>
                </div>
            </div>
        </div>
        <div class="footer">
            <div>Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
            <div>Page 4</div>
        </div>
    </div>

    <!-- Module Details -->
    <div class="page" id="modules">
        <div class="header">
            <div>ISOVIST | Self-Learning Modules</div>
            <div>Master Calculation Report</div>
        </div>
        <h1>Detailed Module Reports</h1>
        [MODULE_DETAILS]
        <div class="footer">
            <div>Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
            <div>Page 5</div>
        </div>
    </div>

    <!-- Master Data Table -->
    <div class="page" id="data">
        <div class="header">
            <div>ISOVIST | Self-Learning Modules</div>
            <div>Master Calculation Report</div>
        </div>
        <h1>Master Data Summary</h1>
        <table>
            <thead>
                <tr>
                    <th>Calculation Module</th>
                    <th>Average Efficiency</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                [SUMMARY_ROWS]
            </tbody>
        </table>
        <div class="footer">
            <div>Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
            <div>Page 6</div>
        </div>
    </div>

    <!-- Conclusion -->
    <div class="page" id="conclusion">
        <div class="header">
            <div>ISOVIST | Self-Learning Modules</div>
            <div>Master Calculation Report</div>
        </div>
        <h1>Conclusion & Next Steps</h1>
        <p>[CONCLUSIONS]</p>
        <div class="footer">
            <div>Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)</div>
            <div>Page 7</div>
        </div>
    </div>

    <!-- End Page -->
    <div class="page end-page">
        <img src="https://drive.google.com/uc?export=download&id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze" class="inst-logo-large" referrerpolicy="no-referrer" style="width: 80mm;">
        <div style="margin-top: 10mm;">
            <img src="https://drive.google.com/uc?export=download&id=1qeoe9HcG0DJpknQReq4toV40NTMBnDze" alt="CECS" style="height: 30mm; opacity: 0.5;" referrerpolicy="no-referrer">
        </div>
        <div class="contact-info">
            <strong>Bharati Vidyapeeth (Deemed to be University)</strong><br>
            College of Architecture, Pune - Satara Road, Pune 411043<br>
            www.bvcoa.in | support.isovist@bvcoa.in<br>
            <br>
            <small>This report was digitally generated on [DATE]. All data reflects calculations performed by the user within the ISOVIST Self-Learning Environment. No manual overrides have been applied.</small>
        </div>
    </div>
</body>
</html>
`;

const CERTIFICATE_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Montserrat:wght@400;600;700&display=swap');
        
        body {
            margin: 0;
            padding: 0;
            width: 1123px; /* A4 Landscape at 96 DPI */
            height: 794px;
            font-family: 'Montserrat', sans-serif;
            background-color: #ffffff;
        }
        
        .certificate-container {
            width: 1123px;
            height: 794px;
            position: relative;
            background-image: url('https://drive.google.com/uc?export=download&id=1enwrhmz5Kcz784m_FY702KQrGyPH8HQ3');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            overflow: hidden;
        }
        
        .content {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            z-index: 2;
        }
        
        .student-name {
            font-family: 'Playfair Display', serif;
            font-size: 58px;
            color: #1a1a1a;
            margin: 15px 0;
            text-transform: uppercase;
            letter-spacing: 3px;
            font-weight: 700;
            border-bottom: 2px solid #A9B388;
            padding-bottom: 10px;
            min-width: 400px;
        }
        
        .module-title {
            font-size: 32px;
            color: #3C3633;
            font-weight: 700;
            margin: 15px 0;
            text-transform: uppercase;
            letter-spacing: 1px;
            max-width: 850px;
            line-height: 1.2;
        }
        
        .enrollment-id {
            position: absolute;
            bottom: 65px;
            left: 120px;
            font-size: 12px;
            color: #3C3633;
            font-weight: 700;
            letter-spacing: 1px;
            opacity: 0.7;
        }
        
        .date {
            position: absolute;
            bottom: 65px;
            right: 180px;
            font-size: 12px;
            color: #3C3633;
            font-weight: 700;
            letter-spacing: 1px;
            opacity: 0.7;
        }
        
        .label {
            font-size: 20px;
            color: #A9B388;
            margin-top: 160px;
            text-transform: uppercase;
            letter-spacing: 6px;
            font-weight: 700;
        }
        
        .completion-text {
            font-size: 16px;
            color: #333;
            margin: 5px 0;
            opacity: 0.7;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .signatures {
            position: absolute;
            bottom: 100px;
            width: 100%;
            display: flex;
            justify-content: space-around;
            padding: 0 100px;
            box-sizing: border-box;
            display: none; /* Usually pre-printed on template */
        }
    </style>
</head>
<body>
    <div class="certificate-container" id="certificate-content">
        <div class="content">
            <div class="label">Certificate of Completion</div>
            <div class="completion-text">This is to certify that</div>
            <div class="student-name">[USER_NAME]</div>
            <div class="completion-text">has successfully completed the Professional Learning Module on</div>
            <div class="module-title">[MODULE_TITLE]</div>
            <div class="completion-text" style="margin-top: 20px;">conducted by ISOVIST Educational Platform</div>
        </div>
        <div class="enrollment-id">ID: [ENROLLMENT_ID]</div>
        <div class="date">ISSUED ON: [DATE]</div>
    </div>
</body>
</html>
`;

export const downloadMasterReport = async (data: MasterReportData) => {
  const overallAngle = (data.overallEfficiency / 100) * 180;
  
  const moduleDetailsHtml = data.modules.map(mod => `
    <div class="module-section">
      <div class="module-header">
        <h2>${mod.title}</h2>
        <div class="module-efficiency">${mod.efficiency}% Efficiency</div>
      </div>
      
      <h3>Input Parameters</h3>
      <table>
        <thead>
          <tr><th>Parameter</th><th>Value</th><th>Unit</th></tr>
        </thead>
        <tbody>
          ${mod.inputs.map(i => `<tr><td>${i.parameter}</td><td>${i.value}</td><td>${i.unit}</td></tr>`).join('')}
        </tbody>
      </table>

      <h3>Calculated Results</h3>
      <table>
        <thead>
          <tr><th>Metric</th><th>Output</th><th>Remarks</th></tr>
        </thead>
        <tbody>
          ${mod.results.map(r => `<tr><td>${r.metric}</td><td>${r.value}</td><td>${r.remark}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  `).join('');

  const summaryRows = data.modules.map(mod => `
    <tr>
      <td>${mod.title}</td>
      <td>${mod.efficiency}%</td>
      <td><span style="color: ${mod.efficiency >= 50 ? '#27ae60' : '#e67e22'}">PASS</span></td>
    </tr>
  `).join('');

  let html = ISOVIST_MASTER_REPORT_TEMPLATE
    .replace('[USER_NAME]', data.userName)
    .replace('[USER_ID]', data.userId)
    .replace('[SESSION]', data.session)
    .replace(/\[DATE\]/g, data.date)
    .replace('[EXECUTIVE_SUMMARY]', data.executiveSummary)
    .replace('[OVERALL_EFFICIENCY]', data.overallEfficiency.toString())
    .replace('[OVERALL_ANGLE]', overallAngle.toString())
    .replace('[MODULE_COUNT]', data.modules.length.toString())
    .replace('[MODULE_DETAILS]', moduleDetailsHtml)
    .replace('[SUMMARY_ROWS]', summaryRows)
    .replace('[CONCLUSIONS]', data.conclusions);

  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.innerHTML = html;
  document.body.appendChild(container);

  try {
    const pages = container.querySelectorAll('.page');
    const pdf = new jsPDF('p', 'mm', 'a4');

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i] as HTMLElement;
      
      const images = page.querySelectorAll('img');
      await Promise.all(
        Array.from(images).map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        })
      );
      
      // Delay for styles and layout
      await new Promise(resolve => setTimeout(resolve, 800));

      const canvas = await toPng(page, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        width: 210 * 3.78, // 210mm in pixels approx
        height: 297 * 3.78,
        skipFonts: true,
        fontEmbedCSS: '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Playfair+Display:wght@700&display=swap");',
      });

      if (i > 0) pdf.addPage();
      pdf.addImage(canvas, 'PNG', 0, 0, 210, 297);
    }

    pdf.save(`ISOVIST_Master_Report_${data.userName.replace(/\s+/g, '_')}.pdf`);
  } catch (error) {
    console.error('Master Report generation failed:', error);
  } finally {
    document.body.removeChild(container);
  }
};

export const generateModuleCertificate = async (data: CertificateData) => {
  let html = CERTIFICATE_TEMPLATE
    .replace('[USER_NAME]', data.userName)
    .replace('[MODULE_TITLE]', data.moduleTitle)
    .replace('[ENROLLMENT_ID]', data.enrollmentId)
    .replace('[DATE]', data.date);

  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.innerHTML = html;
  document.body.appendChild(container);

  try {
    const certificateElement = container.querySelector('#certificate-content') as HTMLElement;
    if (!certificateElement) throw new Error('Certificate content not found');

    const images = certificateElement.querySelectorAll('img');
    await Promise.all(
      Array.from(images).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      })
    );

    // Wait for the background image and fonts to settle
    await new Promise(resolve => setTimeout(resolve, 1500));

    const dataUrl = await toPng(certificateElement, {
      quality: 1,
      pixelRatio: 3, // High quality for certificate
      width: 1123,
      height: 794,
      skipFonts: true,
      fontEmbedCSS: '@import url("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Montserrat:wght@400;700&display=swap");',
    });

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210);
    pdf.save(`Certificate_${data.userName.replace(/\s+/g, '_')}_${data.moduleTitle.replace(/\s+/g, '_')}.pdf`);
  } catch (error) {
    console.error('Certificate generation failed:', error);
  } finally {
    document.body.removeChild(container);
  }
};
