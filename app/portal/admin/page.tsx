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
    kpis: { collected_revenue: 0, outstanding_revenue: 0, total_learners: 0, active_tutors: 0, pending_enquiries: 0 },
    users: { parents: [], learners: [], tutors: [] },
    sessions: [],
    courses: [],
    assessments: [],
    enquiries: [],
    invoices: [],
    settings: {}
  });
  const [isLoading, setIsLoading] = useState(true);

  // Forms & Modals
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ email: "", first_name: "", last_name: "", role: "learner", password: "", academic_level: "Secondary" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  
  const [parentEmail, setParentEmail] = useState("");
  const [learnerEmail, setLearnerEmail] = useState("");
  const [linkMsg, setLinkMsg] = useState("");
  
  const [newMark, setNewMark] = useState(85);

  // Resource Form
  const [resTitle, setResTitle] = useState("");
  const [resSubject, setResSubject] = useState("Mathematics");
  const [resGrade, setResGrade] = useState("Grade 12");
  const [resCategory, setResCategory] = useState("Study Notes");
  const [resDesc, setResDesc] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const userData = localStorage.getItem('edunova_user');
      if (!token || !userData) { router.replace('/login/admin'); return; }
      setUser(JSON.parse(userData));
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

  // --- THE MAGIC SEED FUNCTION ---
  const handleSeedData = async () => {
    setIsSeeding(true);
    const token = localStorage.getItem('edunova_token');
    try {
      // 1. Add Learner (Primary)
      await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
        method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: "learner1@test.com", first_name: "Lerato", last_name: "Mokoena", role: "learner", password: "password123" })
      });
      
      // 2. Add Learner (TVET)
      await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
        method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: "learner2@test.com", first_name: "Kabelo", last_name: "Mokoena", role: "learner", password: "password123" })
      });

      // 3. Add Parent
      await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
        method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: "parent@test.com", first_name: "Thabo", last_name: "Mokoena", role: "parent", password: "password123" })
      });

      // 4. Add Tutor
      await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
        method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: "tutor@test.com", first_name: "Dr. Sipho", last_name: "Ndlovu", role: "tutor", password: "password123" })
      });

      alert("Test users created! Refreshing dashboard...");
      await fetchData(token!);
    } catch (e) {
      console.error(e);
      alert("Failed to seed data.");
    } finally {
      setIsSeeding(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('edunova_token');
    const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newUser)
    });
    if (res.ok) { 
      setShowAddUser(false); 
      fetchData(token!); 
      setNewUser({ email: "", first_name: "", last_name: "", role: "learner", password: "", academic_level: "Secondary" }); 
    } else { alert("Failed to create user."); }
    setIsSubmitting(false);
  };

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Delete ${email}?`)) return;
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/users/${email}`, {
      method: "DELETE", headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData(token!);
  };

  const handleLinkFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('edunova_token');
    const res = await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/link-family`, {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ parent_email: parentEmail, learner_email: learnerEmail })
    });
    const data = await res.json();
    setLinkMsg(data.message || data.detail);
    fetchData(token!);
  };

  const handleMarkPaid = async (id: number) => {
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/mark-paid/${id}`, {
      method: "POST", headers: { 'Authorization': `Bearer ${token}` }
    });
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
        
        {/* HEADER */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10 relative">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]"><Menu size={24} /></button>
            <h2 className="text-xl font-bold text-[#0B132B] hidden md:block">Super Administrator</h2>
          </div>
          <div className="flex items-center gap-6">
            {/* SEED BUTTON ADDED HERE */}
            <button onClick={handleSeedData} disabled={isSeeding} className="flex items-center gap-2 text-xs font-bold bg-[#D4AF37] text-[#0B132B] px-3 py-1.5 rounded-full hover:bg-yellow-500 transition-colors">
               <Database size={14}/> {isSeeding ? 'Injecting...' : 'Load Test Data'}
            </button>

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

        {/* DYNAMIC CONTENT */}
        <div className="flex-grow overflow-y-auto p-8 relative">
          
          {/* 1. OVERVIEW KPIs */}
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
                  {data.courses?.length === 0 ? <p className="text-sm text-gray-500">No courses created yet. Click "Load Test Data" above.</p> : 
                    data.courses?.map((c: any) => (
                    <div key={c.id}>
                      <div className="flex justify-between text-xs font-bold text-gray-700 mb-1"><span>{c.title} ({c.board})</span><span>{c.syllabus}%</span></div>
                      <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${c.syllabus}%` }}></div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {activeModule === 'users' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#0B132B]">User Management</h2>
                <button onClick={() => setShowAddUser(true)} className="bg-[#0B132B] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-900 transition-colors shadow-md">
                  <UserPlus size={18} /> Add New User
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4">Link Parent to Learner</h3>
                  {linkMsg && <div className="mb-4 p-2 bg-blue-50 text-blue-700 rounded text-sm">{linkMsg}</div>}
                  <form onSubmit={handleLinkFamily} className="space-y-3">
                    <input required type="email" placeholder="Parent Email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                    <input required type="email" placeholder="Learner Email" value={learnerEmail} onChange={e => setLearnerEmail(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                    <button type="submit" className="w-full bg-[#0B132B] text-white py-2 rounded-lg font-bold text-sm">Link Accounts</button>
                  </form>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4">All Users</h3>
                  <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-2">
                    {data.users?.learners?.map((l: any) => (
                      <div key={l.id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg text-sm border border-gray-100">
                        <div><p className="font-bold text-[#0B132B]">{l.name}</p><p className="text-xs text-gray-500">{l.email}</p></div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">Learner</span>
                          <button onClick={() => handleDeleteUser(l.email)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16}/></button>
                        </div>
                      </div>
                    ))}
                    {data.users?.parents?.map((p: any) => (
                      <div key={p.id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg text-sm border border-gray-100">
                        <div><p className="font-bold text-[#0B132B]">{p.name}</p><p className="text-xs text-gray-500">{p.email}</p></div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded uppercase">Parent</span>
                          <button onClick={() => handleDeleteUser(p.email)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TUTOR VETTING */}
          {activeModule === 'tutors' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">Tutor Vetting</h2>
              {data.users?.tutors?.length === 0 ? <p className="text-gray-500">No tutor applications found.</p> : 
                data.users?.tutors?.map((t: any) => (
                <div key={t.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B132B]">{t.name}</h3>
                    <div className="flex gap-2 mt-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.sace ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>SACE {t.sace ? 'Verified' : 'Pending'}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.saps ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>SAPS {t.saps ? 'Cleared' : 'Pending'}</span>
                      <span className="text-xs font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">R {t.rate || 150}/hr</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold">Approve</button>
                    <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* FINANCE */}
          {activeModule === 'finance' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold text-[#0B132B] mb-4">ZAR Finance & Billing</h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"><p className="text-xs text-gray-500 font-bold">Base subject fee (ZAR)</p><p className="text-lg font-bold text-[#0B132B] mt-1">R 950</p></div>
                 <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"><p className="text-xs text-gray-500 font-bold">Collected (ZAR)</p><p className="text-lg font-bold text-[#0B132B] mt-1">R {data.kpis?.collected_revenue?.toLocaleString() || 0}</p></div>
                 <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"><p className="text-xs text-gray-500 font-bold">Outstanding (ZAR)</p><p className="text-lg font-bold text-[#0B132B] mt-1 text-orange-500">R {data.kpis?.outstanding_revenue?.toLocaleString() || 0}</p></div>
               </div>
               <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                  {data.invoices?.length === 0 ? <p className="p-4 text-sm text-gray-500">No invoices generated yet.</p> :
                    data.invoices?.map((inv: any) => (
                    <div key={inv.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="text-[#0B132B] font-bold text-sm">{inv.family} • R {inv.amount}</p>
                        <p className="text-xs text-gray-500 mt-1">{inv.desc} • Due {inv.due}</p>
                      </div>
                      {inv.status === 'Paid' ? <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">Paid</span> : (
                        <div className="flex gap-2">
                          <span className="text-xs font-bold bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{inv.status}</span>
                          <button onClick={() => handleMarkPaid(inv.id)} className="bg-[#0B132B] text-white text-xs font-bold px-3 py-1 rounded-lg hover:bg-blue-900">Mark paid</button>
                        </div>
                      )}
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* ADD USER MODAL */}
          {showAddUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
                <button onClick={() => setShowAddUser(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={24}/></button>
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">Create New User</h2>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input required type="text" placeholder="First Name" value={newUser.first_name} onChange={e => setNewUser({...newUser, first_name: e.target.value})} className="p-3 border border-gray-300 rounded-lg w-full" />
                    <input required type="text" placeholder="Last Name" value={newUser.last_name} onChange={e => setNewUser({...newUser, last_name: e.target.value})} className="p-3 border border-gray-300 rounded-lg w-full" />
                  </div>
                  <input required type="email" placeholder="Email Address" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input required type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg bg-white">
                    <option value="learner">Learner</option>
                    <option value="parent">Parent</option>
                    <option value="tutor">Tutor</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0B132B] text-white py-3 rounded-lg font-bold">
                    {isSubmitting ? "Creating..." : "Create User"}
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