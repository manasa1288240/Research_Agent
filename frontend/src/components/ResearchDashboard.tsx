import { motion, AnimatePresence } from "motion/react";
import { Send, Globe, Database, Shield, Zap, Search, LogOut, ChevronRight, Activity, Cpu, Layers, Plus, Trash2, MessageSquare } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";

interface Message {
  role: 'user' | 'assistant';
  text: string;
  agent?: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  agentId: string;
  timestamp: string;
}

interface ResearchDashboardProps {
  user: string;
  language: string;
  onLogout: () => void;
}

const AGENTS = [
  { id: 'Coordinator', icon: Zap, label: 'Central Coordinator', desc: 'Routes tasks and synthesizes views' },
  { id: 'Researcher', icon: Search, label: 'Deep Researcher', desc: 'Detailed data gathering and fact finding' },
  { id: 'Analyst', icon: Database, label: 'Data Analyst', desc: 'Quantitative analysis and pattern detection' },
  { id: 'Security', icon: Shield, label: 'Security Auditor', desc: 'Compliance and safety check' },
];

export const ResearchDashboard: React.FC<ResearchDashboardProps> = ({ user, language, onLogout }) => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('nexus_sessions');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((s: any) => ({
          ...s,
          messages: s.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }))
        }));
      }
    } catch (e) {
      console.error("Error reading sessions from localStorage:", e);
    }
    
    // Default initial populated sessions for pristine zero-state experience
    return [
      {
        id: "session-1",
        title: "Quantum Neural Net Analysis",
        agentId: "Coordinator",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        messages: [
          {
            role: 'user',
            text: "Analyze the quantum coherence in transformer activation layers.",
            timestamp: new Date(Date.now() - 3600000)
          },
          {
            role: 'assistant',
            text: "The multi-agent system is initialized. Agent **Synthesizer-01** has completed scanning the provided research paper on Neural Topologies. Waiting for cross-validation instructions from **Parser-Alpha**.\n\n* Superposition mapping indicates 98.4% stability.\n* Wavefunction decay remains within tolerance threshold ($\\\\epsilon < 0.05$).",
            agent: "Coordinator",
            timestamp: new Date(Date.now() - 3500000)
          }
        ]
      },
      {
        id: "session-2",
        title: "Subsurface Bio-Mapping",
        agentId: "Analyst",
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        messages: [
          {
            role: 'user',
            text: "Cross-reference density levels with bio-cluster patterns.",
            timestamp: new Date(Date.now() - 7200000)
          },
          {
            role: 'assistant',
            text: "Density cross-matrix computed successfully. Analytical breakdown shows a strong correlation ($r = 0.89$) in localized bio-clusters. Anomalies isolated in quadrant 4.",
            agent: "Analyst",
            timestamp: new Date(Date.now() - 7100000)
          }
        ]
      }
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>("session-1");
  const [input, setInput] = useState("");
  const [selectedAgent, setSelectedAgent] = useState('Coordinator');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('nexus_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Active session object
  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0] || null;
  const messages = activeSession ? activeSession.messages : [];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isTyping, activeSessionId]);

  const handleCreateSession = () => {
    const newId = `session-${Date.now()}`;
    const newSess: ChatSession = {
      id: newId,
      title: `Session ${sessions.length + 1}`,
      agentId: selectedAgent,
      timestamp: new Date().toISOString(),
      messages: []
    };
    setSessions(prev => [newSess, ...prev]);
    setActiveSessionId(newId);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    setSessions(filtered);
    if (activeSessionId === id) {
      if (filtered.length > 0) {
        setActiveSessionId(filtered[0].id);
      } else {
        setActiveSessionId("");
      }
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    // Prepare updated messages for active session
    const updatedMessages = [...messages, userMessage];

    // Determine current active title update
    let updatedTitle = activeSession ? activeSession.title : "New Session";
    if (messages.length === 0) {
      updatedTitle = input.length > 25 ? input.substring(0, 22) + "..." : input;
    }

    let targetSessionId = activeSessionId;
    let newSessions = [...sessions];

    if (!activeSession) {
      const newId = `session-${Date.now()}`;
      const newSess: ChatSession = {
        id: newId,
        title: updatedTitle,
        agentId: selectedAgent,
        timestamp: new Date().toISOString(),
        messages: updatedMessages
      };
      newSessions = [newSess, ...sessions];
      targetSessionId = newId;
    } else {
      newSessions = sessions.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            title: updatedTitle,
            messages: updatedMessages,
            timestamp: new Date().toISOString()
          };
        }
        return s;
      });
    }

    setSessions(newSessions);
    setActiveSessionId(targetSessionId);
    setInput("");
    setIsTyping(true);

    // Simulate secure agent orchestration delay
await new Promise((resolve) => setTimeout(resolve, 1000));

