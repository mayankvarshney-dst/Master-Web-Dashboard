import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

const departments = [
  // { name: "Overview", icon: "⌂" },
  { name: "HR", icon: "♙" },
  { name: "Sales", icon: "↗" },
  { name: "Operations", icon: "⚙" },
  { name: "Finance", icon: "₹" },
  { name: "Marketing", icon: "◈" },
  { name: "Support", icon: "☏" },
  { name: "Other", icon: "⋯" },
];

const applications = [
  {
    id: "crypto",
    name: "Crypto",
    description: "Cryptocurrency trading and management platform.",
    category: "Trading Application",
    url: "https://crypto.dilsetrader.in/",
    icon: "₿",
    color: "blue",
    status: "Live",
  },
  
  {
    id: "market-mover",
    name: "Market Mover",
    description: "Market movement and analysis application.",
    category: "Market Application",
    url: "https://marketmovers-kappa.vercel.app/",
    icon: "↗",
    color: "blue",
    status: "Live",
  },
  {
    id: "trade-poster",
    name: "Trade Poster",
    description: "Trade posting and management application.",
    category: "Trading Application",
    url: "https://trade.dilsetrader.in/",
    icon: "▤",
    color: "blue",
    status: "Live",
  },
];

const colorStyles = {
  blue: {
    icon: "bg-blue-500/15 text-blue-400",
    glow: "group-hover:border-blue-500/50",
    button: "bg-blue-600 hover:bg-blue-500",
  },
  purple: {
    icon: "bg-purple-500/15 text-purple-400",
    glow: "group-hover:border-purple-500/50",
    button: "bg-purple-600 hover:bg-purple-500",
  },
  green: {
    icon: "bg-emerald-500/15 text-emerald-400",
    glow: "group-hover:border-emerald-500/50",
    button: "bg-emerald-600 hover:bg-emerald-500",
  },
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [activeDepartment, setActiveDepartment] = useState("Sales");
  const [activeApp, setActiveApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Get authenticated admin
  useEffect(() => {
    let mounted = true;

    const loadAdmin = async () => {
      try {
        const data = await authService.getMe();

        if (mounted) {
          setAdmin(data.admin || data.user || null);
        }
      } catch (error) {
        if (mounted) {
          navigate("/login", { replace: true });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAdmin();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // Logout
  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await authService.logout();
      navigate("/login", { replace: true });
    } catch (error) {
      alert(error.message || "Unable to logout.");
    } finally {
      setLogoutLoading(false);
    }
  };

  // Open application inside dashboard
  const openApplication = (app) => {
    if (!app.url) {
      alert(`${app.name} URL has not been configured yet.`);
      return;
    }

    setActiveApp(app);
  };

  // Return to application cards
  const closeApplication = () => {
    setActiveApp(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1020] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-400 mt-4 text-sm">
            Loading Master Admin...
          </p>
        </div>
      </div>
    );
  }

  const displayName =
    admin?.name ||
    admin?.fullName ||
    "Super Admin";

  return (
    <div className="min-h-screen bg-[#0b1020] text-white flex">

      {/* SIDEBAR */}
      <aside className="w-[250px] min-h-screen bg-[#101629] border-r border-white/10 flex flex-col shrink-0">

        {/* BRAND */}
        <div className="h-[82px] px-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-xl font-bold">
            M
          </div>

          <div>
            <h2 className="font-bold tracking-wide">
              MASTER ADMIN
            </h2>
            <p className="text-[10px] text-gray-500 tracking-[2px]">
              MANAGEMENT SYSTEM
            </p>
          </div>
        </div>

        {/* ADMIN INFO */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div>
              <p className="text-sm font-semibold">
                {displayName}
              </p>
              <p className="text-xs text-gray-500">
                Super Administrator
              </p>
            </div>
          </div>
        </div>

        {/* DEPARTMENTS */}
        <div className="px-4 pt-6 pb-2">
          <p className="text-[10px] font-bold text-gray-500 tracking-[2px] uppercase px-3">
            Departments
          </p>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {departments.map((department) => (
            <button
              key={department.name}
              onClick={() => {
                setActiveDepartment(department.name);
                setActiveApp(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                activeDepartment === department.name && !activeApp
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="text-lg w-5 text-center">
                {department.icon}
              </span>

              {department.name}
            </button>
          ))}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            disabled={logoutLoading}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
          >
            <span className="text-lg">↪</span>
            {logoutLoading ? "Logging out..." : "Logout"}
          </button>

          <p className="text-[10px] text-gray-600 text-center mt-4">
            Master Admin Dashboard © 2026
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">

        {/* TOP HEADER */}
        <header className="h-[82px] bg-[#101629] border-b border-white/10 px-6 md:px-9 flex items-center justify-between">

          <div>
            {activeApp ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={closeApplication}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  ← Back
                </button>

                <span className="text-gray-600">/</span>

                <h2 className="font-semibold">
                  {activeApp.name}
                </h2>
              </div>
            ) : (
              <>
                <h1 className="text-xl font-bold">
                  Hey, {displayName}.
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  Welcome to your Master Admin workspace.
                </p>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-400">
              LIVE
            </span>
          </div>
        </header>

        {/* APPLICATION VIEW */}
        {activeApp ? (
          <div className="h-[calc(100vh-82px)] flex flex-col">

            <div className="px-5 py-3 bg-[#151c30] border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">
                  {activeApp.name}
                </p>
                <p className="text-xs text-gray-500">
                  Running inside Master Admin
                </p>
              </div>

              <button
                onClick={closeApplication}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm"
              >
                Close Application
              </button>
            </div>

            <div className="flex-1 bg-white relative">
              <iframe
                key={activeApp.id}
                src={activeApp.url}
                title={activeApp.name}
                className="w-full h-full border-0"
                allow="clipboard-read; clipboard-write; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        ) : (

          /* APPLICATION DASHBOARD */
          <div className="p-6 md:p-10">

            {/* PAGE HEADING */}
            <div className="mb-9">
              <p className="text-blue-400 text-xs font-semibold tracking-[2px] uppercase">
                {activeDepartment} Department
              </p>

              <h2 className="text-3xl font-bold mt-2">
                Applications
              </h2>

              <p className="text-gray-400 text-sm mt-2">
                Access and manage your connected business applications.
              </p>
            </div>

            {/* APPLICATION CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

              {applications.map((app) => {
                const styles = colorStyles[app.color];

                return (
                  <div
                    key={app.id}
                    className={`group bg-[#1c2337] border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${styles.glow}`}
                  >

                    <div className="flex items-start justify-between">

                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-bold ${styles.icon}`}>
                        {app.icon}
                      </div>

                      <span className={`text-[10px] font-semibold px-3 py-1.5 rounded-full ${
                        app.url
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}>
                        {app.status}
                      </span>
                    </div>

                    <div className="mt-7">
                      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                        {app.category}
                      </p>

                      <h3 className="text-xl font-bold mt-2">
                        {app.name}
                      </h3>

                      <p className="text-sm text-gray-400 leading-6 mt-3 min-h-[48px]">
                        {app.description}
                      </p>
                    </div>

                    <div className="border-t border-white/10 mt-6 pt-5">
                      <button
                        onClick={() => openApplication(app)}
                        disabled={!app.url}
                        className={`w-full py-3 rounded-xl text-sm font-semibold transition ${
                          app.url
                            ? `${styles.button} text-white`
                            : "bg-white/5 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        {app.url
                          ? "Open Application →"
                          : "URL Not Configured"}
                      </button>
                    </div>

                  </div>
                );
              })}

            </div>

            {/* BOTTOM INFORMATION */}
            <div className="mt-10 bg-[#151c30] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-xl">
                  ⓘ
                </div>

                <div>
                  <h3 className="font-semibold text-sm">
                    Centralized Application Access
                  </h3>

                  <p className="text-gray-500 text-xs mt-1">
                    All your business applications will be accessible from one secure workspace.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}