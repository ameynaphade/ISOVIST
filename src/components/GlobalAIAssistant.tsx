import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  Loader2, 
  Zap, 
  Sparkles, 
  BookOpen, 
  Target, 
  ShieldCheck,
  ChevronRight,
  Maximize2,
  Minimize2
} from 'lucide-react';


interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface GlobalAIAssistantProps {
  currentView: string;
  selectedModule?: any;
  user?: any;
  enrollments?: any[];
}

export default function GlobalAIAssistant({ 
  currentView, 
  selectedModule, 
  user,
  enrollments = []
}: GlobalAIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I'm your ISOVIST AI Assistant. How can I help you with your architectural studies or design projects today?`,
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Proactive Background Analysis
  useEffect(() => {
    if (selectedModule && isOpen) {
      const proactiveAnalyze = async () => {
        setIsTyping(true);
        const prompt = `I see the user just switched to the module: "${selectedModule.title}". Quickly scan it and provide a one-sentence strategic insight or tip for this specific topic.`;
        const response = await callGemini(prompt, messages.slice(-2)); // Use minimal context for speed
        const aiMsg: Message = { role: 'assistant', content: `[Strategic Insight] ${response}`, timestamp: new Date() };
        setMessages(prev => [...prev, aiMsg]);
        setIsTyping(false);
      };
      proactiveAnalyze();
    }
  }, [selectedModule?.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const callGemini = async (prompt: string, history: any[] = []) => {
    try {
      // Inject system context
      const systemContext = `
        You are the ISOVIST AI Assistant, an expert architectural consultant and educational mentor.
        Your goal is to help users navigate the ISOVIST learning platform and provide high-level technical advice on MEP, Sustainable Design, and Architectural Theory.
        
        Current App Context:
        - View: ${currentView}
        ${selectedModule ? `- Selected Module: ${selectedModule.title} (${selectedModule.category})` : ''}
        - User: ${user?.name || 'Anonymous User'}
        - Active Enrollments: ${enrollments.length}
        
        Style: Professional, encouraging, and technically precise. Use markdown for formatting.
      `;

      const contents = history.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

      // Add current message
      contents.push({
        role: 'user',
        parts: [{ text: systemContext + "\n\nUser Question: " + prompt }]
      });

      const res = await fetch('/api/gemini', {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents,
          model: "gemini-flash-latest"
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Local api server error proxying Gemini request.");
      }

      const data = await res.json();
      return data.text || "I'm sorry, I couldn't generate a response.";
    } catch (error: any) {
      console.error("Gemini AI Error:", error);
      return error?.message || "I'm sorry, I encountered an issue connecting to my strategic core. Please try again in a moment.";
    }
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isTyping) return;

    const userMsg: Message = { role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const responseText = await callGemini(text, messages);
    
    const aiMsg: Message = { role: 'assistant', content: responseText, timestamp: new Date() };
    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const runSmartTask = async (taskName: string) => {
    let prompt = '';
    switch (taskName) {
      case 'explain':
        prompt = `Explain the key technical concepts involved in the current module: ${selectedModule?.title || 'general architectural design'}.`;
        break;
      case 'progress':
        prompt = `Looking at my enrollments and progress, what should be my next strategic learning step on ISOVIST?`;
        break;
      case 'audit':
        prompt = `Perform a quick technical sustainability audit of a typical architectural project in the ${selectedModule?.category || 'Design'} category.`;
        break;
      default:
        return;
    }
    handleSend(prompt);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[300] font-sans">
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-[#3C3633] text-[#F5F2ED] rounded-full flex items-center justify-center shadow-2xl hover:bg-[#524B47] transition-all relative overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageSquare className="w-6 h-6" />
            </motion.div>
          )}
        </AnimatePresence>
        {/* Glow effect */}
        <motion.div 
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent"
        />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9, transformOrigin: 'bottom right' }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              width: isExpanded ? 'min(600px, calc(100vw - 48px))' : 'min(400px, calc(100vw - 48px))',
              height: isExpanded ? 'min(700px, calc(100vh - 120px))' : 'min(550px, calc(100vh - 120px))'
            }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-20 right-0 bg-white shadow-2xl rounded-sm border border-[#3C3633]/10 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#3C3633] p-4 text-[#F5F2ED] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/10 rounded-sm flex items-center justify-center">
                  <Bot className="w-5 h-5 text-[#A9B388]" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest">ISOVIST AI</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[10px] opacity-60 font-bold uppercase">Online / Strategic Engine</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-2 hover:bg-white/10 rounded-sm transition-all"
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-sm transition-all"
                >
                  <Minimize2 className="w-4 h-4 rotate-90" />
                </button>
              </div>
            </div>

            {/* Smart Tasks Bar */}
            <div className="bg-[#F5F2ED] px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#3C3633]/5">
              <button 
                onClick={() => runSmartTask('explain')}
                className="whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#3C3633]/10 rounded-sm text-[10px] font-bold uppercase tracking-tight hover:border-[#A9B388] transition-all"
              >
                <BookOpen className="w-3 h-3 text-[#A9B388]" /> Explain Module
              </button>
              <button 
                onClick={() => runSmartTask('progress')}
                className="whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#3C3633]/10 rounded-sm text-[10px] font-bold uppercase tracking-tight hover:border-[#A9B388] transition-all"
              >
                <Target className="w-3 h-3 text-cyan-500" /> My Strategy
              </button>
              <button 
                onClick={() => runSmartTask('audit')}
                className="whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#3C3633]/10 rounded-sm text-[10px] font-bold uppercase tracking-tight hover:border-[#A9B388] transition-all"
              >
                <ShieldCheck className="w-3 h-3 text-orange-500" /> Sustainability Audit
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-sm text-xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[#3C3633] text-[#F5F2ED] rounded-tr-none' 
                      : 'bg-[#F5F2ED] text-[#3C3633] border border-[#3C3633]/5'
                  }`}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-1.5 mb-2 opacity-60 font-black uppercase text-[8px] tracking-widest">
                        <Sparkles className="w-3 h-3" /> Assistant
                      </div>
                    )}
                    <div className="prose prose-sm prose-slate max-w-none">
                      {msg.content.split('\n').map((line, i) => (
                        <p key={i} className="mb-1">{line}</p>
                      ))}
                    </div>
                    <div className={`text-[8px] mt-2 opacity-40 font-bold ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-[#F5F2ED] p-3 rounded-sm flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#3C3633]/20" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Analyzing...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="p-4 bg-[#F5F2ED] border-t border-[#3C3633]/5"
            >
              <div className="relative flex items-center">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about architectural strategy..."
                  className="w-full bg-white border border-[#3C3633]/10 rounded-sm py-3 pl-4 pr-12 text-xs font-medium text-[#000000] focus:border-[#A9B388] outline-none transition-all placeholder:text-[#3C3633]/30"
                />
                <button 
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="absolute right-2 p-2 bg-[#3C3633] text-white rounded-sm disabled:opacity-50 transition-all hover:bg-[#524B47]"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-center gap-1 opacity-20 hover:opacity-100 transition-all cursor-default">
                <Zap className="w-3 h-3" />
                <span className="text-[8px] font-black uppercase tracking-[0.2em]">Powered by Gemini Strategic Engine</span>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
