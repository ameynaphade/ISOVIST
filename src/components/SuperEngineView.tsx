import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  Cpu, 
  Sparkles, 
  Brain, 
  Zap, 
  Loader2, 
  MessageSquare,
  Shield,
  Activity,
  History,
  Terminal,
  ChevronRight
} from 'lucide-react';
import ArchConEngineView from './ArchConEngineView';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface SuperEngineViewProps {
  engineId: string;
}

const ENGINE_CONFIGS: Record<string, {
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  color: string;
  systemPrompt: string;
  capabilities: string[];
}> = {
  'arch-con': {
    title: 'Arch-Con',
    subtitle: 'Structural Intelligence Engine',
    description: 'Generative AI consultant for structural feasibility, spatial logic, and regulatory compliance auditing.',
    icon: Bot,
    color: '#3C3633',
    systemPrompt: 'You are Arch-Con, a highly advanced AI architectural consultant. Your expertise is in structural integrity, spatial optimization, and building regulations. You provide precise, technical, and actionable advice on architectural designs.',
    capabilities: ['Structural Auditing', 'Spatial Optimization', 'Regulatory Cross-Check']
  },
  'inter-mat': {
    title: 'Inter-Mat',
    subtitle: 'Neural Material Nexus',
    description: 'Advanced material property simulator using neural networks for multi-stress behavior prediction.',
    icon: Sparkles,
    color: '#A9B388',
    systemPrompt: 'You are Inter-Mat, an AI specialist in material science for architecture. You analyze material performance, carbon footprint, and innovative material applications. You provide high-fidelity data on material behavior under various conditions.',
    capabilities: ['Molecular Simulation', 'Embodied Carbon Analysis', 'Performance Prediction']
  },
  'cerebro-drift': {
    title: 'Cerebro-Drift',
    subtitle: 'Kinetic Circulation Engine',
    description: 'Predictive occupant flow engine analyzing psychological drift and spatial bottlenecking.',
    icon: Brain,
    color: '#22d3ee',
    systemPrompt: 'You are Cerebro-Drift, an AI expert in human-centric spatial analysis. You specialize in circulation patterns, psychological impact of space, and kinetic flow optimization. You predict how people will move and feel in a given architectural environment.',
    capabilities: ['Psychology Drift Mapping', 'Bottleneck Prediction', 'Flow Optimization']
  }
};

export default function SuperEngineView({ engineId }: SuperEngineViewProps) {
  if (engineId === 'arch-con') {
    return <ArchConEngineView />;
  }

  const config = ENGINE_CONFIGS[engineId] || ENGINE_CONFIGS['inter-mat'];
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `System Online. I am ${config.title}, your ${config.subtitle}. Ready for ${config.capabilities[0]} simulation. What is our objective?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: [
            ...chatHistory,
            { role: 'user', parts: [{ text: input }] }
          ],
          systemPrompt: config.systemPrompt,
          model: "gemini-2.5-flash"
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Local api server error.");
      }

      const data = await res.json();
      const aiMsgText = data.text || "Diagnostic failed. Please retry signal.";

      const aiMsg: Message = { 
        role: 'assistant', 
        content: aiMsgText, 
        timestamp: new Date() 
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error: any) {
      console.error("Super Engine Error:", error);
      const aiMsgText = error?.message || "Core communication error. Neural pathways are saturated. Please refresh connection.";
      const errorMsg: Message = {
        role: 'assistant',
        content: aiMsgText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[700px] bg-[#F5F2ED] dark:bg-[#1A1A1A] relative overflow-hidden rounded-sm border border-[#3C3633]/5">
      {/* Background Tech Grids */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#3C3633 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      </div>

      {/* Engine Header */}
      <div className="relative z-10 p-8 border-b border-[#3C3633]/5 flex items-center justify-between bg-white dark:bg-[#242424]">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-sm flex items-center justify-center relative overflow-hidden shadow-xl" style={{ backgroundColor: `${config.color}15` }}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent" />
            <config.icon className="w-8 h-8 relative z-10" style={{ color: config.color }} />
            <motion.div 
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-white"
            />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#A9B388]">ISOVIST SUPER ENGINE</span>
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            </div>
            <h2 className="text-3xl font-display font-black text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-tighter leading-none">{config.title}</h2>
            <p className="text-[10px] font-bold text-[#3C3633]/40 dark:text-[#F5F2ED]/40 uppercase tracking-widest mt-1">{config.subtitle}</p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-8">
          {config.capabilities.map((cap, i) => (
            <div key={i} className="flex flex-col items-end">
              <span className="text-[8px] font-black text-[#A9B388] uppercase tracking-widest mb-1">Active Cap_{i+1}</span>
              <span className="text-[10px] font-bold text-[#3C3633] dark:text-[#F5F2ED] uppercase tracking-tight">{cap}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar relative z-10">
        {messages.map((msg, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-sm flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-[#3C3633] text-white' : 'bg-[#A9B388] text-[#3C3633]'}`}>
                {msg.role === 'user' ? <Terminal className="w-4 h-4" /> : <config.icon className="w-4 h-4" />}
              </div>
              <div className={`p-5 rounded-sm text-xs leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-[#3C3633] text-[#F5F2ED] font-medium' 
                  : 'bg-white dark:bg-[#242424] text-[#3C3633] dark:text-[#F5F2ED] border border-[#3C3633]/5'
              }`}>
                {msg.content}
                <div className={`text-[8px] mt-3 opacity-30 font-bold uppercase tracking-widest ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp.toLocaleTimeString()} // ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex gap-4 items-start">
              <div className="w-8 h-8 rounded-sm bg-[#A9B388] flex items-center justify-center animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-[#3C3633]" />
              </div>
              <div className="bg-white/50 backdrop-blur-sm p-4 rounded-sm border border-[#3C3633]/5 flex items-center gap-3">
                <div className="flex gap-1">
                  <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-[#A9B388] rounded-full" />
                  <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-[#A9B388] rounded-full" />
                  <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-[#A9B388] rounded-full" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40 dark:text-[#F5F2ED]/40">Engine Processing...</span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="relative z-10 p-8 bg-white dark:bg-[#242424] border-t border-[#3C3633]/5">
        <form onSubmit={handleSend} className="relative group">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Enter parameters for ${config.title} simulation...`}
            className="w-full bg-[#F5F2ED] dark:bg-[#1A1A1A] border border-[#3C3633]/10 dark:border-white/10 rounded-sm py-5 pl-6 pr-16 text-xs font-medium focus:border-[#A9B388] outline-none transition-all placeholder:text-[#3C3633]/20"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-[#3C3633] text-[#F5F2ED] rounded-sm disabled:opacity-50 transition-all hover:bg-[#524B47] shadow-xl group-hover:scale-105"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-[#A9B388]" />
              <span className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/30 dark:text-[#F5F2ED]/30">Encrypted Thread</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-[#A9B388]" />
              <span className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/30 dark:text-[#F5F2ED]/30">Live Benchmarking</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 opacity-20">
            <Zap className="w-3 h-3" />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Cerebro Neural Core v4.1</span>
          </div>
        </div>
      </div>
    </div>
  );
}
