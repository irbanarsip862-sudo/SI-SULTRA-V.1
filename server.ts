import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Report, DashboardStats, User } from "./src/types.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Data
  let reports: Report[] = [
    { id: "1", title: "Laporan Kinerja OPD A", opd: "Dinas Kesehatan", category: "Kinerja", lhpNumber: "700/01/LHP/2023", date: "2023-12-01", fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "laporan_kinerja_opd_a.pdf" },
    { id: "2", title: "Audit Ketaatan OPD B", opd: "Dinas Pendidikan", category: "Ketaatan", lhpNumber: "700/02/LHP/2024", date: "2024-01-15", fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "audit_ketaatan_opd_b.pdf" },
    { id: "3", title: "Reviu Laporan Keuangan", opd: "BPKAD", category: "Reviu", lhpNumber: "700/03/LHP/2023", date: "2023-11-20", fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "reviu_laporan_keuangan.pdf" },
    { id: "4", title: "Monitoring Proyek Strategis", opd: "PUPR", category: "Monitoring", lhpNumber: "700/04/LHP/2024", date: "2024-02-10", fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "monitoring_proyek_strategis.pdf" },
  ];

  let logs = [
    { id: "1", action: "Login Berhasil", user: "irban1", time: new Date().toISOString() },
    { id: "2", action: "Unggah Laporan Baru", user: "irban1", time: new Date().toISOString() },
  ];

  // API Routes
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "irban1" && password === "sultra2026") {
      res.json({ user: { id: "1", username: "irban1", role: "admin" }, token: "mock-token" });
    } else {
      res.status(401).json({ message: "Username atau password salah" });
    }
  });

  app.get("/api/dashboard", (req, res) => {
    const stats: DashboardStats = {
      totalReports: reports.length,
      kinerja: reports.filter(r => r.category === "Kinerja").length,
      ketaatan: reports.filter(r => r.category === "Ketaatan").length,
      reviu: reports.filter(r => r.category === "Reviu").length,
      monitoring: reports.filter(r => r.category === "Monitoring").length,
      lainnya: reports.filter(r => r.category === "Lainnya").length,
      monthlyTrend: [
        { month: "Jan", count: 10 },
        { month: "Feb", count: 15 },
        { month: "Mar", count: 8 },
        { month: "Apr", count: 12 },
        { month: "May", count: 20 },
        { month: "Jun", count: 18 },
      ],
      recentLogs: logs.slice(-5).reverse(),
    };
    res.json(stats);
  });

  app.get("/api/reports", (req, res) => {
    const { opd, category, year } = req.query;
    let filtered = [...reports];
    if (opd) filtered = filtered.filter(r => r.opd.toLowerCase().includes((opd as string).toLowerCase()));
    if (category) filtered = filtered.filter(r => r.category === category);
    if (year) filtered = filtered.filter(r => r.date.startsWith(year as string));
    res.json(filtered);
  });

  app.post("/api/reports", (req, res) => {
    const newReport: Report = {
      ...req.body,
      id: Math.random().toString(36).substr(2, 9),
    };
    reports.push(newReport);
    logs.push({ id: Math.random().toString(36).substr(2, 9), action: `Unggah Laporan: ${newReport.title}`, user: "irban1", time: new Date().toISOString() });
    res.status(201).json(newReport);
  });

  app.put("/api/reports/:id", (req, res) => {
    const { id } = req.params;
    const index = reports.findIndex(r => r.id === id);
    if (index !== -1) {
      reports[index] = { ...reports[index], ...req.body };
      logs.push({ id: Math.random().toString(36).substr(2, 9), action: `Edit Laporan: ${reports[index].title}`, user: "irban1", time: new Date().toISOString() });
      res.json(reports[index]);
    } else {
      res.status(404).json({ message: "Laporan tidak ditemukan" });
    }
  });

  app.delete("/api/reports/:id", (req, res) => {
    const { id } = req.params;
    const reportToDelete = reports.find(r => r.id === id);
    if (reportToDelete) {
      reports = reports.filter(r => r.id !== id);
      logs.push({ id: Math.random().toString(36).substr(2, 9), action: `Hapus Laporan: ${reportToDelete.title}`, user: "irban1", time: new Date().toISOString() });
      res.json({ message: "Laporan berhasil dihapus" });
    } else {
      res.status(404).json({ message: "Laporan tidak ditemukan" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
