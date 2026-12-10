"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { 
  BookOpen, FileText, Download, Search, GraduationCap, ChevronRight, Loader2, Star, 
  BookMarked, ArrowLeft, PlayCircle
} from "lucide-react";

type Resource = { id: number; title: string; description: string; subject: string; grade: string; category: string; file_url: string; };

export default function StudentResourcesPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const token = localStorage.getItem("edunova_token");
        const response = await fetch("https://edunova-academy-qkk5.onrender.com/api/learner/resources", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          // Filter for tertiary or varsity level resources if needed, but for now show all
          setResources(data);
        }
      } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };
    fetchResources();
  }, []);

  const categories = ["All", "Lecture Slides", "Past Papers", "Research Papers", "Study Notes", "Video Lectures"];
  
  const filteredResources = resources.filter((res) => {
    const matchesCategory = activeCategory === "All" || res.category === activeCategory;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto pb-20">
      <Link href="/portal/student" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#0B132B]">Tertiary Resource Library</h1>
        <p className="text-gray-500 mt-1">Access lecture slides, past papers, and academic journals for your modules.</p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input type="text" placeholder="Search by module code, subject, or title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0B132B] shadow-sm text-gray-800 font-medium" />
      </div>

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
                <div className={`p-3 rounded-xl ${resource.category === 'Study Notes' ? 'bg-green-50 text-green-600' : resource.category === 'Past Papers' ? 'bg-yellow-50 text-yellow-600' : resource.category === 'Video Lectures' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                  {resource.category === 'Study Notes' && <BookOpen size={24} />}
                  {resource.category === 'Past Papers' && <FileText size={24} />}
                  {resource.category === 'Research Papers' && <GraduationCap size={24} />}
                  {resource.category === 'Lecture Slides' && <Download size={24} />}
                  {resource.category === 'Video Lectures' && <PlayCircle size={24} />}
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
                <a href={resource.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm font-bold text-[#0B132B] hover:text-[#D4AF37] transition-colors">{resource.category === 'Video Lectures' ? 'Watch' : 'Open'} <ChevronRight size={16} /></a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}