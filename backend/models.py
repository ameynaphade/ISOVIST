from pydantic import BaseModel, Field
from typing import List, Dict, Optional

# --- EPW Schemas ---
class EPWData(BaseModel):
    location: str
    dry_bulb_temperature: List[float] = Field(..., description="Hourly dry bulb temp (°C)")
    relative_humidity: List[float] = Field(..., description="Hourly relative humidity (%)")
    ghi: List[float] = Field(..., description="Global Horizontal Irradiance (Wh/m2)")
    precipitation: List[float] = Field(..., description="Hourly precipitation (mm)")
    monthly_ghi: Dict[str, float] = Field(..., description="Aggregated monthly GHI")

# --- Calculation Modules ---
class WaterDemandInput(BaseModel):
    occupancy: int
    lpcd: float  # Liters Per Capita Day
    is_commercial: bool = False

class SolarPVInput(BaseModel):
    roof_area_sqm: float
    ghi_annual_kwh: float
    panel_efficiency: float = 0.18
    performance_ratio: float = 0.75

class SolarPVOutput(BaseModel):
    annual_generation_kwh: float
    monthly_generation_kwh: Dict[str, float]
    demand_vs_generation: List[Dict[str, float]] # Format for Recharts

class EarthTubeInput(BaseModel):
    tube_depth_m: float
    tube_length_m: float
    inlet_air_temp: float
    soil_temp: float
    air_flow_rate_cms: float

class EarthTubeOutput(BaseModel):
    outlet_temp: float
    cooling_capacity_watts: float
