"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, GraduationCap, CreditCard, ShieldCheck, 
  Settings, LogOut, Bell, Menu, Activity, Video, MessageSquare, 
  BarChart3, BookMarked, Globe, Link as LinkIcon, CheckCircle, 
  Mail, Loader2, UserPlus, FileText, Upload, PlusCircle, 
  Trash2, X, Calendar, Building2, Edit, Newspaper, ChevronDown, TrendingUp, Database
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeModule, setActiveModule] = useState("overview");
  
  const [data, setData] = useState<any>({
    kpis: {}, users: { parents: [], learners: [], tutors: [] },
    sessions: [], courses: [], assessments: [], enquiries: [], invoices: [], settings: {}
  });
  const [isLoading, setIsLoading] = useState(true);

  // Forms
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ email: "", first_name: "", last_name: "", role: "learner", password: "" });
  
  const [newCourse, setNewCourse] = useState({ title: "", board: "CAPS", level: "Secondary", grade: "Grade 10" });
  const [newInvoice, setNewInvoice] = useState({ family: "", amount: "", desc: "" });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      if (!token) { router.replace('/login/admin'); return; }
      setUser(JSON.parse(localStorage.getItem('edunova_user')!));
      fetchData(token);
    }
  }, [router]);

  const fetchData = async (token: string) => {
    setIsLoading(true);
    const headers = { 'Authorization': `Bearer ${token}` };
    try {
      const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/dashboard-data', { headers });
      if (res.ok) setData(await res.json());
    } catch (e) { console.error(e); } 
    finally { setTimeout(() => setIsLoading(false), 500); }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('edunova_token');
    await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/courses', {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newCourse)
    });
    setNewCourse({ title: "", board: "CAPS", level: "Secondary", grade: "Grade 10" });
    fetchData(token!);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('edunova_token');
    await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/invoices', {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newInvoice)
    });
    setNewInvoice({ family: "", amount: "", desc: "" });
    fetchData(token!);
  };

  const handleLogout = () => { localStorage.clear(); router.push('/login/admin'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-[#0B132B]" size={40}/></div>;

  const modules = [
    { id: "overview", label: "Overview KPIs", icon: LayoutDashboard },
    { id: "users", label: "Users & Parent-Child", icon: Users },
    { id: "tutors", label: "Tutor Vetting", icon: ShieldCheck },
    { id: "courses", label: "Courses & Curriculum", icon: GraduationCap },
    { id: "assessments", label: "Assessments & Grades", icon: BarChart3 },
    { id: "sessions", label: "Live Sessions", icon: Video },
    { id: "resources", label: "Resource Uploader", icon: BookMarked },
    { id: "enquiries", label: "Enquiries", icon: Mail },
    { id: "finance", label: "ZAR Finance & Billing", icon: CreditCard },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20 shadow-2xl`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>

        <nav className="flex-grow py-6 space-y-1 px-3 overflow-y-auto">
          {modules.map((m) => (
            <button 
              key={m.id} 
              onClick={() => setActiveModule(m.id)} 
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeModule === m.id ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}
            >
              <m.icon size={20} />
              {sidebarOpen && <span>{m.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg"><LogOut size={20} />{sidebarOpen && <span>Logout</span>}</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10 relative">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]"><Menu size={24} /></button>
            <h2 className="text-xl font-bold text-[#0B132B] hidden md:block">Super Administrator</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full"><Activity size={16} /> System Live</div>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name.charAt(0)}</div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-[#0B132B] leading-tight">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-8 relative">
          
          {/* 1. OVERVIEW */}
          {activeModule === 'overview' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-[#0B132B]">
                  <p className="text-sm text-gray-500 font-bold mb-1">Collected Revenue</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {data.kpis?.collected_revenue?.toLocaleString() || 0}</p>
                  <p className="text-xs text-orange-500 mt-1 font-bold">R {data.kpis?.outstanding_revenue?.toLocaleString() || 0} due</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-blue-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Enrolled Learners</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{data.kpis?.total_learners || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-purple-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Active Tutors</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{data.kpis?.active_tutors || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-orange-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Pending Enquiries</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{data.kpis?.pending_enquiries || 0}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-[#0B132B] mb-4">Curriculum completion progress</h3>
                <div className="space-y-4">
                  {data.courses?.length === 0 ? <p className="text-sm text-gray-500">No courses created yet.</p> : 
                    data.courses?.map((c: any) => (
                    <div key={c.id}>
                      <div className="flex justify-between text-xs font-bold text-gray-700 mb-1"><span>{c.title} ({c.board}) - {c.level}</span><span>{c.syllabus}%</span></div>
                      <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${c.syllabus}%` }}></div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. USERS */}
          {activeModule === 'users' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">User Directory</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                {data.users?.learners?.map((l: any) => (
                  <div key={l.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm border border-gray-100 mb-2">
                    <div><p className="font-bold text-[#0B132B]">{l.name}</p><p className="text-xs text-gray-500">{l.email} • {l.level} ({l.grade})</p></div>
                    <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">Learner</span>
                  </div>
                ))}
                {data.users?.parents?.map((p: any) => (
                  <div key={p.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm border border-gray-100 mb-2">
                    <div><p className="font-bold text-[#0B132B]">{p.name}</p><p className="text-xs text-gray-500">{p.email}</p></div>
                    <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded uppercase">Parent</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. COURSES */}
          {activeModule === 'courses' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">Courses & Curriculum</h2>
              <form onSubmit={handleCreateCourse} className="bg-white p-4 rounded-xl border border-gray-200 flex gap-4 items-center mb-6">
                <input required type="text" placeholder="Course Title" value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="flex-1 p-2 border border-gray-300 rounded-lg text-sm" />
                <select value={newCourse.level} onChange={e => setNewCourse({...newCourse, level: e.target.value})} className="p-2 border border-gray-300 rounded-lg text-sm bg-white">
                  <option>Primary</option><option>Secondary</option><option>TVET</option><option>University</option>
                </select>
                <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Add Module</button>
              </form>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {data.courses?.map((c: any) => (
                  <div key={c.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-gray-900 font-bold text-sm">{c.title} <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-2">{c.board}</span></p>
                      <p className="text-xs text-gray-500 mt-1">{c.level} • {c.grade} • {c.syllabus}% covered</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. FINANCE */}
          {activeModule === 'finance' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">ZAR Finance & Billing</h2>
              <form onSubmit={handleCreateInvoice} className="bg-white p-4 rounded-xl border border-gray-200 flex gap-4 items-center mb-6">
                <input required type="text" placeholder="Family Name" value={newInvoice.family} onChange={e => setNewInvoice({...newInvoice, family: e.target.value})} className="flex-1 p-2 border border-gray-300 rounded-lg text-sm" />
                <input required type="number" placeholder="Amount (R)" value={newInvoice.amount} onChange={e => setNewInvoice({...newInvoice, amount: e.target.value})} className="w-32 p-2 border border-gray-300 rounded-lg text-sm" />
                <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Create Invoice</button>
              </form>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {data.invoices?.map((inv: any) => (
                  <div key={inv.id} className="p-4 flex justify-between items-center">
                    <div><p className="text-[#0B132B] font-bold text-sm">{inv.family} • R {inv.amount}</p></div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${inv.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{inv.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. SYSTEM SETTINGS */}
          {activeModule === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">System Settings</h2>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="text-sm font-bold text-[#0B132B]">Active Term</span>
                    <span className="text-sm text-gray-600">Term 4 • 2026</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="text-sm font-bold text-[#0B132B]">Currency</span>
                    <span className="text-sm text-gray-600">ZAR (South African Rand) • 15% VAT</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}