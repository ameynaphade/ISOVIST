import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { 
  BrainCircuit, 
  Target, 
  Activity, 
  Send, 
  AlertTriangle, 
  ArrowRight, 
  Leaf, 
  Maximize, 
  Users, 
  Check, 
  MessageSquare, 
  Image as ImageIcon,
  Loader2,
  Terminal,
  Shield,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Configuration & Constants ---
const steps = [
  { id: 1, num: '01', title: 'Vision & Pedagogy', icon: BrainCircuit },
  { id: 2, num: '02', title: 'Personas & Ideation', icon: Target },
  { id: 3, num: '03', title: 'Interactive Simulator', icon: Activity },
  { id: 4, num: '04', title: 'Synthesis & Render', icon: ImageIcon },
];

const personas = [
  { 
    id: 'environmentalist', 
    name: 'The Environmentalist', 
    philosophy: 'Climate-first adaptation (ECBC/NBC compliant)', 
    icon: Leaf, 
    color: 'text-emerald-600 dark:text-emerald-400', 
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/5', 
    border: 'border-emerald-500/30 dark:border-emerald-400/20' 
  },
  { 
    id: 'minimalist', 
    name: 'The Minimalist', 
    philosophy: 'Reduction & essentialism', 
    icon: Maximize, 
    color: 'text-purple-600 dark:text-purple-400', 
    bg: 'bg-purple-500/10 dark:bg-purple-500/5', 
    border: 'border-purple-500/30 dark:border-purple-400/20' 
  },
  { 
    id: 'social', 
    name: 'The Social Urbanist', 
    philosophy: 'Community & interaction', 
    icon: Users, 
    color: 'text-orange-600 dark:text-orange-400', 
    bg: 'bg-orange-500/10 dark:bg-orange-500/5', 
    border: 'border-orange-500/30 dark:border-orange-400/20' 
  },
];

interface SliderValues {
  daylight: number;
  ventilation: number;
  openness: number;
  density: number;
  complexity: number;
  [key: string]: number;
}

// --- Vanilla Three.js Component ---
const MorphologyCanvas: React.FC<{ sliders: SliderValues }> = ({ sliders }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cubesRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    if (!mountRef.current) return;
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(13, 13, 13);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const isDarkMode = document.documentElement.classList.contains('dark');

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, isDarkMode ? 0.4 : 0.6);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, isDarkMode ? 0.8 : 1.0);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    // Grid Helper
    const gridColor = isDarkMode ? 0x444444 : 0xcccccc;
    const gridHelper = new THREE.GridHelper(30, 30, gridColor, gridColor);
    gridHelper.position.y = -0.5;
    scene.add(gridHelper);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (sceneRef.current) {
        sceneRef.current.rotation.y += 0.0015;
      }
      renderer.render(scene, camera);
    };
    animate();

    // Mouse Interaction for Rotation
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    
    const handleMouseDown = () => { isDragging = true; };
    const handleMouseUp = () => { isDragging = false; };
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && sceneRef.current) {
        const deltaMove = { x: e.offsetX - previousMousePosition.x, y: e.offsetY - previousMousePosition.y };
        sceneRef.current.rotation.y += deltaMove.x * 0.006;
        sceneRef.current.rotation.x += deltaMove.y * 0.006;
      }
      previousMousePosition = { x: e.offsetX, y: e.offsetY };
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Geometry based on Sliders
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Clean up old cubes
    cubesRef.current.forEach(cube => {
      scene.remove(cube);
      cube.geometry.dispose();
      if (Array.isArray(cube.material)) {
        cube.material.forEach(m => m.dispose());
      } else {
        cube.material.dispose();
      }
    });
    cubesRef.current = [];

    const density = sliders.density / 100;
    const openness = sliders.openness / 100;
    const complexity = sliders.complexity / 100;

    const count = Math.floor(density * 10) + 3; 
    const spread = openness * 8;

    for (let i = 0; i < count; i++) {
      const isComplex = complexity > 0.6 && Math.random() > 0.4;
      
      const w = 0.8 + Math.random() * complexity * 2.2;
      const h = 1.0 + Math.random() * 5.0 * density;
      const d = 0.8 + Math.random() * complexity * 2.2;
      
      const geometry = new THREE.BoxGeometry(w, h, d);
      
      // Muted elegant green/charcoal colors corresponding to site background scheme
      const isDarkMode = document.documentElement.classList.contains('dark');
      const baseColor = isDarkMode ? 0xA9B388 : 0x5F6F52; 
      const altColor = isDarkMode ? 0x22d3ee : 0x06b6d4;

      const material = new THREE.MeshStandardMaterial({ 
        color: isComplex ? altColor : baseColor,
        wireframe: complexity > 0.85 && Math.random() > 0.5,
        transparent: true,
        opacity: 0.85 - (openness * 0.25)
      });

      const cube = new THREE.Mesh(geometry, material);
      cube.position.set(
        (Math.random() - 0.5) * spread,
        h / 2 - 0.5,
        (Math.random() - 0.5) * spread
      );
      
      scene.add(cube);
      cubesRef.current.push(cube);
    }
  }, [sliders]);

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};

