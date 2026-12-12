"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, GraduationCap, CreditCard, ShieldCheck, Settings,
  LogOut, Menu, Activity, Video, BarChart3, BookMarked, Link as LinkIcon,
  CheckCircle, Mail, Loader2, UserPlus, Upload, Trash2, X, Search,
  AlertCircle, ExternalLink, Lock, Unlock, Calendar, PlusCircle, FileText
} from 'lucide-react';

const API_BASE = 'https://edunova-academy-qkk5.onrender.com/api/admin';

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeModule, setActiveModule] = useState("overview");
  const [data, setData] = useState<any>({
    kpis: {},
    users: { parents: [], learners: [], tutors: [] },
    sessions: [],
    courses: [],
    assessments: [],
    resources: [],
    enquiries: [],
    invoices: [],
    settings: {}
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Filters & Modals
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAddUser, setShowAddUser] = useState(false);
  const [linkModal, setLinkModal] = useState<{ open: boolean; parentId: string; learnerId: string }>({
    open: false,
    parentId: "",
    learnerId: ""
  });

  // Forms
  const [newUser, setNewUser] = useState({
    email: "",
    first_name: "",
    last_name: "",
    role: "learner",
    grade: "Grade 10",
    password: ""
  });
  const [newCourse, setNewCourse] = useState({
    title: "",
    board: "CAPS",
    level: "Secondary",
    grade: "Grade 10"
  });
  const [newSession, setNewSession] = useState({
    tutor_email: "",
    student_email: "",
    subject: "",
    date_time: "",
    academic_level: "Secondary"
  });
  const [newResource, setNewResource] = useState({
    title: "",
    subject: "Mathematics",
    grade: "Grade 12",
    category: "Past Papers",
    file_url: ""
  });
  const [newInvoice, setNewInvoice] = useState({
    family: "",
    amount: "",
    desc: "Monthly Tuition"
  });
  const [settingsForm, setSettingsForm] = useState({
    active_term: "Term 4 • 2026",
    currency: "ZAR (South African Rand) • 15% VAT",
    maintenance_mode: false,
    allow_registrations: true
  });

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const storedUser = localStorage.getItem('edunova_user');
      if (!token || !storedUser) {
        router.replace('/login/admin');
        return;
      }
      setUser(JSON.parse(storedUser));
      fetchData(token);
    }
  }, [router]);

  const fetchData = async (token: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/dashboard-data`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.settings && Object.keys(json.settings).length > 0) {
          setSettingsForm(prev => ({ ...prev, ...json.settings }));
        }
      }
    } catch (e) {
      console.error(e);
      notify("Failed to sync dashboard data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Generic API Helper
  const apiAction = async (endpoint: string, method: string, body?: any, successMsg?: string) => {
    const token = localStorage.getItem('edunova_token');
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: body ? JSON.stringify(body) : undefined
      });
      if (!res.ok) throw new Error("Request failed");
      if (successMsg) notify(successMsg);
      await fetchData(token!);
      return true;
    } catch (err) {
      notify("Action failed. Check backend route or connection.", "error");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handlers
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/users', 'POST', newUser, "User account created");
    if (ok) {
      setNewUser({ email: "", first_name: "", last_name: "", role: "learner", grade: "Grade 10", password: "" });
      setShowAddUser(false);
    }
  };

  const handleLinkFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/link-family', 'POST', { parent_email: linkModal.parentId, learner_email: linkModal.learnerId }, "Parent and learner linked");
    if (ok) setLinkModal({ open: false, parentId: "", learnerId: "" });
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/courses', 'POST', newCourse, "Course module added");
    if (ok) setNewCourse({ title: "", board: "CAPS", level: "Secondary", grade: "Grade 10" });
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/sessions', 'POST', newSession, "Live session scheduled");
    if (ok) setNewSession({ tutor_email: "", student_email: "", subject: "", date_time: "", academic_level: "Secondary" });
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/resources', 'POST', newResource, "Resource published to library");
    if (ok) setNewResource({ title: "", subject: "Mathematics", grade: "Grade 12", category: "Past Papers", file_url: "" });
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/invoices', 'POST', newInvoice, "ZAR Invoice generated");
    if (ok) setNewInvoice({ family: "", amount: "", desc: "Monthly Tuition" });
  };

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Are you sure you want to delete ${email}?`)) return;
    await apiAction(`/users/${email}`, 'DELETE', undefined, "User deleted");
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login/admin');
  };

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-[#0B132B]" size={40} />
      </div>
    );
  }

  const pendingTutorsCount = data.users?.tutors?.filter((t: any) => !t.sace || !t.saps).length || 0;
  const openEnquiriesCount = data.enquiries?.filter((e: any) => e.status !== 'Resolved').length || data.kpis?.pending_enquiries || 0;

  const modules = [
    { id: "overview", label: "Overview KPIs", icon: LayoutDashboard },
    { id: "users", label: "Users & Parent-Child", icon: Users },
    { id: "tutors", label: "Tutor Vetting", icon: ShieldCheck, badge: pendingTutorsCount },
    { id: "courses", label: "Courses & Curriculum", icon: GraduationCap },
    { id: "assessments", label: "Assessments & Grades", icon: BarChart3 },
    { id: "sessions", label: "Live Sessions", icon: Video },
    { id: "resources", label: "Resource Uploader", icon: BookMarked },
    { id: "enquiries", label: "Enquiries", icon: Mail, badge: openEnquiriesCount },
    { id: "finance", label: "ZAR Finance & Billing", icon: CreditCard },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  // Combine users for directory filtering
  const allUsers = [
    ...(data.users?.learners || []).map((u: any) => ({ ...u, role: 'learner' })),
    ...(data.users?.parents || []).map((u: any) => ({ ...u, role: 'parent' })),
    ...(data.users?.tutors || []).map((u: any) => ({ ...u, role: 'tutor' })),
  ].filter(u => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesSearch =
      (u.name || `${u.first_name} ${u.last_name}`).toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-white font-semibold text-sm transition-all animate-in slide-in-from-bottom-5 ${toast.type === 'success' ? 'bg-[#0B132B] border-l-4 border-[#D4AF37]' : 'bg-red-600'}`}>
          {toast.type === 'success' ? <CheckCircle size={18} className="text-[#D4AF37]" /> : <AlertCircle size={18} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20 shadow-2xl`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/">
            <img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} />
          </Link>
        </div>

        <nav className="flex-grow py-6 space-y-1 px-3 overflow-y-auto">
          {modules.map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveModule(m.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg font-medium transition-colors ${
                activeModule === m.id ? 'bg-[#D4AF37] text-[#0B132B] font-bold' : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-4">
                <m.icon size={20} />
                {sidebarOpen && <span className="text-sm">{m.label}</span>}
              </div>
              {sidebarOpen && m.badge ? (
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeModule === m.id ? 'bg-[#0B132B] text-white' : 'bg-red-500 text-white'}`}>
                  {m.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors">
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]">
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-bold text-[#0B132B] hidden md:block">Super Administrator</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
              <Activity size={16} /> System Live
            </div>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">
                {user.first_name.charAt(0)}
              </div>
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
                <h3 className="text-lg font-bold text-[#0B132B] mb-6">Curriculum completion progress</h3>
                <div className="space-y-5">
                  {data.courses?.length === 0 ? <p className="text-sm text-gray-500">No courses created yet.</p> : 
                    data.courses?.map((c: any) => (
                    <div key={c.id}>
                      <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                        <span>{c.title} <span className="text-[10px] text-gray-400 font-normal ml-1">({c.board} • {c.level})</span></span>
                        <span>{c.syllabus}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className={`h-2 rounded-full ${c.level === 'Primary' ? 'bg-green-500' : c.level === 'Secondary' ? 'bg-blue-500' : c.level === 'TVET' ? 'bg-orange-500' : 'bg-purple-500'}`} style={{ width: `${c.syllabus}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. USERS & PARENT-CHILD */}
          {activeModule === 'users' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-2xl font-bold text-[#0B132B]">User Directory</h2>
                <div className="flex flex-wrap gap-3 w-full md:w-auto">
                  <div className="relative flex-grow md:flex-grow-0">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder="Search users..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B] w-full md:w-64" />
                  </div>
                  <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="bg-white border border-gray-200 text-sm rounded-lg px-3 py-2 outline-none">
                    <option value="all">All Roles</option>
                    <option value="learner">Learners</option>
                    <option value="parent">Parents</option>
                    <option value="tutor">Tutors</option>
                  </select>
                  <button onClick={() => setShowAddUser(true)} className="bg-[#0B132B] text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-blue-900 transition-colors shadow-sm">
                    <UserPlus size={16} /> Add User
                  </button>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4">Link Parent to Learner</h3>
                  <form onSubmit={handleLinkFamily} className="space-y-3">
                    <select required value={linkModal.parentId} onChange={e => setLinkModal({...linkModal, parentId: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white">
                      <option value="">Select Parent...</option>
                      {data.users?.parents?.map((p: any) => <option key={p.email} value={p.email}>{p.name} ({p.email})</option>)}
                    </select>
                    <select required value={linkModal.learnerId} onChange={e => setLinkModal({...linkModal, learnerId: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white">
                      <option value="">Select Learner...</option>
                      {data.users?.learners?.map((l: any) => <option key={l.email} value={l.email}>{l.name} — {l.grade}</option>)}
                    </select>
                    <button type="submit" disabled={isSubmitting} className="w-full bg-gray-100 text-[#0B132B] border border-gray-200 py-2 rounded-lg font-bold text-sm hover:bg-gray-200">Link Accounts</button>
                  </form>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4 flex items-center justify-between">
                    <span>Directory</span>
                    <span className="text-xs text-gray-400 font-normal">{allUsers.length} users</span>
                  </h3>
                  <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2">
                    {allUsers.map((u: any) => (
                      <div key={u.email} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm border border-gray-100">
                        <div>
                          <p className="font-bold text-[#0B132B]">{u.name || `${u.first_name} ${u.last_name}`}</p>
                          <p className="text-xs text-gray-500">{u.email} {u.grade ? `• ${u.grade}` : ''}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${u.role === 'parent' ? 'bg-green-100 text-green-700' : u.role === 'tutor' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                            {u.role}
                          </span>
                          <button onClick={() => handleDeleteUser(u.email)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={16}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. TUTOR VETTING */}
          {activeModule === 'tutors' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">Tutor Vetting Queue</h2>
              {data.users?.tutors?.length === 0 ? <p className="text-gray-500 text-center py-10">No tutors found.</p> : 
                data.users?.tutors?.map((t: any) => (
                <div key={t.email} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B132B] flex items-center gap-2">
                      {t.name}
                      {t.sace && t.saps && <CheckCircle size={16} className="text-green-500" />}
                    </h3>
                    <p className="text-sm font-medium text-gray-500 mt-1">{t.subjects || 'No subjects assigned'} • R {t.rate || 150}/hr</p>
                    <div className="flex gap-2 mt-3">
                      <span className={`text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1 ${t.sace ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        <ShieldCheck size={12}/> SACE {t.sace ? 'Verified' : 'Pending'}
                      </span>
                      <span className={`text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1 ${t.saps ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        <Lock size={12}/> SAPS {t.saps ? 'Cleared' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <button className="flex-1 md:flex-none bg-green-500 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-green-600 transition-colors">Approve</button>
                    <button className="flex-1 md:flex-none bg-gray-100 text-gray-600 px-6 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-200 transition-colors">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. COURSES */}
          {activeModule === 'courses' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Courses & Curriculum</h2>
              <form onSubmit={handleCreateCourse} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center mb-6">
                <input required type="text" placeholder="Course Title" value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="flex-1 w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none" />
                <select value={newCourse.board} onChange={e => setNewCourse({...newCourse, board: e.target.value})} className="w-full md:w-auto p-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none">
                  <option>CAPS</option><option>IEB</option><option>NATED</option><option>University</option>
                </select>
                <select value={newCourse.level} onChange={e => setNewCourse({...newCourse, level: e.target.value})} className="w-full md:w-auto p-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none">
                  <option>Primary</option><option>Secondary</option><option>TVET</option><option>University</option>
                </select>
                <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-[#0B132B] text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-blue-900 shadow-sm whitespace-nowrap">Add Module</button>
              </form>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {data.courses?.map((c: any) => (
                  <div key={c.id} className="p-5 flex justify-between items-center hover:bg-gray-50 transition-colors">
                    <div>
                      <p className="text-[#0B132B] font-bold text-sm">{c.title} 
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-2 uppercase">{c.board}</span>
                        <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded ml-1 uppercase">{c.level}</span>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{c.grade} • {c.enrolled} students • {c.syllabus}% complete</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-gray-700">{c.published ? 'Published' : 'Draft'}</span>
                      <div className={`w-10 h-5 rounded-full relative cursor-pointer ${c.published ? 'bg-blue-500' : 'bg-gray-300'}`}><div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 ${c.published ? 'right-1' : 'left-1'}`}></div></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. ASSESSMENTS */}
          {activeModule === 'assessments' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Assessments & Grades</h2>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-end mb-6">
                <div className="flex-1 w-full">
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Select Learner</label>
                  <select className="w-full bg-white border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5 outline-none">
                    {data.users?.learners?.map((l: any) => <option key={l.id}>{l.name} — {l.grade}</option>)}
                  </select>
                </div>
                <div className="w-full md:w-48">
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Record Mark (%)</label>
                  <div className="flex bg-white border border-gray-300 rounded-lg overflow-hidden">
                    <input type="number" placeholder="85" className="w-full px-3 py-2 text-gray-900 text-sm font-bold outline-none" />
                    <button className="bg-[#0B132B] text-white px-4 font-bold text-sm">Save</button>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {data.assessments?.length === 0 ? <p className="p-6 text-sm text-gray-500 text-center">No grades recorded yet.</p> :
                  data.assessments?.map((a: any) => (
                  <div key={a.id} className="p-5 flex justify-between items-center hover:bg-gray-50">
                    <div>
                      <p className="text-[#0B132B] font-bold text-sm">{a.learner} <span className="text-gray-400 font-normal ml-1">({a.term})</span></p>
                      <p className="text-xs text-gray-500 mt-1">{a.subject}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#0B132B] font-bold text-lg">{a.mark}%</p>
                      <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded uppercase tracking-wider">{a.level}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. LIVE SESSIONS */}
          {activeModule === 'sessions' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Live Sessions</h2>
              <form onSubmit={handleCreateSession} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center mb-6">
                <input required type="text" placeholder="Subject" value={newSession.subject} onChange={e => setNewSession({...newSession, subject: e.target.value})} className="flex-1 w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none" />
                <select value={newSession.academic_level} onChange={e => setNewSession({...newSession, academic_level: e.target.value})} className="w-full md:w-auto p-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none">
                  <option>Primary</option><option>Secondary</option><option>TVET</option><option>University</option>
                </select>
                <input required type="datetime-local" value={newSession.date_time} onChange={e => setNewSession({...newSession, date_time: e.target.value})} className="w-full md:w-auto p-2.5 border border-gray-300 rounded-lg text-sm outline-none" />
                <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-[#0B132B] text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow-sm hover:bg-blue-900 whitespace-nowrap">Schedule Session</button>
              </form>
              <div className="space-y-4">
                {data.sessions?.length === 0 ? <p className="text-gray-500 text-center py-10">No live sessions scheduled.</p> :
                  data.sessions?.map((s: any) => (
                  <div key={s.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <p className="text-lg font-bold text-[#0B132B] flex items-center gap-2">
                        {s.subject} 
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${s.status === 'Live' ? 'bg-red-100 text-red-700' : s.status === 'Upcoming' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{s.status}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-orange-100 text-orange-700">{s.level}</span>
                      </p>
                      <p className="text-sm text-gray-500 mt-1">{s.tutor} • {s.time}</p>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <button className={`flex-1 md:flex-none border border-gray-300 text-gray-700 font-bold text-sm px-6 py-2 rounded-lg hover:bg-gray-50`}>
                        {s.status === 'Live' ? 'End session' : s.status === 'Upcoming' ? 'Start room' : 'View Details'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. RESOURCES */}
          {activeModule === 'resources' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Resource Uploader</h2>
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <form onSubmit={handleCreateResource} className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <input required type="text" placeholder="Resource Title" value={newResource.title} onChange={e => setNewResource({...newResource, title: e.target.value})} className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5 outline-none" />
                    <select value={newResource.subject} onChange={e => setNewResource({...newResource, subject: e.target.value})} className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5 outline-none">
                      <option>Mathematics</option><option>Physical Sciences</option><option>English</option><option>Accounting</option>
                    </select>
                    <select value={newResource.grade} onChange={e => setNewResource({...newResource, grade: e.target.value})} className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5 outline-none">
                      <option>Grade 12</option><option>Grade 11</option><option>Grade 10</option><option>N4</option><option>1st Year</option>
                    </select>
                  </div>
                  <input required type="url" placeholder="File URL (PDF/Drive link)" value={newResource.file_url} onChange={e => setNewResource({...newResource, file_url: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0B132B] text-white py-3 rounded-lg font-bold shadow-md hover:bg-blue-900">Publish Resource</button>
                </form>
              </div>
            </div>
          )}

          {/* 8. ENQUIRIES */}
          {activeModule === 'enquiries' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Enquiries</h2>
              <div className="space-y-4">
                {data.enquiries?.length === 0 ? <p className="text-gray-500 text-center py-10">No enquiries found.</p> :
                  data.enquiries?.map((e: any) => (
                  <div key={e.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">{e.parent}</p>
                      <p className="text-xs text-gray-500 mt-1">{e.subject}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full ${e.status === 'Open' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{e.status}</span>
                      <button className="text-blue-600 text-sm font-bold hover:underline">Reply</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. FINANCE */}
          {activeModule === 'finance' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">ZAR Finance & Billing</h2>
              <form onSubmit={handleCreateInvoice} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center mb-6">
                <input required type="text" placeholder="Family Name" value={newInvoice.family} onChange={e => setNewInvoice({...newInvoice, family: e.target.value})} className="flex-1 w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none" />
                <input required type="number" placeholder="Amount (R)" value={newInvoice.amount} onChange={e => setNewInvoice({...newInvoice, amount: e.target.value})} className="w-full md:w-40 p-2.5 border border-gray-300 rounded-lg text-sm outline-none" />
                <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-[#0B132B] text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow-sm hover:bg-blue-900 whitespace-nowrap">Generate Invoice</button>
              </form>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"><p className="text-xs text-gray-500 font-bold uppercase">Collected (ZAR)</p><p className="text-2xl font-bold text-green-600 mt-1">R {data.kpis?.collected_revenue?.toLocaleString() || 0}</p></div>
                 <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"><p className="text-xs text-gray-500 font-bold uppercase">Outstanding (ZAR)</p><p className="text-2xl font-bold text-orange-500 mt-1">R {data.kpis?.outstanding_revenue?.toLocaleString() || 0}</p></div>
                 <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"><p className="text-xs text-gray-500 font-bold uppercase">Total Invoices</p><p className="text-2xl font-bold text-[#0B132B] mt-1">{data.invoices?.length || 0}</p></div>
               </div>

               <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                  {data.invoices?.length === 0 ? <p className="p-6 text-sm text-gray-500 text-center">No invoices generated yet.</p> :
                    data.invoices?.map((inv: any) => (
                    <div key={inv.id} className="p-5 flex justify-between items-center hover:bg-gray-50">
                      <div>
                        <p className="text-[#0B132B] font-bold text-sm">{inv.family} • R {inv.amount}</p>
                        <p className="text-xs text-gray-500 mt-1">{inv.desc} • Due {inv.due}</p>
                      </div>
                      {inv.status === 'Paid' ? <span className="text-[10px] uppercase tracking-wider font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">Paid</span> : (
                        <div className="flex gap-2">
                          <span className="text-[10px] uppercase tracking-wider font-bold bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{inv.status}</span>
                          <button onClick={() => apiAction(`/invoices/${inv.id}/mark-paid`, 'POST', {}, "Invoice marked as paid")} className="bg-[#0B132B] text-white text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-lg hover:bg-blue-900">Mark Paid</button>
                        </div>
                      )}
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* 10. SETTINGS */}
          {activeModule === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">System Settings</h2>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">Active Academic Term</p>
                      <p className="text-xs text-gray-500">Displayed on reports and invoices</p>
                    </div>
                    <span className="text-sm font-bold text-[#0B132B] bg-white px-3 py-1 rounded-md border border-gray-200 shadow-sm">Term 4 • 2026</span>
                  </div>
                  
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">Currency & Tax</p>
                      <p className="text-xs text-gray-500">Billing and invoicing standard</p>
                    </div>
                    <span className="text-sm font-bold text-[#0B132B] bg-white px-3 py-1 rounded-md border border-gray-200 shadow-sm">ZAR (South African Rand) • 15% VAT</span>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">Allow New Registrations</p>
                      <p className="text-xs text-gray-500">Toggle public signup for new learners</p>
                    </div>
                    <div className="w-10 h-5 bg-blue-500 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-1"></div></div>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">Maintenance Mode</p>
                      <p className="text-xs text-gray-500">Temporarily disable public portal access</p>
                    </div>
                    <div className="w-10 h-5 bg-gray-300 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-0.5 left-1"></div></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ADD USER MODAL */}
          {showAddUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in zoom-in-95">
                <button onClick={() => setShowAddUser(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={24}/></button>
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">Create New Account</h2>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input required type="text" placeholder="First Name" value={newUser.first_name} onChange={e => setNewUser({...newUser, first_name: e.target.value})} className="p-3 border border-gray-300 rounded-lg w-full text-sm" />
                    <input required type="text" placeholder="Last Name" value={newUser.last_name} onChange={e => setNewUser({...newUser, last_name: e.target.value})} className="p-3 border border-gray-300 rounded-lg w-full text-sm" />
                  </div>
                  <input required type="email" placeholder="Email Address" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg text-sm" />
                  <input required type="password" placeholder="Temporary Password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg text-sm" />
                  <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg bg-white text-sm">
                    <option value="learner">Learner</option>
                    <option value="parent">Parent</option>
                    <option value="tutor">Tutor</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0B132B] text-white py-3 rounded-lg font-bold text-sm shadow-md hover:bg-blue-900">
                    {isSubmitting ? "Creating..." : "Create Account"}
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}