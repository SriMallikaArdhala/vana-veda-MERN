import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Leaf, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, notifications, unreadCount, markAllRead } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'supplier'
      ? '/supplier'
      : '/buyer'
    : '/login';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    setNotifOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-100 text-emerald-900'
        : 'text-stone-600 hover:text-emerald-800 hover:bg-stone-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
            <Leaf className="w-5 h-5" />
          </span>
          <div>
            <span className="font-bold text-lg text-stone-900 tracking-tight">VanaVeda</span>
            <span className="hidden sm:block text-[11px] text-emerald-700 font-medium -mt-1">
              Medicinal Plant Marketplace
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/marketplace" className={linkClass}>
            Marketplace
          </NavLink>
          {user && (
            <NavLink to={dashboardPath} className={linkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative p-2 rounded-lg text-stone-600 hover:bg-stone-100 cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-lg border border-stone-200 overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-800 uppercase">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-stone-100">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-stone-500 text-center">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n, idx) => (
                          <div
                            key={n._id || idx}
                            className={`p-3 text-xs ${n.isRead ? 'bg-white' : 'bg-emerald-50/60'}`}
                          >
                            <p className="text-stone-800">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="text-right leading-tight">
                <p className="text-sm font-semibold text-stone-800">{user.name}</p>
                <p className="text-[11px] uppercase tracking-wide text-emerald-700 font-semibold">
                  {user.role}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 border border-stone-200 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
          <NavLink to="/" end className={linkClass} onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink
            to="/marketplace"
            className={linkClass}
            onClick={() => setMobileOpen(false)}
          >
            Marketplace
          </NavLink>
          {user ? (
            <>
              <NavLink
                to={dashboardPath}
                className={linkClass}
                onClick={() => setMobileOpen(false)}
              >
                Dashboard ({user.role}) {unreadCount > 0 ? `• ${unreadCount} new` : ''}
              </NavLink>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-700 hover:bg-rose-50"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded-lg text-sm font-medium border border-stone-300"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-700 text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
