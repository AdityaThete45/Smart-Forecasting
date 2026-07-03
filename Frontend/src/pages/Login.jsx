import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, BrainCircuit, ArrowRight } from "lucide-react";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(false);
    try {
      const res = await axios.post(
        "http://localhost:5000/login",
        form
      );
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 antialiased font-sans relative overflow-hidden">
      
      {/* Background Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[25%] w-[45%] h-[45%] bg-blue-500/10 rounded-full blur-[140px] animate-pulse-glow" style={{ animationDelay: '0s' }}></div>
        <div className="absolute bottom-[20%] right-[25%] w-[45%] h-[45%] bg-indigo-500/10 rounded-full blur-[140px] animate-pulse-glow" style={{ animationDelay: '2.5s' }}></div>
      </div>

      {/* Auth Card */}
      <div className="relative z-10 w-full max-w-md p-8 bg-glass-card border border-glass rounded-3xl shadow-2xl relative overflow-hidden animate-fade-in-up">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600"></div>

        {/* Branding */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/15 mb-4">
            <BrainCircuit className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Forecaster AI
          </h1>
          <p className="text-slate-500 text-xs mt-1.5 font-medium tracking-wide uppercase">
            Startup copilot login
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5 pl-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-slate-900/40 hover:bg-slate-900/60 focus:bg-slate-950 border border-glass focus:border-blue-500/50 rounded-xl outline-none transition-all duration-300 focus:ring-4 focus:ring-blue-500/10 placeholder-slate-600 text-sm text-slate-200"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <Mail className="w-4.5 h-4.5" />
              </div>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5 pl-1">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-slate-900/40 hover:bg-slate-900/60 focus:bg-slate-950 border border-glass focus:border-blue-500/50 rounded-xl outline-none transition-all duration-300 focus:ring-4 focus:ring-blue-500/10 placeholder-slate-600 text-sm text-slate-200"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <Lock className="w-4.5 h-4.5" />
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-sm transition-all duration-300 shadow-xl shadow-blue-500/15 hover:shadow-blue-500/25 flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            {loading ? "Authenticating..." : "Sign in to Dashboard"}
            {!loading && <ArrowRight className="w-4.5 h-4.5" />}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-xs mt-6 text-center text-slate-500">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
