import { Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, PlusCircle, MessageSquareCode, LogOut, BrainCircuit } from "lucide-react";

function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("prediction");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/add", label: "Add Startup", icon: PlusCircle },
    { path: "/chat", label: "AI Chat Advisor", icon: MessageSquareCode },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 antialiased font-sans">
      
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '0s' }}></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="fixed top-0 left-0 h-screen w-64 bg-glass border-r border-glass z-20 p-6 flex flex-col justify-between">
        <div>
          {/* Logo Section */}
          <div className="flex items-center gap-3 mb-8 pl-2">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent leading-none">
                Forecaster AI
              </h2>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                Startup Copilot
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border-l-[3px] border-blue-500 text-blue-400 font-medium bg-slate-900/50"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/30"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-blue-400" : "text-slate-400"}`} />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Section */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-3 w-full bg-slate-900/40 hover:bg-red-500/10 text-slate-400 hover:text-red-400 py-3 rounded-xl border border-glass transition-all duration-300 group"
        >
          <LogOut className="w-5 h-5 text-slate-500 group-hover:text-red-400 transition-colors" />
          <span className="text-sm font-medium">Log out</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen pl-64 relative z-10">
        <div className="max-w-7xl mx-auto p-8 animate-fade-in-up">
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;