"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, GraduationCap, CreditCard, ShieldCheck, Settings,
  LogOut, Menu, Activity, Video, BarChart3, BookMarked, Link as LinkIcon,
  CheckCircle, Mail, Loader2, UserPlus, Upload, Trash2, X, Search,
  AlertCircle, ExternalLink, Lock, Unlock, Eye, Bot, FileSpreadsheet, Scale,
  Bell, Globe, Wifi, Award, DollarSign, Clock, ShieldAlert
} from 'lucide-react';
import { LucideIcon } from 'lucide-react';

const API_BASE = 'https://edunova-academy-qkk5.onrender.com/api/admin';

// TypeScript type to fix optional badge properties
type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number | string;
  badgeColor?: string;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeModule, setActiveModule] = useState("overview");
  const [facultyFilter, setFacultyFilter] = useState("ALL");
  const [globalSearch, setGlobalSearch] = useState("");
  const [impersonating, setImpersonating] = useState<any>(null);

  const [data, setData] = useState<any>({
    kpis: {},
    traffic: { online_now: 0, daily_visits: 0, active_users: [], recent_visitors: [] },
    users: { parents: [], learners: [], tutors: [], staff: [] },
    sessions: [],
    courses: [],
    assessments: [],
    resources: [],
    enquiries: [],
    invoices: [],
    payouts: [],
    ai_logs: { tokens_used: 0, cost_zar: 0, system_prompt: "", flagged_chats: [] },
    research_desk: [],
    audit_logs: [],
    settings: {}
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Modals & Forms
  const [showAddUser, setShowAddUser] = useState(false);
  const [linkModal, setLinkModal] = useState({ open: false, parentId: "", learnerId: "" });
  const [newUser, setNewUser] = useState({ email: "", first_name: "", last_name: "", role: "learner", faculty: "Secondary", grade: "Grade 10", password: "" });
  const [newCourse, setNewCourse] = useState({ title: "", board: "CAPS", level: "Secondary", grade: "Grade 10" });
  const [newSession, setNewSession] = useState({ title: "", tutor_id: "", date: "", time: "", meeting_link: "" });
  const [newResource, setNewResource] = useState({ title: "", course_id: "", type: "Past Paper", file_url: "" });
  const [newInvoice, setNewInvoice] = useState({ family: "", amount: "", gateway: "PayFast", desc: "Monthly Tuition" });
  const [aiPrompt, setAiPrompt] = useState("You are EduNova AcadAI. Guide South African learners step-by-step using CAPS/IEB methods. Never give direct exam answers.");
  const [settingsForm, setSettingsForm] = useState({
    active_term: "Term 4 • 2026",
    commission_split: 80,
    popia_consent_required: true,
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
        if (json.ai_logs?.system_prompt) setAiPrompt(json.ai_logs.system_prompt);
        if (json.settings && Object.keys(json.settings).length > 0) {
          setSettingsForm(prev => ({ ...prev, ...json.settings }));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const apiAction = async (endpoint: string, method: string, body?: any, successMsg?: string) => {
    const token = localStorage.getItem('edunova_token');
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: body ? JSON.stringify(body) : undefined
      });
      if (!res.ok) throw new Error("Failed");
      if (successMsg) notify(successMsg);
      await fetchData(token!);
      return true;
    } catch {
      notify("Action failed. Check backend route.", "error");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/users', 'POST', newUser, "User account created");
    if (ok) {
      setNewUser({ email: "", first_name: "", last_name: "", role: "learner", faculty: "Secondary", grade: "Grade 10", password: "" });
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
    if (ok) setNewSession({ title: "", tutor_id: "", date: "", time: "", meeting_link: "" });
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/resources', 'POST', newResource, "Resource published to library");
    if (ok) setNewResource({ title: "", course_id: "", type: "Past Paper", file_url: "" });
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await apiAction('/invoices', 'POST', newInvoice, "ZAR Invoice generated");
    if (ok) setNewInvoice({ family: "", amount: "", gateway: "PayFast", desc: "Monthly Tuition" });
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

  // Properly typed nav groups with optional badges
  const navGroups: NavGroup[] = [
    {
      title: "Overview",
      items: [
        { id: "overview", label: "Command Center", icon: LayoutDashboard },
        { id: "traffic", label: "Live Visitors & Online", icon: Wifi, badge: data.traffic?.online_now || 1, badgeColor: "bg-green-500" },
      ]
    },
    {
      title: "People & Vetting",
      items: [
        { id: "users", label: "Users & Family Links", icon: Users },
        { id: "tutors", label: "Tutor Vetting (SACE)", icon: ShieldCheck, badge: data.users?.tutors?.filter((t: any) => !t.sace).length || 0 },
        { id: "enquiries", label: "Admissions & Enquiries", icon: Mail, badge: data.enquiries?.filter((e: any) => e.status !== 'Resolved').length || 0 },
      ]
    },
    {
      title: "Academics & AI",
      items: [
        { id: "courses", label: "Curriculum & Courses", icon: GraduationCap },
        { id: "resources", label: "Study Resource Vault", icon: BookMarked },
        { id: "assessments", label: "ExamCore Moderation", icon: BarChart3 },
        { id: "sessions", label: "Live Classrooms", icon: Video },
        { id: "acadai", label: "AcadAI Control Center", icon: Bot },
        { id: "research", label: "Postgrad Research Desk", icon: Award },
      ]
    },
    {
      title: "Finance & ZAR Billing",
      items: [
        { id: "finance", label: "Invoices & Gateways", icon: CreditCard },
        { id: "payouts", label: "Tutor Payroll (80/20)", icon: DollarSign },
      ]
    },
    {
      title: "System & Governance",
      items: [
        { id: "governance", label: "POPIA & Audit Logs", icon: Scale },
        { id: "settings", label: "Platform Settings", icon: Settings },
      ]
    }
  ];

  const filterByFaculty = (items: any[] = []) => {
    if (facultyFilter === "ALL") return items;
    return items.filter(i => (i.level || i.faculty || "").toLowerCase() === facultyFilter.toLowerCase());
  };

  const allUsers = [
    ...(data.users?.learners || []).map((u: any) => ({ ...u, role: 'learner' })),
    ...(data.users?.parents || []).map((u: any) => ({ ...u, role: 'parent' })),
    ...(data.users?.tutors || []).map((u: any) => ({ ...u, role: 'tutor' })),
    ...(data.users?.staff || []).map((u: any) => ({ ...u, role: u.role || 'staff' })),
  ].filter(u => {
    const matchesFaculty = facultyFilter === "ALL" || !u.level || u.level.toLowerCase() === facultyFilter.toLowerCase();
    const matchesQuery = !globalSearch ||
      (u.name || `${u.first_name} ${u.last_name}`).toLowerCase().includes(globalSearch.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(globalSearch.toLowerCase()) ||
      String(u.id).includes(globalSearch);
    return matchesFaculty && matchesQuery;
  });

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* IMPERSONATION BANNER */}
      {impersonating && (
        <div className="fixed top-0 inset-x-0 z-50 bg-amber-500 text-[#0B132B] px-6 py-2 flex items-center justify-between text-xs font-bold shadow-md">
          <div className="flex items-center gap-2">
            <Eye size={16} />
            <span>VIEW AS: {impersonating.name || impersonating.email} ({impersonating.role.toUpperCase()})</span>
          </div>
          <button onClick={() => setImpersonating(null)} className="bg-[#0B132B] text-white px-3 py-1 rounded">Exit View As</button>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-white font-semibold text-sm ${toast.type === 'success' ? 'bg-[#0B132B] border-l-4 border-[#D4AF37]' : 'bg-red-600'}`}>
          {toast.type === 'success' ? <CheckCircle size={18} className="text-[#D4AF37]" /> : <AlertCircle size={18} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20 shadow-2xl ${impersonating ? 'pt-8' : ''}`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/">
            <img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} />
          </Link>
        </div>

        <nav className="flex-grow py-4 space-y-5 px-3 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title}>
              {sidebarOpen && <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 pl-2">{group.title}</p>}
              <div className="space-y-1">
                {group.items.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setActiveModule(m.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeModule === m.id ? 'bg-[#D4AF37] text-[#0B132B] font-bold' : 'text-gray-300 hover:bg-white/10'}`}
                  >
                    <div className="flex items-center gap-3">
                      <m.icon size={18} />
                      {sidebarOpen && <span>{m.label}</span>}
                    </div>
                    {sidebarOpen && m.badge ? (
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${activeModule === m.id ? 'bg-[#0B132B] text-white' : (m.badgeColor || 'bg-red-500') + ' text-white'}`}>
                        {m.badge}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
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
      <main className={`flex-grow flex flex-col h-screen overflow-hidden ${impersonating ? 'pt-8' : ''}`}>
        
        {/* HEADER */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10 gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]"><Menu size={24} /></button>
            
            {/* Universal Search */}
            <div className="relative hidden md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search ID, email, invoice..." value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} className="w-64 pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0B132B]" />
            </div>

            {/* Faculty Switcher */}
            <select value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)} className="bg-gray-50 border border-gray-200 text-[#0B132B] text-xs font-bold px-3 py-2 rounded-lg hidden lg:block outline-none">
              <option value="ALL">Faculty: All Levels</option>
              <option value="Primary">Primary (CAPS/IEB)</option>
              <option value="Secondary">Secondary (Gr 8–12)</option>
              <option value="TVET">TVET / NATED</option>
              <option value="University">University & Postgrad</option>
            </select>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveModule('traffic')} className="flex items-center gap-2 text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full hover:bg-green-100">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              {data.traffic?.online_now || 1} Online
            </button>
            <button className="relative text-gray-500 hover:text-[#0B132B]"><Bell size={22} /></button>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name?.charAt(0)}</div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-[#0B132B] leading-tight">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-8 relative">
          
          {/* 1. COMMAND CENTER */}
          {activeModule === 'overview' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-[#0B132B]">
                  <p className="text-xs text-gray-500 font-bold mb-1 uppercase">Monthly Revenue (ZAR)</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {data.kpis?.collected_revenue?.toLocaleString() || 0}</p>
                  <p className="text-xs text-orange-500 mt-1 font-bold">R {data.kpis?.outstanding_revenue?.toLocaleString() || 0} overdue</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-green-500">
                  <p className="text-xs text-gray-500 font-bold mb-1 uppercase">Online Now / Visits</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{data.traffic?.online_now || 1} <span className="text-lg text-gray-400 font-normal">/ {data.traffic?.daily_visits || 0}</span></p>
                  <p className="text-xs text-green-600 mt-1 font-bold">Live telemetry active</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-blue-500">
                  <p className="text-xs text-gray-500 font-bold mb-1 uppercase">Enrolled Learners</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{data.kpis?.total_learners || 0}</p>
                  <p className="text-xs text-blue-500 mt-1 font-bold">Filter: {facultyFilter}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-purple-500">
                  <p className="text-xs text-gray-500 font-bold mb-1 uppercase">AcadAI Usage</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {data.ai_logs?.cost_zar || 0}</p>
                  <p className="text-xs text-purple-500 mt-1 font-bold">{(data.ai_logs?.tokens_used || 0).toLocaleString()} tokens</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-[#0B132B] mb-4 flex items-center gap-2"><AlertCircle size={20} className="text-orange-500"/> Action Required Queue</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <span className="text-sm font-medium text-gray-700">{data.users?.tutors?.filter((t: any) => !t.sace).length || 0} Tutor Applications awaiting SACE & Police Clearance</span>
                    <button onClick={() => setActiveModule('tutors')} className="text-xs font-bold bg-[#0B132B] text-white px-3 py-1.5 rounded-lg">Vet Now</button>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <span className="text-sm font-medium text-gray-700">{data.ai_logs?.flagged_chats?.length || 0} Flagged AcadAI Chats (Integrity / Prompt review)</span>
                    <button onClick={() => setActiveModule('acadai')} className="text-xs font-bold bg-red-600 text-white px-3 py-1.5 rounded-lg">Inspect</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. TRAFFIC */}
          {activeModule === 'traffic' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] flex items-center gap-2"><Wifi size={24}/> Live Website Traffic</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
                  <p className="text-4xl font-bold text-green-500 mb-2">{data.traffic?.online_now || 1}</p>
                  <p className="text-sm font-bold text-gray-500 uppercase">Users Online Now</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
                  <p className="text-4xl font-bold text-[#0B132B] mb-2">{data.traffic?.daily_visits || 0}</p>
                  <p className="text-sm font-bold text-gray-500 uppercase">Daily Visits</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
                  <p className="text-4xl font-bold text-blue-500 mb-2">{data.traffic?.top_page || "/"}</p>
                  <p className="text-sm font-bold text-gray-500 uppercase">Top Page</p>
                </div>
              </div>
            </div>
          )}

          {/* 3. USERS */}
          {activeModule === 'users' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#0B132B]">Users & Family Links</h2>
                <div className="flex gap-3">
                  <button onClick={() => setLinkModal({ open: true, parentId: "", learnerId: "" })} className="bg-white border border-gray-300 text-[#0B132B] px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-50 flex items-center gap-2"><LinkIcon size={16}/> Link Parent</button>
                  <button onClick={() => setShowAddUser(true)} className="bg-[#0B132B] text-white px-4 py-2 rounded-lg font-bold text-sm hover:opacity-90 flex items-center gap-2"><UserPlus size={16}/> Add User</button>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="space-y-2">
                  {allUsers.length === 0 ? <p className="text-center text-gray-500 py-8">No users found.</p> :
                    allUsers.map((u: any) => (
                    <div key={`${u.role}-${u.id}`} className="flex flex-wrap justify-between items-center p-3.5 bg-gray-50 rounded-xl text-sm border border-gray-100 gap-3">
                      <div>
                        <p className="font-bold text-[#0B132B]">{u.name || `${u.first_name} ${u.last_name}`}</p>
                        <p className="text-xs text-gray-500">{u.email} {u.grade ? `• ${u.level || ''} (${u.grade})` : ''}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded uppercase ${u.role === 'learner' ? 'bg-blue-100 text-blue-700' : u.role === 'parent' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>{u.role}</span>
                        <button onClick={() => { setImpersonating(u); notify(`Viewing as ${u.name || u.email}`); }} className="px-2.5 py-1 bg-amber-100 text-amber-900 rounded text-xs font-bold flex items-center gap-1 hover:bg-amber-200"><Eye size={14}/> View As</button>
                        <button onClick={() => apiAction(`/users/${u.email}`, 'DELETE', undefined, "User removed")} className="p-1.5 bg-white border rounded text-red-500"><Trash2 size={14}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. TUTORS */}
          {activeModule === 'tutors' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">Tutor Vetting Pipeline</h2>
              {(!data.users?.tutors || data.users.tutors.length === 0) ? <p className="text-gray-500">No tutors found.</p> : 
                data.users.tutors.map((t: any) => (
                <div key={t.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B132B]">{t.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{t.email} • {t.subjects || 'General'} • R {t.rate || 150}/hr</p>
                    <div className="flex gap-2 mt-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.sace ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>SACE {t.sace ? 'Verified' : 'Pending'}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.saps ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>SAPS {t.saps ? 'Cleared' : 'Missing'}</span>
                    </div>
                  </div>
                  <button onClick={() => apiAction(`/tutors/${t.id}/approve`, 'PATCH', { verified: !t.verified }, "Tutor status updated")} className={`px-4 py-2 rounded-lg text-sm font-bold text-white ${t.verified ? 'bg-orange-500' : 'bg-green-500'}`}>
                    {t.verified ? 'Suspend Status' : 'Approve & Go Live'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 5. ACADAI */}
          {activeModule === 'acadai' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] flex items-center gap-2"><Bot size={24}/> AcadAI Governance</h2>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <label className="block text-sm font-bold text-gray-700 mb-2">Global AI System Prompt</label>
                <textarea rows={4} value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-[#0B132B]" />
                <button onClick={() => apiAction('/acadai/prompt', 'PUT', { system_prompt: aiPrompt }, "AcadAI prompt updated")} className="mt-4 bg-[#0B132B] text-white px-5 py-2 rounded-lg text-sm font-bold">Deploy Guardrails</button>
              </div>
            </div>
          )}

          {/* 6. RESEARCH */}
          {activeModule === 'research' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] flex items-center gap-2"><Award size={24}/> Postgraduate Research Desk</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-500">
                <p>No active dissertation or SPSS/R statistical analysis requests.</p>
              </div>
            </div>
          )}

          {/* 7. COURSES */}
          {activeModule === 'courses' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Curriculum & Courses</h2>
              <form onSubmit={handleCreateCourse} className="bg-white p-4 rounded-xl border border-gray-200 flex flex-wrap gap-3 shadow-sm">
                <input required placeholder="Course Title" value={newCourse.title} onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} className="flex-1 min-w-[200px] p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <select value={newCourse.board} onChange={e => setNewCourse({ ...newCourse, board: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm bg-white outline-none"><option>CAPS</option><option>IEB</option><option>NATED</option></select>
                <select value={newCourse.level} onChange={e => setNewCourse({ ...newCourse, level: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm bg-white outline-none"><option>Primary</option><option>Secondary</option><option>TVET</option><option>University</option></select>
                <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Add Course</button>
              </form>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {filterByFaculty(data.courses).map((c: any) => (
                  <div key={c.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-[#0B132B] font-bold text-sm">{c.title} <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-2">{c.board}</span></p>
                      <p className="text-xs text-gray-500 mt-1">{c.level} • {c.grade} • {c.syllabus || 0}% covered</p>
                    </div>
                    <button onClick={() => apiAction(`/courses/${c.id}`, 'DELETE', undefined, "Course deleted")} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. ASSESSMENTS */}
          {activeModule === 'assessments' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">ExamCore Moderation</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-500">
                {data.assessments?.length || 0} assessments recorded.
              </div>
            </div>
          )}

          {/* 9. SESSIONS */}
          {activeModule === 'sessions' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Live Classrooms</h2>
              <form onSubmit={handleCreateSession} className="bg-white p-4 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-3 shadow-sm">
                <input required placeholder="Topic" value={newSession.title} onChange={e => setNewSession({ ...newSession, title: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <input required type="date" value={newSession.date} onChange={e => setNewSession({ ...newSession, date: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <input required type="url" placeholder="Meeting Link" value={newSession.meeting_link} onChange={e => setNewSession({ ...newSession, meeting_link: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Schedule</button>
              </form>
            </div>
          )}

          {/* 10. RESOURCES */}
          {activeModule === 'resources' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Study Resource Vault</h2>
              <form onSubmit={handleCreateResource} className="bg-white p-4 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-3 shadow-sm">
                <input required placeholder="Resource Title" value={newResource.title} onChange={e => setNewResource({ ...newResource, title: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <select value={newResource.type} onChange={e => setNewResource({ ...newResource, type: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm bg-white outline-none"><option>Past Paper</option><option>Memo</option><option>Study Guide</option></select>
                <input required type="url" placeholder="File URL" value={newResource.file_url} onChange={e => setNewResource({ ...newResource, file_url: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Publish</button>
              </form>
            </div>
          )}

          {/* 11. ENQUIRIES */}
          {activeModule === 'enquiries' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Admissions & Enquiries</h2>
              {data.enquiries?.map((enq: any) => (
                <div key={enq.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                  <div><p className="font-bold text-[#0B132B]">{enq.parent}</p><p className="text-sm text-gray-500">{enq.subject}</p></div>
                  <button onClick={() => apiAction(`/enquiries/${enq.id}/resolve`, 'PATCH', { status: 'Resolved' }, "Enquiry resolved")} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-bold">Mark Resolved</button>
                </div>
              ))}
            </div>
          )}

          {/* 12. FINANCE */}
          {activeModule === 'finance' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">ZAR Finance & Billing</h2>
              <form onSubmit={handleCreateInvoice} className="bg-white p-4 rounded-xl border border-gray-200 flex flex-wrap gap-3 shadow-sm">
                <input required placeholder="Family Name" value={newInvoice.family} onChange={e => setNewInvoice({ ...newInvoice, family: e.target.value })} className="flex-1 p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <select value={newInvoice.gateway} onChange={e => setNewInvoice({ ...newInvoice, gateway: e.target.value })} className="p-2 border border-gray-300 rounded-lg text-sm bg-white outline-none"><option>PayFast</option><option>Ozow</option><option>Manual EFT</option></select>
                <input required type="number" placeholder="Amount (R)" value={newInvoice.amount} onChange={e => setNewInvoice({ ...newInvoice, amount: e.target.value })} className="w-32 p-2 border border-gray-300 rounded-lg text-sm outline-none" />
                <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Create Invoice</button>
              </form>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {data.invoices?.map((inv: any) => (
                  <div key={inv.id} className="p-4 flex justify-between items-center">
                    <div><p className="text-[#0B132B] font-bold text-sm">{inv.family} • R {inv.amount}</p></div>
                    <button onClick={() => apiAction(`/invoices/${inv.id}/mark-paid`, 'POST', {}, "Invoice marked as Paid")} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">{inv.status}</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. PAYOUTS */}
          {activeModule === 'payouts' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Tutor Payroll ({settingsForm.commission_split}% Tutor / {100 - settingsForm.commission_split}% Academy)</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center text-gray-500">
                Automated ZAR payout statements calculated from completed live classroom sessions.
              </div>
            </div>
          )}

          {/* 14. GOVERNANCE */}
          {activeModule === 'governance' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">POPIA & Audit Logs</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-2">
                <p className="text-sm text-gray-500 italic mb-4">Tracks parental consent for minors under 18 and logs all grade edits, refunds, and role changes.</p>
                {(!data.audit_logs || data.audit_logs.length === 0) ? (
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">[SYSTEM] POPIA Data Vault active • All admin actions logged with timestamp & IP.</p>
                ) : (
                  data.audit_logs.map((log: any, i: number) => (
                    <p key={i} className="text-sm text-gray-700 font-mono">[{log.timestamp}] {log.actor}: {log.action}</p>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 15. SETTINGS */}
          {activeModule === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B]">Platform Settings</h2>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-[#0B132B]">Active Academic Term</span>
                  <input value={settingsForm.active_term} onChange={e => setSettingsForm({ ...settingsForm, active_term: e.target.value })} className="p-1.5 border rounded text-sm text-right bg-white" />
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-[#0B132B]">Tutor Commission Split (%)</span>
                  <input type="number" value={settingsForm.commission_split} onChange={e => setSettingsForm({ ...settingsForm, commission_split: Number(e.target.value) })} className="w-20 p-1 border rounded text-sm text-right bg-white" />
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-[#0B132B]">Enforce POPIA Parental Consent</span>
                  <input type="checkbox" checked={settingsForm.popia_consent_required} onChange={e => setSettingsForm({ ...settingsForm, popia_consent_required: e.target.checked })} className="w-5 h-5 accent-[#0B132B]" />
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-bold text-[#0B132B]">Maintenance Mode</span>
                  <input type="checkbox" checked={settingsForm.maintenance_mode} onChange={e => setSettingsForm({ ...settingsForm, maintenance_mode: e.target.checked })} className="w-5 h-5 accent-red-600" />
                </div>
                <button onClick={() => apiAction('/settings', 'PUT', settingsForm, "Settings saved")} className="bg-[#0B132B] text-white px-5 py-2 rounded-lg text-sm font-bold w-full mt-4">Save Changes</button>
              </div>
            </div>
          )}

          {/* MODALS */}
          {showAddUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
                <button onClick={() => setShowAddUser(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={24}/></button>
                <h2 className="text-xl font-bold text-[#0B132B] mb-4">Enroll New Portal User</h2>
                <form onSubmit={handleCreateUser} className="space-y-3">
                  <input required placeholder="First Name" value={newUser.first_name} onChange={e => setNewUser({ ...newUser, first_name: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
                  <input required placeholder="Last Name" value={newUser.last_name} onChange={e => setNewUser({ ...newUser, last_name: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
                  <input required type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
                  <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })} className="w-full p-2 border rounded-lg text-sm bg-white">
                    <option value="learner">Learner</option><option value="parent">Parent</option><option value="tutor">Tutor</option><option value="admin">Admin</option>
                  </select>
                  <input required type="password" placeholder="Temporary Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0B132B] text-white py-2 rounded-lg font-bold text-sm">{isSubmitting ? "Creating..." : "Create Account"}</button>
                </form>
              </div>
            </div>
          )}

          {linkModal.open && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
                <button onClick={() => setLinkModal({ open: false, parentId: "", learnerId: "" })} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={24}/></button>
                <h2 className="text-xl font-bold text-[#0B132B] mb-4">Link Parent to Learner</h2>
                <form onSubmit={handleLinkFamily} className="space-y-3">
                  <select required value={linkModal.parentId} onChange={e => setLinkModal({ ...linkModal, parentId: e.target.value })} className="w-full p-2 border rounded-lg text-sm bg-white">
                    <option value="">-- Select Parent --</option>
                    {data.users?.parents?.map((p: any) => <option key={p.email} value={p.email}>{p.name} ({p.email})</option>)}
                  </select>
                  <select required value={linkModal.learnerId} onChange={e => setLinkModal({ ...linkModal, learnerId: e.target.value })} className="w-full p-2 border rounded-lg text-sm bg-white">
                    <option value="">-- Select Learner --</option>
                    {data.users?.learners?.map((l: any) => <option key={l.email} value={l.email}>{l.name} ({l.grade})</option>)}
                  </select>
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0B132B] text-white py-2 rounded-lg font-bold text-sm">{isSubmitting ? "Linking..." : "Confirm Family Link"}</button>
                </form>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}