export interface Report {
  id: string;
  title: string;
  opd: string;
  category: 'Kinerja' | 'Ketaatan' | 'Reviu' | 'Monitoring' | 'Lainnya';
  lhpNumber: string;
  date: string;
  fileUrl?: string;
  fileName?: string;
}

export interface DashboardStats {
  totalReports: number;
  kinerja: number;
  ketaatan: number;
  reviu: number;
  monitoring: number;
  lainnya: number;
  monthlyTrend: { month: string; count: number }[];
  recentLogs: { id: string; action: string; user: string; time: string }[];
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
}
