"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Users, Calendar, FileText, DollarSign, 
  Settings, LogOut, Bell, Menu, Video, TrendingUp, CheckCircle, Clock, 
  Loader2, PlusCircle
} from 'lucide-react';

export default function TutorDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Report Form State
  const [studentName, setStudentName] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [performance, setPerformance] = useState("Excellent");
  const [homework, setHomework] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const userData = localStorage.getItem('edunova_user');
      if (!token || !userData) { router.replace('/login/tutor'); return; }
      setUser(JSON.parse(userData));

      const fetchData = async () => {
        try {
          const response = await fetch('https://edunova-academy-qkk5.onrender.com/api/tutor/dashboard', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) setDashboardData(await response.json());
        } catch (err) { console.error(err); } 
        finally { setIsLoading(false); }
      };
      fetchData();
    }
  }, [router]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitSuccess(false);
    const token = localStorage.getItem('edunova_token');

    try {
      const response = await fetch('https://edunova-academy-qkk5.onrender.com/api/tutor/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          student_name: studentName, subject, topic_covered: topic,
          student_performance: performance, homework_assigned: homework
        })
      });
      if (response.ok) {
        setSubmitSuccess(true);
        setStudentName(""); setSubject(""); setTopic(""); setHomework("");
        // In a real app, you would re-fetch dashboardData here to update stats
      }
    } catch (err) { console.error(err); } 
    finally { setIsSubmitting(false); }
  };

  const handleLogout = () => { localStorage.clear(); router.push('/login/tutor'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-gray-50"><p className="text-[#0B132B] font-bold">Loading...</p></div>;

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/portal/tutor" },
    { label: "My Students", icon: Users, path: "/portal/tutor/students" },
    { label: "Schedule", icon: Calendar, path: "/portal/tutor/schedule" },
    { label: "Lesson Reports", icon: FileText, path: "/portal/tutor/reports" },
    { label: "My Earnings", icon: DollarSign, path: "/portal/tutor/earnings" },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20 shadow-2xl`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>

        <nav className="flex-grow py-6 space-y-2 px-3 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link 
                key={item.label} 
                href={item.path} 
                className={`flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${
                  isActive ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-[#0B132B]' : 'text-gray-400'} />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link href="/portal/tutor/settings" className={`flex items-center gap-4 px-4 py-3 rounded-lg ${pathname === '/portal/tutor/settings' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/10'}`}>
            <Settings size={20} />{sidebarOpen && <span>Settings</span>}
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg"><LogOut size={20} />{sidebarOpen && <span>Logout</span>}</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]"><Menu size={24} /></button>
          </div>
          <div className="flex items-center gap-6">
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

        <div className="flex-grow overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* 1. Welcome Banner */}
            <div className="bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="relative z-10">
                <h1 className="text-3xl font-serif font-bold text-white mb-2">Welcome back, {user.first_name}!</h1>
                <p className="text-blue-100 max-w-lg">You have {dashboardData?.upcoming_lessons?.length || 0} lessons scheduled for today. Submit your reports to get paid faster.</p>
              </div>
              <div className="relative z-10 bg-white/10 rounded-2xl p-5 border border-white/20 text-center min-w-[220px] backdrop-blur-sm">
                <p className="text-sm text-gray-300 mb-1">Pending Earnings</p>
                <p className="text-4xl font-bold text-[#D4AF37]">{dashboardData?.pending_earnings || 'R 0.00'}</p>
                <Link href="/portal/tutor/earnings" className="text-xs text-white font-bold hover:underline mt-2 inline-block bg-white/20 px-3 py-1 rounded-full">Withdraw Funds</Link>
              </div>
            </div>

            {/* 2. Top Stats Row (Fills the empty space) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><DollarSign size={28} /></div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Earnings</p>
                  <p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.pending_earnings || 'R 0.00'}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center"><CheckCircle size={28} /></div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Lessons Completed</p>
                  <p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.completed_lessons || 0}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><Users size={28} /></div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Active Students</p>
                  <p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.active_students || 0}</p>
                </div>
              </div>
            </div>

            {/* 3. Main Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
              
              {/* Left Column: Reports Form & Schedule */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Submit Report Form */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><PlusCircle size={20}/> Submit Lesson Report</h2>
                  
                  {submitSuccess && (
                    <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl font-bold flex items-center gap-2">
                      <CheckCircle size={20} /> Report submitted successfully! Your earnings have been updated.
                    </div>
                  )}

                  <form onSubmit={handleSubmitReport} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <input required type="text" placeholder="Student Name" value={studentName} onChange={e => setStudentName(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                      <input required type="text" placeholder="Subject (e.g., Mathematics)" value={subject} onChange={e => setSubject(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                    </div>
                    <input required type="text" placeholder="Topic Covered" value={topic} onChange={e => setTopic(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                    <div className="grid md:grid-cols-2 gap-4">
                      <select value={performance} onChange={e => setPerformance(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                        <option>Excellent</option>
                        <option>Good</option>
                        <option>Needs Improvement</option>
                      </select>
                      <input type="text" placeholder="Homework Assigned" value={homework} onChange={e => setHomework(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                    </div>
                    <button disabled={isSubmitting} type="submit" className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors flex justify-center items-center gap-2">
                      {isSubmitting ? <><Loader2 className="animate-spin" size={18} /> Submitting...</> : "Submit Report"}
                    </button>
                  </form>
                </div>

                {/* Schedule */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-[#0B132B]">Today's Schedule</h2>
                    <Link href="/portal/tutor/schedule" className="text-sm text-blue-600 font-bold hover:underline">Full Calendar</Link>
                  </div>
                  <div className="space-y-4">
                    {dashboardData?.upcoming_lessons?.map((lesson: any, i: number) => (
                      <div key={i} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="w-14 h-14 bg-[#0B132B] text-white rounded-lg flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-bold uppercase">{lesson.time}</span>
                        </div>
                        <div className="flex-grow">
                          <h3 className="font-bold text-[#0B132B]">{lesson.subject}</h3>
                          <p className="text-sm text-gray-500">Student: {lesson.student_name}</p>
                        </div>
                        <Link href="/portal/student/classroom" className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${lesson.status === 'ready' ? 'bg-green-500 text-white shadow-md' : 'border border-gray-300 text-gray-600'}`}>
                          <Video size={16} /> {lesson.status === 'ready' ? 'Start' : 'Waiting'}
                        </Link>
                      </div>
                    ))}
                    {dashboardData?.upcoming_lessons?.length === 0 && (
                      <p className="text-gray-500 text-sm py-4">No classes scheduled for today.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column */}
              <div className="space-y-8">
                
                {/* Earnings Breakdown */}
                <div className="bg-[#0B132B] rounded-2xl shadow-lg p-6 text-white border-t-4 border-[#D4AF37]">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-[#D4AF37]"/> Earnings Breakdown</h2>
                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between items-center pb-2 border-b border-white/10"><span className="text-gray-400">Tutor Rate</span><span className="font-bold">R 150 / hr</span></div>
                    <div className="flex justify-between items-center pb-2 border-b border-white/10"><span className="text-gray-400">Rating</span><span className="font-bold text-[#D4AF37]">{dashboardData?.rating || 'N/A'} ⭐</span></div>
                    <div className="flex justify-between items-center"><span className="text-gray-400">Total Cleared</span><span className="font-bold text-green-400">{dashboardData?.pending_earnings || 'R 0.00'}</span></div>
                  </div>
                </div>

                {/* Recent Student Progress */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-lg font-bold text-[#0B132B] mb-4">Student Progress</h2>
                  <div className="space-y-4">
                    {dashboardData?.recent_assessments?.map((assessment: any, i: number) => (
                      <div key={i}>
                        <div className="flex justify-between items-center mb-1">
                          <p className="text-sm font-medium text-gray-600">{assessment.student}</p>
                          <span className="text-green-600 font-bold text-sm">{assessment.average}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: assessment.average }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Help Card */}
                <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                  <h3 className="text-sm font-bold text-[#0B132B] mb-2">Need Help?</h3>
                  <p className="text-xs text-gray-600 mb-4">Contact our admin team for issues with payments, students, or technical problems.</p>
                  <Link href="/contact" className="text-sm font-bold text-blue-600 hover:underline">Contact Support →</Link>
                </div>

              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}