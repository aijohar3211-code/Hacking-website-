import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  LogOut, 
  Loader2,
  ChevronRight,
  MoreVertical,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  deleteDoc, 
  doc, 
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface Application {
  id: string;
  fullName: string;
  fatherName: string;
  phone: string;
  schoolName: string;
  className: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

export default function AdminDashboard() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [fetching, setFetching] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate('/admin/login');
    }
  }, [user, loading, isAdmin, navigate]);

  useEffect(() => {
    if (!isAdmin) return;

    const q = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Application[];
      setApplications(docs);
      setFetching(false);
    });

    return unsubscribe;
  }, [isAdmin]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await deleteDoc(doc(db, 'applications', id));
      } catch (err) {
        console.error("Delete failed:", err);
      }
    }
  };

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'applications', id), {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      // Format data for export
      const exportData = applications.map(app => ({
        ID: app.id,
        FullName: app.fullName,
        FatherName: app.fatherName,
        Phone: app.phone,
        School: app.schoolName,
        Class: app.className,
        Status: app.status,
        Date: app.createdAt?.toDate ? format(app.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : 'N/A'
      }));

      const response = await fetch('/api/admin/export-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: exportData })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `applications_${format(new Date(), 'yyyy-MM-dd')}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const filteredApps = applications.filter(app => {
    const matchesSearch = 
      app.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.phone.includes(searchTerm) ||
      app.schoolName.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && app.status === filterStatus;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  if (loading || fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-[#003366]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900 font-sans">
      {/* Sidebar - Desktop */}
      <aside className="w-64 bg-[#003366] text-white hidden lg:flex flex-col">
        <div className="p-8 border-b border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <GraduationCap className="w-8 h-8 text-blue-300" />
            <h1 className="text-xl font-bold">Laptop CMS</h1>
          </div>
          <p className="text-blue-300 text-[10px] uppercase tracking-widest font-bold">Official Admin Panel</p>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          <div className="bg-white/10 p-3 rounded-lg flex items-center gap-3">
            <Users className="w-5 h-5" />
            <span className="font-medium">Applications</span>
          </div>
          {/* Other nav items could go here */}
        </nav>

        <div className="p-6 mt-auto">
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center justify-center gap-2 py-3 border border-white/20 rounded-xl hover:bg-white/5 transition-colors text-sm font-bold"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[#003366]">Application Dashboard</h2>
            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-slate-800">{user?.displayName}</p>
                <p className="text-[10px] uppercase text-slate-400 font-bold">Head Administrator</p>
              </div>
              <img 
                src={user?.photoURL || ''} 
                className="w-10 h-10 rounded-full border border-slate-200" 
                alt="Profile"
              />
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatCard label="Total Applicants" value={stats.total} icon={<Users />} color="blue" />
            <StatCard label="Pending" value={stats.pending} icon={<Clock />} color="amber" />
            <StatCard label="Approved" value={stats.approved} icon={<CheckCircle />} color="green" />
            <StatCard label="Rejected" value={stats.rejected} icon={<XCircle />} color="red" />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Table Controls */}
            <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search by name, phone or school..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#003366] focus:border-transparent outline-none text-sm transition-all bg-slate-50"
                />
              </div>
              
              <div className="flex items-center gap-3 w-full md:w-auto">
                <select 
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="pl-4 pr-10 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-[#003366]"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                
                <button 
                  onClick={handleExport}
                  disabled={exporting || applications.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-[#003366] text-white rounded-xl text-sm font-bold hover:bg-[#002244] disabled:opacity-50 transition-all shadow-lg shadow-blue-900/10"
                >
                  {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  Export CSV
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Student Name</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Institution & Class</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Contact</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Date Applied</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {filteredApps.map((app) => (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        key={app.id} 
                        className="hover:bg-slate-50 transition-colors group"
                      >
                        <td className="px-6 py-5">
                          <div className="font-bold text-slate-800">{app.fullName}</div>
                          <div className="text-xs text-slate-400 font-medium">S/O {app.fatherName}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-medium text-slate-600">{app.schoolName}</div>
                          <div className="text-xs text-blue-600 font-bold">{app.className}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-mono text-slate-600">{app.phone}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm text-slate-500">
                            {app.createdAt?.toDate ? format(app.createdAt.toDate(), 'MMM d, yyyy') : '...'}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => updateStatus(app.id, 'approved')}
                              title="Approve"
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => updateStatus(app.id, 'rejected')}
                              title="Reject"
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => handleDelete(app.id)}
                              title="Delete"
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>

              {filteredApps.length === 0 && (
                <div className="text-center py-20 px-6">
                  <div className="bg-slate-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Search className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">No applications found</h3>
                  <p className="text-slate-500 text-sm mt-1">Try adjusting your filters or search term</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string, value: number, icon: React.ReactNode, color: 'blue' | 'amber' | 'green' | 'red' }) {
  const colorMap = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    green: "bg-green-50 text-green-600 border-green-100",
    red: "bg-red-50 text-red-600 border-red-100"
  };

  return (
    <div className={cn("p-6 rounded-2xl border flex items-center justify-between bg-white shadow-sm transition-transform hover:scale-[1.02]")}>
      <div>
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-black text-slate-800">{value}</p>
      </div>
      <div className={cn("p-4 rounded-xl", colorMap[color])}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Application['status'] }) {
  const badges = {
    pending: "bg-amber-50 text-amber-700 border-amber-200 ring-amber-500",
    approved: "bg-green-50 text-green-700 border-green-200 ring-green-500",
    rejected: "bg-red-50 text-red-700 border-red-200 ring-red-500"
  };

  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1.5 w-fit",
      badges[status]
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full", {
        "bg-amber-400": status === 'pending',
        "bg-green-400": status === 'approved',
        "bg-red-400": status === 'rejected'
      })} />
      {status}
    </span>
  );
}
