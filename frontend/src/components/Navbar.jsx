import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const linkClass = (path) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? "bg-blue-50 text-blue-700"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to={user?.role === "ADMIN" ? "/admin" : "/"}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
              B
            </div>
            <div>
              <span className="font-semibold text-slate-900 text-sm sm:text-base block leading-tight">
                BNCC Feedback
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:block leading-tight">
                Internal Event System
              </span>
            </div>
          </Link>

          {user && (
            <nav className="flex items-center gap-1">
              <Link to="/" className={linkClass("/")}>
                Feedback Saya
              </Link>
              {user.role === "ADMIN" && (
                <Link to="/admin" className={linkClass("/admin")}>
                  Admin Panel
                </Link>
              )}
            </nav>
          )}
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-right">
              <div>
                <div className="text-sm font-medium text-slate-800 leading-tight">
                  {user.name}
                </div>
                <div className="text-xs text-slate-500 leading-tight">
                  {user.email}
                </div>
              </div>
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                  user.role === "ADMIN"
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {user.role}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              Keluar
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