try {

  const response = await fetch(
    "http://localhost:5000/api/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage.text,
        agent: selectedAgent,
        language,
      }),
    }
  );

  const data = await response.json();

  const assistantMessage: Message = {
    role: "assistant",
    text: data.text,
    agent: selectedAgent,
    timestamp: new Date(),
  };

  const finalSessions = newSessions.map((s) => {
    if (s.id === targetSessionId) {
      return {
        ...s,
        messages: [...s.messages, assistantMessage],
      };
    }
    return s;
  });

  setSessions(finalSessions);

} catch (err) {

  console.error(err);

} finally {

  setIsTyping(false);

}
  };

  return (
    <div id="dashboard-layout" className="flex h-screen w-full relative overflow-hidden bg-[#020617] text-slate-200 font-sans">
      {/* Left Navigation: Research Sidebar */}
      <aside className="w-64 bg-[#050b1a] border-r border-blue-900/40 flex flex-col z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.6)] flex items-center justify-center">
            <span className="font-bold text-white text-sm">O</span>
          </div>
          <span className="text-lg font-display font-semibold tracking-tight text-blue-400">ORION <span className="text-[10px] align-top opacity-50 font-mono">v2.0</span></span>
        </div>

        {/* Action: New Session */}
        <div className="px-4 mb-2">
          <button
            onClick={handleCreateSession}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-blue-950/20 hover:bg-blue-600/20 border border-blue-900/40 text-[10px] uppercase tracking-widest text-cyan-400 hover:text-white rounded-lg transition-all font-mono font-bold shadow-[0_0_15px_rgba(6,182,212,0.1)] active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>New Research Session</span>
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto no-scrollbar py-4">
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-500/60 font-bold mb-4 px-2">Active Sessions</div>
          <div className="space-y-1.5">
            {sessions.map((sess) => (
              <button
                key={sess.id}
                onClick={() => setActiveSessionId(sess.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all text-left relative group ${
                  activeSessionId === sess.id 
                    ? 'bg-blue-950/40 border-l-2 border-cyan-400 text-cyan-100' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-4">
                  <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${activeSessionId === sess.id ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span className="text-xs font-semibold tracking-wide truncate">{sess.title}</span>
                </div>
                
                {/* Delete session button */}
                <button
                  onClick={(e) => handleDeleteSession(sess.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 hover:text-red-400 text-slate-500 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </button>
            ))}
          </div>


        </nav>

        <div className="p-4 mt-auto border-t border-blue-900/30">
          <div className="flex items-center gap-3 p-2 rounded hover:bg-white/5 transition-colors group">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-blue-900/50 flex items-center justify-center text-[10px] font-bold text-blue-400 uppercase">
              {user[0] || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-medium text-white truncate uppercase tracking-wider">{user}</div>
              <div className="text-[9px] text-blue-500 font-mono">AUTHORIZED_SESSION</div>
            </div>
            <button onClick={onLogout} className="text-slate-500 hover:text-red-400 transition-colors cursor-pointer">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content: The Chatbot Interface */}
      <main className="flex-1 flex flex-col bg-dashboard-gradient relative">
        <header className="h-16 border-b border-blue-900/30 flex items-center justify-between pl-8 pr-48 bg-black/20 backdrop-blur-md z-10">
          <div className="flex items-center gap-6">
            <h2 className="text-xs font-medium text-slate-400 uppercase tracking-widest">
              Project Scope: <span className="text-white font-semibold">Multi-Agent Orchestration</span>
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[10px] bg-blue-950/30 px-3 py-1.5 rounded-full border border-blue-900/40 text-blue-400 font-mono">
              <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
              <span>LATENCY: 42ms</span>
            </div>
          </div>
        </header>



        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
              <Cpu className="w-16 h-16 text-blue-500 mb-6" />
              <h3 className="text-xl font-display font-light text-white tracking-[0.2em] uppercase">System Ready</h3>
              <p className="text-xs uppercase tracking-widest mt-2">Awaiting neural input commands</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-[10px] font-mono font-bold ${
                msg.role === 'user' 
                ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]' 
                : 'bg-blue-900/30 border border-blue-500/50 text-blue-400'
              }`}>
                {msg.role === 'user' ? 'R' : msg.agent?.[0] || 'S'}
              </div>
              <div className={`max-w-2xl p-4 rounded-2xl border ${
                msg.role === 'user' 
                ? 'bg-slate-800/40 border-slate-700/50 rounded-tr-none' 
                : 'bg-blue-950/20 border-blue-900/30 rounded-tl-none'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex gap-2 mb-3">
                    <span className="text-[9px] bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded border border-blue-800/40 font-mono">
                      {msg.agent}
                    </span>
                    <span className="text-[9px] bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded border border-blue-800/40 font-mono">
                      CONFIDENCE: 98.4%
                    </span>
                  </div>
                )}
                <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed">
                  <Markdown>{msg.text}</Markdown>
                </div>
              </div>
            </motion.div>
          ))}
          
          {isTyping && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-900/30 border border-blue-500/50 flex-shrink-0 flex items-center justify-center text-blue-400 font-mono text-[10px] animate-pulse">
                M
              </div>
              <div className="p-4 border-l-2 border-blue-500/50 bg-blue-950/10 italic text-slate-400 text-[11px] tracking-wide uppercase">
                Orchestrating agents... Synthesizer-01 is retrieving neural logs
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-8 bg-black/30 backdrop-blur-md border-t border-blue-900/30">
          <div className="relative max-w-4xl mx-auto group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-10 group-focus-within:opacity-30 transition-opacity"></div>
            <form onSubmit={handleSend} className="relative bg-[#0a1228] border border-blue-900/50 rounded-xl flex items-center p-1 shadow-2xl">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Query the multi-agent system...`}
                className="bg-transparent border-none focus:outline-none text-slate-200 text-sm flex-1 px-4 py-3 placeholder:text-slate-700"
              />
              <div className="flex gap-2 pr-2">
                <button 
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-4 py-2 flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] disabled:opacity-50 disabled:shadow-none active:scale-95 cursor-pointer"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider">Process</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
            <div className="mt-3 flex justify-center gap-6">
              <div className="flex items-center gap-2 text-[9px] text-slate-600 uppercase tracking-widest font-mono">
                <div className="w-1 h-1 rounded-full bg-blue-500/40"></div>
                <span>Agent Collaboration: ON</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-slate-600 uppercase tracking-widest font-mono">
                <div className="w-1 h-1 rounded-full bg-cyan-500/40"></div>
                <span>Language: {language}</span>
              </div>
            </div>
          </div>
        </div>
      </main>


    </div>
  );
};
