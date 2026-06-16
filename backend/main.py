import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .models import EPWData, SolarPVInput, SolarPVOutput, WaterDemandInput
from ladybug.epw import EPW
import numpy as np

app = FastAPI(title="Architectural Energy Backend")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- EPW Parsing Endpoint ---
@app.post("/api/weather/parse", response_model=EPWData)
async def parse_epw(file: UploadFile = File(...)):
    if not file.filename.endswith('.epw'):
        raise HTTPException(status_code=400, detail="Invalid file type. Must be .epw")
    
    # Save temporary file
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())
    
    try:
        epw = EPW(temp_path)
        
        # Monthly GHI aggregation logic
        ghi_values = epw.global_horizontal_radiation.values
        monthly_ghi = {}
        months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        
        # Split 8760 values into months
        hours_per_month = [744, 672, 744, 720, 744, 720, 744, 744, 720, 744, 720, 744]
        current_idx = 0
        for i, month in enumerate(months):
            hours = hours_per_month[i]
            monthly_ghi[month] = sum(ghi_values[current_idx : current_idx + hours])
            current_idx += hours

        return EPWData(
            location=epw.location.city,
            dry_bulb_temperature=list(epw.dry_bulb_temperature.values),
            relative_humidity=list(epw.relative_humidity.values),
            ghi=list(ghi_values),
            precipitation=list(epw.precipitation.values),
            monthly_ghi=monthly_ghi
        )
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

# --- Solar PV Offsetting Endpoint ---
@app.post("/api/calculate-pv", response_model=SolarPVOutput)
async def calculate_pv(data: SolarPVInput):
    """
    Physically accurate PV generation calculation:
    Gen = Area * GHI * Efficiency * Performance Ratio
    """
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    
    # Simulate a monthly base demand for the chart (for demo purposes)
    base_demand = 500.0 # kWh
    
    # Annual result
    annual_gen = data.roof_area_sqm * (data.ghi_annual_kwh / 1000) * data.panel_efficiency * data.performance_ratio
    
    # Monthly distribution (simplified for this snippet)
    monthly_gen = {}
    chart_data = []
    
    for month in months:
        # Here we would normally use actual monthly GHI from the EPW
        # Scaling annual to monthly for this example
        m_gen = annual_gen / 12 
        monthly_gen[month] = round(m_gen, 2)
        chart_data.append({
            "month": month,
            "generation": round(m_gen, 2),
            "demand": base_demand
        })
        
    return SolarPVOutput(
        annual_generation_kwh=round(annual_gen, 2),
        monthly_generation_kwh=monthly_gen,
        demand_vs_generation=chart_data
    )

# --- Water & Wastewater Demand Endpoint ---
@app.post("/api/calculate-water")
async def calculate_water(data: WaterDemandInput):
    total_demand = data.occupancy * data.lpcd
    waste_generated = total_demand * 0.8 # Standard 80% discharge rule
    
    return {
        "daily_demand_liters": total_demand,
        "daily_wastewater_liters": waste_generated,
        "monthly_demand_cubic_meters": (total_demand * 30) / 1000
    }
