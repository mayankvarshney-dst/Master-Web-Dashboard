
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

export default function Dashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    authService.getMe()
      .then((data) => setAdmin(data.admin))
      .catch(() => navigate("/login", { replace: true }));
  }, [navigate]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authService.logout();
      navigate("/login", { replace: true });
    } catch (error) {
      alert(error.message || "Unable to logout");
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6FC]">

      <header className="bg-[#101B36] text-white px-6 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">
            MASTER ADMIN
          </h1>
          <p className="text-xs text-blue-200">
            CENTRALIZED MANAGEMENT SYSTEM
          </p>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Welcome to Master Dashboard
          </h2>

          <p className="text-gray-500 mt-2">
            Manage all your web applications from one place.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <p className="text-gray-500 text-sm">
            Logged in as Super Admin
          </p>

          <h3 className="text-xl font-bold mt-2">
            {admin?.mobile || "Loading..."}
          </h3>

          <span className="inline-block mt-3 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
            Authenticated
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">

          {[
            {
              title: "Total Applications",
              value: "0",
              icon: "🌐",
            },
            {
              title: "Active Applications",
              value: "0",
              icon: "🟢",
            },
            {
              title: "Inactive Applications",
              value: "0",
              icon: "⚪",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="text-2xl">{item.icon}</div>

              <p className="text-gray-500 text-sm mt-4">
                {item.title}
              </p>

              <h3 className="text-3xl font-bold mt-2 text-gray-900">
                {item.value}
              </h3>
            </div>
          ))}

        </div>

      </main>
    </div>
  );
}
