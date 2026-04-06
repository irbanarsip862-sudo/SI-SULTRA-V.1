import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Download, FileText, ChevronRight, MoreVertical, Trash2, Edit2, ExternalLink, X, AlertTriangle, Loader2 } from 'lucide-react';
import axios from 'axios';
import { Report } from '../types';

export default function DatabaseReport() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    opd: '',
    category: '',
    year: '',
  });

  // Modal states
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const categories = ['Kinerja', 'Ketaatan', 'Reviu', 'Monitoring', 'Lainnya'];
  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.opd) params.append('opd', filters.opd);
      if (filters.category) params.append('category', filters.category);
      if (filters.year) params.append('year', filters.year);
      
      const response = await axios.get(`/api/reports?${params.toString()}`);
      setReports(response.data);
    } catch (err) {
      console.error('Failed to fetch reports', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [filters]);

  const handleDelete = async () => {
    if (!deletingReport) return;
    setActionLoading(true);
    try {
      await axios.delete(`/api/reports/${deletingReport.id}`);
      setReports(reports.filter(r => r.id !== deletingReport.id));
      setDeletingReport(null);
    } catch (err) {
      console.error('Failed to delete report', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReport) return;
    setActionLoading(true);
    try {
      const response = await axios.put(`/api/reports/${editingReport.id}`, editingReport);
      setReports(reports.map(r => r.id === editingReport.id ? response.data : r));
      setEditingReport(null);
    } catch (err) {
      console.error('Failed to update report', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (reports.length === 0) return;

    // Create CSV content
    const headers = ['ID', 'Judul Laporan', 'OPD / Instansi', 'Kategori', 'Nomor LHP', 'Tanggal'];
    const csvRows = [
      headers.join(','),
      ...reports.map(r => [
        r.id,
        `"${r.title.replace(/"/g, '""')}"`,
        `"${r.opd.replace(/"/g, '""')}"`,
        r.category,
        `"${r.lhpNumber.replace(/"/g, '""')}"`,
        r.date
      ].join(','))
    ];
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `database_laporan_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Database Laporan</h2>
          <p className="text-slate-500 mt-1">Kelola dan cari arsip laporan pengawasan</p>
        </div>
        <button 
          onClick={handleExportExcel}
          className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 transition-all"
        >
          <Download size={18} />
          <span>Export Excel</span>
        </button>
      </div>

      {/* Filters */}
      <div className="p-6 bg-white rounded-3xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Cari OPD</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={filters.opd}
              onChange={(e) => setFilters({ ...filters, opd: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              placeholder="Ketik nama OPD..."
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Kategori</label>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Tahun</label>
          <select
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          >
            <option value="">Semua Tahun</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <button 
          onClick={() => setFilters({ opd: '', category: '', year: '' })}
          className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
        >
          Reset Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Judul Laporan</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">OPD / Instansi</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nomor LHP</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">Memuat data...</td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">Tidak ada laporan ditemukan</td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                          <FileText size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 line-clamp-1">{report.title}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-600">{report.opd}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                        report.category === 'Kinerja' ? 'bg-blue-100 text-blue-700' :
                        report.category === 'Ketaatan' ? 'bg-emerald-100 text-emerald-700' :
                        report.category === 'Reviu' ? 'bg-amber-100 text-amber-700' :
                        report.category === 'Monitoring' ? 'bg-violet-100 text-violet-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {report.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-900">{report.lhpNumber}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button 
                          onClick={() => setViewingReport(report)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                          title="Lihat Dokumen"
                        >
                          <ExternalLink size={18} />
                        </button>
                        <a 
                          href={report.fileUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"}
                          download={report.fileName || "laporan.pdf"}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                          title="Unduh Dokumen"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download size={18} />
                        </a>
                        <button 
                          onClick={() => setEditingReport(report)}
                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" 
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => setDeletingReport(report)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                          title="Hapus"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Placeholder */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">Menampilkan {reports.length} dari {reports.length} laporan</p>
          <div className="flex space-x-2">
            <button disabled className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-400 cursor-not-allowed">Sebelumnya</button>
            <button disabled className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-400 cursor-not-allowed">Selanjutnya</button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {/* View PDF Modal */}
        {viewingReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingReport(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl h-[85vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{viewingReport.title}</h3>
                    <p className="text-sm text-slate-500">{viewingReport.lhpNumber} • {viewingReport.opd}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewingReport(null)}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-600"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 bg-slate-100 p-4">
                <iframe 
                  src={viewingReport.fileUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"} 
                  className="w-full h-full rounded-xl border-none shadow-inner bg-white"
                  title="PDF Viewer"
                />
              </div>
              <div className="p-4 bg-white border-t border-slate-100 flex justify-end space-x-3">
                <a 
                  href={viewingReport.fileUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"}
                  download={viewingReport.fileName || "laporan.pdf"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-500 transition-all flex items-center space-x-2"
                >
                  <Download size={18} />
                  <span>Unduh PDF</span>
                </a>
                <button 
                  onClick={() => setViewingReport(null)}
                  className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Edit Modal */}
        {editingReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingReport(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Edit Laporan</h3>
                <button 
                  onClick={() => setEditingReport(null)}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleEdit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Judul Laporan</label>
                    <input 
                      type="text"
                      value={editingReport.title}
                      onChange={(e) => setEditingReport({...editingReport, title: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">OPD / Instansi</label>
                    <input 
                      type="text"
                      value={editingReport.opd}
                      onChange={(e) => setEditingReport({...editingReport, opd: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Kategori</label>
                    <select 
                      value={editingReport.category}
                      onChange={(e) => setEditingReport({...editingReport, category: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Tanggal Laporan</label>
                    <input 
                      type="date"
                      value={editingReport.date}
                      onChange={(e) => setEditingReport({...editingReport, date: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-sm font-bold text-slate-700">Nomor LHP</label>
                    <input 
                      type="text"
                      value={editingReport.lhpNumber}
                      onChange={(e) => setEditingReport({...editingReport, lhpNumber: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setEditingReport(null)}
                    className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    disabled={actionLoading}
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-500 transition-all flex items-center space-x-2"
                  >
                    {actionLoading && <Loader2 className="animate-spin" size={16} />}
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deletingReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletingReport(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Hapus Laporan?</h3>
              <p className="text-slate-500 mb-8">
                Apakah Anda yakin ingin menghapus laporan <span className="font-bold text-slate-700">"{deletingReport.title}"</span>? Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex flex-col space-y-3">
                <button 
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="w-full py-3 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-500 transition-all flex items-center justify-center space-x-2"
                >
                  {actionLoading && <Loader2 className="animate-spin" size={18} />}
                  <span>Ya, Hapus Laporan</span>
                </button>
                <button 
                  onClick={() => setDeletingReport(null)}
                  className="w-full py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

