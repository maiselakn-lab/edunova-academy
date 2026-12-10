"use client";

import { useState } from "react";
import Link from "next/link";
import PublicNavbar from '@/components/layout/PublicNavbar';
import { Search, FileText, Download, PlayCircle } from "lucide-react";

export default function DigitalLibraryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const freeResources = [
    { id: 1, title: "Grade 12 Maths P1 (Nov 2025)", grade: "Grade 12", category: "Past Papers", type: "PDF", size: "2.4 MB" },
    { id: 2, title: "Physical Sciences Mechanics Notes", grade: "Grade 11", category: "Study Notes", type: "PDF", size: "1.8 MB" },
    { id: 3, title: "Calculus Video Lecture", grade: "Grade 12", category: "Video Lectures", type: "Video", size: "45 mins" },
    { id: 4, title: "Accounting Financial Statements", grade: "TVET N4", category: "Study Notes", type: "PDF", size: "3.1 MB" },
    { id: 5, title: "English Literature Poetry Guide", grade: "Grade 10", category: "Study Notes", type: "PDF", size: "1.2 MB" },
    { id: 6, title: "University Statistics Tutorial", grade: "1st Year", category: "Video Lectures", type: "Video", size: "1h 10m" },
  ];

  const categories = ["All", "Past Papers", "Study Notes", "Video Lectures"];

  const filteredResources = freeResources.filter(res => {
    const matchesCategory = activeCategory === "All" || res.category === activeCategory;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || res.grade.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen bg-brand-grey">
      <PublicNavbar />
      
      {/* Hero Section */}
      <section className="bg-brand-navy py-20 text-white relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 relative z-10">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Digital Library</h1>
          <p className="text-xl text-gray-200 max-w-2xl">Access our free repository of learning materials, past papers, and academic resources.</p>
          
          <div className="mt-8 relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            {/* FIXED: Added bg-white and text-gray-900 */}
            <input 
              type="text" 
              placeholder="Search for subjects, past papers, or textbooks..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border-none focus:ring-2 focus:ring-brand-gold shadow-lg bg-white text-gray-900 font-medium placeholder-gray-500 outline-none"
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 bg-brand-grey flex-grow">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16">
          
          <div className="flex flex-wrap gap-4 mb-8">
            {categories.map(cat => (
              <button 
                key={cat} 
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2 rounded-full font-bold text-sm transition-colors ${activeCategory === cat ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => (
              <div key={res.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all p-6 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${res.type === 'PDF' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'}`}>
                    {res.type === 'PDF' ? <FileText size={24} /> : <PlayCircle size={24} />}
                  </div>
                  <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded">{res.category}</span>
                </div>
                
                <h3 className="font-bold text-brand-navy text-lg leading-tight mb-2">{res.title}</h3>
                <p className="text-sm text-gray-500 mb-6">{res.grade} • {res.size}</p>
                
                <button className="mt-auto w-full flex items-center justify-center gap-2 bg-brand-navy text-white py-2.5 rounded-lg font-bold text-sm hover:bg-blue-900 transition-colors">
                  <Download size={16} /> Download
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}