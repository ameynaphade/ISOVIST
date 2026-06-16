import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Thermometer, 
  Sun, 
  Wind, 
  Layout, 
  Globe, 
  Droplets, 
  Mountain,
  CheckCircle,
  Info
} from 'lucide-react';

interface Strategy {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  badges: { text: string; type: 'hot' | 'cold' | 'temp' | 'all' | 'humid' | 'subtropical' | 'tropical' | 'urban' }[];
  schematic: React.ReactNode;
  details: { label: string; content: string }[];
}

interface Category {
  id: string;
  label: string;
  icon: React.ReactNode;
  strategies: Strategy[];
}

const STRATEGIES: Category[] = [
  {
    id: 'thermal',
    label: 'Thermal Mass',
    icon: <Thermometer className="w-4 h-4" />,
    strategies: [
      {
        id: 'trombe-wall',
        icon: '🪨',
        title: 'Thermal Mass Walls (Trombe Wall)',
        subtitle: 'Passive Heating Control',
        badges: [{ text: 'Temperate', type: 'temp' }, { text: 'Cold', type: 'cold' }],
        schematic: (
          <svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <circle cx="30" cy="30" r="18" fill="#fbbf24" opacity="0.9"/>
            <line x1="30" y1="5" x2="30" y2="0" stroke="#fbbf24" strokeWidth="2"/>
            <line x1="52" y1="8" x2="56" y2="4" stroke="#fbbf24" strokeWidth="2"/>
            <line x1="58" y1="30" x2="63" y2="30" stroke="#fbbf24" strokeWidth="2"/>
            <line x1="50" y1="45" x2="85" y2="50" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4,2"/>
            <line x1="50" y1="55" x2="85" y2="80" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4,2"/>
            <line x1="50" y1="65" x2="85" y2="120" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4,2"/>
            <rect x="85" y="40" width="14" height="110" rx="2" fill="#7dd3fc" opacity="0.7" stroke="#38bdf8" strokeWidth="1.5"/>
            <text x="88" y="98" fill="#7dd3fc" fontSize="7" transform="rotate(90,88,98)">GLAZING</text>
            <rect x="103" y="40" width="10" height="110" fill="#0f172a" opacity="0.5"/>
            <text x="107" y="95" fill="#94a3b8" fontSize="6" transform="rotate(90,107,95)">AIR GAP</text>
            <rect x="117" y="30" width="36" height="130" rx="3" fill="#7c3aed" opacity="0.8" stroke="#a78bfa" strokeWidth="1.5"/>
            <text x="135" y="85" fill="#e9d5ff" fontSize="7" textAnchor="middle" transform="rotate(90,135,95)">MASS WALL</text>
            <text x="135" y="100" fill="#e9d5ff" fontSize="6" textAnchor="middle" transform="rotate(90,135,110)">(Brick/Concrete)</text>
            <rect x="117" y="32" width="36" height="10" rx="2" fill="#22c55e" opacity="0.9"/>
            <text x="135" y="40" fill="white" fontSize="6" textAnchor="middle">VENT ▲</text>
            <rect x="117" y="148" width="36" height="10" rx="2" fill="#22c55e" opacity="0.9"/>
            <text x="135" y="156" fill="white" fontSize="6" textAnchor="middle">VENT ▼</text>
            <rect x="157" y="30" width="130" height="130" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
            <text x="222" y="90" fill="#94a3b8" fontSize="10" textAnchor="middle">INTERIOR</text>
            <text x="222" y="105" fill="#64748b" fontSize="8" textAnchor="middle">LIVING SPACE</text>
            <line x1="157" y1="65" x2="220" y2="65" stroke="#f97316" strokeWidth="2" markerEnd="url(#arr-t)"/>
            <line x1="157" y1="95" x2="220" y2="95" stroke="#f97316" strokeWidth="2" markerEnd="url(#arr-t)"/>
            <line x1="157" y1="125" x2="220" y2="125" stroke="#f97316" strokeWidth="2" markerEnd="url(#arr-t)"/>
            <text x="170" y="61" fill="#fb923c" fontSize="7">RADIANT HEAT</text>
            <defs>
              <marker id="arr-t" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#f97316"/>
              </marker>
            </defs>
            <text x="150" y="175" fill="#64748b" fontSize="8" textAnchor="middle">TROMBE WALL — Section View</text>
          </svg>
        ),
        details: [
          { label: 'Origin', content: 'France (Felix Trombe, 1967) — widely used globally' },
          { label: 'Working', content: 'South-facing glazed wall with high-mass material. Solar gains heat the wall during day; wall slowly radiates heat into interior at night (6–12 hr delay).' },
          { label: 'Applicability', content: 'Cold climates, high-altitude deserts (India — Ladakh, France, USA Southwest)' },
          { label: 'Benefit', content: '30–50% heating load reduction. Zero energy input.' }
        ]
      },
      {
        id: 'adobe-walls',
        icon: '🧱',
        title: 'Adobe / Rammed Earth',
        subtitle: 'High Thermal Capacity',
        badges: [{ text: 'Hot-Dry', type: 'hot' }, { text: 'Semi-Arid', type: 'temp' }],
        schematic: (
          <svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="0" y="130" width="300" height="30" fill="#292524"/>
            <rect x="80" y="30" width="140" height="100" fill="#a16207" stroke="#ca8a04" strokeWidth="2"/>
            <line x1="80" y1="50" x2="220" y2="50" stroke="#854d0e" strokeWidth="1" strokeDasharray="8,4"/>
            <text x="150" y="80" fill="#fef3c7" fontSize="9" textAnchor="middle" fontWeight="bold">RAMMED EARTH</text>
            <text x="28" y="65" fill="#fbbf24" fontSize="8">DAY</text>
            <text x="20" y="78" fill="#ef4444" fontSize="14">🌡️</text>
            <line x1="62" y1="80" x2="78" y2="80" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arr-a1)"/>
            <text x="255" y="75" fill="#86efac" fontSize="8">NIGHT</text>
            <text x="248" y="91" fill="#86efac" fontSize="14">🌙</text>
            <line x1="222" y1="80" x2="238" y2="80" stroke="#86efac" strokeWidth="2" markerEnd="url(#arr-a2)"/>
            <defs>
              <marker id="arr-a1" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#ef4444"/>
              </marker>
              <marker id="arr-a2" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#86efac"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Origin', content: 'Middle East, North Africa, Southwestern USA, India (Rajasthan)' },
          { label: 'Working', content: 'Thick earthen walls absorb daytime solar heat, delaying heat transfer 8–12 hrs. Interior stays cool during the day and warm at night.' },
          { label: 'Applicability', content: 'Hot-dry deserts (Rajasthan, Morocco, Iran, New Mexico, Peru)' },
          { label: 'Benefit', content: 'Near-zero embodied energy, natural humidity regulation.' }
        ]
      }
    ]
  },
  {
    id: 'solar',
    label: 'Solar Design',
    icon: <Sun className="w-4 h-4" />,
    strategies: [
      {
        id: 'passive-solar-heating',
        icon: '🌞',
        title: 'Passive Solar (Direct Gain)',
        subtitle: 'Winter Solar Heating',
        badges: [{ text: 'Cold', type: 'cold' }, { text: 'Temperate', type: 'temp' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <circle cx="40" cy="35" r="22" fill="#fbbf24"/>
            <line x1="65" y1="55" x2="130" y2="120" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4,2"/>
            <polygon points="150,30 130,70 270,70 270,150 130,150 130,70" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
            <rect x="130" y="70" width="12" height="80" fill="#7dd3fc" opacity="0.8" stroke="#38bdf8" strokeWidth="2"/>
            <rect x="142" y="138" width="128" height="12" fill="#7c3aed" opacity="0.7"/>
            <text x="206" y="147" fill="#e9d5ff" fontSize="7" textAnchor="middle">THERMAL MASS FLOOR</text>
            <rect x="130" y="65" width="50" height="6" fill="#475569" rx="1"/>
            <text x="200" y="165" fill="#64748b" fontSize="7.5" textAnchor="middle">Direct Gain — Winter Solar Heating</text>
          </svg>
        ),
        details: [
          { label: 'Origin', content: 'Ancient Greek (Socrates\' house), modern revival 1970s' },
          { label: 'Working', content: 'South-facing glazing allows low winter sun to penetrate deep into space. Thermal mass floor/walls absorb and store solar energy.' },
          { label: 'Applicability', content: 'USA, Europe, India (hill stations), China, Japan' },
          { label: 'Benefit', content: '40–70% heating load reduction in cold climates.' }
        ]
      },
      {
        id: 'solar-chimney',
        icon: '🏗️',
        title: 'Solar Chimney',
        subtitle: 'Thermosiphon Exhaust',
        badges: [{ text: 'Hot-Dry', type: 'hot' }, { text: 'Mixed', type: 'all' }],
        schematic: (
          <svg viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="60" y="70" width="130" height="100" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
            <rect x="190" y="20" width="40" height="150" rx="3" fill="#7c3aed" opacity="0.6" stroke="#a78bfa" strokeWidth="2"/>
            <line x1="210" y1="140" x2="210" y2="30" stroke="#ef4444" strokeWidth="2" strokeDasharray="3,2" markerEnd="url(#arr-sc)"/>
            <rect x="60" y="155" width="25" height="15" fill="#38bdf8" opacity="0.5" stroke="#38bdf8" strokeWidth="1"/>
            <line x1="210" y1="20" x2="210" y2="5" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arr-sc)"/>
            <defs>
              <marker id="arr-sc" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#ef4444"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Dark-colored glazed vertical shaft heats air inside by solar radiation. Hot air rises and exhausts at top, drawing cool air in through lower intakes.' },
          { label: 'Applicability', content: 'Hot climates (India, Middle East, Africa, Australia)' },
          { label: 'Benefit', content: 'Drives natural ventilation with zero energy.' }
        ]
      }
    ]
  },
  {
    id: 'ventilation',
    label: 'Ventilation',
    icon: <Wind className="w-4 h-4" />,
    strategies: [
      {
        id: 'cross-ventilation',
        icon: '🌬️',
        title: 'Cross Ventilation',
        subtitle: 'Passive Airflow',
        badges: [{ text: 'Hot-Humid', type: 'humid' }, { text: 'Temperate', type: 'temp' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="50" y="50" width="200" height="110" fill="#1e293b" stroke="#334155" strokeWidth="2" rx="4"/>
            <rect x="48" y="88" width="12" height="35" fill="#38bdf8" opacity="0.8"/>
            <text x="20" y="105" fill="#7dd3fc" fontSize="7" textAnchor="middle">WIND</text>
            <rect x="240" y="88" width="12" height="35" fill="#38bdf8" opacity="0.8"/>
            <text x="270" y="105" fill="#7dd3fc" fontSize="7" textAnchor="middle">LEE</text>
            <line x1="5" y1="105" x2="48" y2="105" stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#arr-v)"/>
            <line x1="62" y1="100" x2="110" y2="95" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#arr-v)"/>
            <text x="150" y="40" fill="#fcd34d" fontSize="9" textAnchor="middle">PREVAILING WIND →</text>
            <defs>
              <marker id="arr-v" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#38bdf8"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Openings on windward and leeward sides drive air movement. Offset openings optimize airflow patterns.' },
          { label: 'Benefit', content: 'Reduces operative temperature by 3–5°C. Zero energy cooling.' }
        ]
      },
      {
        id: 'wind-catcher',
        icon: '🏰',
        title: 'Wind Catcher (Badgir)',
        subtitle: 'Passive Cooling Tower',
        badges: [{ text: 'Hot-Dry', type: 'hot' }, { text: 'Hot-Humid', type: 'humid' }],
        schematic: (
          <svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="0" y="0" width="300" height="40" fill="#0c1a35"/>
            <line x1="0" y1="20" x2="80" y2="20" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6,3" markerEnd="url(#arr-wc)"/>
            <rect x="95" y="15" width="50" height="100" fill="#7c3aed" opacity="0.7" stroke="#a78bfa" strokeWidth="2"/>
            <rect x="50" y="115" width="200" height="70" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
            <rect x="50" y="165" width="200" height="15" fill="#1d4ed8" opacity="0.5" rx="3"/>
            <text x="150" y="175" fill="#93c5fd" fontSize="6" textAnchor="middle">QANAT / WATER CHANNEL</text>
            <defs>
              <marker id="arr-wc" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#38bdf8"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Origin', content: 'Ancient Persia (3000+ years old)' },
          { label: 'Working', content: 'Captures wind at height and directs it down through building, often cooled by underground water.' },
          { label: 'Benefit', content: '10–20°C cooling below ambient.' }
        ]
      }
    ]
  },
  {
    id: 'shading',
    label: 'Shading',
    icon: <Globe className="w-4 h-4" />,
    strategies: [
      {
        id: 'orientation',
        icon: '🧭',
        title: 'Building Orientation',
        subtitle: 'Solar Path Alignment',
        badges: [{ text: 'Universal', type: 'all' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <circle cx="150" cy="85" r="75" fill="none" stroke="#334155" strokeWidth="1"/>
            <text x="150" y="18" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="bold">N</text>
            <rect x="110" y="80" width="80" height="35" fill="#22c55e" opacity="0.6" stroke="#86efac" strokeWidth="2" rx="3"/>
            <text x="150" y="101" fill="#86efac" fontSize="8" textAnchor="middle">OPTIMAL: E-W Long</text>
          </svg>
        ),
        details: [
          { label: 'Strategy', content: 'Elongating on E-W axis maximizes south-facing exposure and minimizes low E/W solar gain.' },
          { label: 'Benefit', content: '20–40% reduction in heating/cooling loads at zero cost.' }
        ]
      },
      {
        id: 'brise-soleil',
        icon: '🏛️',
        title: 'Fixed Shading (Brise-Soleil)',
        subtitle: 'Solar Control Fins',
        badges: [{ text: 'Tropical', type: 'tropical' }, { text: 'Subtropical', type: 'subtropical' }],
        schematic: (
          <svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <circle cx="150" cy="20" r="16" fill="#fbbf24"/>
            <rect x="150" y="50" width="20" height="130" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
            <rect x="118" y="60" width="34" height="6" fill="#6d28d9" rx="2"/>
            <line x1="148" y1="28" x2="132" y2="62" stroke="#fbbf24" strokeWidth="2"/>
            <text x="100" y="55" fill="#ef4444" fontSize="7">BLOCKED ✗</text>
            <text x="150" y="168" fill="#64748b" fontSize="7.5" textAnchor="middle">Brise-Soleil — Solar Protection</text>
          </svg>
        ),
        details: [
          { label: 'Origin', content: 'Le Corbusier (1930s)' },
          { label: 'Working', content: 'Horizontal/vertical fins block direct summer sun while allowing diffuse light.' },
          { label: 'Benefit', content: 'Reduces solar gain by 40–70%.' }
        ]
      }
    ]
  },
  {
    id: 'earth',
    label: 'Earth Cooling',
    icon: <Mountain className="w-4 h-4" />,
    strategies: [
      {
        id: 'earth-sheltering',
        icon: '🕳️',
        title: 'Earth Sheltering',
        subtitle: 'Sub-Surface Buffer',
        badges: [{ text: 'Cold/Hot', type: 'all' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="0" y="0" width="300" height="70" fill="#0c1a35"/>
            <path d="M 0 70 Q 150 50 300 70" stroke="#92400e" strokeWidth="2" fill="none"/>
            <rect x="55" y="68" width="170" height="65" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" rx="3"/>
            <text x="150" y="115" fill="#94a3b8" fontSize="8" textAnchor="middle">INTERIOR — Stable 15–18°C</text>
            <text x="150" y="162" fill="#64748b" fontSize="7.5" textAnchor="middle">Earth Sheltered — Thermal Neutrality</text>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Building is embedded in earth, using soil as a thermal buffer. Earth maintains a near-constant temperature (10–18°C) at depth.' },
          { label: 'Benefit', content: '60–80% reduction in heating/cooling loads.' }
        ]
      },
      {
        id: 'evaporative-cooling',
        icon: '⛲',
        title: 'Evaporative Cooling',
        subtitle: 'Adiabatic Cooling',
        badges: [{ text: 'Hot-Dry', type: 'hot' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="50" y="50" width="200" height="100" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
            <circle cx="40" cy="100" r="15" fill="#38bdf8" opacity="0.3"/>
            <path d="M 20 100 Q 40 80 60 100" stroke="#38bdf8" strokeWidth="2" fill="none" markerEnd="url(#arr-ec)"/>
            <text x="110" y="90" fill="#93c5fd" fontSize="7">HUMIDITY ↑</text>
            <text x="110" y="110" fill="#93c5fd" fontSize="7">DRY BULB ↓</text>
            <defs>
              <marker id="arr-ec" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#38bdf8"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Water evaporates into dry air, absorbing sensible heat and lowering air temperature while increasing humidity.' },
          { label: 'Benefit', content: 'Low-energy cooling for deserts (India, Middle East, Arizona).' }
        ]
      }
    ]
  },
  {
    id: 'water',
    label: 'Water/Daylight',
    icon: <Droplets className="w-4 h-4" />,
    strategies: [
      {
        id: 'green-roof',
        icon: '🌿',
        title: 'Green Roof',
        subtitle: 'Urban Thermal Buffer',
        badges: [{ text: 'Urban', type: 'urban' }, { text: 'All', type: 'all' }],
        schematic: (
          <svg viewBox="0 0 300 165" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="40" y="100" width="200" height="55" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
            <rect x="40" y="62" width="200" height="16" fill="#166534" opacity="0.8" rx="2"/>
            <text x="140" y="128" fill="#94a3b8" fontSize="9" textAnchor="middle">INTERIOR</text>
            <line x1="150" y1="52" x2="150" y2="30" stroke="#86efac" strokeWidth="1.5" strokeDasharray="3,2" markerEnd="url(#arr-ev)"/>
            <text x="150" y="25" fill="#86efac" fontSize="7" textAnchor="middle">EVAPOTRANSPIRATION</text>
            <defs>
              <marker id="arr-ev" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#86efac"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Vegetation layer absorbs solar radiation and releases it via evapotranspiration, providing insulation and protection from direct sun.' },
          { label: 'Benefit', content: '20–30% cooling load reduction; mitigates Urban Heat Island effect.' }
        ]
      },
      {
        id: 'daylighting',
        icon: '💡',
        title: 'Light Shelves',
        subtitle: 'Passive Daylighting',
        badges: [{ text: 'Universal', type: 'all' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="100" y="40" width="10" height="120" fill="#1e293b" stroke="#334155"/>
            <rect x="70" y="80" width="60" height="5" fill="#7c3aed" rx="2"/>
            <line x1="20" y1="60" x2="80" y2="80" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4,2"/>
            <line x1="80" y1="80" x2="180" y2="50" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#arr-l)"/>
            <text x="200" y="55" fill="#fcd34d" fontSize="7">DEEP LIGHT PENETRATION</text>
            <defs>
              <marker id="arr-l" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="#fbbf24"/>
              </marker>
            </defs>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Horizontal shelf bounces daylight off ceiling deep into interior, reducing reliance on artificial lighting.' },
          { label: 'Benefit', content: '20–50% reduction in lighting energy; improved visual comfort.' }
        ]
      }
    ]
  },
  {
    id: 'regional',
    label: 'Vernacular',
    icon: <Globe className="w-4 h-4" />,
    strategies: [
      {
        id: 'indian-vernacular',
        icon: '🏯',
        title: 'Jaali & Jharokha',
        subtitle: 'Indian Traditional',
        badges: [{ text: 'Hot-Dry', type: 'hot' }, { text: 'Hot-Humid', type: 'humid' }],
        schematic: (
          <svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <rect x="80" y="50" width="60" height="80" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" rx="2"/>
            <line x1="92" y1="50" x2="92" y2="130" stroke="#f59e0b" strokeWidth="0.8"/>
            <line x1="80" y1="62" x2="140" y2="62" stroke="#f59e0b" strokeWidth="0.8"/>
            <text x="110" y="145" fill="#fcd34d" fontSize="6.5" textAnchor="middle">JAALI (Stone Screen)</text>
          </svg>
        ),
        details: [
          { label: 'Working', content: 'Jaali screens filter glare and accelerate airflow through Venturi effect. Jharokhas catch breezes at height.' },
          { label: 'Benefit', content: '5–12°C cooling effect; zero-energy.' }
        ]
      }
    ]
  }
];

const PassiveDesignTool: React.FC = () => {
    const [activeTab, setActiveTab] = useState(STRATEGIES[0].id);

    const activeCategory = STRATEGIES.find(c => c.id === activeTab) || STRATEGIES[0];

    const getBadgeStyle = (type: string) => {
        switch (type) {
            case 'hot': return 'bg-[#3C3633]/5 text-[#3C3633]/60 border-[#3C3633]/10';
            case 'cold': return 'bg-[#3C3633]/5 text-[#3C3633]/60 border-[#3C3633]/10';
            case 'temp': return 'bg-[#A9B388]/20 text-[#A9B388] border-[#A9B388]/20';
            case 'all': return 'bg-[#A9B388] text-white border-[#A9B388]';
            case 'humid': return 'bg-[#3C3633] text-white border-[#3C3633]';
            default: return 'bg-[#FAF9F6] text-[#3C3633]/40 border-[#3C3633]/5';
        }
    };

    return (
        <div className="bg-white dark:bg-[#242424] text-[#3C3633] dark:text-[#F5F2ED] p-6 md:p-10 rounded-sm shadow-sm space-y-12 min-h-[800px]">
            {/* Header */}
            <div className="bg-[#FAF9F6] dark:bg-[#1A1A1A] p-10 rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
                <div className="flex items-center gap-6 mb-6">
                    <div className="p-4 bg-[#A9B388] rounded-sm shadow-lg">
                        <Globe className="w-8 h-8 text-white dark:text-[#3C3633]" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black uppercase tracking-tighter text-[#3C3633] dark:text-[#F5F2ED] italic">Global Passive Design</h2>
                        <p className="text-[10px] text-[#A9B388] font-black uppercase tracking-[0.3em] mt-1">Sustainment & Logic Resource Matrix</p>
                    </div>
                </div>
                <p className="text-[13px] text-[#3C3633]/60 dark:text-[#F5F2ED]/60 max-w-3xl leading-relaxed uppercase font-black italic">
                    Passive design utilizes natural resources like solar incidence and thermodynamic gradients for thermal regulation. 
                    Explore localized topological strategies for various climate zones.
                </p>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 pb-0">
                {STRATEGIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveTab(cat.id)}
                        className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all rounded-t-sm flex items-center gap-3 border-b-4 ${
                            activeTab === cat.id 
                            ? 'bg-[#FAF9F6] dark:bg-[#1A1A1A] text-[#A9B388] border-[#A9B388]' 
                            : 'text-[#3C3633]/30 dark:text-[#F5F2ED]/30 border-transparent hover:text-[#3C3633] dark:hover:text-[#F5F2ED] hover:bg-[#FAF9F6]/50 dark:hover:bg-[#1A1A1A]/50'
                        }`}
                    >
                        {cat.icon}
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-10"
                >
                    {activeCategory.strategies.map(strat => (
                        <div key={strat.id} className="bg-white dark:bg-[#1A1A1A] rounded-sm border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 overflow-hidden flex flex-col hover:border-[#A9B388]/40 transition-all group shadow-sm hover:shadow-2xl">
                            <div className="p-8 border-b border-[#3C3633]/5 dark:border-[#F5F2ED]/5 flex items-center justify-between bg-[#FAF9F6]/30 dark:bg-[#F5F2ED]/5">
                                <div className="flex items-center gap-5">
                                    <span className="text-3xl">{strat.icon}</span>
                                    <div>
                                        <h3 className="text-[12px] font-black uppercase tracking-widest text-[#3C3633] dark:text-[#F5F2ED] group-hover:text-[#A9B388] transition-colors">{strat.title}</h3>
                                        <p className="text-[9px] text-[#3C3633]/30 dark:text-[#F5F2ED]/30 font-black uppercase tracking-widest mt-0.5">{strat.subtitle}</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {strat.badges.map((b, i) => (
                                        <span key={i} className={`px-3 py-1 rounded-sm text-[8px] font-black uppercase tracking-widest border ${getBadgeStyle(b.type)}`}>
                                            {b.text}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#3C3633] dark:bg-black p-10 flex justify-center items-center h-64 relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-b from-[#A9B388]/5 to-transparent pointer-events-none" />
                                {strat.schematic}
                            </div>

                            <div className="p-10 space-y-6 flex-grow bg-white dark:bg-[#1A1A1A]">
                                {strat.details.map((detail, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-1.5 h-1.5 bg-[#A9B388] rounded-sm" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#3C3633]/30 dark:text-[#F5F2ED]/30">{detail.label}</span>
                                        </div>
                                        <p className="text-[11px] text-[#3C3633]/70 dark:text-[#F5F2ED]/70 leading-relaxed font-black uppercase italic pl-4">
                                            {detail.content}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </motion.div>
            </AnimatePresence>

            {/* Footer Note */}
            <div className="p-8 bg-[#FAF9F6] dark:bg-[#1A1A1A] rounded-sm border-l-4 border-l-[#A9B388] border border-[#3C3633]/5 dark:border-[#F5F2ED]/5 shadow-sm">
                <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 mb-3 flex items-center gap-3">
                    <Info className="w-4 h-4 text-[#A9B388]" />
                    Topological Log
                </h5>
                <p className="text-[10px] text-[#3C3633]/40 dark:text-[#F5F2ED]/40 leading-relaxed font-black uppercase tracking-tight italic">
                    Passive design strategies are strictly topological and site-specific. Success depends on rigorous analysis of solar path geometry, kinematic wind profiles, 
                    and psychrometric data. These schematics denote fundamental thermodynamic principles for engineering reference.
                </p>
            </div>
        </div>
    );
};

export default PassiveDesignTool;
