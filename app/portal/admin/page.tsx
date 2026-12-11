"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Users, GraduationCap, CreditCard, ShieldCheck, 
  Settings, LogOut, Bell, Menu, Video, MessageSquare, BookMarked, 
  Link as LinkIcon, CheckCircle, Mail, Loader2, Save, Plus, X,
  TrendingUp, BarChart3, ChevronDown, UserCheck, ShieldAlert, AlertCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState("overview");
  const [showModuleMenu, setShowModuleMenu] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Data States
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

  // Form states
  const [selectedParent, setSelectedParent] = useState("");
  const [selectedLearner, setSelectedLearner] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    
    // We use try/catch for each fetch so one failure doesn't break the whole dashboard
    try {
      const res = await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/dashboard-data', { headers });
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        console.warn("Failed to fetch dashboard data");
      }
    } catch (e) {
      console.error("Dashboard fetch error:", e);
    } finally {
      // Regardless of success or failure, stop the spinner after 1 second
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const handleLinkFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('edunova_token');
    try {
      await fetch('https://edunova-academy-qkk5.onrender.com/api/admin/link-family', {
        method: "POST", headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ parent_email: selectedParent, learner_email: selectedLearner })
      });
      alert("Family linked successfully!");
      fetchData(token!);
    } catch (err) { alert("Error linking family"); }
    setIsSubmitting(false);
  };

  const handleMarkPaid = async (id: number) => {
    const token = localStorage.getItem('edunova_token');
    await fetch(`https://edunova-academy-qkk5.onrender.com/api/admin/mark-paid/${id}`, {
      method: "POST", headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData(token!);
  };

  const handleLogout = () => { localStorage.clear(); router.push('/login/admin'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-[#0F172A] text-blue-500"><Loader2 className="animate-spin" size={40}/></div>;

  const modules = [
    { id: "overview", label: "Overview KPIs", icon: LayoutDashboard },
    { id: "users", label: "Users & Parent-Child", icon: Users },
    { id: "tutors", label: "Tutor Vetting", icon: UserCheck },
    { id: "courses", label: "Courses & Curriculum", icon: GraduationCap },
    { id: "assessments", label: "Assessments & Grades", icon: BarChart3 },
    { id: "sessions", label: "Live Sessions", icon: Video },
    { id: "resources", label: "Resource Uploader", icon: BookMarked },
    { id: "enquiries", label: "Enquiries", icon: Mail },
    { id: "finance", label: "ZAR Finance & Billing", icon: CreditCard },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#0F172A] text-slate-300 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#1E293B] border-r border-slate-700 flex flex-col shrink-0 hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-slate-700">
            <h1 className="text-white font-bold text-xl tracking-tight">EduNova <span className="text-blue-500">Core</span></h1>
        </div>
        <div className="flex-grow p-4 space-y-1">
           <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 pl-2">Main Menu</p>
           <Link href="/" className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-sm"><LayoutDashboard size={18}/> Public Site</Link>
           <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-sm mt-4"><LogOut size={18}/> Secure Logout</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        
        {/* HEADER */}
        <header className="h-16 bg-[#1E293B] border-b border-slate-700 flex items-center justify-between px-6 shrink-0 relative z-30">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-400"><Menu size={24}/></button>
            <div className="bg-[#0F172A] border border-slate-600 rounded-lg px-4 py-2 flex items-center gap-2 cursor-pointer shadow-sm" onClick={() => setShowModuleMenu(!showModuleMenu)}>
              <span className="text-sm font-bold text-white hidden md:block">Portal module:</span>
              <span className="text-sm text-blue-400 font-bold">{modules.find(m => m.id === activeModule)?.label}</span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${showModuleMenu ? 'rotate-180' : ''}`} />
            </div>
            {showModuleMenu && (
              <div className="absolute top-16 left-6 md:left-64 w-72 bg-[#1E293B] border border-slate-700 rounded-lg shadow-2xl z-50 py-2 mt-1">
                {modules.map(m => (
                  <button key={m.id} onClick={() => { setActiveModule(m.id); setShowModuleMenu(false); }} className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left ${activeModule === m.id ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}>
                    <m.icon size={16}/> {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-[#0F172A] px-3 py-1.5 rounded-full border border-slate-600 text-xs font-bold flex items-center gap-2 text-white">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> {data.settings?.term || 'Term 4 • 2026'}
            </div>
            <div className="bg-blue-600/20 text-blue-400 px-3 py-1.5 rounded-full text-xs font-bold border border-blue-600/30">
              R {data.kpis?.collected_revenue?.toLocaleString() || 0} Collected
            </div>
          </div>
        </header>

        {/* DYNAMIC MODULE CONTENT */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8">
          
          {/* 1. OVERVIEW KPIs */}
          {activeModule === 'overview' && (
             <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                 <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700">
                   <p className="text-xs text-slate-400 font-bold mb-1">Collected Revenue</p>
                   <p className="text-2xl font-bold text-white">R {data.kpis?.collected_revenue?.toLocaleString() || 0}</p>
                   <p className="text-xs text-orange-400 mt-1">R {data.kpis?.outstanding_revenue?.toLocaleString() || 0} due</p>
                 </div>
                 <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700">
                   <p className="text-xs text-slate-400 font-bold mb-1">Enrolled Learners</p>
                   <p className="text-2xl font-bold text-white">{data.kpis?.total_learners || 0}</p>
                 </div>
                 <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700">
                   <p className="text-xs text-slate-400 font-bold mb-1">Active Tutors</p>
                   <p className="text-2xl font-bold text-white">{data.kpis?.active_tutors || 0}</p>
                 </div>
                 <div className="bg-[#1E293B] p-5 rounded-xl border border-slate-700">
                   <p className="text-xs text-slate-400 font-bold mb-1">Pending Enquiries</p>
                   <p className="text-2xl font-bold text-white">{data.kpis?.pending_enquiries || 0}</p>
                 </div>
               </div>

               <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700">
                 <h3 className="text-sm font-bold text-white mb-4">Curriculum completion progress</h3>
                 <div className="space-y-4">
                   {data.courses?.length === 0 ? <p className="text-xs text-slate-500">No courses created yet.</p> : 
                     data.courses?.map((c: any) => (
                     <div key={c.id}>
                       <div className="flex justify-between text-xs font-bold text-slate-300 mb-1"><span>{c.title} ({c.board})</span><span>{c.syllabus}%</span></div>
                       <div className="w-full bg-slate-800 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${c.syllabus}%` }}></div></div>
                     </div>
                   ))}
                 </div>
               </div>
             </div>
          )}

          {/* 2. USERS & PARENT-CHILD */}
          {activeModule === 'users' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
              <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700">
                <h3 className="text-sm font-bold text-white mb-4">Link guardian to learner</h3>
                <form onSubmit={handleLinkFamily} className="flex flex-col md:flex-row gap-4 md:items-center">
                  <select value={selectedLearner} onChange={e => setSelectedLearner(e.target.value)} className="flex-1 bg-[#0F172A] border border-slate-600 text-white text-sm rounded-lg p-2.5 outline-none">
                    <option value="">Select Learner...</option>
                    {data.users?.learners?.map((l: any) => <option key={l.email} value={l.email}>{l.name} ({l.grade || 'No Grade'})</option>)}
                  </select>
                  <select value={selectedParent} onChange={e => setSelectedParent(e.target.value)} className="flex-1 bg-[#0F172A] border border-slate-600 text-white text-sm rounded-lg p-2.5 outline-none">
                    <option value="">Select Parent...</option>
                    {data.users?.parents?.map((p: any) => <option key={p.email} value={p.email}>{p.name}</option>)}
                  </select>
                  <button type="submit" disabled={isSubmitting} className="bg-blue-500 text-white font-bold text-sm px-6 py-2.5 rounded-lg hover:bg-blue-600 disabled:opacity-50">Link</button>
                </form>
              </div>
              <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700">
                <h3 className="text-sm font-bold text-white mb-4">Enrolled Learners</h3>
                <div className="space-y-2">
                  {data.users?.learners?.length === 0 ? <p className="text-xs text-slate-500">No learners registered yet.</p> : 
                    data.users?.learners?.map((l: any) => (
                    <div key={l.id} className="flex justify-between items-center p-3 bg-[#0F172A] rounded-lg border border-slate-700">
                      <div><p className="text-sm font-bold text-white">{l.name} • {l.grade || 'Grade N/A'}</p><p className="text-xs text-slate-400">{l.email}</p></div>
                      <span className="text-xs font-bold bg-green-500/10 text-green-400 px-2 py-1 rounded">Active</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. TUTOR VETTING */}
          {activeModule === 'tutors' && (
            <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in">
              {data.users?.tutors?.length === 0 ? <p className="text-slate-500 text-center py-10">No tutor applications found.</p> : 
                data.users?.tutors?.map((t: any) => (
                <div key={t.id} className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-white">{t.name}</h3>
                    <div className="flex gap-2 mt-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.sace ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>SACE {t.sace ? 'Verified' : 'Pending'}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.saps ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>SAPS {t.saps ? 'Cleared' : 'Pending'}</span>
                      <span className="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded">R {t.rate || 150}/hr</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-500">Approve</button>
                    <button className="bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-600">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. COURSES & CURRICULUM */}
          {activeModule === 'courses' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
              <div className="flex flex-col md:flex-row gap-4">
                <input type="text" placeholder="e.g. Grade 12 Economics" className="flex-1 bg-[#1E293B] border border-slate-600 text-white text-sm rounded-lg p-2.5 outline-none" />
                <select className="bg-[#1E293B] border border-slate-600 text-white text-sm rounded-lg p-2.5"><option>CAPS</option><option>IEB</option></select>
                <button className="bg-blue-500 text-white px-6 py-2.5 rounded-lg font-bold">Add Module</button>
              </div>
              <div className="bg-[#1E293B] rounded-xl border border-slate-700 divide-y divide-slate-700">
                {data.courses?.length === 0 ? <p className="p-4 text-sm text-slate-500">No courses added yet.</p> : 
                  data.courses?.map((c: any) => (
                  <div key={c.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-white font-bold text-sm">{c.title} <span className="text-xs text-slate-500 ml-2">{c.board}</span></p>
                      <p className="text-xs text-slate-400 mt-1">{c.enrolled} seats • {c.syllabus}% covered</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-bold text-slate-300">Published</span>
                      <div className={`w-10 h-5 rounded-full relative cursor-pointer ${c.published ? 'bg-blue-500' : 'bg-slate-600'}`}><div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 ${c.published ? 'right-1' : 'left-1'}`}></div></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. ASSESSMENTS & GRADES */}
          {activeModule === 'assessments' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
              <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 flex gap-4 items-end">
                <div className="flex-1">
                  <label className="text-xs font-bold text-slate-400 mb-1 block">Learner Assessment</label>
                  <select className="w-full bg-[#0F172A] border border-slate-600 text-white text-sm rounded-lg p-2.5">
                    {data.users?.learners?.map((l: any) => <option key={l.id}>{l.name} — {l.grade}</option>)}
                  </select>
                </div>
                <div className="w-32">
                  <label className="text-xs font-bold text-slate-400 mb-1 block">Term mark (%)</label>
                  <div className="flex bg-[#0F172A] border border-slate-600 rounded-lg">
                    <button className="px-3 text-slate-400 font-bold">-</button>
                    <input type="number" defaultValue={85} className="w-full bg-transparent text-white text-center text-sm font-bold outline-none" />
                    <button className="px-3 text-slate-400 font-bold">+</button>
                  </div>
                </div>
              </div>
              <div className="bg-[#1E293B] rounded-xl border border-slate-700 divide-y divide-slate-700">
                {data.assessments?.length === 0 ? <p className="p-4 text-sm text-slate-500">No grades recorded yet.</p> :
                  data.assessments?.map((a: any) => (
                  <div key={a.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-white font-bold text-sm">{a.learner} <span className="text-slate-500 font-normal ml-1">({a.term})</span></p>
                      <p className="text-xs text-slate-400 mt-1">{a.subject}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-bold text-sm">{a.mark}%</p>
                      <span className="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded mt-1 inline-block">{a.level}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. LIVE SESSIONS */}
          {activeModule === 'sessions' && (
            <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in">
              {data.sessions?.length === 0 ? <p className="text-slate-500 text-center py-10">No live sessions scheduled.</p> :
                data.sessions?.map((s: any) => (
                <div key={s.id} className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 flex justify-between items-center">
                  <div>
                    <p className="text-lg font-bold text-white flex items-center gap-2">{s.subject} <span className={`text-xs px-2 py-0.5 rounded font-bold ${s.status === 'Live' ? 'bg-red-500/20 text-red-400' : s.status === 'Upcoming' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-slate-300'}`}>{s.status}</span></p>
                    <p className="text-sm text-slate-400 mt-1">{s.tutor} • {s.time} • 38 learners connected</p>
                  </div>
                  <button className="border border-slate-500 text-white font-bold text-sm px-6 py-2 rounded-lg hover:bg-slate-700">{s.status === 'Live' ? 'End session' : s.status === 'Upcoming' ? 'Start room' : 'Re-schedule'}</button>
                </div>
              ))}
            </div>
          )}

          {/* 7. RESOURCE UPLOADER */}
          {activeModule === 'resources' && (
            <div className="max-w-4xl mx-auto animate-in fade-in">
              <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <input type="text" placeholder="Resource title" className="col-span-1 bg-[#0F172A] border border-slate-600 text-white text-sm rounded-lg p-2.5 outline-none" />
                  <select className="bg-[#0F172A] border border-slate-600 text-white text-sm rounded-lg p-2.5 outline-none"><option>Mathematics</option><option>Physical Sciences</option></select>
                  <select className="bg-[#0F172A] border border-slate-600 text-white text-sm rounded-lg p-2.5 outline-none"><option>Grade 12</option><option>Grade 11</option></select>
                </div>
                <div className="flex flex-col md:flex-row gap-4">
                   <input type="file" className="flex-1 bg-[#0F172A] border border-slate-600 text-slate-400 text-sm rounded-lg p-2 file:mr-4 file:py-1 file:px-4 file:rounded file:border-0 file:text-xs file:font-bold file:bg-slate-700 file:text-white" />
                   <button className="bg-blue-500 text-white font-bold text-sm px-6 rounded-lg py-2">Publish resource</button>
                </div>
              </div>
            </div>
          )}

          {/* 8. ENQUIRIES */}
          {activeModule === 'enquiries' && (
            <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in">
              {data.enquiries?.length === 0 ? <p className="text-slate-500 text-center py-10">No enquiries found.</p> :
                data.enquiries?.map((e: any) => (
                <div key={e.id} className="bg-[#1E293B] p-5 rounded-xl border border-slate-700 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-white">{e.parent}</p>
                    <p className="text-xs text-slate-400 mt-1">{e.subject}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${e.status === 'Open' ? 'bg-orange-500/20 text-orange-400' : 'bg-green-500/20 text-green-400'}`}>{e.status}</span>
                    <button className="text-blue-400 text-sm font-bold hover:underline">Reply</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 9. ZAR FINANCE */}
          {activeModule === 'finance' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="bg-[#1E293B] p-4 rounded-xl border border-slate-700"><p className="text-xs text-slate-400 font-bold">Base subject fee (ZAR)</p><p className="text-lg font-bold text-white mt-1">R 950</p></div>
                 <div className="bg-[#1E293B] p-4 rounded-xl border border-slate-700"><p className="text-xs text-slate-400 font-bold">Collected (ZAR)</p><p className="text-lg font-bold text-white mt-1">R {data.kpis?.collected_revenue?.toLocaleString() || 0}</p></div>
                 <div className="bg-[#1E293B] p-4 rounded-xl border border-slate-700"><p className="text-xs text-slate-400 font-bold">Outstanding (ZAR)</p><p className="text-lg font-bold text-white mt-1 text-orange-400">R {data.kpis?.outstanding_revenue?.toLocaleString() || 0}</p></div>
               </div>
               <div className="bg-[#1E293B] rounded-xl border border-slate-700 divide-y divide-slate-700">
                  {data.invoices?.length === 0 ? <p className="p-4 text-sm text-slate-500">No invoices generated yet.</p> :
                    data.invoices?.map((inv: any) => (
                    <div key={inv.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="text-white font-bold text-sm">{inv.family} • R {inv.amount}</p>
                        <p className="text-xs text-slate-400 mt-1">{inv.desc} • Due {inv.due}</p>
                      </div>
                      {inv.status === 'Paid' ? <span className="text-xs font-bold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">Paid</span> : (
                        <div className="flex gap-2">
                          <span className="text-xs font-bold bg-slate-800 text-slate-300 px-3 py-1 rounded-full">{inv.status}</span>
                          <button onClick={() => handleMarkPaid(inv.id)} className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-lg hover:bg-blue-500">Mark paid</button>
                        </div>
                      )}
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* 10. SYSTEM SETTINGS */}
          {activeModule === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
              <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700">
                <h3 className="text-sm font-bold text-white mb-4">Active term</h3>
                <div className="flex justify-between items-center bg-[#0F172A] p-3 rounded-lg border border-slate-600 mb-6">
                   <span className="text-sm font-bold text-white">{data.settings?.term || 'Term 4 • 2026'}</span>
                   <span className="text-xs text-slate-400">South African Rand (ZAR) • 15% SARS VAT</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-300">Require SACE verification before tutor approval</span>
                    <div className="w-10 h-5 bg-blue-500 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-1"></div></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-300">Automated SMS & WhatsApp guardian fee reminders</span>
                    <div className="w-10 h-5 bg-blue-500 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-1"></div></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-300">Include 15% SARS VAT on ZAR invoices</span>
                    <div className="w-10 h-5 bg-blue-500 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-1"></div></div>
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