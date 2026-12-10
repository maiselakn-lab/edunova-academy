"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, GraduationCap, CreditCard, Settings, LogOut, 
  Bell, Menu, Activity, Video, MessageSquare, BarChart3, BookMarked, 
  Globe, Link as LinkIcon, CheckCircle, Mail, ArrowLeft, Loader2
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview"); // overview, tutors, users, sessions, finance
  
  // Data states
  const [overview, setOverview] = useState<any>(null);
  const [tutors, setTutors] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [finance, setFinance] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Forms
  const [parentEmail, setParentEmail] = useState("");
  const [learnerEmail, setLearnerEmail] = useState("");
  const [linkMsg, setLinkMsg] = useState("");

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

  const handleApproveTutor = async (id: number) => {
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/tutor-applications/${id}/approve`, {
      method: "POST", headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchAllData(token!); // Refresh
  };

  const handleLinkFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('edunova_token');
    const res = await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/link-family`, {
      method: "POST", 
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ parent_email: parentEmail, learner_email: learnerEmail })
    });
    const data = await res.json();
    setLinkMsg(data.message || data.detail);
  };

  const handleLogout = () => { localStorage.clear(); router.push('/login/admin'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-[#0B132B]" size={40}/></div>;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>

        <nav className="flex-grow py-6 space-y-1 px-3 overflow-y-auto">
          <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'overview' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><LayoutDashboard size={20} />{sidebarOpen && <span>Overview</span>}</button>
          <button onClick={() => setActiveTab('tutors')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'tutors' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><Users size={20} />{sidebarOpen && <span>Tutor Vetting</span>}</button>
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'users' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><LinkIcon size={20} />{sidebarOpen && <span>Family Linking</span>}</button>
          <button onClick={() => setActiveTab('sessions')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'sessions' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><Video size={20} />{sidebarOpen && <span>Sessions</span>}</button>
          <button onClick={() => setActiveTab('finance')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg font-medium ${activeTab === 'finance' ? 'bg-[#D4AF37] text-[#0B132B]' : 'hover:bg-white/10 text-gray-300'}`}><CreditCard size={20} />{sidebarOpen && <span>Finance</span>}</button>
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

        <div className="flex-grow overflow-y-auto p-8">
          
          {/* --- 1. OVERVIEW TAB --- */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-[#0B132B]">
                  <p className="text-sm text-gray-500 font-bold mb-1">Total Users</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{overview?.stats?.total_users || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-blue-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Active Tutors</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{overview?.stats?.total_tutors || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-orange-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Pending Tutor Apps</p>
                  <p className="text-3xl font-bold text-[#0B132B]">{overview?.stats?.pending_tutors || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-green-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Total Revenue</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {overview?.stats?.total_revenue || 0}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">Recent Enquiries</h2>
                <div className="space-y-4">
                  {overview?.recent_enquiries?.map((enq: any) => (
                    <div key={enq.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                      <div><p className="font-bold text-[#0B132B]">{enq.parent}</p><p className="text-sm text-gray-500">{enq.email}</p></div>
                      <span className="text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">{enq.date}</span>
                    </div>
                  ))}
                  {overview?.recent_enquiries?.length === 0 && <p className="text-gray-500 text-sm">No enquiries yet.</p>}
                </div>
              </div>
            </div>
          )}

          {/* --- 2. TUTOR VETTING TAB --- */}
          {activeTab === 'tutors' && (
            <div className="space-y-4">
              {tutors.map((app) => (
                <div key={app.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-[#0B132B]">{app.full_name}</h3>
                    <p className="text-sm text-gray-500">{app.email} • {app.phone}</p>
                    <p className="text-sm font-medium text-blue-600 mt-2">{app.highest_qualification}</p>
                    <p className="text-sm text-gray-600">Subjects: {app.subjects_to_teach}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <a href={app.cv_url} target="_blank" rel="noreferrer" className="text-sm font-bold text-gray-600 hover:text-[#0B132B] bg-gray-100 px-4 py-2 rounded-lg">View CV</a>
                    {app.status === "pending" ? (
                      <button onClick={() => handleApproveTutor(app.id)} className="bg-green-500 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-600 flex items-center gap-2"><CheckCircle size={18} /> Approve</button>
                    ) : (
                      <span className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-bold text-sm">Approved</span>
                    )}
                  </div>
                </div>
              ))}
              {tutors.length === 0 && <p className="text-gray-500">No applications yet.</p>}
            </div>
          )}

          {/* --- 3. FAMILY LINKING TAB --- */}
          {activeTab === 'users' && (
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">Link Parent to Learner</h2>
                {linkMsg && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg font-bold">{linkMsg}</div>}
                <form onSubmit={handleLinkFamily} className="space-y-4">
                  <input required type="email" placeholder="Parent Email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl" />
                  <input required type="email" placeholder="Learner Email" value={learnerEmail} onChange={e => setLearnerEmail(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl" />
                  <button type="submit" className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2"><LinkIcon size={18} /> Link Accounts</button>
                </form>
              </div>
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">All Users ({usersList.length})</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {usersList.map(u => (
                    <div key={u.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <p className="font-medium text-[#0B132B]">{u.name}</p>
                      <span className="text-xs font-bold bg-gray-200 px-2 py-1 rounded uppercase">{u.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* --- 4. SESSIONS TAB --- */}
          {activeTab === 'sessions' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-xl font-bold text-[#0B132B] mb-6">Recent Lesson Reports</h2>
              <div className="space-y-4">
                {sessions.map(s => (
                  <div key={s.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-bold text-[#0B132B]">{s.subject}</p>
                      <p className="text-sm text-gray-500">Tutor: {s.tutor} • Student: {s.student}</p>
                    </div>
                    <span className="text-xs font-bold bg-gray-200 text-gray-600 px-3 py-1 rounded-full">{s.date}</span>
                  </div>
                ))}
                {sessions.length === 0 && <p className="text-gray-500 text-sm">No sessions logged yet.</p>}
              </div>
            </div>
          )}

          {/* --- 5. FINANCE TAB --- */}
          {activeTab === 'finance' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-green-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Cleared Revenue</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {finance?.total_revenue || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-t-4 border-t-orange-500">
                  <p className="text-sm text-gray-500 font-bold mb-1">Pending EFTs</p>
                  <p className="text-3xl font-bold text-[#0B132B]">R {finance?.pending_revenue || 0}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6">Recent Transactions</h2>
                <div className="space-y-4">
                  {finance?.recent_transactions?.map((tx: any) => (
                    <div key={tx.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                      <div><p className="font-bold text-[#0B132B]">{tx.user}</p><p className="text-sm text-gray-500">{tx.type} • {tx.date}</p></div>
                      <div className="text-right"><p className="font-bold text-[#0B132B]">R {tx.amount}</p><span className={`text-xs font-bold px-2 py-1 rounded-full ${tx.status === 'cleared' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{tx.status.toUpperCase()}</span></div>
                    </div>
                  ))}
                  {finance?.recent_transactions?.length === 0 && <p className="text-gray-500 text-sm">No transactions yet.</p>}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}