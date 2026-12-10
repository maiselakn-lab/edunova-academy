"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, BookOpen, Calendar, FileText, Bot, Settings, 
  LogOut, Bell, Search, PlayCircle, GraduationCap, ArrowRight, Menu, Users, BarChart3, BookMarked, Library
} from 'lucide-react';

export default function StudentDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const userData = localStorage.getItem('edunova_user');
      if (!token || !userData) { router.replace('/login/student'); return; }
      setUser(JSON.parse(userData));
      setIsLoading(false);
    }
  }, [router]);

  const handleLogout = () => { localStorage.clear(); router.push('/login/student'); };

  if (isLoading || !user) return <div className="flex h-screen items-center justify-center bg-gray-50"><p className="text-[#0B132B] font-bold">Loading...</p></div>;

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/portal/student" },
    { label: "Live Lectures", icon: PlayCircle, path: "/portal/student/classroom" },
    { label: "My Modules", icon: BookOpen, path: "/portal/student/subjects" },
    { label: "Resource Library", icon: BookMarked, path: "/portal/student/resources" }, // FIXED LINK
    { label: "Timetable", icon: Calendar, path: "/portal/student/timetable" },
    { label: "Assessments", icon: FileText, path: "/portal/student/assessments" },
    { label: "AI Assistant", icon: Bot, path: "/portal/student/ai" },
    { label: "Campus Community", icon: Users, path: "/community/student" },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 shadow-2xl z-20`}>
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
          <Link href="/portal/student/settings" className={`flex items-center gap-4 px-4 py-3 rounded-lg ${pathname === '/portal/student/settings' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/10'}`}>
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
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Search modules, lecturers..." className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B] w-64" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-gray-500 hover:text-[#0B132B]"><Bell size={22} /><span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span></button>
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
          
          <div className="relative bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 md:p-10 shadow-xl overflow-hidden mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <h1 className="text-3xl font-serif font-bold text-white mb-2">Welcome back, {user.first_name}!</h1>
              <p className="text-blue-100 mb-6 max-w-xl text-lg">You have 1 upcoming lecture today. Don't forget your assignment submission for Computer Science due at 23:59.</p>
              <Link href="/portal/student/classroom" className="bg-[#D4AF37] text-[#0B132B] px-8 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-yellow-500 transition-colors shadow-lg">Join Next Lecture <ArrowRight size={18} /></Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><GraduationCap size={28} /></div>
              <div><p className="text-sm text-gray-500 font-medium">Current GPA</p><p className="text-2xl font-bold text-[#0B132B]">3.8 (Cum Laude)</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center"><BookOpen size={28} /></div>
              <div><p className="text-sm text-gray-500 font-medium">Credits Earned</p><p className="text-2xl font-bold text-[#0B132B]">120 / 360</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><FileText size={28} /></div>
              <div><p className="text-sm text-gray-500 font-medium">Pending Tasks</p><p className="text-2xl font-bold text-[#0B132B]">2 Due</p></div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-[#0B132B]">Upcoming Lectures</h2>
                  <Link href="/portal/student/timetable" className="text-sm text-blue-600 font-bold hover:underline">View Timetable</Link>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:border-blue-300 transition-colors bg-gray-50">
                    <div className="w-16 h-16 bg-[#0B132B] text-white rounded-lg flex flex-col items-center justify-center shrink-0"><span className="text-xs font-bold uppercase">Today</span><span className="text-lg font-bold">14:00</span></div>
                    <div className="flex-grow"><h3 className="font-bold text-[#0B132B]">Computer Science 301</h3><p className="text-sm text-gray-500">Dr. S. Naidoo • Lecture Hall A</p></div>
                    <Link href="/portal/student/classroom" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 shadow-sm">Join</Link>
                  </div>
                  <div className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:border-blue-300 transition-colors bg-gray-50">
                    <div className="w-16 h-16 bg-[#0B132B] text-white rounded-lg flex flex-col items-center justify-center shrink-0"><span className="text-xs font-bold uppercase">Tomorrow</span><span className="text-lg font-bold">09:00</span></div>
                    <div className="flex-grow"><h3 className="font-bold text-[#0B132B]">Applied Mathematics 201</h3><p className="text-sm text-gray-500">Prof. M. Smith • Online</p></div>
                    <button className="border border-gray-300 text-gray-400 px-6 py-2 rounded-lg text-sm font-bold cursor-not-allowed">Waiting</button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><BarChart3 size={20}/> Semester Performance</h2>
                <div className="h-48 bg-gray-50 rounded-xl flex items-end justify-between p-4 gap-4">
                  {[85, 72, 90, 65, 78, 88].map((h, i) => (
                    <div key={i} className="w-full bg-blue-600/80 rounded-t hover:bg-blue-600 transition-colors" style={{ height: `${h}%` }}></div>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2 font-bold px-2"><span>CompSci</span><span>Maths</span><span>Physics</span><span>Stats</span><span>English</span><span>IT</span></div>
              </div>
            </div>

            <div className="space-y-8">
              {/* RESOURCE LIBRARY PROMO WIDGET (NEW) */}
              <div className="bg-[#0B132B] rounded-2xl shadow-sm p-6 text-white relative overflow-hidden">
                <Library className="absolute -bottom-4 -right-4 text-white/10" size={100} />
                <h2 className="text-lg font-bold mb-2 relative z-10">Tertiary Resources</h2>
                <p className="text-sm text-gray-300 mb-4 relative z-10">Access past exam papers, lecture slides, and academic journals.</p>
                <Link href="/portal/student/resources" className="bg-[#D4AF37] text-[#0B132B] px-6 py-2 rounded-lg text-sm font-bold hover:bg-yellow-500 relative z-10 inline-block shadow-md">Open Library</Link>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#0B132B] mb-4">Recent Assignments</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-gray-100"><div><p className="font-bold text-[#0B132B] text-sm">Database Design</p><p className="text-xs text-gray-500">Due Tonight 23:59</p></div><span className="font-bold text-red-600 bg-red-50 px-2 py-1 rounded text-xs">Urgent</span></div>
                  <div className="flex justify-between items-center pb-3 border-b border-gray-100"><div><p className="font-bold text-[#0B132B] text-sm">Stats Assignment 2</p><p className="text-xs text-gray-500">Due Friday</p></div><span className="font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded text-xs">Pending</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}