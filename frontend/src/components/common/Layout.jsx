import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = {
  patient: [
    { label: 'Dashboard', path: '/patient/dashboard', icon: '🏠' },
    { label: 'Find Doctors', path: '/patient/find-doctors', icon: '🔍' },
    { label: 'Appointments', path: '/patient/appointments', icon: '📅' },
    { label: 'Prescriptions', path: '/patient/prescriptions', icon: '💊' },
    { label: 'My Bills', path: '/patient/bills', icon: '💳' },
    { label: 'Medical Reports', path: '/patient/reports', icon: '📁' },
    { label: 'Profile', path: '/patient/profile', icon: '👤' },
  ],
  doctor: [
    { label: 'Dashboard', path: '/doctor/dashboard', icon: '🏠' },
    { label: 'Appointments', path: '/doctor/appointments', icon: '📅' },
    { label: 'Prescriptions', path: '/doctor/prescriptions', icon: '💊' },
    { label: 'Profile', path: '/doctor/profile', icon: '👤' },
  ],
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
    { label: 'Users', path: '/admin/users', icon: '👥' },
    { label: 'Appointments', path: '/admin/appointments', icon: '📅' },
    { label: 'Billing', path: '/admin/billing', icon: '💳' },
  ],
};

const roleColors = {
  patient: 'from-sky-600 to-cyan-500',
  doctor: 'from-emerald-600 to-teal-500',
  admin: 'from-violet-600 to-purple-500',
};

const roleLabels = {
  patient: 'Patient Portal',
  doctor: 'Doctor Hub',
  admin: 'Admin Panel',
};

export default function Layout({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-white shadow-xl transform transition-transform duration-300 flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        {/* Logo */}
        <div className={`bg-gradient-to-r ${roleColors[role]} p-5`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-lg">🏥</div>
            <div>
              <div className="text-white font-bold text-sm font-display tracking-wide">MediCare HMS</div>
              <div className="text-white/70 text-xs">{roleLabels[role]}</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div className="px-4 py-3 border-b bg-gray-50">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Logged in as</div>
          <div className="font-semibold text-gray-800 truncate">{user?.username}</div>
          <div className="text-xs text-gray-500 truncate">{user?.email}</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-3">
          {navItems[role].map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm font-medium transition-all duration-150
                ${isActive
                  ? `bg-gradient-to-r ${roleColors[role]} text-white shadow-sm`
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
          >
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <div className="text-sm text-gray-500">
            Welcome back, <span className="font-semibold text-gray-800">{user?.username}</span> 👋
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${roleColors[role]}`}>
            {role.toUpperCase()}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
