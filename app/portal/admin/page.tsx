"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, GraduationCap, CreditCard, ShieldCheck, 
  Settings, LogOut, Bell, Menu, Activity, Video, MessageSquare, 
  BarChart3, BookMarked, Globe, Link as LinkIcon, CheckCircle, 
  Mail, ArrowLeft, Loader2, UserPlus, FileText, Upload, PlusCircle, 
  Trash2, X, Calendar, Building2, Edit, Newspaper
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

  // Form states
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ email: "", first_name: "", last_name: "", role: "learner", password: "" });
  const [linkMsg, setLinkMsg] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [learnerEmail, setLearnerEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Resource form
  const [resTitle, setResTitle] = useState("");
  const [resDesc, setResDesc] = useState("");
  const [resSubject, setResSubject] = useState("");
  const [resGrade, setResGrade] = useState("");
  const [resCategory, setResCategory] = useState("Study Notes");
  const [resUrl, setResUrl] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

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
    const headers = { 'Authorization': `Bearer ${token}` };
    
    try {
      const resOverview = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/overview', { headers });
      if (resOverview.ok) setOverview(await resOverview.json());

      const resUsers = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', { headers });
      if (resUsers.ok) setUsersList(await resUsers.json());

      const resTutors = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/tutor-applications', { headers });
      if (resTutors.ok) setTutors(await resTutors.json());

      const resSessions = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/sessions', { headers });
      if (resSessions.ok) setSessions(await resSessions.json());

      const resFinance = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/finance', { headers });
      if (resFinance.ok) setFinance(await resFinance.json());
    } catch (e) { console.error(e); } 
    finally { setTimeout(() => setIsLoading(false), 500); }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('edunova_token');
    const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/users', {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newUser)
    });
    if (res.ok) { setShowAddUser(false); fetchAllData(token!); setNewUser({ email: "", first_name: "", last_name: "", role: "learner", password: "" }); } 
    else { alert("Failed to create user."); }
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

  const handleLinkFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('edunova_token');
    const res = await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/link-family`, {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ parent_email: parentEmail, learner_email: learnerEmail })
    });
    const data = await res.json();
    setLinkMsg(data.message || data.detail);
    fetchAllData(token!);
  };

  const handleApproveTutor = async (id: number) => {
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/tutor-applications/${id}/approve`, {
      method: "POST", headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchAllData(token!);
  };

  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('edunova_token');
    const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/resources', {
      method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ title: resTitle, description: resDesc, subject: resSubject, grade: resGrade, category: resCategory, file_url: resUrl })
    });
    if (res.ok) {
      setUploadSuccess(true);
      setResTitle(""); setResDesc(""); setResSubject(""); setResGrade(""); setResUrl("");
      setTimeout(() => setUploadSuccess(false), 3000);
    }
  };

  const handleLogout = () => { localStorage.clear(); router.push('/login/admin'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-[#0B132B]" size={40}/></div>;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* SIDEBAR - RESTORED TO YOUR ORIGINAL TEMPLATE */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20 shadow-2xl`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>

        <nav className="flex-grow py-6 space-y-1 px-3 overflow-y-auto">
          <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'overview' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><LayoutDashboard size={20} />{sidebarOpen && <span>Overview</span>}</button>
          <button onClick={() => setActiveTab('tutors')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'tutors' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><Users size={20} />{sidebarOpen && <span>Tutor Vetting</span>}</button>
          
          {/* EXPANDED USER MANAGEMENT */}
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'users' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><LinkIcon size={20} />{sidebarOpen && <span>User Management</span>}</button>
          
          <button onClick={() => setActiveTab('sessions')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'sessions' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><Video size={20} />{sidebarOpen && <span>Sessions</span>}</button>
          <button onClick={() => setActiveTab('enquiries')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'enquiries' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><Mail size={20} />{sidebarOpen && <span>Enquiries</span>}</button>
          <button onClick={() => setActiveTab('finance')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'finance' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><CreditCard size={20} />{sidebarOpen && <span>Finance</span>}</button>
          <button onClick={() => setActiveTab('resources')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'resources' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><BookMarked size={20} />{sidebarOpen && <span>Resources</span>}</button>
          
          <div className="pt-4 pb-2">{sidebarOpen && <p className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-4 mb-2">Website</p>}</div>
          <button onClick={() => setActiveTab('website')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'website' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><Globe size={20} />{sidebarOpen && <span>Edit Website</span>}</button>
          <button onClick={() => setActiveTab('news')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'news' ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}><Newspaper size={20} />{sidebarOpen && <span>News Manager</span>}</button>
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
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full"><Activity size={16} /> System Live</div>
            <button className="relative text-gray-500 hover:text-[#0B132B]"><Bell size={22} /></button>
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
          
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-[#0B132B]">
                  <p className="text-sm text-gray-500 font-bold mb-1">Total Users</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{usersList.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-blue-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Active Tutors</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{tutors.filter(t => t.status === 'approved').length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-orange-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Scheduled Sessions</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{sessions.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-green-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Total Revenue</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {finance?.total_revenue || 0}</p>
                </div>
              </div>
            </div>
          )}

          {/* TUTOR VETTING */}
          {activeTab === 'tutors' && (
            <div className="space-y-4">
              {tutors.map((app) => (
                <div key={app.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-[#0B132B]">{app.full_name}</h3>
                    <p className="text-sm text-gray-500">{app.email} • {app.phone}</p>
                  </div>
                  <div>
                    {app.status === "pending" ? <button onClick={() => handleApproveTutor(app.id)} className="bg-green-500 text-white px-6 py-2 rounded-lg font-bold">Approve</button> : <span className="text-green-600 font-bold">Approved</span>}
                  </div>
                </div>
              ))}
              {tutors.length === 0 && <p className="text-gray-500">No pending applications.</p>}
            </div>
          )}

          {/* USER MANAGEMENT (EXPANDED WITH ADD/DELETE) */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#0B132B]">User Directory</h2>
                <button onClick={() => setShowAddUser(true)} className="bg-[#0B132B] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-900 transition-colors">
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
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {usersList.map((u: any) => (
                      <div key={u.id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg text-sm border border-gray-100">
                        <div><p className="font-bold text-[#0B132B]">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">{u.role}</span>
                          <button onClick={() => handleDeleteUser(u.email)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SESSIONS */}
          {activeTab === 'sessions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#0B132B]">Scheduled Sessions</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sessions.map((s: any) => (
                  <div key={s.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <p className="font-bold text-[#0B132B] text-lg">{s.subject}</p>
                      <p className="text-sm text-gray-500">Tutor: {s.tutor}</p>
                      <p className="text-sm text-gray-500">Student: {s.student}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="bg-gray-50 px-3 py-2 rounded-lg inline-flex items-center gap-2 text-sm font-bold text-gray-700"><Calendar size={14}/> {s.date_time}</div>
                    </div>
                  </div>
                ))}
                {sessions.length === 0 && <p className="text-gray-500">No sessions scheduled yet.</p>}
              </div>
            </div>
          )}

          {/* ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><Mail size={20}/> Tutoring Enquiries</h2>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                  {overview?.recent_enquiries?.map((enq: any) => (
                    <div key={enq.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <p className="font-bold text-[#0B132B] text-lg">{enq.parent}</p>
                      <p className="text-sm text-gray-500">{enq.email}</p>
                      <p className="text-xs text-gray-400 mt-2">Received: {enq.date}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FINANCE */}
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

          {/* RESOURCES */}
          {activeTab === 'resources' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><Upload size={20}/> Upload New Resource</h2>
                {uploadSuccess && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg font-bold">Resource uploaded!</div>}
                <form onSubmit={handleUploadResource} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input required type="text" placeholder="Title" value={resTitle} onChange={e => setResTitle(e.target.value)} className="p-3 border border-gray-300 rounded-lg w-full" />
                    <input required type="text" placeholder="Subject" value={resSubject} onChange={e => setResSubject(e.target.value)} className="p-3 border border-gray-300 rounded-lg w-full" />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <input required type="text" placeholder="Grade" value={resGrade} onChange={e => setResGrade(e.target.value)} className="p-3 border border-gray-300 rounded-lg w-full" />
                    <select value={resCategory} onChange={e => setResCategory(e.target.value)} className="p-3 border border-gray-300 rounded-lg w-full bg-white">
                      <option>Study Notes</option><option>Past Papers</option><option>Workbooks</option>
                    </select>
                  </div>
                  <textarea required placeholder="Description" value={resDesc} onChange={e => setResDesc(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg h-24" />
                  <input required type="url" placeholder="File/Video URL" value={resUrl} onChange={e => setResUrl(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg" />
                  <button type="submit" className="w-full bg-[#0B132B] text-white py-3 rounded-lg font-bold">Publish</button>
                </form>
              </div>
            </div>
          )}

          {/* EDIT WEBSITE */}
          {activeTab === 'website' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><Globe size={20}/> Edit Homepage Content</h2>
                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Hero Title</label>
                    <input type="text" defaultValue="Leading Academic Excellence." className="w-full p-3 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Hero Subtitle</label>
                    <textarea defaultValue="A premier integrated online institution merging digital learning and institutional management." className="w-full p-3 border border-gray-300 rounded-lg h-24" />
                  </div>
                  <button type="button" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold">Save Changes</button>
                </form>
              </div>
            </div>
          )}

          {/* NEWS MANAGER */}
          {activeTab === 'news' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><Newspaper size={20}/> Publish News Article</h2>
                <form className="space-y-4">
                  <input type="text" placeholder="Article Title" className="w-full p-3 border border-gray-300 rounded-lg" />
                  <textarea placeholder="Article Content" className="w-full p-3 border border-gray-300 rounded-lg h-32" />
                  <button type="button" className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold">Publish Article</button>
                </form>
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