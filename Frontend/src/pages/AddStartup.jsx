import { useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { 
  Building2, 
  Coins, 
  Users, 
  Activity, 
  HelpCircle, 
  Calendar,
  Briefcase,
  Flame,
  Sparkles,
  ArrowRight
} from "lucide-react";

function AddStartup() {
  const [form, setForm] = useState({
    name: "",
    sector: "",
    year: "",
    teamSize: "",
    funding: "",
    revenue: "",
    burnRate: "",
    growthRate: "",
    mau: "",
    cac: "",
    retention: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user"));

      // Save to local storage for quick access
      localStorage.setItem(
        `startupData_${user.id}`,
        JSON.stringify(form)
      );

      // Persist startup to SQLite database
      await axios.post(
        "http://localhost:5000/add_startup",
        {
          ...form,
          user_id: user.id
        }
      );

      // Call predict API to get AI insights
      const res = await axios.post(
        "http://localhost:5000/predict",
        form
      );

      // Save prediction details
      localStorage.setItem(
        `prediction_${user.id}`,
        JSON.stringify(res.data)
      );

      navigate("/dashboard");

    } catch (err) {
      console.error(err);
      alert("Error analyzing startup. Please check your network connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    {
      title: "Startup Profile",
      description: "General details & registry info",
      icon: Building2,
      color: "from-blue-500 to-indigo-500",
      fields: [
        { name: "name", label: "Company Name", type: "text", placeholder: "e.g. Acme Foodtech", icon: Building2 },
        { name: "sector", label: "Industry Sector", type: "text", placeholder: "e.g. Food Delivery", icon: Briefcase },
        { name: "year", label: "Year Founded", type: "number", placeholder: "e.g. 2024", icon: Calendar },
        { name: "teamSize", label: "Team Size", type: "number", placeholder: "e.g. 10", icon: Users },
      ]
    },
    {
      title: "Financial Core",
      description: "Cash flows & investment runway",
      icon: Coins,
      color: "from-emerald-500 to-teal-500",
      fields: [
        { name: "funding", label: "Funding Amount (₹)", type: "number", placeholder: "e.g. 1500000", icon: Coins },
        { name: "revenue", label: "Monthly Revenue (₹)", type: "number", placeholder: "e.g. 250000", icon: Activity },
        { name: "burnRate", label: "Monthly Burn Rate (₹)", type: "number", placeholder: "e.g. 180000", icon: Flame },
        { name: "growthRate", label: "Monthly Growth Rate (%)", type: "number", step: "0.1", placeholder: "e.g. 12.5", icon: Sparkles },
      ]
    },
    {
      title: "Unit Economics",
      description: "Retention, CAC and MAU health",
      icon: Users,
      color: "from-purple-500 to-pink-500",
      fields: [
        { name: "mau", label: "Monthly Active Users (MAU)", type: "number", placeholder: "e.g. 8500", icon: Users },
        { name: "cac", label: "Customer Acquisition Cost (₹/user)", type: "number", placeholder: "e.g. 15", icon: Coins },
        { name: "retention", label: "Customer Retention Rate (0.00 - 1.00)", type: "number", step: "0.01", placeholder: "e.g. 0.85", icon: Activity, tooltip: "1.0 is 100% retention. E.g. 0.85 is 85%" },
      ]
    }
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Title */}
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Integrate Metrics
          </h1>
          <p className="text-slate-400 mt-1.5 text-sm">
            Provide the latest operational parameters to run the diagnostic forecasting agents
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {sections.map((section, sIdx) => {
            const Icon = section.icon;
            return (
              <div 
                key={sIdx}
                className="bg-glass-card border border-glass rounded-3xl p-6 shadow-xl relative overflow-hidden"
              >
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${section.color}`}></div>
                
                {/* Section Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-2.5 bg-gradient-to-tr ${section.color} rounded-xl text-white shadow-lg`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-100">{section.title}</h3>
                    <p className="text-xs text-slate-500">{section.description}</p>
                  </div>
                </div>

                {/* Section Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {section.fields.map((field) => {
                    const FieldIcon = field.icon;
                    return (
                      <div key={field.name} className={field.name === "retention" ? "md:col-span-2" : ""}>
                        <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-1.5">
                          {field.label}
                          {field.tooltip && (
                            <div className="group relative">
                              <HelpCircle className="w-3.5 h-3.5 text-slate-500 cursor-pointer hover:text-slate-400" />
                              <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 p-2 rounded-lg w-48 shadow-xl hidden group-hover:block z-30 font-normal leading-normal">
                                {field.tooltip}
                              </span>
                            </div>
                          )}
                        </label>
                        <div className="relative">
                          <input
                            type={field.type}
                            name={field.name}
                            step={field.step}
                            value={form[field.name]}
                            placeholder={field.placeholder}
                            onChange={handleChange}
                            required
                            className="w-full pl-11 pr-4 py-3 bg-slate-900/40 hover:bg-slate-900/60 focus:bg-slate-950 border border-glass focus:border-blue-500/50 rounded-xl outline-none transition-all duration-300 focus:ring-4 focus:ring-blue-500/10 placeholder-slate-600 text-sm"
                          />
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                            <FieldIcon className="w-4.5 h-4.5" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl font-bold text-base transition-all duration-300 shadow-xl shadow-blue-500/15 hover:shadow-blue-500/25 flex items-center justify-center gap-2.5 disabled:opacity-50 hover:scale-[1.01]"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Analyzing Startup Performance...
              </>
            ) : (
              <>
                Run Agent Diagnostic & Forecast
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </Layout>
  );
}

export default AddStartup;
