import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FilePlus, Database, LogOut, Menu, X, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import InputReport from './components/InputReport';
import DatabaseReport from './components/DatabaseReport';
import { User } from './types';

const Sidebar = ({ user, onLogout }: { user: User; onLogout: () => void }) => {
  const location = useLocation();
  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/input', icon: FilePlus, label: 'Input Laporan' },
    { path: '/database', icon: Database, label: 'Database Laporan' },
  ];

  return (
    <div className="w-64 bg-white text-slate-900 h-screen fixed left-0 top-0 flex flex-col shadow-xl z-50 border-r border-blue-100">
      <div className="p-6 border-b border-blue-50 bg-blue-600 text-white">
        <h1 className="text-2xl font-bold">SI SULTRA</h1>
        <p className="text-xs text-blue-100 mt-1">Sistem Unggah Laporan Terintegrasi Rapi Akuntabel</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 ${
              location.pathname === item.path 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-slate-500 hover:bg-blue-50 hover:text-blue-600'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-blue-50 bg-slate-50/50">
        <div className="flex items-center space-x-3 p-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
            <UserIcon size={20} />
          </div>
          <div>
            <p className="text-sm font-bold truncate text-slate-900">{user.username}</p>
            <p className="text-xs text-slate-500 capitalize">{user.role}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-white border border-red-100 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-200 shadow-sm"
        >
          <LogOut size={18} />
          <span className="font-medium">Keluar</span>
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('sultra_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('sultra_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sultra_user');
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50">Memuat...</div>;

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        {!user ? (
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <div className="flex">
            <Sidebar user={user} onLogout={handleLogout} />
            <main className="flex-1 ml-64 p-8 min-h-screen">
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/input" element={<InputReport />} />
                  <Route path="/database" element={<DatabaseReport />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AnimatePresence>
            </main>
          </div>
        )}
      </div>
    </Router>
  );
}
