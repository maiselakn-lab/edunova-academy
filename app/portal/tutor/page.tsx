"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Users, Calendar, FileText, DollarSign, 
  Settings, LogOut, Bell, Menu, Video, TrendingUp, BarChart3
} from 'lucide-react';

export default function TutorDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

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
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 z-20`}>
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
          <div className="max-w-6xl mx-auto">
            
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 text-white mb-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl">
              <div>
                <h1 className="text-3xl font-serif font-bold text-white mb-2">Welcome back, {user.first_name}!</h1>
                <p className="text-blue-100">You have {dashboardData?.upcoming_lessons?.length || 0} lessons scheduled for today. Remember to submit your reports.</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 border border-white/10 text-center min-w-[200px] backdrop-blur-sm">
                <p className="text-sm text-gray-300 mb-1">Pending Earnings</p>
                <p className="text-3xl font-bold text-[#D4AF37]">{dashboardData?.pending_earnings || 'R 0.00'}</p>
                <Link href="/portal/tutor/earnings" className="text-xs text-white font-bold hover:underline mt-2 inline-block">Withdraw Funds</Link>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-[#0B132B]">Today's Schedule</h2>
                    <Link href="/portal/tutor/schedule" className="text-sm text-blue-600 font-bold hover:underline">Full Calendar</Link>
                  </div>
                  <div className="space-y-4">
                    {dashboardData?.upcoming_lessons?.map((lesson: any, i: number) => (
                      <div key={i} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50">
                        <div className="w-14 h-14 bg-[#0B132B] text-white rounded-lg flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-bold uppercase">{lesson.time}</span>
                        </div>
                        <div className="flex-grow">
                          <h3 className="font-bold text-[#0B132B]">{lesson.subject}</h3>
                          <p className="text-sm text-gray-500">Student: {lesson.student_name}</p>
                        </div>
                        <Link href="/portal/student/classroom" className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${lesson.status === 'ready' ? 'bg-green-500 text-white' : 'border border-gray-300 text-gray-600'}`}>
                          <Video size={16} /> {lesson.status === 'ready' ? 'Start' : 'Waiting'}
                        </Link>
                      </div>
                    ))}
                    {dashboardData?.upcoming_lessons?.length === 0 && (
                      <p className="text-gray-500 text-sm py-4">No classes scheduled for today.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><BarChart3 size={20}/> Earnings Over Time</h2>
                  <div className="h-48 bg-gray-50 rounded-xl flex items-end justify-between p-4 gap-2">
                    {[30, 50, 40, 70, 60, 80, 75, 90, 85, 100, 80, 95].map((h, i) => (
                      <div key={i} className="w-full bg-blue-600/80 rounded-t hover:bg-blue-600 transition-colors" style={{ height: `${h}%` }}></div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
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

                <div className="bg-[#0B132B] rounded-2xl shadow-sm p-6 text-white border-t-4 border-[#D4AF37]">
                  <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-[#D4AF37]"/> Earnings Breakdown</h2>
                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between items-center pb-2 border-b border-white/10"><span className="text-gray-400">Completed Lessons</span><span className="font-bold">{dashboardData?.completed_lessons || 0}</span></div>
                    <div className="flex justify-between items-center pb-2 border-b border-white/10"><span className="text-gray-400">Rating</span><span className="font-bold">{dashboardData?.rating || 'N/A'}</span></div>
                    <div className="flex justify-between items-center"><span className="text-gray-400">Total Earned</span><span className="font-bold text-[#D4AF37]">{dashboardData?.pending_earnings || 'R 0.00'}</span></div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}