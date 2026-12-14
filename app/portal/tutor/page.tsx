"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, FileText, Settings, LogOut,
  Bell, Menu, PlayCircle, Star, Award, Target, ArrowRight,
  BookOpen, DollarSign, Clock, CheckCircle2, TrendingUp,
  Video, Upload, Save, X, User, Wallet, ShieldCheck, GraduationCap,
  Sparkles, Plus, FolderOpen,CreditCard 
} from "lucide-react";

export default function TutorDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "students" | "reports" | "earnings" | "settings"
  >("dashboard");

  // Data states
  const [focusSubjects, setFocusSubjects] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");

  // Report Form State
  const [reportForm, setReportForm] = useState({
    student_name: "", subject: "", topic_covered: "",
    student_performance: "Excellent", homework_assigned: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Profile Settings State
  const [profileForm, setProfileForm] = useState({
    first_name: "", last_name: "", subjects: "", hourly_rate: 150
  });
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("edunova_token");
      const userData = localStorage.getItem("edunova_user");
      if (!token || !userData) { router.replace("/login/tutor"); return; }
      setUser(JSON.parse(userData));

      const fetchData = async () => {
        try {
          const [dashRes, studentsRes] = await Promise.all([
            fetch("https://edunova-academy-qkk5.onrender.com/api/tutor/dashboard", {
              headers: { Authorization: `Bearer ${token}` }
            }),
            fetch("https://edunova-academy-qkk5.onrender.com/api/tutor/students", {
              headers: { Authorization: `Bearer ${token}` }
            })
          ]);

          if (dashRes.ok) {
            const data = await dashRes.json();
            setDashboardData(data);
            setProfileForm(prev => ({
              ...prev,
              first_name: data.tutor_name?.split(" ")[0] || "",
              last_name: data.tutor_name?.split(" ")[1] || "",
            }));
          }

          if (studentsRes.ok) {
            setStudents(await studentsRes.json());
          }

          // Mock focus subjects until backend route exists
          setFocusSubjects([
            { id: "sub-1", faculty: "Secondary Academy", name: "Mathematics", level: "Grade 10–12", curriculum: "CAPS & IEB", hourly_rate_zar: 250, verified: true, active_students: 14 },
            { id: "sub-2", faculty: "College & TVET", name: "Engineering Science", level: "N4–N6", curriculum: "NATED / DHET", hourly_rate_zar: 320, verified: true, active_students: 8 },
            { id: "sub-3", faculty: "University & Research", name: "Statistical Analysis", level: "NQF Level 7–9", curriculum: "University", hourly_rate_zar: 450, verified: true, active_students: 5 },
          ]);
        } catch (err) { console.error(err); }
        finally { setIsLoading(false); }
      };
      fetchData();
    }
  }, [router]);

  const handleLogout = () => { localStorage.clear(); router.push("/login/tutor"); };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setReportSuccess(false);
    const token = localStorage.getItem("edunova_token");
    try {
      const res = await fetch("https://edunova-academy-qkk5.onrender.com/api/tutor/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(reportForm)
      });
      if (res.ok) {
        setReportSuccess(true);
        setReportForm({ student_name: "", subject: "", topic_covered: "", student_performance: "Excellent", homework_assigned: "" });
        // Refresh dashboard data
        const dashRes = await fetch("https://edunova-academy-qkk5.onrender.com/api/tutor/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (dashRes.ok) setDashboardData(await dashRes.json());
      }
    } catch (err) { console.error(err); }
    finally { setIsSubmitting(false); }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <p className="text-[#0B132B] font-bold">Loading tutor portal...</p>
      </div>
    );
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "students", label: "My Students", icon: Users },
    { id: "reports", label: "Lesson Reports", icon: FileText },
    { id: "earnings", label: "My Earnings", icon: Wallet },
    { id: "settings", label: "Profile & Settings", icon: Settings },
  ] as const;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} bg-[#0B132B] text-white flex-col transition-all duration-300 shrink-0 shadow-2xl z-20 hidden md:flex`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? "h-12" : "h-8"} w-auto object-contain bg-white rounded p-1`} /></Link>
        </div>
        <nav className="flex-grow py-4 space-y-1 px-3 overflow-y-auto">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg font-medium transition-colors text-left ${activeTab === item.id ? "bg-[#D4AF37] text-[#0B132B] font-bold" : "text-gray-300 hover:bg-white/10"}`}>
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg">
            <LogOut size={20} />{sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 h-full bg-[#0B132B] text-white p-4 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold">EduNova Tutor</span>
              <button onClick={() => setMobileMenuOpen(false)}><X size={22} /></button>
            </div>
            {navItems.map((item) => (
              <button key={item.id} onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${activeTab === item.id ? "bg-[#D4AF37] text-[#0B132B] font-bold" : "text-gray-300"}`}>
                <item.icon size={18} />{item.label}
              </button>
            ))}
            <button onClick={handleLogout} className="w-full mt-6 bg-red-500/20 text-red-400 px-4 py-3 rounded-lg">Logout</button>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-gray-600"><Menu size={24} /></button>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden md:block text-gray-500"><Menu size={24} /></button>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#0B132B]/5 text-[#0B132B]">
              <ShieldCheck size={14} className="text-green-600" /> Verified Faculty Tutor
            </span>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-gray-500"><Bell size={22} /><span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span></button>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name.charAt(0)}</div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-[#0B132B] leading-tight">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-gray-500 capitalize">Tutor</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-6 md:p-8">

          {/* ============ DASHBOARD TAB ============ */}
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              {/* Hero Banner */}
              <div className="relative bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 md:p-10 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <Star className="absolute top-6 right-8 text-white/10" size={140} />
                <div className="relative z-10">
                  <p className="text-[#D4AF37] text-sm font-bold mb-2">AcadCoreOS Faculty Portal</p>
                  <h1 className="text-3xl font-serif font-bold text-white mb-2">Welcome back, {user.first_name}!</h1>
                  <p className="text-blue-100 mb-6 max-w-xl text-lg">You have {dashboardData?.upcoming_lessons?.length || 0} lessons scheduled today. Remember to submit your reports to get paid.</p>
                </div>
                <div className="absolute bottom-8 right-8 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 text-center min-w-[200px] z-10">
                  <p className="text-xs text-gray-300 mb-1">Pending Earnings</p>
                  <p className="text-3xl font-bold text-[#D4AF37]">{dashboardData?.pending_earnings || "R 0.00"}</p>
                  <button onClick={() => setActiveTab("earnings")} className="text-xs text-white font-bold underline mt-2">Withdraw Funds</button>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><DollarSign size={24} /></div>
                  <div><p className="text-xs text-gray-500 font-bold uppercase">Total Earnings</p><p className="text-xl font-bold text-[#0B132B]">{dashboardData?.pending_earnings || "R 0.00"}</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center"><CheckCircle2 size={24} /></div>
                  <div><p className="text-xs text-gray-500 font-bold uppercase">Lessons Done</p><p className="text-xl font-bold text-[#0B132B]">{dashboardData?.completed_lessons || 0}</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><Users size={24} /></div>
                  <div><p className="text-xs text-gray-500 font-bold uppercase">Active Students</p><p className="text-xl font-bold text-[#0B132B]">{dashboardData?.active_students || 0}</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center"><Star size={24} /></div>
                  <div><p className="text-xs text-gray-500 font-bold uppercase">Rating</p><p className="text-xl font-bold text-[#0B132B]">{dashboardData?.rating || "N/A"}</p></div>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  {/* Submit Report Form */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-[#0B132B] mb-4 flex items-center gap-2"><FileText size={20}/> Submit Lesson Report</h2>
                    {reportSuccess && (
                      <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg font-bold flex items-center gap-2">
                        <CheckCircle2 size={18} /> Report submitted successfully!
                      </div>
                    )}
                    <form onSubmit={handleReportSubmit} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <input required type="text" placeholder="Student Name" value={reportForm.student_name} onChange={e => setReportForm({...reportForm, student_name: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                        <input required type="text" placeholder="Subject" value={reportForm.subject} onChange={e => setReportForm({...reportForm, subject: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                      </div>
                      <input required type="text" placeholder="Topic Covered" value={reportForm.topic_covered} onChange={e => setReportForm({...reportForm, topic_covered: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                      <div className="grid md:grid-cols-2 gap-4">
                        <select value={reportForm.student_performance} onChange={e => setReportForm({...reportForm, student_performance: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                          <option>Excellent</option><option>Good</option><option>Needs Improvement</option>
                        </select>
                        <input type="text" placeholder="Homework Assigned" value={reportForm.homework_assigned} onChange={e => setReportForm({...reportForm, homework_assigned: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                      </div>
                      <button disabled={isSubmitting} type="submit" className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors flex justify-center items-center gap-2">
                        {isSubmitting ? "Submitting..." : "Submit Report"}
                      </button>
                    </form>
                  </div>

                  {/* Quick Access to Resources */}
                  <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 p-6 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="bg-[#0B132B] p-3 rounded-xl text-[#D4AF37]"><FolderOpen size={28} /></div>
                      <div>
                        <h3 className="text-lg font-bold text-[#0B132B]">Teaching Resource Vault</h3>
                        <p className="text-sm text-gray-500">Upload past papers, notes, and formula sheets.</p>
                      </div>
                    </div>
                    <button className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 whitespace-nowrap shadow-md">Open Vault</button>
                  </div>
                </div>

                <div className="space-y-8">
                  {/* Upcoming Classes */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-[#0B132B] mb-4">Today's Schedule</h2>
                    <div className="space-y-4">
                      {dashboardData?.upcoming_lessons?.map((lesson: any, i: number) => (
                        <div key={i} className="flex items-center gap-4 p-3 border border-gray-100 rounded-xl bg-gray-50">
                          <div className="w-12 h-12 bg-[#0B132B] text-white rounded-lg flex flex-col items-center justify-center shrink-0">
                            <span className="text-xs font-bold">{lesson.time}</span>
                          </div>
                          <div className="flex-grow">
                            <h3 className="font-bold text-[#0B132B] text-sm">{lesson.subject}</h3>
                            <p className="text-xs text-gray-500">Student: {lesson.student_name}</p>
                          </div>
                          <button className="bg-green-500 text-white p-2 rounded-lg"><Video size={16} /></button>
                        </div>
                      ))}
                      {(!dashboardData?.upcoming_lessons || dashboardData.upcoming_lessons.length === 0) && (
                        <p className="text-sm text-gray-500">No classes scheduled today.</p>
                      )}
                    </div>
                  </div>

                  {/* AcadAI Co-Pilot */}
                  <div className="bg-[#0B132B] rounded-2xl shadow-lg p-6 text-white border-t-4 border-[#D4AF37]">
                    <h2 className="text-lg font-bold mb-2 flex items-center gap-2"><Sparkles size={18} className="text-[#D4AF37]"/> AcadAI Teaching Co-Pilot</h2>
                    <p className="text-sm text-gray-300 mb-4">Generate CAPS/IEB worksheets, NATED problem sets, or rubric guides in seconds.</p>
                    <button className="w-full bg-[#D4AF37] text-[#0B132B] py-2 rounded-lg font-bold text-sm hover:bg-yellow-500">Generate Worksheet</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ STUDENTS TAB ============ */}
          {activeTab === "students" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">My Students</h2>
                  <p className="text-gray-500 text-sm mt-1">Manage and track the progress of your assigned learners.</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="space-y-3">
                  {students.length > 0 ? students.map((student: any) => (
                    <div key={student.id} className="flex flex-wrap justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{student.name.charAt(0)}</div>
                        <div>
                          <p className="font-bold text-[#0B132B]">{student.name}</p>
                          <p className="text-xs text-gray-500">{student.grade} • {student.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Progress</p>
                          <p className="text-sm font-bold text-[#0B132B]">{student.progress}%</p>
                        </div>
                        <button className="bg-white border border-gray-300 text-[#0B132B] px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50">Message</button>
                      </div>
                    </div>
                  )) : (
                    <p className="text-sm text-gray-500 text-center py-8">No students assigned yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* ============ REPORTS TAB ============ */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">Lesson Reports History</h2>
                  <p className="text-gray-500 text-sm mt-1">All the reports you have submitted for your students.</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
                      <th className="p-4 font-bold">Student</th>
                      <th className="p-4 font-bold">Subject</th>
                      <th className="p-4 font-bold">Topic</th>
                      <th className="p-4 font-bold">Performance</th>
                      <th className="p-4 font-bold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData?.recent_reports?.length ? dashboardData.recent_reports.map((r: any, i: number) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-bold text-[#0B132B]">{r.student_name}</td>
                        <td className="p-4 text-gray-600">{r.subject}</td>
                        <td className="p-4 text-gray-600">{r.topic_covered}</td>
                        <td className="p-4">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${r.student_performance === 'Excellent' ? 'bg-green-100 text-green-700' : r.student_performance === 'Good' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                            {r.student_performance}
                          </span>
                        </td>
                        <td className="p-4 text-gray-500 text-sm">{r.created_at || "N/A"}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-gray-500">
                          You have not submitted any reports yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ EARNINGS TAB ============ */}
          {activeTab === "earnings" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">My Earnings & Payouts</h2>
                <p className="text-gray-500 text-sm mt-1">Track your completed hours and pending ZAR payouts.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-[#0B132B]">Available Balance</h3>
                    <div className="bg-green-50 text-green-600 p-2 rounded-lg"><Wallet size={20} /></div>
                  </div>
                  <p className="text-4xl font-bold text-[#0B132B] mb-2">{dashboardData?.pending_earnings || "R 0.00"}</p>
                  <p className="text-sm text-gray-500 mb-6">Calculated from {dashboardData?.completed_lessons || 0} completed lessons.</p>
                  <button className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors shadow-md">
                    Request Payout
                  </button>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-[#0B132B]">Payout Method</h3>
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg"><CreditCard size={20} /></div>
                  </div>
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <div className="w-10 h-6 bg-blue-600 rounded text-white text-xs font-bold flex items-center justify-center">VISA</div>
                      <div className="flex-grow">
                        <p className="text-sm font-bold text-[#0B132B]">•••• 4242</p>
                        <p className="text-xs text-gray-500">Expires 12/28</p>
                      </div>
                    </div>
                  </div>
                  <button className="w-full border border-gray-300 text-[#0B132B] py-3 rounded-xl font-bold hover:bg-gray-50">
                    Update Bank Details
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B132B] mb-4">Earnings Breakdown by Subject</h3>
                <div className="space-y-3">
                  {focusSubjects.map((sub) => (
                    <div key={sub.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-bold text-[#0B132B] text-sm">{sub.name}</p>
                        <p className="text-xs text-gray-500">{sub.level} • R{sub.hourly_rate_zar}/hr</p>
                      </div>
                      <p className="font-bold text-[#0B132B]">R {(sub.active_students * sub.hourly_rate_zar).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============ SETTINGS TAB ============ */}
          {activeTab === "settings" && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Profile & Settings</h2>
                <p className="text-gray-500 text-sm mt-1">Manage your personal details, subjects, and verification status.</p>
              </div>

              {/* Vetting Status Card */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-[#0B132B] mb-4 flex items-center gap-2"><ShieldCheck size={20} className="text-green-600"/> Vetting & Compliance Status</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                    <CheckCircle2 size={20} className="text-green-600" />
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">SACE Registration</p>
                      <p className="text-xs text-green-700">Verified</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                    <CheckCircle2 size={20} className="text-green-600" />
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">Police Clearance (SAPS)</p>
                      <p className="text-xs text-green-700">Cleared</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Form */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-[#0B132B] mb-4">Personal Details</h3>
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">First Name</label>
                      <input type="text" value={profileForm.first_name} onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Last Name</label>
                      <input type="text" value={profileForm.last_name} onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Subjects You Teach</label>
                    <input type="text" value={profileForm.subjects} onChange={(e) => setProfileForm({ ...profileForm, subjects: e.target.value })} placeholder="e.g. Mathematics, Physical Sciences" className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Hourly Rate (ZAR)</label>
                    <input type="number" value={profileForm.hourly_rate} onChange={(e) => setProfileForm({ ...profileForm, hourly_rate: Number(e.target.value) })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  {profileSaved && <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm font-bold text-green-800">Profile saved successfully.</div>}
                  <button type="submit" className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                    <Save size={16} /> Save Changes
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