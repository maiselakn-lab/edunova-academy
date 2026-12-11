"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, GraduationCap, CreditCard, ShieldCheck, 
  Settings, LogOut, Bell, Menu, Activity, Video, MessageSquare, 
  BarChart3, BookMarked, Globe, Link as LinkIcon, CheckCircle, 
  Mail, ArrowLeft, Loader2, UserPlus, FileText, Upload, PlusCircle, Trash2, X, Calendar
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  
  const [overview, setOverview] = useState<any>(null);
  const [tutors, setTutors] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [finance, setFinance] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddSession, setShowAddSession] = useState(false);
  
  // User Form
  const [newUser, setNewUser] = useState({ email: "", first_name: "", last_name: "", role: "learner", password: "" });
  // Session Form
  const [newSession, setNewSession] = useState({ tutor_email: "", student_email: "", subject: "", date_time: "", duration_minutes: 60, meeting_link: "" });
  
  // Utility States
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const userData = localStorage.getItem('edunova_user');
      if (!token || !userData) { router.replace('/login/admin'); return; }
      setUser(JSON.parse(userData));
      fetchAllData(token);
    }
  }, [router]);

  const fetchAllData = async (token: string) => {
    setIsLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [resOverview, resTutors, resUsers, resSessions, resFinance] = await Promise.all([
        fetch('https://edunova-academy-qkk5.onrender.com/api/admin/overview', { headers }),
        fetch('https://edunova-academy-qkk5.onrender.com/api/admin/tutor-applications', { headers }),
        fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', { headers }),
        fetch('https://edunova-academy-qkk5.onrender.com/api/admin/sessions', { headers }),
        fetch('https://edunova-academy-qkk5.onrender.com/api/admin/finance', { headers })
      ]);
      
      if (resOverview.ok) setOverview(await resOverview.json());
      if (resTutors.ok) setTutors(await resTutors.json());
      if (resUsers.ok) setUsersList(await resUsers.json());
      if (resSessions.ok) setSessions(await resSessions.json());
      if (resFinance.ok) setFinance(await resFinance.json());
    } catch (e) { console.error(e); } 
    finally { setIsLoading(false); }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('edunova_token');
    const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
      method: "POST", 
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newUser)
    });
    if (res.ok) { setShowAddUser(false); fetchAllData(token!); setNewUser({ email: "", first_name: "", last_name: "", role: "learner", password: "" }); } 
    else { alert("Failed to create user"); }
    setIsSubmitting(false);
  };

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Are you sure you want to delete ${email}?`)) return;
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/users/${email}`, {
      method: "DELETE", headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchAllData(token!);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('edunova_token');
    const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/sessions', {
      method: "POST", 
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newSession)
    });
    if (res.ok) { setShowAddSession(false); fetchAllData(token!); } 
    else { alert("Failed to create session. Check date format."); }
    setIsSubmitting(false);
  };

  const handleDeleteSession = async (id: number) => {
    if (!confirm("Cancel this session?")) return;
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/sessions/${id}`, {
      method: "DELETE", headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchAllData(token!);
  };

  const handleLogout = () => { localStorage.clear(); router.push('/login/admin'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-[#0B132B]" size={40}/></div>;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20 shadow-2xl`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>

        <nav className="flex-grow py-6 space-y-1 px-3 overflow-y-auto">
          <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'overview' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><LayoutDashboard size={20} />{sidebarOpen && <span>Overview</span>}</button>
          <button onClick={() => setActiveTab('tutors')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'tutors' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><Users size={20} />{sidebarOpen && <span>Tutor Vetting</span>}</button>
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'users' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><LinkIcon size={20} />{sidebarOpen && <span>User Management</span>}</button>
          <button onClick={() => setActiveTab('sessions')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'sessions' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><Video size={20} />{sidebarOpen && <span>Sessions</span>}</button>
          <button onClick={() => setActiveTab('finance')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'finance' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><CreditCard size={20} />{sidebarOpen && <span>Finance</span>}</button>
          <button onClick={() => setActiveTab('resources')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'resources' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><BookMarked size={20} />{sidebarOpen && <span>Upload Resources</span>}</button>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg"><LogOut size={20} />{sidebarOpen && <span>Logout</span>}</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]"><Menu size={24} /></button>
            <h2 className="text-xl font-bold text-[#0B132B] hidden md:block capitalize">{activeTab} Dashboard</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name.charAt(0)}</div>
            <p className="text-sm font-bold text-[#0B132B]">{user.first_name}</p>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-8 relative">
          
          {/* --- 1. OVERVIEW TAB --- */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-[#0B132B]"><p className="text-sm text-gray-500 font-bold mb-1">Total Users</p><p className="text-3xl font-bold text-[#0B132B]">{usersList.length}</p></div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-blue-500"><p className="text-sm text-gray-500 font-bold mb-1">Active Tutors</p><p className="text-3xl font-bold text-[#0B132B]">{tutors.filter(t => t.status === 'approved').length}</p></div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-orange-500"><p className="text-sm text-gray-500 font-bold mb-1">Scheduled Sessions</p><p className="text-3xl font-bold text-[#0B132B]">{sessions.length}</p></div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-green-500"><p className="text-sm text-gray-500 font-bold mb-1">Total Revenue</p><p className="text-3xl font-bold text-[#0B132B]">R {finance?.total_revenue || 0}</p></div>
              </div>
            </div>
          )}

          {/* --- 2. TUTOR VETTING TAB --- */}
          {activeTab === 'tutors' && (
            <div className="space-y-4">
              {tutors.map((app) => (
                <div key={app.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-[#0B132B]">{app.full_name}</h3>
                    <p className="text-sm text-gray-500">{app.email} • {app.phone}</p>
                  </div>
                  <div>
                    {app.status === "pending" ? <button onClick={() => {}} className="bg-green-500 text-white px-6 py-2 rounded-lg font-bold">Approve</button> : <span className="text-green-600 font-bold">Approved</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* --- 3. USER MANAGEMENT TAB --- */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#0B132B]">User Directory</h2>
                <button onClick={() => setShowAddUser(true)} className="bg-[#0B132B] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-900 transition-colors">
                  <UserPlus size={18} /> Add New User
                </button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100 text-sm text-gray-500">
                    <tr><th className="p-4 font-bold">Name</th><th className="p-4 font-bold">Email</th><th className="p-4 font-bold">Role</th><th className="p-4 font-bold text-right">Actions</th></tr>
                  </thead>
                  <tbody>
                    {usersList.map((u: any) => (
                      <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-bold text-[#0B132B]">{u.name}</td>
                        <td className="p-4 text-gray-600">{u.email}</td>
                        <td className="p-4"><span className="text-xs font-bold uppercase bg-blue-100 text-blue-700 px-2 py-1 rounded">{u.role}</span></td>
                        <td className="p-4 text-right">
                          <button onClick={() => handleDeleteUser(u.email)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18}/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- 4. SESSIONS TAB --- */}
          {activeTab === 'sessions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#0B132B]">Scheduled Sessions</h2>
                <button onClick={() => setShowAddSession(true)} className="bg-[#0B132B] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-900 transition-colors">
                  <Calendar size={18} /> Create Session
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {sessions.map((s: any) => (
                  <div key={s.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-start">
                    <div>
                      <p className="font-bold text-[#0B132B] text-lg">{s.subject}</p>
                      <p className="text-sm text-gray-500">Tutor: {s.tutor}</p>
                      <p className="text-sm text-gray-500">Student: {s.student}</p>
                      <div className="mt-3 bg-gray-50 px-3 py-1.5 rounded inline-flex items-center gap-2 text-sm font-bold text-gray-700"><Calendar size={14}/> {s.date_time}</div>
                    </div>
                    <button onClick={() => handleDeleteSession(s.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"><Trash2 size={18}/></button>
                  </div>
                ))}
                {sessions.length === 0 && <p className="text-gray-500">No sessions scheduled yet.</p>}
              </div>
            </div>
          )}

          {/* --- 5. FINANCE TAB --- */}
          {activeTab === 'finance' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-green-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Cleared Revenue</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {finance?.total_revenue || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-orange-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Pending EFTs</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {finance?.pending_revenue || 0}</p>
                </div>
              </div>
            </div>
          )}

          {/* --- 6. RESOURCES TAB --- */}
          {activeTab === 'resources' && (
            <div className="max-w-2xl mx-auto text-center py-20">
              <BookMarked size={48} className="text-[#0B132B] mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-[#0B132B]">Resource Uploader</h2>
              <p className="text-gray-500 mt-2">Resource management is handled via the Learner Portal for this demo.</p>
            </div>
          )}

          {/* --- MODALS --- */}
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
                    <option value="student">Student (Tertiary)</option>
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

          {showAddSession && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
                <button onClick={() => setShowAddSession(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={24}/></button>
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">Create New Session</h2>
                <form onSubmit={handleCreateSession} className="space-y-4">
                  <input required type="email" placeholder="Tutor Email" value={newSession.tutor_email} onChange={e => setNewSession({...newSession, tutor_email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input required type="email" placeholder="Student Email" value={newSession.student_email} onChange={e => setNewSession({...newSession, student_email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input required type="text" placeholder="Subject (e.g., Mathematics)" value={newSession.subject} onChange={e => setNewSession({...newSession, subject: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <input required type="datetime-local" value={newSession.date_time} onChange={e => setNewSession({...newSession, date_time: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0B132B] text-white py-3 rounded-lg font-bold">
                    {isSubmitting ? "Scheduling..." : "Schedule Session"}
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