// --- Main Application ---
export default function ArchConEngineView() {
  const [activeStep, setActiveStep] = useState(1);
  const [isNavOpen, setIsNavOpen] = useState(false);
  
  // App State
  const [ideaText, setIdeaText] = useState('An eco-sustainable student assembly hall prioritizing high daylight penetration, stack ventilation routes, and a structural frame styled as stylized branching trees to reflect ecological biomimicry.');
  const [activePersona, setActivePersona] = useState('environmentalist');
  const [sliders, setSliders] = useState<SliderValues>({
    daylight: 65, 
    ventilation: 70, 
    openness: 45, 
    density: 50, 
    complexity: 60
  });

  // AI State
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', content: "Welcome to the Arch-Con virtual suite. I am your generative architectural advisor. Describe your raw idea in 'Vision & Pedagogy' (Step 01) or ask design/structural questions here." }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  const [critiqueResult, setCritiqueResult] = useState('');
  const [isCritiqueLoading, setIsCritiqueLoading] = useState(false);

  const [renderPrompts, setRenderPrompts] = useState('');
  const [isRenderLoading, setIsRenderLoading] = useState(false);

  // Core Fetch via Safe Server Proxy
  const fetchGeminiResponse = async (prompt: string, systemPrompt: string) => {
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          systemPrompt,
          model: "gemini-2.5-flash"
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Local api server error proxying Gemini request.");
      }
      const data = await response.json();
      return data.text || "Diagnostic failed. Connection saturated.";
    } catch (e: any) {
      console.error(e);
      return "SYSTEM ERROR: " + (e?.message || "Neural link severed. Please verify API key, network state, or host connectivity.");
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    const promptText = `Active Design Step: ${activeStep} | Current Concept Idea: "${ideaText}" | Operational Persona Selected: ${activePersona} | Sliders Configuration: Daylight ${sliders.daylight}%, Ventilation ${sliders.ventilation}%, Openness ${sliders.openness}%, Density ${sliders.density}%, Complexity ${sliders.complexity}% | Student Inquiry: "${userMsg}"`;
    const systemPrompt = "You are Arch-Con, a highly advanced digital architecture professor and forensic spatial consultant. Challenge the user's design parameters and spatial logic with crisp, rigorous questions. Cite building codes (like NBC 2016, ASHRAE, or ECBC) where they fit parameters in a brief, professional, 1-2 paragraph output. Avoid flowery preambles. Tone: Analytical and technical.";

    const responseText = await fetchGeminiResponse(promptText, systemPrompt);
    setChatHistory(prev => [...prev, { role: 'assistant', content: responseText }]);
    setIsChatLoading(false);
  };

  const requestCritique = async () => {
    if (!ideaText.trim()) return;
    setIsCritiqueLoading(true);
    const promptText = `Analyze this architectural concept rigorously for technical integrity, environmental adaptiveness, and conceptual strength: "${ideaText}"`;
    const systemPrompt = "You are a demanding, world-class professor of architectural theory. Criticize the concept purity. Determine if it solves structural and climate priorities or is simply aesthetic decoration. Provide a crisp, 2-paragraph critique to challenge the student's reasoning.";
    
    const responseText = await fetchGeminiResponse(promptText, systemPrompt);
    setCritiqueResult(responseText);
    setIsCritiqueLoading(false);
  };

  const generateRenderPrompts = async () => {
    setIsRenderLoading(true);
    setActiveStep(4);
    const promptText = `Create detailed high-end image rendering prompts based on this architecture concept: "${ideaText}". Active persona: ${activePersona}. Environmental metrics: Daylight ${sliders.daylight}%, Ventilation ${sliders.ventilation}%, Openness ${sliders.openness}%, Density ${sliders.density}%, Complexity ${sliders.complexity}%.`;
    const systemPrompt = "You are an expert architectural prompt crafter writing high-fidelity prompts for 'nana banana 3.1' (Gemini 3 Image Generator). CRITICAL RULE: Make sure to clearly state 'No pitched roofs, no slopes. Flat, orthographic, or parametric curves only.' Style: High-end, premium, photorealistic architectural photography. Generate exactly three clear formatting prompts: 1. Exterior contextual shot, 2. Interior experiential rendering, 3. Material tactile details. Format cleanly.";

    const responseText = await fetchGeminiResponse(promptText, systemPrompt);
    setRenderPrompts(responseText);
    setIsRenderLoading(false);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliders({ ...sliders, [e.target.name]: parseInt(e.target.value) });
  };

  return (
    <div className="flex h-[750px] bg-white dark:bg-[#242424] text-[var(--ink)] font-sans overflow-hidden border border-[#3C3633]/5 rounded-sm shadow-sm relative">
      
      {/* 1. LEFT PANEL - Navigation Menu */}
      <nav 
        className={`relative z-20 h-full bg-[#F5F2ED] dark:bg-[#1A1A1A] border-r border-[#3C3633]/10 dark:border-white/5 transition-[width] duration-300 ease-in-out shrink-0 flex flex-col ${isNavOpen ? 'w-56' : 'w-14'}`}
        onMouseEnter={() => setIsNavOpen(true)}
        onMouseLeave={() => setIsNavOpen(false)}
      >
        <div className="h-14 flex items-center justify-center border-b border-[#3C3633]/10 dark:border-white/5 shrink-0 px-2">
          {isNavOpen ? (
            <span className="font-black text-[9px] text-[#A9B388] tracking-widest uppercase whitespace-nowrap">ISOVIST ARCH-CON ENGINE</span>
          ) : (
            <BrainCircuit className="text-[#A9B388] w-4 h-4 animate-pulse" />
          )}
        </div>
        
        <div className="flex-1 py-4 flex flex-col gap-1 overflow-x-hidden">
          {steps.map(step => {
            const Icon = step.icon;
            const isActive = activeStep === step.id;
            const isPast = activeStep > step.id;
            
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`w-full flex items-center px-4 py-3 border-l-2 transition-all ${
                  isActive 
                    ? 'border-[#A9B388] bg-[#A9B388]/10 text-[#A9B388] dark:text-[#E8DED1]' 
                    : isPast 
                      ? 'border-[#5F6F52] text-[#5F6F52] hover:bg-[#3C3633]/5 dark:hover:bg-white/5' 
                      : 'border-transparent text-[var(--ink)]/40 hover:text-[var(--ink)] hover:bg-[#3C3633]/5 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 shrink-0">
                  {isPast ? <Check className="w-4.5 h-4.5 text-[#A9B388]" /> : <Icon className="w-4.5 h-4.5" />}
                  <span className={`font-mono text-[9px] ${isNavOpen ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}>{step.num}</span>
                </div>
                <span className={`ml-3 text-[10.5px] font-bold tracking-wide whitespace-nowrap transition-opacity duration-300 ${isNavOpen ? 'opacity-100' : 'opacity-0'}`}>{step.title}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 2. CENTER PANEL - Interactive Workspace */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#F5F2ED] dark:bg-[#1A1A1A]">
        <header className="h-14 border-b border-[#3C3633]/10 dark:border-white/5 flex items-center justify-between px-6 bg-white dark:bg-[#242424] shrink-0">
          <h1 className="text-[12px] font-black text-[var(--ink)] tracking-wider uppercase flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#A9B388] rounded-full" />
            {steps.find(s => s.id === activeStep)?.title}
          </h1>
          <div className="flex items-center gap-3 text-[9px] font-mono text-[var(--ink)]/40">
             <span className="tracking-widest">BVDUCOA • CECS • ARCH-CON</span>
             <span className="flex items-center gap-1 border-l border-[#3C3633]/10 dark:border-white/5 pl-3 text-[#A9B388] font-bold">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> EXPERT ONLINE
             </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto flex flex-col p-6 md:p-8 relative custom-scrollbar">
          <div className="flex-1 max-w-3xl w-full mx-auto flex flex-col gap-5">
            
            {/* STEP 1: Vision & Pedagogy */}
            {activeStep === 1 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="border border-[#3C3633]/10 dark:border-white/5 bg-white dark:bg-[#242424] rounded-sm p-4 relative overflow-hidden shadow-sm">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#A9B388]"></div>
                  <h2 className="text-[10px] font-mono text-[#A9B388] uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                    <BrainCircuit className="w-3.5 h-3.5"/> RAW CONCEPT ARCHITECTURE VISION
                  </h2>
                  <p className="text-[10.5px] text-[var(--ink)]/60 mb-3 font-medium">
                    Type your design idea, biomimicry strategy, or layout ambition as descriptive, raw, and imperfect as you wish.
                  </p>
                  <textarea 
                    className="w-full h-32 bg-[#F5F2ED] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-white/10 rounded-sm p-3 text-[11px] text-[var(--ink)] font-normal focus:outline-none focus:border-[#A9B388] resize-none transition-colors"
                    placeholder="Describe your design parameters..."
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                  />
                  <div className="mt-3 flex justify-end">
                    <button 
                      onClick={requestCritique} 
                      disabled={isCritiqueLoading || !ideaText.trim()} 
                      className="text-[9px] font-mono font-black uppercase tracking-wider text-[#3C3633] dark:text-[#F5F2ED] bg-[#A9B388] hover:bg-[#A9B388]/95 px-4 py-2 rounded-sm transition-all disabled:opacity-40"
                    >
                      {isCritiqueLoading ? 'Analysing Concept...' : 'Request Professor Critique'}
                    </button>
                  </div>
                </div>

                {critiqueResult && (
                  <div className="border border-[#A9B388]/30 bg-white dark:bg-[#242424] rounded-sm p-4 relative overflow-hidden animate-in fade-in duration-300">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#5F6F52]"></div>
                    <h3 className="text-[9px] font-mono text-[#5F6F52] dark:text-[#A9B388] uppercase tracking-widest mb-2 font-black flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> INTELLECTUAL CRITIQUE & DESIGN PURITY CHECK
                    </h3>
                    <p className="text-[11px] text-[var(--ink)] leading-relaxed font-serif whitespace-pre-wrap">
                      {critiqueResult}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Personas & Ideation */}
            {activeStep === 2 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="mb-2">
                  <h2 className="text-[10px] font-mono text-[#A9B388] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5"/> COMPLIANCE PERSONA FOCUS
                  </h2>
                  <p className="text-[10.5px] text-[var(--ink)]/60 font-medium">
                    Select a conceptual direction. Arch-Con will adjust its evaluation criteria and environmental regulatory compliance audits accordingly.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {personas.map(p => {
                    const Icon = p.icon;
                    const isActive = activePersona === p.id;
                    return (
                      <button 
                        key={p.id} 
                        onClick={() => setActivePersona(p.id)} 
                        className={`text-left p-4 rounded-sm border transition-all duration-300 relative overflow-hidden flex flex-col items-start ${
                          isActive 
                            ? `${p.bg} ${p.border} border-l-4 scale-[1.02] shadow-sm` 
                            : 'border-[#3C3633]/5 dark:border-white/5 bg-white dark:bg-[#242424] hover:border-[#3C3633]/20 dark:hover:border-white/20'
                        }`}
                      >
                        <Icon className={`w-5 h-5 mb-3 ${isActive ? p.color : 'text-[var(--ink)]/40'}`} />
                        <h3 className="font-black text-[12px] text-[var(--ink)] mb-1 uppercase tracking-tight">{p.name}</h3>
                        <p className="text-[10px] font-mono text-[var(--ink)]/60">{p.philosophy}</p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: Interactive Simulator */}
            {activeStep === 3 && (
              <div className="flex flex-col lg:flex-row gap-5 animate-in fade-in duration-300 h-[480px]">
                {/* Sliders panel */}
                <div className="w-full lg:w-2/5 p-4 bg-white dark:bg-[#242424] border border-[#3C3633]/5 rounded-sm flex flex-col justify-between">
                  <div className="space-y-3">
                    <h3 className="text-[9px] font-mono text-[#A9B388] uppercase tracking-widest border-b border-[#3C3633]/5 pb-1 font-black">
                      PARAMETRIC INPUT SLIDERS
                    </h3>
                    
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--ink)]/60 font-mono mb-1">
                          <span>Solar Daylight Aperture</span>
                          <span>{sliders.daylight}%</span>
                        </div>
                        <input 
                          type="range" 
                          name="daylight" 
                          min="10" 
                          max="95" 
                          value={sliders.daylight} 
                          onChange={handleSliderChange} 
                          className="w-full h-1 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-[#A9B388]" 
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--ink)]/60 font-mono mb-1">
                          <span>Natural Wind Ventilation</span>
                          <span>{sliders.ventilation}%</span>
                        </div>
                        <input 
                          type="range" 
                          name="ventilation" 
                          min="10" 
                          max="95" 
                          value={sliders.ventilation} 
                          onChange={handleSliderChange} 
                          className="w-full h-1 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-[#A9B388]" 
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--ink)]/60 font-mono mb-1">
                          <span>Spatial Openness Index</span>
                          <span>{sliders.openness}%</span>
                        </div>
                        <input 
                          type="range" 
                          name="openness" 
                          min="10" 
                          max="95" 
                          value={sliders.openness} 
                          onChange={handleSliderChange} 
                          className="w-full h-1 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-[#A9B388]" 
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--ink)]/60 font-mono mb-1">
                          <span>Volumetric Plot Density</span>
                          <span>{sliders.density}%</span>
                        </div>
                        <input 
                          type="range" 
                          name="density" 
                          min="10" 
                          max="95" 
                          value={sliders.density} 
                          onChange={handleSliderChange} 
                          className="w-full h-1 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-[#A9B388]" 
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-[var(--ink)]/60 font-mono mb-1">
                          <span>Parametric Complexity</span>
                          <span>{sliders.complexity}%</span>
                        </div>
                        <input 
                          type="range" 
                          name="complexity" 
                          min="5" 
                          max="95" 
                          value={sliders.complexity} 
                          onChange={handleSliderChange} 
                          className="w-full h-1 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-[#A9B388]" 
                        />
                      </div>
                    </div>
                  </div>

                  {sliders.density > 75 && sliders.openness > 75 && (
                    <div className="border border-amber-500/20 bg-amber-500/5 p-2 rounded-sm flex items-center gap-2 mt-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400">
                        Warning: High density restricts open-space optimization.
                      </span>
                    </div>
                  )}
                </div>

                {/* 3D Stage */}
                <div className="flex-1 bg-white dark:bg-[#242424] rounded-sm border border-[#3C3633]/5 relative overflow-hidden shadow-inner flex flex-col justify-between">
                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 pointer-events-none">
                    <span className="text-[8px] font-mono bg-[#3C3633] text-white dark:bg-[#1A1A1A] dark:text-[#A9B388] px-2 py-0.5 rounded-sm border border-transparent dark:border-[#3C3633] font-bold">
                      Vanilla Three.js Real-time Mesh Morphology
                    </span>
                  </div>
                  <div className="w-full h-full flex items-center justify-center">
                    <MorphologyCanvas sliders={sliders} />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Synthesis & Prompts */}
            {activeStep === 4 && (
               <div className="space-y-4 animate-in fade-in duration-300">
                 <div className="border border-[#A9B388]/30 bg-white dark:bg-[#242424] rounded-sm p-4 relative overflow-hidden shadow-sm">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#A9B388]"></div>
                    <h2 className="text-[10px] font-mono text-[#A9B388] uppercase tracking-widest mb-2 flex items-center gap-1.5 font-bold">
                      <ImageIcon className="w-4 h-4"/> RENDER MODEL SEED GENERATION
                    </h2>
                    <p className="text-[10.5px] text-[var(--ink)]/60 mb-3">
                      High-fidelity prompts synthesized for stable architectural visualizers, maintaining non-sloped, structural, organic aesthetics.
                    </p>
                    
                    {isRenderLoading ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-[#A9B388]" />
                        <span className="text-[10px] font-mono text-[var(--ink)]/50 tracking-wider">Compiling architectural seeds...</span>
                      </div>
                    ) : (
                      <div className="bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-sm border border-[#3C3633]/10 dark:border-white/10 p-3">
                        <pre className="text-[10px] text-[var(--ink)] font-mono whitespace-pre-wrap leading-relaxed">
                          {renderPrompts || "No seeds generated yet. Modify concept parameters then request prompt synthesis."}
                        </pre>
                      </div>
                    )}
                 </div>
               </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="max-w-3xl w-full mx-auto mt-auto pt-4 flex justify-between items-center shrink-0 border-t border-[#3C3633]/5">
            {activeStep > 1 && (
              <button 
                onClick={() => setActiveStep(activeStep - 1)} 
                className="text-[9px] font-mono font-black uppercase tracking-wider text-[var(--ink)]/60 hover:text-[var(--ink)] hover:bg-[#3C3633]/5 px-3 py-1.5 border border-[#3C3633]/10 rounded-sm transition-all"
              >
                Previous Step
              </button>
            )}
            {activeStep < 3 && (
              <button 
                onClick={() => setActiveStep(activeStep + 1)} 
                className="flex items-center gap-1.5 px-4 py-1.5 bg-[#A9B388]/10 hover:bg-[#A9B388]/20 border border-[#A9B388]/30 hover:border-[#A9B388]/60 text-[#5F6F52] dark:text-[#E8DED1] rounded-sm transition-all ml-auto font-mono text-[10px] uppercase font-black tracking-wider group"
              >
                {activeStep === 1 ? 'Verify Concept' : 'Apply Persona'} <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </button>
            )}
            {activeStep === 3 && (
              <button 
                onClick={generateRenderPrompts} 
                className="flex items-center gap-1.5 px-4 py-1.5 bg-[#A9B388]/10 hover:bg-[#A9B388]/20 border border-[#A9B388]/30 hover:border-[#A9B388]/60 text-[#5F6F52] dark:text-[#E8DED1] rounded-sm transition-all ml-auto font-mono text-[10px] uppercase font-black tracking-wider group"
              >
                Synthesize Renderer <ImageIcon size={13} className="group-hover:scale-105 transition-transform" />
              </button>
            )}
          </div>
        </div>
      </main>

      {/* 3. RIGHT PANEL - AI Design Mentor */}
      <aside className="w-72 h-full bg-white dark:bg-[#242424] border-l border-[#3C3633]/10 dark:border-white/5 flex flex-col shrink-0 relative z-10 shadow-sm">
        <header className="h-14 border-b border-[#3C3633]/10 dark:border-white/5 flex items-center px-4 shrink-0 justify-between">
          <div className="flex items-center">
            <MessageSquare className="text-[#A9B388] mr-2 w-4 h-4" />
            <h2 className="text-[11px] font-black text-[var(--ink)] uppercase tracking-wide">AI Design Mentor</h2>
          </div>
          <span className="text-[8px] font-mono text-[var(--ink)]/40 px-1.5 py-0.5 bg-[#F5F2ED] dark:bg-[#1A1A1A] rounded-sm">
            v2.5 FLASH
          </span>
        </header>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar flex flex-col">
          {chatHistory.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <span className="text-[8px] font-mono text-[var(--ink)]/40 uppercase mb-0.5 px-1 font-bold">
                {msg.role === 'user' ? 'You' : 'Mentor'}
              </span>
              <div className={`p-3 rounded-sm text-[10.5px] max-w-[90%] leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-[#3C3633] text-[#F5F2ED] rounded-tr-none font-medium' 
                  : 'bg-[#F5F2ED] dark:bg-[#1A1A1A] border border-[#3C3633]/5 text-[var(--ink)] rounded-tl-none font-serif'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="flex flex-col items-start">
               <span className="text-[8px] font-mono text-[var(--ink)]/40 uppercase mb-0.5 px-1 font-bold">Mentor</span>
               <div className="p-3 rounded-sm bg-[#F5F2ED] dark:bg-[#1A1A1A] border border-[#3C3633]/5 rounded-tl-none flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-[#A9B388] rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                  <span className="w-1.5 h-1.5 bg-[#A9B388] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                  <span className="w-1.5 h-1.5 bg-[#A9B388] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
               </div>
            </div>
          )}
        </div>

        {/* User Input Section */}
        <div className="p-3 border-t border-[#3C3633]/10 dark:border-white/5 bg-[#F5F2ED] dark:bg-[#1A1A1A] shrink-0">
          <form onSubmit={handleChatSubmit} className="relative">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Query design parameters..."
              className="w-full bg-white dark:bg-[#242424] border border-[#3C3633]/10 dark:border-white/10 text-[10.5px] text-[var(--ink)] rounded-sm py-2 pl-3 pr-8 focus:outline-none focus:border-[#A9B388] transition-colors placeholder:text-[var(--ink)]/20"
            />
            <button 
              type="submit" 
              disabled={isChatLoading || !chatInput.trim()} 
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-[var(--ink)]/40 hover:text-[#A9B388] disabled:opacity-30 transition-colors"
            >
              <Send size={13} />
            </button>
          </form>
        </div>
      </aside>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(169, 179, 136, 0.3); border-radius: 9999px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(169, 179, 136, 0.6); }
      `}} />
    </div>
  );
}
