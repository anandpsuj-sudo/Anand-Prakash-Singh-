/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Ruler, 
  ClipboardCheck, 
  MessageSquare, 
  Menu, 
  X, 
  HardHat, 
  ChevronRight,
  Info,
  Send,
  Loader2,
  RefreshCcw,
  ArrowRightLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { cn } from './lib/utils';

// --- Types ---
type Tab = 'calculators' | 'converter' | 'checklist' | 'assistant';

// --- Components ---

const AIAssistant = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Hello! I am your CivicEngine Assistant. How can I help you with your civil engineering queries today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMessage,
        config: {
          systemInstruction: "You are a professional civil engineering consultant. Provide accurate, technical, and helpful advice on structural engineering, materials, site management, and regulations. Use markdown for formatting.",
        },
      });

      setMessages(prev => [...prev, { role: 'ai', text: response.text || 'I apologize, I could not generate a response.' }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'ai', text: 'Error: Failed to connect to the assistant. Please check your API key.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 bg-slate-900 text-white flex items-center gap-2">
        <MessageSquare size={20} />
        <h2 className="font-semibold">Engineering Assistant</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn(
              "max-w-[80%] p-3 rounded-2xl text-sm shadow-sm",
              msg.role === 'user' ? "bg-blue-600 text-white rounded-tr-none" : "bg-white text-slate-800 border border-slate-200 rounded-tl-none"
            )}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl border border-slate-200 flex items-center gap-2">
              <Loader2 className="animate-spin text-blue-600" size={16} />
              <span className="text-sm text-slate-500">Consulting...</span>
            </div>
          </div>
        )}
      </div>
      <div className="p-4 border-t border-slate-200 bg-white flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about structural design, materials, etc..."
          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
        <button
          onClick={handleSend}
          disabled={loading}
          className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

