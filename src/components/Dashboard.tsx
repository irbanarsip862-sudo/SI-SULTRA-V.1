import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie 
} from 'recharts';
import { 
  TrendingUp, FileText, CheckCircle, Search, Activity, 
  MoreHorizontal, Clock, ArrowUpRight, ArrowDownRight 
} from 'lucide-react';
import axios from 'axios';
import { DashboardStats } from '../types';

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between"
  >
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
      {trend && (
        <div className={`flex items-center mt-2 text-xs font-medium ${trend > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
          {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span className="ml-1">{Math.abs(trend)}% dari bulan lalu</span>
        </div>
      )}
    </div>
    <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-opacity-100`}>
      <Icon size={24} className={color.replace('bg-', 'text-')} />
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/dashboard');
        setStats(response.data);
      } catch (err) {
        console.error('Failed to fetch stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) return <div className="p-8">Memuat data dashboard...</div>;

  const pieData = [
    { name: 'Kinerja', value: stats.kinerja, color: '#3b82f6' },
    { name: 'Ketaatan', value: stats.ketaatan, color: '#10b981' },
    { name: 'Reviu', value: stats.reviu, color: '#f59e0b' },
    { name: 'Monitoring', value: stats.monitoring, color: '#8b5cf6' },
    { name: 'Lainnya', value: stats.lainnya, color: '#64748b' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Dashboard Utama</h2>
          <p className="text-slate-500 mt-1">Ringkasan pengawasan SI SULTRA hari ini</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all">
            Refresh Data
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Arsip" value={stats.totalReports} icon={FileText} color="bg-blue-500" trend={12} />
        <StatCard title="Kinerja" value={stats.kinerja} icon={TrendingUp} color="bg-blue-600" trend={8} />
        <StatCard title="Ketaatan" value={stats.ketaatan} icon={CheckCircle} color="bg-emerald-500" trend={-2} />
        <StatCard title="Reviu" value={stats.reviu} icon={Search} color="bg-amber-500" trend={5} />
        <StatCard title="Monitoring" value={stats.monitoring} icon={Activity} color="bg-violet-500" trend={15} />
        <StatCard title="Lainnya" value={stats.lainnya} icon={MoreHorizontal} color="bg-slate-500" trend={0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-8">Distribusi Kategori</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-2 bg-slate-50 rounded-xl">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-slate-600 font-medium">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Log Aktivitas */}
        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Log Aktivitas Terbaru</h3>
            <button className="text-sm font-medium text-blue-600 hover:text-blue-500">Lihat Semua</button>
          </div>
          <div className="space-y-6">
            {stats.recentLogs.map((log) => (
              <div key={log.id} className="flex items-start space-x-4">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <Clock size={16} className="text-slate-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="font-bold text-blue-600">{log.user}</span> {log.action}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(log.time).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
