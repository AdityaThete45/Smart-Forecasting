import Layout from "../components/Layout";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { 
  Send, 
  Trash2, 
  Sparkles, 
  Bot, 
  User, 
  Copy, 
  Check, 
  Download, 
  BrainCircuit, 
  Activity, 
  Flame, 
  ShieldAlert, 
  Percent, 
  Coins, 
  Users,
  Calendar,
  Layers
} from "lucide-react";

function Chat() {
  const user = JSON.parse(localStorage.getItem("user"));
  const storageKey = `chat_${user?.id}`;

  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hello! I’m your AI business advisor. Ask me anything about your startup's financials, unit economics, or market expansion strategy."
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  
  // Metrics loaded from local storage
  const [startup, setStartup] = useState(null);
  const [prediction, setPrediction] = useState(null);

  const messagesEndRef = useRef(null);

  // Suggested prompts
  const suggestionPills = [
    { label: "Optimize CAC", text: "Give me 3 structured steps to optimize our customer acquisition cost (CAC) and improve acquisition efficiency." },
    { label: "Evaluate pricing model", text: "Based on our current revenue per user (RPU) and CAC, is our pricing model sustainable? Give me a list of recommendations." },
    { label: "Extend cash runway", text: "Provide a detailed list of actions we can take to extend our cash runway and manage monthly burn rate." }
  ];

  // Load metrics and chat history
  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setMessages(JSON.parse(saved));
      }
      
      const startupData = localStorage.getItem(`startupData_${user.id}`);
      if (startupData) {
        setStartup(JSON.parse(startupData));
      }
      
      const predData = localStorage.getItem(`prediction_${user.id}`);
      if (predData) {
        setPrediction(JSON.parse(predData));
      }
    }
    setIsLoaded(true);
  }, []);

  // Save chat history
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
    scrollToBottom();
  }, [messages, isLoaded]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSuggestionClick = (text) => {
    setInput(text);
  };

  const sendMessage = async (textToSend = input) => {
    const messageContent = textToSend.trim();
    if (!messageContent) return;

    const userMessage = { role: "user", text: messageContent };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      if (!startup) {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: "It looks like you haven't filled out your startup profile details yet. Please complete that first so I can analyze your metrics."
          }
        ]);
        setLoading(false);
        return;
      }

      const recentMessages = messages.slice(-5);

      const res = await axios.post("http://127.0.0.1:5000/chat", {
        message: messageContent,
        revenue: startup.revenue,
        burnRate: startup.burnRate,
        growthRate: startup.growthRate,
        mau: startup.mau,
        retention: startup.retention,
        cac: startup.cac,
        agents: prediction?.agents || {},
        history: recentMessages
      });

      const aiMessage = {
        role: "ai",
        text: res.data.reply
      };
      setMessages((prev) => [...prev, aiMessage]);

    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "I encountered an error connecting to the AI advisory node. Please verify that the backend server is running." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Are you sure you want to clear the advisor chat history?")) {
      localStorage.removeItem(storageKey);
      setMessages([
        {
          role: "ai",
          text: "Advisor history reset. How can I assist you with your startup financials today?"
        }
      ]);
    }
  };

  const handleCopyMessage = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedId(idx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    
    let mdContent = `# Forecaster AI Chat Export\n\nDate: ${new Date().toLocaleDateString()}\n\n`;
    messages.forEach((msg) => {
      const sender = msg.role === "user" ? "USER" : "AI ADVISOR";
      mdContent += `### **[${sender}]**\n${msg.text}\n\n---\n\n`;
    });

    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Forecaster_AI_Chat_Export_${user?.name?.replace(/\s+/g, "_") || "User"}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Basic Markdown Formatter Helper ---
  const formatMessageText = (text) => {
    const lines = text.split("\n");
    let inList = false;
    const renderedElements = [];

    lines.forEach((line, idx) => {
      const trimmedLine = line.trim();
      
      // Parse Bold **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-extrabold text-white">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      const inlineContent = parts.length > 0 ? parts : line;

      // Check for bullet list item
      if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
        // Strip marker
        const bulletText = trimmedLine.substring(2);
        
        // Parse bolding on the bullet content as well
        const bulletParts = [];
        let bMatch;
        let bLastIdx = 0;
        while ((bMatch = boldRegex.exec(bulletText)) !== null) {
          if (bMatch.index > bLastIdx) {
            bulletParts.push(bulletText.substring(bLastIdx, bMatch.index));
          }
          bulletParts.push(<strong key={bMatch.index} className="font-extrabold text-white">{bMatch[1]}</strong>);
          bLastIdx = boldRegex.lastIndex;
        }
        if (bLastIdx < bulletText.length) {
          bulletParts.push(bulletText.substring(bLastIdx));
        }

        renderedElements.push(
          <li key={`li-${idx}`} className="ml-4 list-disc text-slate-300 my-1 leading-relaxed pl-1">
            {bulletParts.length > 0 ? bulletParts : bulletText}
          </li>
        );
        inList = true;
      } else {
        if (trimmedLine === "") {
          renderedElements.push(<div key={`space-${idx}`} className="h-2" />);
        } else {
          renderedElements.push(
            <p key={`p-${idx}`} className="my-1.5 leading-relaxed text-slate-300">
              {inlineContent}
            </p>
          );
        }
        inList = false;
      }
    });

    return <div className="space-y-0.5">{renderedElements}</div>;
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
        
        {/* Left Panel: Active Startup Metrics Context */}
        <div className="bg-glass-card border border-glass rounded-3xl p-6 flex flex-col justify-between shadow-xl overflow-y-auto">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-1">
                Active Context
              </span>
              <h2 className="text-xl font-bold text-slate-200">Startup Telemetry</h2>
              <p className="text-xs text-slate-500 mt-0.5">Metrics loaded by the advisory agents</p>
            </div>

            {startup ? (
              <div className="space-y-5">
                {/* General Profile info */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Profile</span>
                  <div className="bg-slate-950/40 border border-glass/40 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Name</span>
                      <span className="font-bold text-slate-200">{startup.name}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Sector</span>
                      <span className="font-bold text-slate-200">{startup.sector}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Team Size</span>
                      <span className="font-bold text-slate-200">{startup.teamSize} members</span>
                    </div>
                  </div>
                </div>

                {/* Financial Health */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Financial Core</span>
                  <div className="bg-slate-950/40 border border-glass/40 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Monthly Revenue</span>
                      <span className="font-bold text-slate-200">₹{parseFloat(startup.revenue)?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Monthly Burn</span>
                      <span className="font-bold text-slate-200">₹{parseFloat(startup.burnRate)?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Growth Rate</span>
                      <span className="font-bold text-slate-200">{startup.growthRate}%</span>
                    </div>
                  </div>
                </div>

                {/* Unit Economics */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Unit Economics</span>
                  <div className="bg-slate-950/40 border border-glass/40 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Revenue / User</span>
                      <span className="font-bold text-emerald-400">
                        ₹{((parseFloat(startup.revenue) / (parseFloat(startup.mau) || 1)) || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">CAC per user</span>
                      <span className="font-bold text-rose-400">₹{startup.cac}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Retention</span>
                      <span className="font-bold text-slate-200">{(parseFloat(startup.retention) * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>

                {/* Derived Metrics */}
                {prediction && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">AI Assessment</span>
                    <div className="bg-slate-950/40 border border-glass/40 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Success Score</span>
                        <span className="font-bold text-cyan-400">{prediction.success_score}%</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Risk Profile</span>
                        <span className={`font-bold ${
                          prediction.risk_level === "High" ? "text-rose-500" :
                          prediction.risk_level === "Medium" ? "text-amber-500" : "text-emerald-500"
                        }`}>{prediction.risk_level}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-normal">
                No startup context found. Submit details to let the AI reference your metrics.
              </p>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-glass text-[10px] text-slate-600 font-medium">
            Forecaster AI Engine v1.0.3
          </div>
        </div>

        {/* Right Panel: Chat Console Workspace */}
        <div className="lg:col-span-2 bg-glass-card border border-glass rounded-3xl p-6 shadow-xl flex flex-col min-h-0 relative">
          
          {/* Top Chat Bar */}
          <div className="flex justify-between items-center border-b border-glass pb-4 mb-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shadow-inner">
                <BrainCircuit className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-slate-200 text-sm">Advisory Agent Session</h3>
                <span className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Active Context Enabled
                </span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleExportChat}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/40 hover:bg-blue-500/10 text-slate-500 hover:text-blue-400 rounded-lg border border-glass transition-all duration-300"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">Export Chat</span>
              </button>
              <button
                onClick={clearChat}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/40 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg border border-glass transition-all duration-300"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">Clear</span>
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1.5 mb-4 scrollbar-thin">
            {messages.map((msg, index) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={index}
                  className={`flex gap-4 max-w-[90%] ${isUser ? "ml-auto flex-row-reverse" : ""}`}
                >
                  {/* Avatar Icon */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-md ${
                    isUser 
                      ? "bg-gradient-to-tr from-blue-600 to-indigo-600 border-blue-500 text-white" 
                      : "bg-slate-900 border-glass text-slate-400"
                  }`}>
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4.5 h-4.5" />}
                  </div>

                  {/* Bubble content */}
                  <div className={`p-4 rounded-2xl text-sm border shadow-sm relative group ${
                    isUser
                      ? "bg-blue-600/15 border-blue-500/35 text-slate-100 rounded-tr-none"
                      : "bg-slate-950/45 border-glass/40 text-slate-300 rounded-tl-none"
                  }`}>
                    {/* Copy Button */}
                    {!isUser && (
                      <button
                        onClick={() => handleCopyMessage(msg.text, index)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-glass opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-slate-500 hover:text-slate-300"
                        title="Copy message"
                      >
                        {copiedId === index ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                    {isUser ? msg.text : formatMessageText(msg.text)}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-4 max-w-[90%] animate-pulse">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-slate-900 border border-glass text-slate-400">
                  <Bot className="w-4.5 h-4.5 animate-spin" />
                </div>
                <div className="p-4 rounded-2xl rounded-tl-none text-xs bg-slate-950/40 border border-glass/40 text-slate-400 flex items-center gap-2 shadow-sm">
                  <div className="flex gap-1.5 items-center">
                    <span className="w-2 h-2 rounded-full bg-slate-600 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 rounded-full bg-slate-600 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 rounded-full bg-slate-600 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                  Synthesizing action blueprints...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick-Advice Suggestions */}
          <div className="mb-4 shrink-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 pl-1">
              Diagnostic Shortcuts
            </span>
            <div className="flex flex-wrap gap-2">
              {suggestionPills.map((pill, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(pill.text)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-900/40 hover:bg-blue-600/10 text-slate-400 hover:text-blue-400 rounded-xl border border-glass hover:border-blue-500/30 text-xs transition-all duration-300 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="flex gap-3 bg-slate-950/50 p-2 rounded-2xl border border-glass focus-within:border-blue-500/50 transition-all duration-300 shrink-0">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1 p-3 bg-transparent outline-none text-sm placeholder-slate-600 text-slate-200"
              placeholder="Ask for concrete recommendations or steps..."
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white p-3 rounded-xl transition-all shadow-md disabled:opacity-50 flex items-center justify-center shrink-0 w-11 h-11"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </Layout>
  );
}

export default Chat;