const StructuralCalculators = () => {
  const [calcType, setCalcType] = useState<'concrete' | 'rebar' | 'slope'>('concrete');
  
  // Concrete Volume
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [depth, setDepth] = useState('');
  const [concreteResult, setConcreteResult] = useState<number | null>(null);

  // Rebar Weight
  const [diameter, setDiameter] = useState('');
  const [rebarLength, setRebarLength] = useState('');
  const [rebarResult, setRebarResult] = useState<number | null>(null);

  const calculateConcrete = () => {
    const vol = parseFloat(length) * parseFloat(width) * parseFloat(depth);
    setConcreteResult(isNaN(vol) ? null : vol);
  };

  const calculateRebar = () => {
    // Weight = (D^2 / 162) * L
    const d = parseFloat(diameter);
    const l = parseFloat(rebarLength);
    const weight = (Math.pow(d, 2) / 162.2) * l;
    setRebarResult(isNaN(weight) ? null : weight);
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 p-1 bg-slate-100 rounded-lg w-fit">
        {(['concrete', 'rebar', 'slope'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setCalcType(t)}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
              calcType === t ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
            )}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        {calcType === 'concrete' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Concrete Volume Calculator</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Length (m)</label>
                <input type="number" value={length} onChange={e => setLength(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Width (m)</label>
                <input type="number" value={width} onChange={e => setWidth(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Depth/Thickness (m)</label>
                <input type="number" value={depth} onChange={e => setDepth(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
            </div>
            <button onClick={calculateConcrete} className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Calculate Volume
            </button>
            {concreteResult !== null && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-700">Total Volume: <span className="text-xl font-bold">{concreteResult.toFixed(3)} m³</span></p>
                <p className="text-xs text-blue-500 mt-1">Approx. {(concreteResult * 1.05).toFixed(3)} m³ with 5% wastage</p>
              </div>
            )}
          </div>
        )}

        {calcType === 'rebar' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Rebar Weight Calculator</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Diameter (mm)</label>
                <input type="number" value={diameter} onChange={e => setDiameter(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Total Length (m)</label>
                <input type="number" value={rebarLength} onChange={e => setRebarLength(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
            </div>
            <button onClick={calculateRebar} className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Calculate Weight
            </button>
            {rebarResult !== null && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-700">Total Weight: <span className="text-xl font-bold">{rebarResult.toFixed(2)} kg</span></p>
                <p className="text-xs text-blue-500 mt-1">Unit Weight: {(rebarResult / parseFloat(rebarLength)).toFixed(3)} kg/m</p>
              </div>
            )}
          </div>
        )}

        {calcType === 'slope' && (
          <div className="text-center py-8 text-slate-500 italic">
            Slope calculator coming soon...
          </div>
        )}
      </div>
    </div>
  );
};

const UnitConverter = () => {
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('meters');
  const [toUnit, setToUnit] = useState('feet');
  const [result, setResult] = useState<number | null>(null);

  const units: Record<string, number> = {
    meters: 1,
    feet: 3.28084,
    inches: 39.3701,
    centimeters: 100,
    millimeters: 1000,
    yards: 1.09361,
    miles: 0.000621371
  };

  useEffect(() => {
    const val = parseFloat(value);
    if (!isNaN(val)) {
      const inMeters = val / units[fromUnit];
      setResult(inMeters * units[toUnit]);
    }
  }, [value, fromUnit, toUnit]);

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
        <ArrowRightLeft size={20} className="text-blue-600" />
        Length Converter
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Value</label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">From</label>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
          >
            {Object.keys(units).map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">To</label>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
          >
            {Object.keys(units).map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>
      <div className="p-6 bg-slate-50 rounded-xl text-center border border-slate-100">
        <p className="text-slate-500 text-sm mb-1">{value} {fromUnit} is equal to</p>
        <p className="text-3xl font-bold text-slate-900">{result?.toFixed(4)} {toUnit}</p>
      </div>
    </div>
  );
};

const SiteChecklist = () => {
  const [items, setItems] = useState([
    { id: 1, text: 'Personal Protective Equipment (PPE) check', completed: false },
    { id: 2, text: 'Excavation safety barriers in place', completed: false },
    { id: 3, text: 'Material storage organized and secured', completed: false },
    { id: 4, text: 'Weather conditions verified for concrete pour', completed: false },
    { id: 5, text: 'Survey markers and benchmarks verified', completed: false },
    { id: 6, text: 'Heavy machinery inspection logs updated', completed: false },
  ]);

  const toggleItem = (id: number) => {
    setItems(items.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const progress = (items.filter(i => i.completed).length / items.length) * 100;

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Site Inspection Checklist</h3>
        <span className="text-sm font-medium text-blue-600">{Math.round(progress)}% Complete</span>
      </div>
      
      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="bg-blue-600 h-full"
        />
      </div>

      <div className="space-y-3">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => toggleItem(item.id)}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left",
              item.completed ? "bg-slate-50 border-slate-200 text-slate-400" : "bg-white border-slate-200 text-slate-700 hover:border-blue-300"
            )}
          >
            <div className={cn(
              "w-5 h-5 rounded border flex items-center justify-center transition-colors",
              item.completed ? "bg-blue-600 border-blue-600" : "border-slate-300"
            )}>
              {item.completed && <ChevronRight size={14} className="text-white" />}
            </div>
            <span className={cn("text-sm", item.completed && "line-through")}>{item.text}</span>
          </button>
        ))}
      </div>
      
      <button 
        onClick={() => setItems(items.map(i => ({ ...i, completed: false })))}
        className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
      >
        <RefreshCcw size={12} /> Reset Checklist
      </button>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('calculators');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const navItems = [
    { id: 'calculators', label: 'Calculators', icon: Calculator },
    { id: 'converter', label: 'Unit Converter', icon: Ruler },
    { id: 'checklist', label: 'Site Checklist', icon: ClipboardCheck },
    { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transition-transform duration-300 ease-in-out transform lg:relative lg:translate-x-0",
        !isSidebarOpen && "-translate-x-full lg:hidden"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
            <HardHat size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">CivicEngine</h1>
        </div>
        
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeTab === item.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 mb-4">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <Info size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Pro Tip</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Use the AI Assistant to get quick estimates on material strengths and local regulations.
            </p>
          </div>
          <div className="px-2 py-2 text-center border-t border-slate-800">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Founder</p>
            <p className="text-xs text-slate-300 font-medium">Anand prakash singh</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-40">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-medium text-slate-500">Current Project</span>
              <span className="text-sm font-semibold">Downtown Bridge Refurbishment</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">
              APS
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-10 max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  {navItems.find(i => i.id === activeTab)?.label}
                </h2>
                <p className="text-slate-500 text-sm">
                  Professional tools for your daily engineering tasks.
                </p>
              </div>

              {activeTab === 'calculators' && <StructuralCalculators />}
              {activeTab === 'converter' && <UnitConverter />}
              {activeTab === 'checklist' && <SiteChecklist />}
              {activeTab === 'assistant' && <AIAssistant />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
