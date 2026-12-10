"use client";

import { useState, useEffect } from "react";
import { 
  BookOpen, FileText, Download, Search, 
  GraduationCap, ChevronRight, Filter, Loader2, Star
} from "lucide-react";
import Link from "next/link";

// Types matching our backend
type Resource = {
  id: number;
  title: string;
  description: string;
  subject: string;
  grade: string;
  category: string;
  file_url: string;
};

export default function LearnerResourcesPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // MOCK DATA for immediate visual testing (You will replace this with the API fetch)
  useEffect(() => {
    // Simulating API call
    setTimeout(() => {
      setResources([
        { id: 1, title: "Calculus & Functions Masterclass", description: "Complete guide to Grade 11 Calculus.", subject: "Mathematics", grade: "Grade 11", category: "Study Notes", file_url: "#" },
        { id: 2, title: "Physics Nov 2025 Exam Paper", description: "Past paper with annotated memo.", subject: "Physical Sciences", grade: "Grade 11", category: "Past Papers", file_url: "#" },
        { id: 3, title: "Macbeth Character Analysis", description: "Detailed notes on all main characters.", subject: "English", grade: "Grade 11", category: "Study Notes", file_url: "#" },
        { id: 4, title: "Chemistry Stoichiometry Workbook", description: "40 practice problems with solutions.", subject: "Physical Sciences", grade: "Grade 11", category: "Workbooks", file_url: "#" },
        { id: 5, title: "Term 1 Formal Assessment", description: "Mock test for March exams.", subject: "Mathematics", grade: "Grade 11", category: "Question Papers", file_url: "#" },
      ]);
      setIsLoading(false);
    }, 800);
  }, []);

  const categories = ["All", "Study Notes", "Past Papers", "Question Papers", "Workbooks"];

  const filteredResources = resources.filter((res) => {
    const matchesCategory = activeCategory === "All" || res.category === activeCategory;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-brand-grey pb-20">
      
      {/* --- HEADER SECTION --- */}
      <div className="bg-brand-navy px-8 py-12 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-brand-royal opacity-20 rounded-full blur-2xl"></div>

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-brand-gold/20 text-brand-gold text-sm font-bold px-3 py-1 rounded-full flex items-center gap-1">
              <Star size={14} /> Premium Resource Library
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-3">
            Make every study session count.
          </h1>
          <p className="text-gray-300 max-w-2xl text-lg">
            The right resource. For the next step. From everyday revision to exam preparation, explore materials tailored to your curriculum.
          </p>

          {/* Search Bar */}
          <div className="mt-8 relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by subject, topic, or title..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border-none focus:ring-2 focus:ring-brand-gold shadow-lg text-gray-800 font-medium"
            />
          </div>
        </div>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="max-w-6xl mx-auto px-8 -mt-8 relative z-20">
        
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex-1 md:flex-none ${
                activeCategory === cat 
                  ? "bg-brand-navy text-white shadow-md" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-brand-navy"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-brand-royal">
            <Loader2 className="animate-spin mb-4" size={40} />
            <p className="font-bold">Loading your library...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          
          /* Empty State */
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="text-xl font-bold text-brand-navy">No resources found</h3>
            <p className="text-gray-500">Try adjusting your search or category filters.</p>
          </div>

        ) : (

          /* Resource Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => (
              <div 
                key={resource.id} 
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col"
              >
                {/* Icon Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${
                    resource.category === 'Study Notes' ? 'bg-brand-teal/10 text-brand-teal' :
                    resource.category === 'Past Papers' ? 'bg-brand-gold/10 text-brand-gold' :
                    'bg-brand-royal/10 text-brand-royal'
                  }`}>
                    {resource.category === 'Study Notes' && <BookOpen size={24} />}
                    {resource.category === 'Past Papers' && <FileText size={24} />}
                    {resource.category === 'Question Papers' && <GraduationCap size={24} />}
                    {resource.category === 'Workbooks' && <Download size={24} />}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-2 py-1 rounded">
                    {resource.grade}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-grow">
                  <p className="text-sm font-bold text-brand-royal mb-1">{resource.subject}</p>
                  <h3 className="text-lg font-bold text-brand-navy mb-2 leading-tight group-hover:text-brand-royal transition-colors">
                    {resource.title}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                    {resource.description}
                  </p>
                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                  <span className="text-xs font-semibold text-gray-400">{resource.category}</span>
                  <a 
                    href={resource.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm font-bold text-brand-navy hover:text-brand-gold transition-colors"
                  >
                    Open <ChevronRight size={16} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Study Packs Promo Banner */}
        <div className="mt-12 bg-gradient-to-r from-brand-navy to-brand-royal rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between shadow-lg">
          <div className="mb-6 md:mb-0">
            <h2 className="text-2xl font-bold text-white mb-2">Need everything in one place?</h2>
            <p className="text-blue-100">Download the full Grade 11 Exam Preparation Study Pack.</p>
          </div>
          <button className="bg-brand-gold text-brand-navy px-8 py-3 rounded-xl font-bold hover:bg-yellow-500 transition-colors shadow-md flex items-center gap-2">
            <Download size={20} /> Get Study Pack
          </button>
        </div>

      </div>
    </div>
  );
}