import Layout from "../components/Layout";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  ShieldAlert, 
  Sparkles, 
  ArrowUpRight, 
  Percent, 
  Activity, 
  BarChart3, 
  Coins 
} from "lucide-react";

function Dashboard() {
  const [prediction, setPrediction] = useState(null);
  const [startup, setStartup] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      const predData = localStorage.getItem(`prediction_${user.id}`);
      if (predData) {
        setPrediction(JSON.parse(predData));
      }
      const startupData = localStorage.getItem(`startupData_${user.id}`);
      if (startupData) {
        setStartup(JSON.parse(startupData));
      }
    }
  }, []);

  // --- SVG Chart Calculations ---
  
  // 1. Success Score Gauge Details
  const successScore = prediction ? parseInt(prediction.success_score) || 0 : 0;
  const radius = 45;
  const circumference = 2 * Math.PI * radius; // ~282.7
  const strokeDashoffset = circumference - (circumference * successScore) / 100;

  // 2. Line Chart: 6-Month Cumulative Revenue Projections
  const generateLineChart = () => {
    if (!startup) return null;
    const revenue = parseFloat(startup.revenue) || 0;
    const months = ["Month 1", "Month 2", "Month 3", "Month 4", "Month 5", "Month 6"];
    const values = months.map((_, i) => revenue * (i + 1));
    const maxValue = values[5] || 1;
    
    // SVG Dimensions
    const width = 500;
    const height = 180;
    const padding = 35;
    
    const points = values.map((val, idx) => {
      const x = padding + (idx * (width - padding * 2)) / 5;
      const y = height - padding - (val * (height - padding * 2)) / maxValue;
      return { x, y, val };
    });

    const pathData = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
    const areaData = `${pathData} L ${points[5].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return { points, pathData, areaData, width, height, padding, months };
  };

  // 3. Bar Chart: RPU vs CAC
  const generateBarChart = () => {
    if (!startup) return null;
    const rpu = (parseFloat(startup.revenue) / (parseFloat(startup.mau) || 1)) || 0;
    const cac = parseFloat(startup.cac) || 0;
    const maxVal = Math.max(rpu, cac, 1);
    
    const height = 140;
    const rpuHeight = (rpu / maxVal) * height;
    const cacHeight = (cac / maxVal) * height;

    return { rpu, cac, rpuHeight, cacHeight };
  };

  // 4. Donut Chart: Burn vs Profit Split
  const generateDonutChart = () => {
    if (!startup) return null;
    const revenue = parseFloat(startup.revenue) || 1;
    const burn = parseFloat(startup.burnRate) || 0;
    const profit = Math.max(0, revenue - burn);
    
    const total = burn + profit || 1;
    const burnPct = (burn / total) * 100;
    const profitPct = (profit / total) * 100;

    // Radius of donut
    const r = 35;
    const c = 2 * Math.PI * r; // ~219.9
    const burnOffset = 0;
    const profitOffset = c - (c * burnPct) / 100;

    return { burnPct, profitPct, r, c, profitOffset, profit, burn };
  };

  const lineChartData = generateLineChart();
  const barChartData = generateBarChart();
  const donutChartData = generateDonutChart();

  return (
    <Layout>
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Executive Summary
          </h1>
          <p className="text-slate-400 mt-1.5 text-sm">
            AI-driven growth forecasts & multi-agent intelligence assessments
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/add"
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm transition-all duration-300 shadow-lg shadow-blue-500/20 hover:scale-[1.02]"
          >
            Update Metrics
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {!prediction ? (
        /* Empty State */
        <div className="bg-glass-card border border-glass rounded-3xl p-12 text-center max-w-xl mx-auto my-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
          <div className="inline-flex p-4 bg-blue-500/10 rounded-2xl text-blue-400 mb-6 border border-blue-500/20 animate-bounce">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold text-slate-100 mb-3">No Analysis Data Available</h3>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">
            Before we can compile strategic metrics, success indicators, and run the agent diagnostic forecast, please submit your startup details.
          </p>
          <Link
            to="/add"
            className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold hover:opacity-95 shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02]"
          >
            Enter Startup Details
          </Link>
        </div>
      ) : (
        /* Dashboard Content */
        <div className="space-y-8">
          
          {/* Top Row: Success Score and Key Numbers */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Success Score Gauge Card */}
            <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5" />
                  Success Probability
                </span>
                <p className="text-xs text-slate-500 mt-1">Weighted assessment across core sectors</p>
              </div>

              <div className="flex items-center justify-center py-6">
                <div className="relative flex items-center justify-center">
                  {/* Circle SVG */}
                  <svg className="w-36 h-36 transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r={radius}
                      stroke="rgba(148, 163, 184, 0.08)"
                      strokeWidth="12"
                      fill="transparent"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r={radius}
                      stroke="url(#successGrad)"
                      strokeWidth="12"
                      fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      className="animate-progress-ring"
                      style={{ '--dashoffset': strokeDashoffset }}
                    />
                    <defs>
                      <linearGradient id="successGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-4xl font-extrabold text-white tracking-tight">
                      {successScore}%
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                      Rating
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center text-xs text-slate-400 px-4">
                Unit economics and retention metrics indicate a {successScore >= 70 ? "strong" : "moderate"} path forward.
              </div>
            </div>

            {/* Risk Level Card */}
            <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
              <div>
                <span className="text-xs font-bold text-orange-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Risk Level
                </span>
                <p className="text-xs text-slate-500 mt-1">Based on monthly burn rate & runway</p>
              </div>

              <div className="flex flex-col items-center justify-center py-6">
                <span className={`text-5xl font-black tracking-tight ${
                  prediction.risk_level === "High" ? "text-rose-500" :
                  prediction.risk_level === "Medium" ? "text-amber-500" : "text-emerald-500"
                }`}>
                  {prediction.risk_level}
                </span>
                <div className="mt-4 px-3 py-1 bg-slate-900/60 rounded-full border border-glass text-[11px] text-slate-400 font-medium">
                  {startup ? `${(parseFloat(startup.funding) / (parseFloat(startup.burnRate) || 1)).toFixed(1)} Months Runway` : "--"}
                </div>
              </div>

              <div className="text-center text-xs text-slate-400 px-4">
                Operational risks are controlled under active market growth conditions.
              </div>
            </div>

            {/* Forecast Card */}
            <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500"></div>
              <div>
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5" />
                  6M Forecast
                </span>
                <p className="text-xs text-slate-500 mt-1">Extrapolated revenue projection</p>
              </div>

              <div className="flex flex-col items-center justify-center py-6">
                <span className="text-4xl font-extrabold text-white tracking-tight">
                  ₹{prediction.revenue?.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1.5">
                  Cumulative Revenue
                </span>
              </div>

              <div className="text-center text-xs text-slate-400 px-4">
                Calculated dynamically based on stable growth coefficients.
              </div>
            </div>

          </div>

          {/* Charts Row: Linear Forecast Path, Unit Economics & Cost Shares */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* 6-Month Projections Line Chart */}
            <div className="xl:col-span-2 bg-glass-card border border-glass rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-200">Revenue Growth Runway</h3>
                  <p className="text-xs text-slate-500">Cumulative monthly projections</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 font-medium">
                  <Activity className="w-3.5 h-3.5" />
                  Linear Model
                </div>
              </div>

              <div className="flex items-center justify-center w-full">
                {lineChartData && (
                  <svg viewBox={`0 0 ${lineChartData.width} ${lineChartData.height}`} className="w-full h-auto">
                    {/* Gradients */}
                    <defs>
                      <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Gridlines */}
                    {[0, 1, 2, 3, 4].map(idx => {
                      const y = lineChartData.padding + (idx * (lineChartData.height - lineChartData.padding * 2)) / 4;
                      return (
                        <line
                          key={idx}
                          x1={lineChartData.padding}
                          y1={y}
                          x2={lineChartData.width - lineChartData.padding}
                          y2={y}
                          stroke="rgba(255,255,255,0.04)"
                          strokeWidth="1"
                        />
                      );
                    })}

                    {/* Area under line */}
                    <path d={lineChartData.areaData} fill="url(#lineGrad)" />

                    {/* Path line */}
                    <path
                      d={lineChartData.pathData}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    {/* Circles for points & labels */}
                    {lineChartData.points.map((p, idx) => (
                      <g key={idx}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="5"
                          fill="#1e1b4b"
                          stroke="#60a5fa"
                          strokeWidth="2.5"
                        />
                        <text
                          x={p.x}
                          y={p.y - 12}
                          textAnchor="middle"
                          fill="#94a3b8"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          ₹{(p.val / 1000).toFixed(0)}k
                        </text>
                      </g>
                    ))}

                    {/* X-axis labels */}
                    {lineChartData.points.map((p, idx) => (
                      <text
                        key={idx}
                        x={p.x}
                        y={lineChartData.height - 10}
                        textAnchor="middle"
                        fill="#475569"
                        fontSize="9"
                        fontWeight="semibold"
                      >
                        M{idx + 1}
                      </text>
                    ))}
                  </svg>
                )}
              </div>
            </div>

            {/* Small Charts Panel: Unit Economics & Share Donut */}
            <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-xl flex flex-col justify-between gap-6">
              
              {/* Unit Economics Bar Chart */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-slate-200">Unit Economics</h3>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">RPU vs CAC</span>
                </div>
                
                {barChartData && (
                  <div className="flex items-end justify-around h-24 pt-4 border-b border-glass pb-1">
                    {/* RPU Bar */}
                    <div className="flex flex-col items-center w-1/3">
                      <span className="text-[10px] font-bold text-emerald-400 mb-1">
                        ₹{barChartData.rpu.toFixed(1)}
                      </span>
                      <div
                        className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all duration-500"
                        style={{ height: `${Math.max(12, barChartData.rpuHeight)}px` }}
                      ></div>
                      <span className="text-[9px] text-slate-500 font-semibold mt-1">RPU</span>
                    </div>

                    {/* CAC Bar */}
                    <div className="flex flex-col items-center w-1/3">
                      <span className="text-[10px] font-bold text-rose-400 mb-1">
                        ₹{barChartData.cac.toFixed(1)}
                      </span>
                      <div
                        className="w-full bg-gradient-to-t from-rose-600 to-orange-400 rounded-t-lg transition-all duration-500"
                        style={{ height: `${Math.max(12, barChartData.cacHeight)}px` }}
                      ></div>
                      <span className="text-[9px] text-slate-500 font-semibold mt-1">CAC</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Share Donut Chart */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-bold text-slate-200">Burn vs. Net Profit</h3>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Breakdown</span>
                </div>

                {donutChartData && (
                  <div className="flex items-center gap-6 py-2">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-20 h-20 transform -rotate-90">
                        {/* Profit Circle */}
                        <circle
                          cx="40"
                          cy="40"
                          r={donutChartData.r}
                          stroke="#10b981"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        {/* Burn Circle Segment */}
                        <circle
                          cx="40"
                          cy="40"
                          r={donutChartData.r}
                          stroke="#ef4444"
                          strokeWidth="8.5"
                          fill="transparent"
                          strokeDasharray={donutChartData.c}
                          strokeDashoffset={donutChartData.profitOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-[10px] font-bold text-slate-400">
                        Share
                      </div>
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          Profit
                        </span>
                        <span className="font-bold text-emerald-400">
                          {donutChartData.profitPct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          Burn
                        </span>
                        <span className="font-bold text-rose-400">
                          {donutChartData.burnPct.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>

          {/* AI Strategic Recommendations Section */}
          <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="text-xl font-bold text-slate-100">AI Strategic Blueprint</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line bg-slate-950/40 p-5 rounded-2xl border border-glass/50">
              {prediction.recommendation}
            </p>
          </div>

          {/* Detailed Agent Insights */}
          <div>
            <h3 className="text-xl font-bold text-slate-200 mb-6 pl-1 flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              Agent Diagnostic Summaries
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Market Insight */}
              <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-lg hover:border-slate-800 transition-all duration-300 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200">Market Dynamics</h4>
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Market Agent</span>
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed bg-slate-950/20 p-4 rounded-xl border border-glass/30">
                  {prediction.agents?.market || "Insight processing..."}
                </p>
              </div>

              {/* Pricing Insight */}
              <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-lg hover:border-slate-800 transition-all duration-300 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200">Financial Engineering</h4>
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Pricing Agent</span>
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed bg-slate-950/20 p-4 rounded-xl border border-glass/30">
                  {prediction.agents?.pricing || "Insight processing..."}
                </p>
              </div>

              {/* Customer Insight */}
              <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-lg hover:border-slate-800 transition-all duration-300 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200">Customer Health</h4>
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Customer Agent</span>
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed bg-slate-950/20 p-4 rounded-xl border border-glass/30">
                  {prediction.agents?.customer || "Insight processing..."}
                </p>
              </div>

              {/* Risk Insight */}
              <div className="bg-glass-card border border-glass rounded-3xl p-6 shadow-lg hover:border-slate-800 transition-all duration-300 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-400 border border-rose-500/20">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200">Risk Assessment</h4>
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Risk Agent</span>
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed bg-slate-950/20 p-4 rounded-xl border border-glass/30">
                  {prediction.agents?.risk || "Insight processing..."}
                </p>
              </div>

            </div>
          </div>

        </div>
      )}
    </Layout>
  );
}

export default Dashboard;