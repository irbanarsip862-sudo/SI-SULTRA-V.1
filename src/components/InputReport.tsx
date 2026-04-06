import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import axios from 'axios';
import { Report } from '../types';

export default function InputReport() {
  const [formData, setFormData] = useState({
    title: '',
    opd: '',
    category: 'Kinerja',
    date: new Date().toISOString().split('T')[0],
    lhpNumber: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const categories = ['Kinerja', 'Ketaatan', 'Reviu', 'Monitoring', 'Lainnya'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Hanya file PDF yang diperbolehkan.');
        setFile(null);
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('Ukuran file maksimal adalah 10MB.');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Silakan pilih file PDF laporan.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // In a real app, we would use FormData to upload the file
      // For this demo, we'll just send the metadata and mock the fileUrl
      await axios.post('/api/reports', {
        ...formData,
        fileName: file.name,
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      });
      setSuccess(true);
      setFormData({
        title: '',
        opd: '',
        category: 'Kinerja',
        date: new Date().toISOString().split('T')[0],
        lhpNumber: '',
      });
      setFile(null);
    } catch (err) {
      setError('Gagal mengunggah laporan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-600/20">
          <Upload size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Unggah Laporan Baru</h2>
          <p className="text-slate-500 mt-1">Lengkapi formulir di bawah untuk mengarsipkan dokumen pengawasan</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {success && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center space-x-3 text-emerald-700 font-medium"
            >
              <CheckCircle size={20} />
              <span>Laporan berhasil diunggah dan diarsipkan!</span>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 text-red-700 font-medium"
            >
              <AlertCircle size={20} />
              <span>{error}</span>
            </motion.div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Judul Laporan</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="Contoh: Laporan Kinerja OPD A"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Nama OPD / Instansi</label>
              <input
                type="text"
                value={formData.opd}
                onChange={(e) => setFormData({ ...formData, opd: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                placeholder="Contoh: Dinas Kesehatan"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Kategori Laporan</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Tanggal Laporan</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Nomor LHP</label>
            <input
              type="text"
              value={formData.lhpNumber}
              onChange={(e) => setFormData({ ...formData, lhpNumber: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
              placeholder="Contoh: 700/01/LHP/2024"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Unggah Dokumen (PDF Maks 10MB)</label>
            <label className="border-2 border-dashed border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 hover:border-blue-300 transition-all cursor-pointer group relative">
              <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileChange} 
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="p-4 bg-white rounded-full shadow-sm text-slate-400 group-hover:text-blue-500 transition-all mb-4">
                {file ? <CheckCircle size={32} className="text-emerald-500" /> : <FileText size={32} />}
              </div>
              <p className="text-sm font-medium text-slate-600">
                {file ? `File terpilih: ${file.name}` : 'Klik untuk memilih file PDF atau seret ke sini'}
              </p>
              <p className="text-xs text-slate-400 mt-2">Format: PDF | Maksimal: 10MB</p>
            </label>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Sedang Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload size={20} />
                  <span>Simpan Laporan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
