"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { 
  BookOpen, FileText, Download, Search, GraduationCap, ChevronRight, Loader2, Star, 
  BookMarked, ArrowLeft, PlayCircle, Home, Calendar, Settings, LogOut, Bell, Menu, Award, Users
} from "lucide-react";

type Resource = { id: number; title: string; description: string; subject: string; grade: string; category: string; file_url: string; };

export default function LearnerResourcesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const userData = localStorage.getItem('edunova_user');
      if (!token || !userData) { router.replace('/login/learner'); return; }
      setUser(JSON.parse(userData));

      const fetchResources = async () => {
        try {
          const response = await fetch("https://edunova-academy-qkk5.onrender.com/api/learner/resources", {
            headers: { "Authorization": `Bearer ${token}` }
          });
          if (response.ok) setResources(await response.json());
        } catch (error) { console.error(error); } finally { setIsLoading(false); }
      };
      fetchResources();
    }
  }, [router]);

  const handleLogout = () => { localStorage.clear(); router.push('/login/learner'); };

  if (!user) return <div className="flex h-screen items-center justify-center bg-gray-50"><p className="text-[#0B132B] font-bold">Loading...</p></div>;

  const navItems = [
    { label: "My Home", icon: Home, path: "/portal/learner" },
    { label: "Join Class", icon: PlayCircle, path: "/portal/learner/classroom" },
    { label: "My Subjects", icon: BookOpen, path: "/portal/learner/subjects" },
    { label: "Resource Library", icon: BookMarked, path: "/portal/learner/resources" },
    { label: "My Calendar", icon: Calendar, path: "/portal/learner/calendar" },
    { label: "My Marks", icon: FileText, path: "/portal/learner/marks" },
    { label: "My Rewards", icon: Award, path: "/portal/learner/rewards" },
    { label: "Community", icon: Users, path: "/community/learner" },
  ];

  const categories = ["All", "Study Notes", "Past Papers", "Question Papers", "Workbooks", "Video Lessons"];
  const filteredResources = resources.filter((res) => {
    const matchesCategory = activeCategory === "All" || res.category === activeCategory;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || res.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B132B] text-white flex flex-col transition-all duration-300 shrink-0 shadow-2xl z-20 hidden md:flex`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? 'h-12' : 'h-8'} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>
        <nav className="flex-grow py-6 space-y-2 px-3 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.label} href={item.path} className={`flex items-center gap-4 px-4 py-3 rounded-lg font-medium transition-colors ${pathname === item.path ? 'bg-[#D4AF37] text-[#0B132B]' : 'text-gray-300 hover:bg-white/10'}`}>
              <item.icon size={20} className={pathname === item.path ? 'text-[#0B132B]' : 'text-gray-400'} />
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link href="/portal/learner/settings" className={`flex items-center gap-4 px-4 py-3 rounded-lg ${pathname === '/portal/learner/settings' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/10'}`}>
            <Settings size={20} />{sidebarOpen && <span>Settings</span>}
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg"><LogOut size={20} />{sidebarOpen && <span>Logout</span>}</button>
        </div>
      </aside>

      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-[#0B132B]"><Menu size={24} /></button>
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

        <div className="flex-grow overflow-y-auto">
          <div className="bg-[#0B132B] px-8 py-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
            <div className="absolute bottom-0 left-10 w-40 h-40 bg-blue-600 opacity-20 rounded-full blur-2xl"></div>
            <div className="max-w-6xl mx-auto relative z-10">
              <Link href="/portal/learner" className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6 text-sm font-bold"><ArrowLeft size={16} /> Back to Dashboard</Link>
              <div className="flex items-center gap-3 mb-4"><span className="bg-[#D4AF37]/20 text-[#D4AF37] text-sm font-bold px-3 py-1 rounded-full flex items-center gap-1"><Star size={14} /> Premium Resource Library</span></div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-3">Make every study session count.</h1>
              <p className="text-gray-300 max-w-2xl text-lg">The right resource. For the next step. From everyday revision to exam preparation, explore materials tailored to your curriculum.</p>
              <div className="mt-8 relative max-w-xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Search by subject, topic, or title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-xl border-none focus:ring-2 focus:ring-[#D4AF37] shadow-lg text-gray-800 font-medium" />
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-8 -mt-8 relative z-20 pb-20">
            <div className="flex flex-wrap gap-2 mb-8 bg-white p-2 rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
              {categories.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex-1 md:flex-none whitespace-nowrap ${activeCategory === cat ? "bg-[#0B132B] text-white shadow-md" : "text-gray-500 hover:bg-gray-50 hover:text-[#0B132B]"}`}>{cat}</button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-blue-600"><Loader2 className="animate-spin mb-4" size={40} /><p className="font-bold">Loading your library...</p></div>
            ) : filteredResources.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm"><BookOpen className="mx-auto text-gray-300 mb-4" size={48} /><h3 className="text-xl font-bold text-[#0B132B]">No resources found</h3><p className="text-gray-500">Try adjusting your search or category filters.</p></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredResources.map((resource) => (
                  <div key={resource.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-3 rounded-xl ${resource.category === 'Study Notes' ? 'bg-green-50 text-green-600' : resource.category === 'Past Papers' ? 'bg-yellow-50 text-yellow-600' : resource.category === 'Video Lessons' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                        {resource.category === 'Study Notes' && <BookOpen size={24} />}
                        {resource.category === 'Past Papers' && <FileText size={24} />}
                        {resource.category === 'Question Papers' && <GraduationCap size={24} />}
                        {resource.category === 'Workbooks' && <Download size={24} />}
                        {resource.category === 'Video Lessons' && <PlayCircle size={24} />}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-2 py-1 rounded">{resource.grade}</span>
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm font-bold text-blue-600 mb-1">{resource.subject}</p>
                      <h3 className="text-lg font-bold text-[#0B132B] mb-2 leading-tight group-hover:text-blue-600 transition-colors">{resource.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-4">{resource.description}</p>
                    </div>
                    <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                      <span className="text-xs font-semibold text-gray-400">{resource.category}</span>
                      <a href={resource.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm font-bold text-[#0B132B] hover:text-[#D4AF37] transition-colors">{resource.category === 'Video Lessons' ? 'Watch' : 'Open'} <ChevronRight size={16} /></a>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-12 bg-gradient-to-r from-[#0B132B] to-blue-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between shadow-lg">
              <div className="mb-6 md:mb-0"><h2 className="text-2xl font-bold text-white mb-2">Need everything in one place?</h2><p className="text-blue-100">Download the full Grade 11 Exam Preparation Study Pack.</p></div>
              <button className="bg-[#D4AF37] text-[#0B132B] px-8 py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors shadow-md flex items-center gap-2"><Download size={20} /> Get Study Pack</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}